"use client";

import type { ReactNode } from "react";
import { PORTFOLIO_CATEGORIES } from "@/lib/portfolio-data";

export function Footer(): ReactNode {
  const scrollTo = (id: string) => {
    if (id === "hero") {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    const el = document.getElementById(id);
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY - 104;
    window.scrollTo({ top, behavior: "smooth" });
  };

  return (
    <footer className="relative overflow-hidden border-t border-border/30 bg-background px-4 text-foreground sm:px-6 lg:px-8">
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-2/3 opacity-60"
        style={{
          background:
            "linear-gradient(to top, rgba(51,61,167,0.75) 0%, rgba(81,96,195,0.45) 25%, rgba(115,136,223,0.22) 50%, rgba(140,158,230,0.08) 75%, transparent 100%)",
          maskImage:
            "linear-gradient(to top, black 0%, black 25%, transparent 100%)",
          WebkitMaskImage:
            "linear-gradient(to top, black 0%, black 25%, transparent 100%)",
        }}
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-6xl py-16">
        <div className="flex flex-col gap-10 md:flex-row md:items-end md:justify-between">
          <div className="space-y-3">
            <div className="text-xs font-mono tracking-widest text-accent-light">
              IKUNLAB PORTFOLIO
            </div>
            <h2 className="text-2xl font-medium tracking-tight sm:text-3xl">
              感谢浏览，欢迎交流合作与机会
            </h2>
            <p className="max-w-md text-sm text-muted-foreground">
              覆盖用户体验与增长、AI 设计工程、独立开发商业化、全栈数字孪生与 3D 美术视觉。
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {PORTFOLIO_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => scrollTo(cat.projects[0]?.id ?? cat.id)}
                className="focus-ring cursor-pointer rounded-full border border-border/60 bg-background/50 px-3.5 py-1.5 text-xs text-muted-foreground backdrop-blur-sm transition-colors hover:border-accent/50 hover:text-foreground"
              >
                {cat.indexLabel} {cat.shortName}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-border/30 pt-6 sm:flex-row sm:items-center">
          <p className="text-xs text-muted-foreground">
            © {new Date().getFullYear()} IkunLab. All rights reserved.
          </p>
          <button
            type="button"
            onClick={() => scrollTo("hero")}
            className="focus-ring cursor-pointer text-xs text-muted-foreground transition-colors hover:text-foreground"
          >
            返回顶部 ↑
          </button>
        </div>
      </div>
    </footer>
  );
}
