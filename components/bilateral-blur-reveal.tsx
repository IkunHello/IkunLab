"use client";

import { useEffect, useRef, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

interface BilateralBlurRevealProps {
  src: string;
  alt: string;
  className?: string;
  aspectClassName?: string;
  tintOverlay?: boolean;
}

/**
 * Preserves the signature bilateral horizontal-to-center blur & distortion effect
 * from ai-saas, enhanced so a single image converges symmetrically from both
 * left and right edges into crystal-clear focus on viewport entry, stays 100%
 * crisp & undistorted throughout the middle reading zone, and smoothly diverges
 * with bilateral blur/distortion only as it exits the viewport.
 */
export function BilateralBlurReveal({
  src,
  alt,
  className = "",
  aspectClassName = "aspect-[16/10]",
  tintOverlay = false,
}: BilateralBlurRevealProps): ReactNode {
  const triggerRef = useRef<HTMLDivElement>(null);
  const leftWingRef = useRef<HTMLDivElement>(null);
  const rightWingRef = useRef<HTMLDivElement>(null);
  const crispLayerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const trigger = triggerRef.current;
    const leftWing = leftWingRef.current;
    const rightWing = rightWingRef.current;
    const crispLayer = crispLayerRef.current;

    if (!trigger || !leftWing || !rightWing || !crispLayer) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReducedMotion) {
      gsap.set([leftWing, rightWing], { opacity: 0 });
      gsap.set(crispLayer, { opacity: 1, filter: "blur(0px)" });
      return;
    }

    const ctx = gsap.context(() => {
      // Initial distorted bilateral state (before entering from bottom)
      gsap.set(leftWing, {
        transformOrigin: "0% 50%",
        xPercent: -26,
        scaleX: 2.1,
        scaleY: 0.7,
        filter: "blur(14px)",
        opacity: 0.15,
      });

      gsap.set(rightWing, {
        transformOrigin: "100% 50%",
        xPercent: 26,
        scaleX: 2.1,
        scaleY: 0.7,
        filter: "blur(14px)",
        opacity: 0.15,
      });

      gsap.set(crispLayer, {
        opacity: 0,
      });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger,
          start: "top 96%",
          end: "bottom 4%",
          scrub: 0.55,
        },
      });

      // Phase 1 (0 -> 0.24): Bilateral convergence from left & right into sharp center
      tl.to(
        leftWing,
        {
          xPercent: 0,
          scaleX: 1,
          scaleY: 1,
          filter: "blur(0px)",
          opacity: 1,
          duration: 0.24,
          ease: "power2.out",
        },
        0
      )
        .to(
          rightWing,
          {
            xPercent: 0,
            scaleX: 1,
            scaleY: 1,
            filter: "blur(0px)",
            opacity: 1,
            duration: 0.24,
            ease: "power2.out",
          },
          0
        )
        // Crossfade to unified seamless crisp layer right before reading zone
        .to(
          crispLayer,
          {
            opacity: 1,
            duration: 0.04,
            ease: "none",
          },
          0.22
        )
        .to(
          [leftWing, rightWing],
          {
            opacity: 0,
            duration: 0.04,
            ease: "none",
          },
          0.23
        )
        // Phase 2 (0.26 -> 0.74): 100% crisp, still, undistorted reading zone
        .to(
          crispLayer,
          {
            opacity: 1,
            duration: 0.48,
            ease: "none",
          },
          0.26
        )
        // Phase 3 (0.74 -> 1.0): Bilateral divergence & blur on exit
        .to(
          [leftWing, rightWing],
          {
            opacity: 1,
            duration: 0.04,
            ease: "none",
          },
          0.73
        )
        .to(
          crispLayer,
          {
            opacity: 0,
            duration: 0.04,
            ease: "none",
          },
          0.74
        )
        .to(
          leftWing,
          {
            xPercent: -24,
            scaleX: 2.0,
            scaleY: 0.74,
            filter: "blur(14px)",
            opacity: 0.15,
            duration: 0.24,
            ease: "power2.in",
          },
          0.76
        )
        .to(
          rightWing,
          {
            xPercent: 24,
            scaleX: 2.0,
            scaleY: 0.74,
            filter: "blur(14px)",
            opacity: 0.15,
            duration: 0.24,
            ease: "power2.in",
          },
          0.76
        );
    }, triggerRef);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={triggerRef} className={`relative w-full ${className}`}>
      <div
        className={`relative w-full overflow-hidden rounded-2xl border border-border/40 bg-muted/20 shadow-[0_24px_80px_-24px_rgba(0,0,0,0.55)] ${aspectClassName}`}
      >
        {/* Left bilateral wing */}
        <div
          ref={leftWingRef}
          className="pointer-events-none absolute inset-0 will-change-[transform,filter,opacity]"
          style={{ clipPath: "inset(0 49.5% 0 0)" }}
          aria-hidden="true"
        >
          <div
            className="h-full w-full bg-cover bg-center"
            style={{ backgroundImage: `url(${src})` }}
          />
          {tintOverlay && (
            <div
              className="pointer-events-none absolute inset-0 opacity-35 mix-blend-color"
              style={{
                background:
                  "linear-gradient(135deg, #333DA7 0%, #7388DF 100%)",
              }}
            />
          )}
        </div>

        {/* Right bilateral wing */}
        <div
          ref={rightWingRef}
          className="pointer-events-none absolute inset-0 will-change-[transform,filter,opacity]"
          style={{ clipPath: "inset(0 0 0 49.5%)" }}
          aria-hidden="true"
        >
          <div
            className="h-full w-full bg-cover bg-center"
            style={{ backgroundImage: `url(${src})` }}
          />
          {tintOverlay && (
            <div
              className="pointer-events-none absolute inset-0 opacity-35 mix-blend-color"
              style={{
                background:
                  "linear-gradient(135deg, #333DA7 0%, #7388DF 100%)",
              }}
            />
          )}
        </div>

        {/* Unified razor-sharp reading layer (active throughout center of viewport) */}
        <div ref={crispLayerRef} className="absolute inset-0">
          <div
            className="h-full w-full bg-cover bg-center transition-transform duration-700 ease-out hover:scale-[1.015]"
            style={{ backgroundImage: `url(${src})` }}
            role="img"
            aria-label={alt}
          />
          {tintOverlay && (
            <div
              className="pointer-events-none absolute inset-0 opacity-20 mix-blend-color"
              style={{
                background:
                  "linear-gradient(135deg, #333DA7 0%, #7388DF 100%)",
              }}
              aria-hidden="true"
            />
          )}
        </div>
      </div>
    </div>
  );
}
