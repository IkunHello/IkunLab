"use client";

import { useEffect, useRef, type ReactNode } from "react";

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
  const videoRef = useRef<HTMLVideoElement>(null);
  const bgVideoRef = useRef<HTMLVideoElement>(null);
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
          if (videoRef.current) {
            videoRef.current.play().catch(() => {});
          }
          if (bgVideoRef.current) {
            if (videoRef.current) {
              bgVideoRef.current.currentTime = videoRef.current.currentTime;
            }
            bgVideoRef.current.play().catch(() => {});
          }
        } else {
          card.classList.remove("visual-in-view");
          if (videoRef.current) {
            videoRef.current.pause();
          }
          if (bgVideoRef.current) {
            bgVideoRef.current.pause();
          }
        }
      },
      { threshold: 0, rootMargin: "40px 0px" }
    );

    observer.observe(card);
    return () => observer.disconnect();
  }, []);

  const syncBackgroundVideo = () => {
    const fg = videoRef.current;
    const bg = bgVideoRef.current;
    if (!fg || !bg) return;
    if (Math.abs(bg.currentTime - fg.currentTime) > 0.15) {
      bg.currentTime = fg.currentTime;
    }
  };

  return (
    <div ref={cardRef} className="portfolio-curve-card w-full">
      <div
        className={`${isVideo || isAnimatedMedia ? "portfolio-gif-image" : "portfolio-curve-image"} relative w-full overflow-hidden rounded-none ${isPortraitVideo ? aspectClassName : ""}`}
      >
        {isPortraitVideo ? (
          <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-black">
            {/* Blurred ambient background video synced with foreground */}
            <video
              ref={bgVideoRef}
              src={src}
              autoPlay
              loop
              muted
              playsInline
              preload="metadata"
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover blur-2xl brightness-[0.45] saturate-125"
            />
            {/* Centered sharp portrait video */}
            <video
              ref={videoRef}
              src={src}
              autoPlay
              loop
              muted
              playsInline
              preload="metadata"
              aria-label={alt}
              onTimeUpdate={syncBackgroundVideo}
              className="relative z-10 block h-full w-auto max-w-full object-contain shadow-2xl"
            />
          </div>
        ) : isVideo ? (
          <video
            ref={videoRef}
            src={src}
            autoPlay
            loop
            muted
            playsInline
            preload="metadata"
            aria-label={alt}
            onLoadedMetadata={() =>
              window.dispatchEvent(new Event("portfolio-card-reveal"))
            }
            className="block h-auto w-full"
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
            className="block h-auto w-full"
          />
        )}
      </div>
    </div>
  );
}
