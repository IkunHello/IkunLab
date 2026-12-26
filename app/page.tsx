import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { Hero } from "@/components/hero";
import { PortfolioSection } from "@/components/portfolio-section";
import { ProjectCurveField } from "@/components/project-curve-field";
import { ScrollIndicator } from "@/components/scroll-indicator";
import { SideDotNav } from "@/components/side-dot-nav";
import { PORTFOLIO_CATEGORIES } from "@/lib/portfolio-data";
import type { ReactNode } from "react";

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
