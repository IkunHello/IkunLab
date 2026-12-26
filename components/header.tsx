"use client";

import { motion, AnimatePresence } from "motion/react";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { PORTFOLIO_CATEGORIES } from "@/lib/portfolio-data";
import { jumpToY, scrollToY } from "@/lib/scroll";
import { AudioToggle } from "./audio-toggle";
import GooeyNav from "./gooey-nav";

interface NavItem {
  id: string;
  targetId: string;
  label: string;
  shortLabel?: string;
  projects?: (typeof PORTFOLIO_CATEGORIES)[number]["projects"];
}

const navItems: NavItem[] = [
  { id: "hero", targetId: "hero", label: "首页" },
  ...PORTFOLIO_CATEGORIES.map((cat) => ({
    id: cat.id,
    targetId: cat.id,
    label: cat.name,
    shortLabel: cat.shortName,
    projects: cat.projects,
  })),
  { id: "contact", targetId: "contact", label: "联系我" },
];

const mobileLabels: Record<string, string> = {
  "ai-design-engineering": "AI 设计工程",
  "3d-visual": "3D 视觉",
  "ux-growth-1": "星星充电 V2G",
  "ux-growth-2": "海外 EMS 能源管理平台",
  "ux-growth-3": "其他体验增长项目",
  "indie-1": "独立开发工具与商业化",
  "indie-2": "自研参数化建模工具",
  "indie-3": "AI 语音数字人",
};

// Tiny offscreen canvas for O(1)-cached luminance sampling of images passing under the navbar
let sampleCtx: CanvasRenderingContext2D | null = null;
const luminanceCache = new Map<string, number>();

function getImageBandLuminance(
  img: HTMLImageElement,
  relY: number
): number | null {
  if (!img.complete || img.naturalWidth === 0 || img.naturalHeight === 0) {
    return null;
  }
  const clampedY = Math.max(0, Math.min(0.999, relY));
  const bucket = Math.floor(clampedY * 12);
  const cacheKey = `${img.currentSrc || img.src}#${bucket}`;
  const cached = luminanceCache.get(cacheKey);
  if (cached !== undefined) return cached;

  try {
    if (!sampleCtx) {
      const canvas = document.createElement("canvas");
      canvas.width = 16;
      canvas.height = 4;
      sampleCtx = canvas.getContext("2d", { willReadFrequently: true });
    }
    if (!sampleCtx) return null;

    const sy = Math.floor((bucket / 12) * img.naturalHeight);
    const sh = Math.max(1, Math.floor(img.naturalHeight / 12));
    // Sample central 60% horizontally where the centered navbar sits
    const sx = Math.floor(img.naturalWidth * 0.2);
    const sw = Math.max(1, Math.floor(img.naturalWidth * 0.6));

    sampleCtx.clearRect(0, 0, 16, 4);
    sampleCtx.drawImage(img, sx, sy, sw, sh, 0, 0, 16, 4);
    const data = sampleCtx.getImageData(0, 0, 16, 4).data;

    let totalLuma = 0;
    let count = 0;
    for (let i = 0; i < data.length; i += 4) {
      const r = (data[i] ?? 0) / 255;
      const g = (data[i + 1] ?? 0) / 255;
      const b = (data[i + 2] ?? 0) / 255;
      totalLuma += 0.2126 * r + 0.7152 * g + 0.0722 * b;
      count += 1;
    }
    const avgLuma = count > 0 ? totalLuma / count : 0;
    luminanceCache.set(cacheKey, avgLuma);
    return avgLuma;
  } catch {
    return null;
  }
}

