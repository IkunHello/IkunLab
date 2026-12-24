"use client";

import type { ReactNode } from "react";
import { motion } from "motion/react";
import { Layers, Sparkles } from "lucide-react";
import type { PortfolioCategory } from "@/lib/portfolio-data";
import { BilateralBlurReveal } from "./bilateral-blur-reveal";

interface PortfolioSectionProps {
  category: PortfolioCategory;
}

export function PortfolioSection({ category }: PortfolioSectionProps): ReactNode {
  return (
    <section
      id={category.id}
      className="relative scroll-mt-24 border-t border-border/30 py-24 md:py-32"
    >
      {/* Ambient top glow */}
      <div
        className={`pointer-events-none absolute inset-x-0 top-0 h-80 bg-linear-to-b ${category.accentGradient} opacity-70`}
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 xl:pl-16">
        {/* Category Header */}
        <motion.div
          initial={{ opacity: 0, y: 24, filter: "blur(8px)" }}
          whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] }}
          className="mb-16 md:mb-24"
        >
          <div className="mb-4 flex items-center gap-3">
            <span className="inline-flex items-center rounded-full border border-accent/30 bg-accent/10 px-3 py-1 font-mono text-xs font-medium text-accent-light">
              {category.indexLabel} · {category.englishName}
            </span>
            <span className="text-xs text-muted-foreground">
              {category.projects.length} 个精选案例
            </span>
          </div>

          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <h2 className="text-3xl font-medium tracking-tight text-foreground sm:text-4xl md:text-5xl">
              {category.name}
            </h2>
            <p className="max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
              {category.description}
            </p>
          </div>
        </motion.div>

        {/* Projects List */}
        <div className="space-y-28 md:space-y-36">
          {category.projects.map((project, idx) => (
            <article
              key={project.id}
              id={project.id}
              className="scroll-mt-28 space-y-8"
            >
              {/* Project Meta Header */}
              <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                    <span className="font-mono text-accent-light">
                      {category.indexLabel}.{String(idx + 1).padStart(2, "0")}
                    </span>
                    <span>·</span>
                    <span>{project.year}</span>
                    <span>·</span>
                    <span>{project.role}</span>
                    {project.artboardCount && (
                      <>
                        <span>·</span>
                        <span className="inline-flex items-center gap-1">
                          <Layers className="h-3 w-3" />
                          {project.artboardCount} 张画板
                        </span>
                      </>
                    )}
                  </div>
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

              {/* Main Visual with Bilateral Blur-Distortion Entry & Exit */}
              <BilateralBlurReveal
                src={project.image}
                alt={project.title}
                aspectClassName="aspect-[16/10]"
              />

              {/* Project Narrative & Highlights */}
              <div className="grid gap-6 pt-2 md:grid-cols-12">
                <p className="text-sm leading-relaxed text-muted-foreground sm:text-base md:col-span-7">
                  {project.summary}
                </p>
                <ul className="space-y-2 md:col-span-5">
                  {project.highlights.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2 text-sm text-foreground/85"
                    >
                      <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-accent-light" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
