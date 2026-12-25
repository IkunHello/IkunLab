import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { Hero } from "@/components/hero";
import { PortfolioSection } from "@/components/portfolio-section";
import { ProjectCurveField } from "@/components/project-curve-field";
import { ScrollIndicator } from "@/components/scroll-indicator";
import { SideDotNav } from "@/components/side-dot-nav";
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
      <ProjectCurveField />
      <ScrollIndicator />
      <SideDotNav />

      <main id="main-content" className="flex-1">
        {/* 首屏 */}
        <Hero />

        {/* 五大作品集板块：整页自上而下展示（每板块开头含渐进模糊文字动效） */}
        {PORTFOLIO_CATEGORIES.map((category) => (
          <PortfolioSection key={category.id} category={category} />
        ))}
      </main>

      <Footer />
    </>
  );
}
