import type Lenis from "lenis";

let lenisInstance: Lenis | null = null;
let fallbackRaf = 0;

export function registerLenis(instance: Lenis | null): void {
  lenisInstance = instance;
}

export function jumpToY(top: number): void {
  cancelAnimationFrame(fallbackRaf);
  if (lenisInstance) {
    lenisInstance.scrollTo(top, { immediate: true });
  } else {
    window.scrollTo({ top, behavior: "instant" });
  }
}

/**
 * Smoothly scrolls to a target Y coordinate in a fixed duration with ease-in-out.
 */
const easeInOutQuart = (t: number): number =>
  t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2;

export function scrollToY(targetY: number, durationSec = 0.95): void {
  const clampedY = Math.max(0, targetY);

  if (lenisInstance) {
    lenisInstance.scrollTo(clampedY, {
      duration: durationSec,
      force: true,
      easing: easeInOutQuart,
    });
    return;
  }

  // Fallback fixed-duration quartic ease-in-out when Lenis is inactive
  cancelAnimationFrame(fallbackRaf);
  const startY = window.scrollY;
  const delta = clampedY - startY;
  if (Math.abs(delta) < 1) return;

  const durationMs = Math.max(150, durationSec * 1000);
  const startTime = performance.now();

  const step = (now: number) => {
    const t = Math.min(1, (now - startTime) / durationMs);
    const eased = easeInOutQuart(t);
    window.scrollTo(0, startY + delta * eased);
    if (t < 1) {
      fallbackRaf = requestAnimationFrame(step);
    }
  };

  fallbackRaf = requestAnimationFrame(step);
}
