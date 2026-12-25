"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

export function ScrollIndicator(): ReactNode {
  const trackRef = useRef<HTMLDivElement>(null);
  const thumbRef = useRef<HTMLSpanElement>(null);
  const idleTimerRef = useRef<number | null>(null);
  const [overDark, setOverDark] = useState(false);

  useEffect(() => {
    let initialized = false;

    const showTemporarily = () => {
      trackRef.current?.classList.add("is-visible");
      if (idleTimerRef.current !== null) {
        window.clearTimeout(idleTimerRef.current);
      }
      idleTimerRef.current = window.setTimeout(() => {
        trackRef.current?.classList.remove("is-visible");
      }, 1050);
    };

    const updateIndicator = (shouldShow: boolean) => {
      const scrollTop = window.scrollY;
      const scrollHeight = document.documentElement.scrollHeight;
      const clientHeight = window.innerHeight;
      const scrollRange = Math.max(scrollHeight - clientHeight, 1);
      const progress = Math.min(Math.max(scrollTop / scrollRange, 0), 1);

      const track = trackRef.current;
      const thumb = thumbRef.current;
      if (track && thumb) {
        const travel = Math.max(track.clientHeight - thumb.clientHeight, 0);
        thumb.style.setProperty("--scroll-y", `${progress * travel}px`);
      }

      setOverDark(scrollTop >= clientHeight * 0.42);

      if (shouldShow && initialized) {
        showTemporarily();
      }
    };

    const onScroll = () => updateIndicator(true);
    const onWheel = () => showTemporarily();
    const onResize = () => updateIndicator(false);

    updateIndicator(false);
    // Defer enabling auto-show by one frame so initial layout never flashes the indicator
    const initRaf = requestAnimationFrame(() => {
      initialized = true;
    });

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });

    return () => {
      cancelAnimationFrame(initRaf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("resize", onResize);
      if (idleTimerRef.current !== null) {
        window.clearTimeout(idleTimerRef.current);
      }
    };
  }, []);

  return (
    <div
      ref={trackRef}
      aria-hidden="true"
      className={`scroll-indicator${overDark ? " is-dark" : ""}`}
    >
      <span ref={thumbRef} />
    </div>
  );
}
