"use client";

import { MediaPreview } from "./media-preview";
import { PortfolioVideo } from "./portfolio-video";
import { portfolioAspectRatio } from "@/lib/portfolio-ratios";
import { useEffect, useRef, useState, type ReactNode } from "react";

interface PortfolioImageCardProps {
  src: string;
  alt: string;
  aspectClassName?: string;
}

export function PortfolioImageCard({
  src,
  alt,
  aspectClassName = "aspect-[16/10]",
}: PortfolioImageCardProps): ReactNode {
  const cardRef = useRef<HTMLDivElement>(null);
  const [preview, setPreview] = useState<{
    video: HTMLVideoElement | null;
  } | null>(null);
  const openPreview = () =>
    setPreview({
      video:
        cardRef.current?.querySelector<HTMLVideoElement>("video[aria-label]") ??
        null,
    });
  const lastTap = useRef<{ time: number; x: number; y: number } | null>(null);
  const isVideo = /\.(mp4|webm|mov)(\?.*)?$/i.test(src);
  const isPortraitVideo = /\.portrait\.(mp4|webm|mov)(\?.*)?$/i.test(src);
  const isAnimatedMedia = /\.(gif|anim\.webp)(\?.*)?$/i.test(src);

  useEffect(() => {
    const card = cardRef.current;
    if (!card) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return;
        if (entry.isIntersecting) {
          card.classList.add("in-view", "visual-in-view");
          window.dispatchEvent(new Event("portfolio-card-reveal"));
        } else {
          card.classList.remove("visual-in-view");
        }
      },
      { threshold: 0, rootMargin: "40px 0px" }
    );

    observer.observe(card);
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <div
        ref={cardRef}
        className="portfolio-curve-card relative w-full cursor-zoom-in touch-manipulation select-none"
        title="双击查看高清预览"
        onDoubleClick={(event) => {
          if (!(event.target as Element).closest("button")) openPreview();
        }}
        onClick={(event) => {
          if ((event.target as Element).closest("button")) return;
          const { timeStamp: time, clientX: x, clientY: y } = event;
          const previous = lastTap.current;
          if (
            previous &&
            time - previous.time < 350 &&
            Math.hypot(x - previous.x, y - previous.y) < 32
          ) {
            lastTap.current = null;
            openPreview();
          } else {
            lastTap.current = { time, x, y };
          }
        }}
      >
        <div
          className={`${isVideo || isAnimatedMedia ? "portfolio-gif-image" : "portfolio-curve-image"} relative w-full overflow-hidden rounded-none ${isPortraitVideo ? aspectClassName : ""}`}
        >
          {isVideo ? (
            <PortfolioVideo
              key={src}
              src={src}
              alt={alt}
              portrait={isPortraitVideo}
            />
          ) : (
            <img
              src={src}
              alt={alt}
              loading="lazy"
              decoding="async"
              onLoad={() =>
                window.dispatchEvent(new Event("portfolio-card-reveal"))
              }
              style={{ aspectRatio: portfolioAspectRatio(src) }}
              className="block h-auto w-full"
            />
          )}
        </div>
        <button
          type="button"
          aria-label={`高清预览 ${alt}`}
          aria-haspopup="dialog"
          className="sr-only focus-visible:not-sr-only focus-visible:absolute focus-visible:top-4 focus-visible:right-4 focus-visible:rounded-full focus-visible:bg-black/80 focus-visible:px-4 focus-visible:py-2 focus-visible:text-white"
          onClick={openPreview}
        >
          高清预览
        </button>
      </div>
      {preview && (
        <MediaPreview
          src={src}
          alt={alt}
          inlineVideo={preview.video}
          onDismiss={() => setPreview(null)}
        />
      )}
    </>
  );
}
