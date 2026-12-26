"use client";

import { SmoothScroll } from "@/components/smooth-scroll";
import { ReducedMotionProvider } from "@/lib/motion";
import { ThemeProvider } from "next-themes";
import { useEffect, type ReactNode } from "react";

export function Providers({ children }: { children: ReactNode }): ReactNode {
  useEffect(() => {
    const preventMediaSave = (event: Event) => {
      if (
        event.target instanceof Element &&
        event.target.closest("img, video, canvas, .portfolio-curve-card")
      ) {
        event.preventDefault();
      }
    };

    document.addEventListener("contextmenu", preventMediaSave, true);
    document.addEventListener("dragstart", preventMediaSave, true);
    return () => {
      document.removeEventListener("contextmenu", preventMediaSave, true);
      document.removeEventListener("dragstart", preventMediaSave, true);
    };
  }, []);

  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="dark"
      forcedTheme="dark"
      enableSystem={false}
      disableTransitionOnChange
    >
      <ReducedMotionProvider>
        <SmoothScroll>{children}</SmoothScroll>
      </ReducedMotionProvider>
    </ThemeProvider>
  );
}
