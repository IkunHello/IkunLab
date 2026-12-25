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
    <div ref={cardRef} className="portfolio-curve-card w-full">
      <div
        className={`portfolio-curve-image relative w-full overflow-hidden rounded-2xl ${aspectClassName}`}
      >
        <img
          src={src}
          alt={alt}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover"
        />
      </div>
    </div>
  );
}