export function Header(): ReactNode {
  const [isOpen, setIsOpen] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);
  const menuButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const desktop = window.matchMedia("(min-width: 64rem)");
    const close = () => setIsOpen(false);
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        close();
        menuButton.current?.focus();
      }
    };
    desktop.addEventListener("change", close);
    document.addEventListener("keydown", handleKey);
    return () => {
      desktop.removeEventListener("change", close);
      document.removeEventListener("keydown", handleKey);
    };
  }, [isOpen]);
  const [activeProject, setActiveProject] = useState<string | null>(null);
  const [activeId, setActiveId] = useState<string>("hero");
  const [navTheme, setNavTheme] = useState<"light" | "dark">("light");
  const [audioTheme, setAudioTheme] = useState<"light" | "dark">("light");
  const scrollSpyLockUntilRef = useRef(0);

  useEffect(() => {
    let rafId = 0;

    const detectThemeAtX = (probeX: number): "light" | "dark" => {
      // Hero top is always light (#f3f3f5) until the rising dark curtain reaches the navbar
      if (window.scrollY < window.innerHeight * 0.42) {
        return "light";
      }

      const navProbeY = 40;
      const images = document.querySelectorAll<HTMLElement>(
        ".portfolio-curve-image"
      );

      for (const container of images) {
        const rect = container.getBoundingClientRect();
        if (
          rect.top <= navProbeY + 18 &&
          rect.bottom >= navProbeY - 18 &&
          rect.left <= probeX &&
          rect.right >= probeX &&
          rect.height > 0
        ) {
          const img = container.querySelector<HTMLImageElement>("img");
          if (img) {
            const relY = (navProbeY - rect.top) / rect.height;
            const luma = getImageBandLuminance(img, relY);
            if (luma !== null) {
              return luma > 0.56 ? "light" : "dark";
            }
          }
        }
      }

      return "dark";
    };

    const runCheck = () => {
      rafId = 0;
      const nextNavTheme = detectThemeAtX(window.innerWidth * 0.5);
      setNavTheme((prev) => (prev === nextNavTheme ? prev : nextNavTheme));

      const nextAudioTheme = detectThemeAtX(36);
      setAudioTheme((prev) => (prev === nextAudioTheme ? prev : nextAudioTheme));

      // Skip intermediate activeId updates while a programmatic anchor jump is in flight
      if (performance.now() < scrollSpyLockUntilRef.current) return;

      const probeY = window.innerHeight * 0.35;
      let current = "hero";

      for (const cat of PORTFOLIO_CATEGORIES) {
        const el = document.getElementById(cat.id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= probeY) {
          current = cat.id;
        }
      }

      const contactEl = document.getElementById("contact");
      if (contactEl) {
        const cRect = contactEl.getBoundingClientRect();
        const nearBottom =
          window.scrollY + window.innerHeight >=
          document.documentElement.scrollHeight - 40;
        if (cRect.top <= window.innerHeight * 0.65 || nearBottom) {
          current = "contact";
        }
      }

      setActiveId(current);
      const category = PORTFOLIO_CATEGORIES.find((cat) => cat.id === current);
      let projectId = null;
      for (const project of category?.projects ?? []) {
        const article = document.getElementById(project.id);
        if (article && article.getBoundingClientRect().top <= Math.max(probeY, 115)) {
          projectId = project.id;
        }
      }
      setActiveProject(projectId);
    };

    const handleScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(runCheck);
    };

    const releaseLockOnManualScroll = () => {
      scrollSpyLockUntilRef.current = 0;
    };

    runCheck();
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll, { passive: true });
    window.addEventListener("wheel", releaseLockOnManualScroll, {
      passive: true,
    });
    window.addEventListener("touchstart", releaseLockOnManualScroll, {
      passive: true,
    });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
      window.removeEventListener("wheel", releaseLockOnManualScroll);
      window.removeEventListener("touchstart", releaseLockOnManualScroll);
    };
  }, []);

  const scrollToTarget = useCallback((navId: string, targetId: string) => {
    setIsOpen(false);
    const isProject = navId !== targetId;
    setActiveProject(isProject ? targetId : null);
    const durationSec = isProject ? 0.55 : 0.95;
    // Lock scroll-spy slightly longer than the fixed scroll duration so GooeyNav jumps directly
    scrollSpyLockUntilRef.current = performance.now() + durationSec * 1000 + 120;
    setActiveId(navId);

    if (targetId === "hero") {
      scrollToY(0, durationSec);
      return;
    }
    const el = document.getElementById(targetId);
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY - (isProject ? 112 : 64);
    scrollToY(top, durationSec);
  }, []);

  const gooeyItems = navItems.map((item) => ({
    label: item.shortLabel ?? item.label,
    submenu: item.projects && (
      <motion.div
        initial={{ opacity: 0, y: -4 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.15 }}
        role="group"
        aria-label={`${item.shortLabel}作品`}
        className="grid w-max min-w-56 gap-0.5 rounded-[22px] border border-white/50 bg-white/70 p-1.5 text-[12px] text-black shadow-[0_8px_32px_rgba(0,0,0,0.12)] backdrop-blur-xl"
      >
        {item.projects.map((project) => (
          <button
            key={project.id}
            type="button"
            aria-current={activeProject === project.id ? "location" : undefined}
            onClick={() => scrollToTarget(item.id, project.id)}
            className="cursor-pointer rounded-2xl px-4 py-2.5 text-left whitespace-nowrap transition-colors hover:bg-white/65 focus-visible:bg-white aria-[current=location]:bg-white aria-[current=location]:font-bold"
          >
            {project.title}
          </button>
        ))}
      </motion.div>
    ),
  }));

  const activeIndex = Math.max(
    0,
    navItems.findIndex((item) => item.id === activeId)
  );

  return (
    <>
      {/* Signature progressive top blur mask */}
      <div
        className="pointer-events-none fixed top-0 left-0 z-40 h-28 w-full"
        style={{
          backdropFilter: "blur(14px)",
          WebkitBackdropFilter: "blur(14px)",
          maskImage:
            "linear-gradient(to bottom, black 0%, black 28%, rgba(0,0,0,0.85) 50%, rgba(0,0,0,0.45) 72%, rgba(0,0,0,0.12) 88%, transparent 100%)",
          WebkitMaskImage:
            "linear-gradient(to bottom, black 0%, black 28%, rgba(0,0,0,0.85) 50%, rgba(0,0,0,0.45) 72%, rgba(0,0,0,0.12) 88%, transparent 100%)",
        }}
        aria-hidden="true"
      />

      {/* Persistent top navigation bar */}
      <motion.header
        className="fixed top-0 z-[70] w-full"
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] }}
      >
        <div className="relative flex h-20 w-full items-center justify-end px-4 sm:px-6 lg:justify-center lg:px-8">
          {/* Top-left ambient audio toggle */}
          <div className="absolute top-1/2 left-4 -translate-y-1/2 sm:left-6 lg:left-8">
            <AudioToggle theme={isOpen ? "dark" : audioTheme} />
          </div>

          <div className="hidden lg:block">
            <GooeyNav
              items={gooeyItems}
              initialActiveIndex={0}
              activeIndex={activeIndex}
              theme={navTheme}
              size="md"
              frame={false}
              particleCount={15}
              spread={56}
              animationTime={600}
              timeVariance={300}
              gooeyness={0.5}
              wobble={0.5}
              hoverEffect
              onChange={(index) => {
                const target = navItems[index];
                if (!target) return;
                scrollToTarget(target.id, target.targetId);
              }}
            />
          </div>

          {/* Mobile menu toggle */}
          <button
            type="button"
            ref={menuButton}
            aria-controls={isOpen ? "mobile-navigation" : undefined}
            onClick={() => {
              if (!isOpen) {
                jumpToY(window.scrollY);
                setExpanded(activeId === "hero" ? "ux-growth" : activeId);
              }
              setIsOpen(!isOpen);
            }}
            className="focus-ring relative flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-foreground/10 bg-background/60 backdrop-blur-md lg:hidden"
            aria-label={isOpen ? "关闭导航菜单" : "打开导航菜单"}
            aria-expanded={isOpen}
          >
            <span
              className={`absolute h-0.5 w-4 bg-foreground transition-transform duration-300 ${
                isOpen ? "rotate-45" : "-translate-y-1.5"
              }`}
            />
            <span
              className={`absolute h-0.5 w-4 bg-foreground transition-transform duration-300 ${
                isOpen ? "-rotate-45" : "translate-y-1.5"
              }`}
            />
          </button>
        </div>
      </motion.header>

      <AnimatePresence mode="sync">
        {isOpen && (
          <motion.div
            key="mobile-menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            data-lenis-prevent
            className="fixed inset-0 z-[65] overflow-y-auto overscroll-contain bg-background/95 backdrop-blur-xl lg:hidden"
          >
            <nav
              id="mobile-navigation"
              className="mx-auto max-w-xl px-6 pt-24 pb-[max(2rem,env(safe-area-inset-bottom))] sm:px-8"
              aria-label="移动端板块导航"
            >
              {navItems.map((item) => {
                const open = expanded === item.id && !!item.projects;
                const active = activeId === item.id;
                const panelId = `mobile-projects-${item.id}`;
                return (
                  <div key={item.id}>
                    <button
                      type="button"
                      aria-expanded={item.projects ? open : undefined}
                      aria-controls={item.projects ? panelId : undefined}
                      aria-current={active ? "location" : undefined}
                      onClick={() => {
                        if (item.projects) setExpanded(open ? null : item.id);
                        else scrollToTarget(item.id, item.targetId);
                      }}
                      className={`focus-ring flex min-h-14 w-full cursor-pointer items-center justify-between text-left text-2xl font-medium tracking-tight transition-colors sm:min-h-16 sm:text-3xl ${active || open ? "text-foreground" : "text-foreground/65"}`}
                    >
                      {mobileLabels[item.id] ?? item.shortLabel ?? item.label}
                      {item.projects && (
                        <span aria-hidden="true" className="relative mr-1 grid size-5 place-items-center">
                          <span className="absolute h-[1.5px] w-4 rounded-full bg-current" />
                          <span className={`absolute h-[1.5px] w-4 rounded-full bg-current transition-transform duration-200 motion-reduce:transition-none ${open ? "" : "rotate-90"}`} />
                        </span>
                      )}
                    </button>
                    {item.projects && (
                      <div
                        id={panelId}
                        inert={!open}
                        className={`grid transition-[grid-template-rows,opacity] duration-200 ease-out motion-reduce:transition-none ${open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}
                      >
                        <div className="min-h-0 overflow-hidden">
                          <ul className="mb-2 ml-1 border-l border-white/15 pl-3">
                            {item.projects.map((project) => (
                              <li key={project.id}>
                                <button
                                  type="button"
                                  aria-current={activeProject === project.id ? "location" : undefined}
                                  onClick={() => scrollToTarget(item.id, project.id)}
                                  className="focus-ring min-h-11 w-full cursor-pointer rounded-xl px-3 py-2 text-left text-[15px] text-white/75 active:bg-white/10 aria-[current=location]:bg-white aria-[current=location]:font-semibold aria-[current=location]:text-black"
                                >
                                  {mobileLabels[project.id] ?? project.title}
                                </button>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
