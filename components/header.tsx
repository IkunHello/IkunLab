"use client";

import { motion, AnimatePresence } from "motion/react";
import { useEffect, useState, type ReactNode } from "react";
import { PORTFOLIO_CATEGORIES } from "@/lib/portfolio-data";

interface NavItem {
  id: string;
  targetId: string;
  label: string;
  shortLabel?: string;
}

const navItems: NavItem[] = [
  { id: "hero", targetId: "hero", label: "首屏" },
  ...PORTFOLIO_CATEGORIES.map((cat) => ({
    id: cat.id,
    targetId: cat.projects[0]?.id ?? cat.id,
    label: cat.name,
    shortLabel: cat.shortName,
  })),
];

export function Header(): ReactNode {
  const [isOpen, setIsOpen] = useState(false);
  const [activeId, setActiveId] = useState<string>("hero");

  useEffect(() => {
    const handleScroll = () => {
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

      setActiveId(current);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToTarget = (targetId: string) => {
    setIsOpen(false);
    if (targetId === "hero") {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    const el = document.getElementById(targetId);
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY - 104;
    window.scrollTo({ top, behavior: "smooth" });
  };

  return (
    <>
      {/* Signature progressive top blur mask from ai-saas */}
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
        className="fixed top-0 z-50 w-full"
        initial={{ y: -20, opacity: 0, filter: "blur(10px)" }}
        animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
        transition={{ duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] }}
      >
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => scrollToTarget("hero")}
            className="focus-ring flex cursor-pointer items-center gap-2.5 rounded-full border border-foreground/10 bg-background/55 px-3.5 py-1.5 backdrop-blur-md transition-colors hover:bg-background/80"
            aria-label="返回首屏"
          >
            <span className="h-2 w-2 rounded-full bg-accent shadow-[0_0_10px_rgba(99,102,241,0.9)]" />
            <span className="text-sm font-semibold tracking-tight text-foreground">
              IkunLab
            </span>
            <span className="hidden font-mono text-[11px] text-muted-foreground sm:inline">
              PORTFOLIO
            </span>
          </button>

          <nav
            className="hidden items-center gap-1 rounded-full border border-foreground/10 bg-background/55 p-1.5 backdrop-blur-md lg:flex"
            aria-label="作品集板块导航"
          >
            {navItems.map((item) => {
              const isActive = activeId === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => scrollToTarget(item.targetId)}
                  className={`focus-ring relative cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors xl:text-sm ${
                    isActive
                      ? "text-white"
                      : "text-foreground/70 hover:text-foreground"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="top-nav-active-pill"
                      className="absolute inset-0 -z-10 rounded-full bg-accent shadow-[0_0_20px_rgba(99,102,241,0.45)]"
                      transition={{
                        type: "spring",
                        stiffness: 380,
                        damping: 32,
                      }}
                    />
                  )}
                  <span className="xl:hidden">{item.shortLabel ?? item.label}</span>
                  <span className="hidden xl:inline">{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Mobile menu toggle */}
          <button
            type="button"
            onClick={() => setIsOpen((v) => !v)}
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
            className="fixed inset-0 z-40 bg-background/95 backdrop-blur-xl lg:hidden"
          >
            <nav
              className="mx-auto flex h-full max-w-7xl flex-col items-start gap-5 px-6 pt-28"
              aria-label="移动端板块导航"
            >
              {navItems.map((item, index) => {
                const isActive = activeId === item.id;
                return (
                  <motion.button
                    key={item.id}
                    type="button"
                    onClick={() => scrollToTarget(item.targetId)}
                    initial={{ opacity: 0, x: -32, filter: "blur(10px)" }}
                    animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
                    transition={{
                      duration: 0.35,
                      delay: 0.04 + index * 0.06,
                      ease: [0.25, 0.46, 0.45, 0.94],
                    }}
                    className={`focus-ring block cursor-pointer text-left text-3xl font-medium transition-colors sm:text-4xl ${
                      isActive
                        ? "text-accent-light"
                        : "text-foreground/80 hover:text-foreground"
                    }`}
                  >
                    {item.label}
                  </motion.button>
                );
              })}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
