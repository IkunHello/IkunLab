"use client";

import type { ReactNode } from "react";
import type { PortfolioCategory } from "@/lib/portfolio-data";
import { PortfolioImageCard } from "./portfolio-image-card";
import { TextReveal } from "./text-reveal";

interface PortfolioSectionProps {
  category: PortfolioCategory;
}

export function PortfolioSection({ category }: PortfolioSectionProps): ReactNode {
  return (
    <section
      id={category.id}
      className="relative scroll-mt-24 pb-24 md:pb-32"
    >
      {/* Chapter Intro: Progressive Blur TextReveal */}
      <div className="relative flex min-h-[60vh] items-center justify-center py-28 md:py-40">
        <div className="mx-auto max-w-6xl px-4 text-center sm:px-6 lg:px-8">
          <TextReveal
            text={category.revealTitle}
            className="text-3xl leading-snug font-medium tracking-tight text-foreground sm:text-5xl md:text-6xl lg:text-[4rem]"
          />
        </div>
      </div>

      <div className="relative mx-auto w-full px-2.5 sm:px-4 md:max-w-[min(1340px,82vw)] md:px-6 lg:px-8 xl:px-12">
        {category.introImage && (
          <div className="mb-28 md:mb-40">
            <PortfolioImageCard
              src={category.introImage}
              alt={`${category.name} — 板块概览`}
              aspectClassName="aspect-[16/9]"
            />
          </div>
        )}

        {/* Projects List */}
        <div className="space-y-36 md:space-y-52">
          {category.projects.map((project) => (
            <article
              key={project.id}
              id={project.id}
              className="scroll-mt-28 space-y-8"
            >
              {/* Project Meta Header */}
              <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
                <div className="space-y-2">
                  <h3 className="text-2xl font-medium tracking-tight text-foreground sm:text-3xl">
                    {project.title}
                  </h3>
                  <p className="text-sm text-muted-foreground sm:text-base">
                    {project.subtitle}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  {project.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-border/60 bg-muted/40 px-3 py-1 text-xs text-foreground/80 backdrop-blur-sm"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              {/* Main Visuals with 3001-style Curve Field + Scale-Up Entrance */}
              <div className="flex flex-col">
                <PortfolioImageCard
                  src={project.image}
                  alt={project.title}
                  aspectClassName={
                    project.aspect === "video"
                      ? "aspect-[16/9]"
                      : "aspect-[16/10]"
                  }
                />

                {project.secondaryImages && project.secondaryImages.length > 0 && (
                  <div className="flex flex-col">
                    {project.secondaryImages.map((imgSrc, imgIdx) => (
                      <PortfolioImageCard
                        key={imgSrc}
                        src={imgSrc}
                        alt={`${project.title} — 画板 ${imgIdx + 2}`}
                        aspectClassName={
                          project.aspect === "video"
                            ? "aspect-[16/9]"
                            : "aspect-[16/10]"
                        }
                      />
                    ))}
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
