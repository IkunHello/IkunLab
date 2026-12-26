"use client";

import { useScroll, useTransform, useSpring, motion } from "motion/react";
import { useRef, type ReactNode } from "react";
import { PhysicsHero } from "./physics-hero";
import { PORTFOLIO_CATEGORIES } from "@/lib/portfolio-data";
import { scrollToY } from "@/lib/scroll";

export function Hero(): ReactNode {
  const sectionRef = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });

  const fgYRaw = useTransform(scrollYProgress, [0, 0.72], ["100%", "-85%"]);
  const fgY = useSpring(fgYRaw, { stiffness: 120, damping: 28 });
  const fgOpacity = useTransform(scrollYProgress, [0, 0.04], [0, 1]);

  const scrollToWork = () => {
    const targetId = PORTFOLIO_CATEGORIES[0]?.id ?? "ux-growth";
    const el = document.getElementById(targetId);
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY - 64;
    scrollToY(top, 0.95);
  };

  return (
    <section
      id="hero"
      ref={sectionRef}
      className="relative h-dvh min-h-dvh w-full overflow-hidden"
    >
      {/* Layer 1 (Back): Soft neutral light-gray backdrop */}
      <div
        className="pointer-events-none absolute inset-0 z-0 bg-[#f3f3f5]"
        aria-hidden="true"
      />

      {/* Layer 2 (Middle): Full-screen interactive 3D dolls gathered at the bottom */}
      <PhysicsHero className="z-[5]" />

      {/* Layer 3 (Color-control veil): #F3F3F5 80% at top -> 20% at bottom */}
      <div
        className="pointer-events-none absolute inset-0 z-[8]"
        style={{
          background:
            "linear-gradient(to bottom, rgba(243, 243, 245, 0.8) 0%, rgba(243, 243, 245, 0.2) 100%)",
        }}
        aria-hidden="true"
      />

      {/* Layer 4 (Scroll Transition): Pure neutral monochrome dark veil, hidden at top and rising on scroll */}
      <motion.div
        className="pointer-events-none absolute inset-0 z-10 will-change-transform"
        style={{ y: fgY, opacity: fgOpacity }}
        aria-hidden="true"
      >
        <div
          className="h-full w-full"
          style={{
            background:
              "linear-gradient(to bottom, rgba(10,10,10,0) 0%, rgba(10,10,10,0.45) 35%, rgba(10,10,10,0.92) 72%, var(--background) 96%)",
          }}
        />
        {/* Solid curtain attached below so 3D dolls never peek out underneath while rising */}
        <div className="bg-background absolute inset-x-0 top-[99%] h-[120vh]" />
      </motion.div>

      {/* Layer 5 (Top): Centered upper-half hero typography & CTA */}
      <div className="pointer-events-none relative z-20 mx-auto flex h-full max-w-4xl flex-col items-center px-4 pt-[26vh] text-center sm:px-6">
        <motion.h1
          className="text-4xl font-semibold tracking-tight text-[#18181b] sm:text-5xl md:text-[3.5rem]"
          initial={{ opacity: 0, y: 18, filter: "blur(8px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] }}
        >
          Hi，I&apos;m Ikun
        </motion.h1>

        <motion.p
          className="mt-4 text-[13px] leading-relaxed tracking-[0.02em] text-[#18181b]/70 sm:text-sm sm:tracking-[0.04em] md:text-[15px]"
          initial={{ opacity: 0, y: 14, filter: "blur(6px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{
            duration: 0.6,
            delay: 0.1,
            ease: [0.25, 0.46, 0.45, 0.94],
          }}
        >
          <span className="block text-[clamp(12px,3.6vw,14px)] font-medium text-[#18181b]/90 md:text-[15px]">
            AI设计工程师 · 体验设计师 · 远古时期独立开发者.
          </span>
          <span className="mt-1.5 block">
            具备从产品定义、体验设计<br className="sm:hidden" />
            到独立开发与商业化的完整能力与经验。
          </span>
        </motion.p>

        <motion.div
          className="pointer-events-auto mt-9"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: 0.55,
            delay: 0.2,
            ease: [0.25, 0.46, 0.45, 0.94],
          }}
        >
          <button
            type="button"
            onClick={scrollToWork}
            className="focus-ring inline-flex h-11 min-w-[144px] cursor-pointer items-center justify-center rounded-full bg-[#111113] px-8 text-sm font-medium text-white shadow-[0_8px_24px_rgba(0,0,0,0.16)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-black active:translate-y-0"
          >
            查看作品
          </button>
        </motion.div>
      </div>
    </section>
  );
}
