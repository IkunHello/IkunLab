"use client";

import { useEffect, useState, type ReactNode } from "react";
import { motion, AnimatePresence } from "motion/react";
import { PORTFOLIO_CATEGORIES } from "@/lib/portfolio-data";

export function SideDotNav(): ReactNode {
  const [activeCategoryId, setActiveCategoryId] = useState<string | null>(null);
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);

  useEffect(() => {
    const handleScroll = () => {
      const viewportCenter = window.innerHeight * 0.42;

      let currentCatId: string | null = null;
      let currentProjId: string | null = null;

      for (const category of PORTFOLIO_CATEGORIES) {
        const catEl = document.getElementById(category.id);
        if (!catEl) continue;
        const rect = catEl.getBoundingClientRect();
        if (rect.top <= viewportCenter && rect.bottom >= 120) {
          currentCatId = category.id;

          // Find closest project inside this category
          let bestDist = Number.POSITIVE_INFINITY;
          for (const project of category.projects) {
            const projEl = document.getElementById(project.id);
            if (!projEl) continue;
            const pRect = projEl.getBoundingClientRect();
            const pCenter = pRect.top + pRect.height * 0.35;
            const dist = Math.abs(pCenter - viewportCenter);
            if (dist < bestDist) {
              bestDist = dist;
              currentProjId = project.id;
            }
          }
          break;
        }
      }

      setActiveCategoryId(currentCatId);
      setActiveProjectId(currentProjId);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
    };
  }, []);

  const activeCategory = PORTFOLIO_CATEGORIES.find(
    (cat) => cat.id === activeCategoryId
  );

  const scrollToProject = (projectId: string) => {
    const el = document.getElementById(projectId);
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY - 110;
    window.scrollTo({ top, behavior: "smooth" });
  };

  return (
    <AnimatePresence>
      {activeCategory && (
        <motion.aside
          key={activeCategory.id}
          initial={{ opacity: 0, x: -16, filter: "blur(8px)" }}
          animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
          exit={{ opacity: 0, x: -16, filter: "blur(8px)" }}
          transition={{ duration: 0.35, ease: [0.25, 0.46, 0.45, 0.94] }}
          className="fixed top-1/2 left-4 z-40 hidden -translate-y-1/2 flex-col items-start gap-3 xl:flex 2xl:left-7"
          aria-label={`${activeCategory.name} 作品快速导航`}
        >
          <div className="rounded-2xl border border-foreground/10 bg-background/60 px-2.5 py-3.5 backdrop-blur-md">
            <div className="mb-3 flex flex-col items-center gap-0.5 border-b border-foreground/10 pb-2.5">
              <span className="font-mono text-[10px] tracking-widest text-accent-light">
                {activeCategory.indexLabel}
              </span>
              <span className="max-w-10 text-center text-[10px] leading-tight text-muted-foreground">
                {activeCategory.shortName}
              </span>
            </div>

            <ul className="flex flex-col items-center gap-3">
              {activeCategory.projects.map((project, idx) => {
                const isActive = activeProjectId === project.id;
                return (
                  <li key={project.id} className="group relative flex items-center">
                    <button
                      type="button"
                      onClick={() => scrollToProject(project.id)}
                      className="focus-ring flex h-6 w-6 cursor-pointer items-center justify-center rounded-full"
                      aria-label={`跳转到 ${project.title}`}
                      aria-current={isActive ? "true" : undefined}
                    >
                      <span
                        className={`block rounded-full transition-all duration-300 ${
                          isActive
                            ? "h-5 w-1.5 bg-accent shadow-[0_0_12px_rgba(99,102,241,0.8)]"
                            : "h-2 w-2 bg-foreground/25 group-hover:scale-125 group-hover:bg-foreground/60"
                        }`}
                      />
                    </button>

                    {/* Hover tooltip */}
                    <div className="pointer-events-none absolute left-9 whitespace-nowrap rounded-lg border border-foreground/10 bg-background/85 px-3 py-1.5 text-xs text-foreground opacity-0 shadow-lg backdrop-blur-md transition-all duration-200 group-hover:translate-x-1 group-hover:opacity-100">
                      <span className="mr-1.5 font-mono text-[10px] text-accent-light">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      {project.title}
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
