import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { Hero } from "@/components/hero";
import { PortfolioSection } from "@/components/portfolio-section";
import { SideDotNav } from "@/components/side-dot-nav";
import { TextReveal } from "@/components/text-reveal";
import { ThemeSwitch } from "@/components/theme-switch";
import { createMetadata } from "@/lib/metadata";
import { PORTFOLIO_CATEGORIES } from "@/lib/portfolio-data";
import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = createMetadata({
  title: "IkunLab — 个人作品集 | UX · AI设计工程 · 独立开发 · 数字孪生 · 3D视觉",
  description:
    "跨界于用户体验与增长、AI设计工程、独立开发与商业化落地、全栈数字孪生及3D美术视觉的精选作品集。",
  path: "/",
});

export default function HomePage(): ReactNode {
  return (
    <>
      <Header />
      <SideDotNav />
      <ThemeSwitch />

      <main id="main-content" className="flex-1">
        {/* 首屏 */}
        <Hero />

        {/* 第二屏：保留原工程渐进模糊出现文字动效 */}
        <section className="relative flex min-h-[68vh] items-center justify-center py-28 md:py-40">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <TextReveal
              text="从洞察到代码与光影，以下是我的精选作品。"
              className="text-3xl leading-snug font-medium tracking-tight text-foreground sm:text-5xl md:text-6xl lg:text-[4rem]"
            />
          </div>
        </section>

        {/* 五大作品集板块：整页自上而下展示 */}
        {PORTFOLIO_CATEGORIES.map((category) => (
          <PortfolioSection key={category.id} category={category} />
        ))}
      </main>

      <Footer />
    </>
  );
}
