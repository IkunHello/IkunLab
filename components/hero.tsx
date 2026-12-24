"use client";

import { useScroll, useTransform, useSpring, motion } from "motion/react";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import Image from "next/image";
import { useRef, type ReactNode } from "react";
import { FluidCursor } from "./fluid-cursor";
import { PORTFOLIO_CATEGORIES } from "@/lib/portfolio-data";

export function Hero(): ReactNode {
  const sectionRef = useRef<HTMLElement>(null);

  const { scrollY, scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });

  const scaleYRaw = useTransform(scrollYProgress, [0.0, 0.5], [1, 0]);
  const scaleY = useSpring(scaleYRaw, { stiffness: 100, damping: 30 });

  const y = useTransform(scrollY, (value) => value * 0.7);

  const jumpToCategory = (projectId: string) => {
    const el = document.getElementById(projectId);
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY - 104;
    window.scrollTo({ top, behavior: "smooth" });
  };

  return (
    <section id="hero" ref={sectionRef} className="relative min-h-dvh w-full">
      <FluidCursor className="absolute inset-0 -z-5" />

      <motion.div
        className="pointer-events-none absolute inset-0 -z-10 origin-top scale-125 will-change-transform"
        style={{ scaleY, y }}
        aria-hidden="true"
      >
        <Image
          src="/svg/gradient-fade.svg"
          alt=""
          fill
          className="object-cover object-top dark:-scale-y-100"
          priority
        />
        <div className="from-background absolute inset-x-0 bottom-0 h-1/3 bg-linear-to-t to-transparent" />
      </motion.div>

      <div className="mx-auto flex min-h-dvh max-w-5xl flex-col items-start justify-center gap-8 px-4 py-24 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 16, filter: "blur(8px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ duration: 0.55, ease: [0.25, 0.46, 0.45, 0.94] }}
          className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-black/25 px-4 py-1.5 text-xs font-medium text-white/90 backdrop-blur-md"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-indigo-400" />
          <span>UX · AI Design Engineering · Indie Dev · Digital Twin · 3D</span>
        </motion.div>

        <motion.h1
          className="text-background dark:text-background text-4xl leading-[1.12] font-medium tracking-tight sm:text-5xl md:text-6xl lg:text-7xl"
          initial={{ opacity: 0, y: 20, filter: "blur(10px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ duration: 0.65, ease: [0.25, 0.46, 0.45, 0.94] }}
        >
          <span className="block">在体验、AI 与工程之间</span>
          <span className="block">
            构建有生命力的
            <em className="text-background/80 dark:text-background/80 not-italic underline decoration-white/30 underline-offset-8">
              数字作品
            </em>
          </span>
        </motion.h1>

        {/* Glassmorphic 5-Pillar Quick Index */}
        <motion.div
          className="w-full"
          initial={{ opacity: 0, y: 28, filter: "blur(10px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{
            duration: 0.65,
            delay: 0.15,
            ease: [0.25, 0.46, 0.45, 0.94],
          }}
        >
          <div
            className="rounded-3xl border border-white/15 bg-black/35 p-4 backdrop-blur-xl sm:p-5"
            style={{
              boxShadow:
                "0 12px 40px rgba(0, 0, 0, 0.22), 0 4px 16px rgba(99, 102, 241, 0.12)",
            }}
          >
            <div className="mb-3 flex items-center justify-between px-1 text-xs text-white/60">
              <span>五大核心板块 · 点击直达首个作品</span>
              <span className="font-mono">01 — 05</span>
            </div>

            <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
              {PORTFOLIO_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => jumpToCategory(cat.projects[0]?.id ?? cat.id)}
                  className="group focus-ring flex cursor-pointer flex-col justify-between rounded-2xl border border-white/10 bg-white/5 p-3.5 text-left transition-all duration-300 hover:-translate-y-0.5 hover:border-indigo-400/50 hover:bg-white/12"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] text-indigo-300">
                      {cat.indexLabel}
                    </span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-white/40 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white" />
                  </div>
                  <div className="mt-3">
                    <div className="text-sm font-medium text-white">
                      {cat.name}
                    </div>
                    <div className="mt-0.5 text-[11px] text-white/50">
                      {cat.englishName}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </motion.div>
      </div>

      <motion.div
        className="absolute inset-x-0 bottom-10 mx-auto flex max-w-5xl items-center justify-between px-4 sm:px-6 lg:px-8"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          duration: 0.5,
          delay: 0.35,
          ease: [0.25, 0.46, 0.45, 0.94],
        }}
      >
        <p className="text-foreground/60 dark:text-foreground/55 max-w-md text-sm">
          整页自上而下沉浸浏览 · 顶部切换五大板块 · 左侧点位精确定位同板块作品
        </p>

        <ArrowDown
          className="text-foreground/60 dark:text-foreground/55 h-9 w-9 animate-bounce"
          strokeWidth={1.25}
        />
      </motion.div>
    </section>
  );
}
