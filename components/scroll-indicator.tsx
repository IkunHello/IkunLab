"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { jumpToY } from "@/lib/scroll";

export function ScrollIndicator(): ReactNode {
  const trackRef = useRef<HTMLDivElement>(null);
  const thumbRef = useRef<HTMLSpanElement>(null);
  const idleTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const track = trackRef.current;
    const thumb = thumbRef.current;
    if (!track || !thumb) return;

    let drag: { id: number; offset: number } | null = null;
    const range = () =>
      Math.max(document.documentElement.scrollHeight - window.innerHeight, 0);
    const travel = () => Math.max(track.clientHeight - thumb.clientHeight, 0);
    let initialized = false;

    const showTemporarily = () => {
      track.classList.add("is-visible");
      if (idleTimerRef.current !== null) {
        window.clearTimeout(idleTimerRef.current);
      }
      idleTimerRef.current = window.setTimeout(() => {
        track.classList.remove("is-visible");
      }, 1050);
    };

    const updateIndicator = (shouldShow: boolean) => {
      const scrollTop = window.scrollY;
      const clientHeight = window.innerHeight;
      const scrollRange = Math.max(range(), 1);
      const progress = Math.min(Math.max(scrollTop / scrollRange, 0), 1);

      thumb.style.setProperty("--scroll-y", `${progress * travel()}px`);

      track.classList.toggle("is-dark", scrollTop >= clientHeight * 0.42);

      if (shouldShow && initialized) {
        showTemporarily();
      }
    };

    const moveDrag = (event: PointerEvent) => {
      if (!drag || event.pointerId !== drag.id) return;
      const y = event.clientY - track.getBoundingClientRect().top - drag.offset;
      const progress = Math.min(1, Math.max(0, y / Math.max(travel(), 1)));
      jumpToY(progress * range());
      updateIndicator(false);
    };

    const startDrag = (event: PointerEvent) => {
      if (drag || !event.isPrimary || event.button !== 0) return;
      event.preventDefault();
      const rect = thumb.getBoundingClientRect();
      const offset = event.clientY - rect.top;
      drag = {
        id: event.pointerId,
        offset: offset >= 0 && offset <= rect.height ? offset : rect.height / 2,
      };
      track.setPointerCapture(event.pointerId);
      track.classList.add("is-dragging");
      moveDrag(event);
    };

    const endDrag = (event: PointerEvent) => {
      if (drag?.id !== event.pointerId) return;
      drag = null;
      track.classList.remove("is-dragging");
      showTemporarily();
    };

    const onScroll = () => updateIndicator(true);
    const onWheel = () => showTemporarily();
    const onResize = () => updateIndicator(false);

    updateIndicator(false);
    // Defer enabling auto-show by one frame so initial layout never flashes the indicator
    const initRaf = requestAnimationFrame(() => {
      initialized = true;
    });

    track.addEventListener("pointerdown", startDrag);
    track.addEventListener("pointermove", moveDrag);
    track.addEventListener("lostpointercapture", endDrag);
    const observer = new ResizeObserver(onResize);
    observer.observe(document.body);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });

    return () => {
      cancelAnimationFrame(initRaf);
      observer.disconnect();
      track.removeEventListener("pointerdown", startDrag);
      track.removeEventListener("pointermove", moveDrag);
      track.removeEventListener("lostpointercapture", endDrag);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("resize", onResize);
      if (idleTimerRef.current !== null) {
        window.clearTimeout(idleTimerRef.current);
      }
    };
  }, []);

  return (
    <div ref={trackRef} aria-hidden="true" className="scroll-indicator">
      <span ref={thumbRef} />
    </div>
  );
}
