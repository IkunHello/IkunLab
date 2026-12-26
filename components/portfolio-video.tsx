"use client";

import { useEffect, useRef, useState } from "react";
import { VOICE_DEMO_SRC } from "@/lib/portfolio-data";
import { VideoSoundToggle } from "./video-sound-toggle";
import { portfolioAspectRatio } from "@/lib/portfolio-ratios";

interface VideoProps {
  src: string;
  alt: string;
  portrait: boolean;
}

function preferSmallVideo() {
  const { connection } = navigator as Navigator & {
    connection?: { saveData?: boolean; effectiveType?: string };
  };
  return Boolean(
    connection?.saveData ||
    ["slow-2g", "2g", "3g"].includes(connection?.effectiveType ?? "") ||
    matchMedia(
      "(prefers-reduced-data: reduce), (max-width: 760px), (pointer: coarse)"
    ).matches
  );
}

export function PortfolioVideo({ src, alt, portrait }: VideoProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const backgroundRef = useRef<HTMLVideoElement>(null);
  const playRef = useRef<() => void>(() => {});
  const [showPlay, setShowPlay] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const background = backgroundRef.current;
    const mobile = preferSmallVideo();
    const singleRendition = src.endsWith(".hd.mp4");
    const source =
      mobile && !portrait && !singleRendition
        ? src.replace(/\.mp4$/, ".mobile.mp4")
        : src;
    const poster = source.replace(/\.[^.]+$/, ".poster.webp");
    let near = false;
    let visible = false;
    let timer = 0;

    const load = () => {
      if (video.hasAttribute("src")) return;
      video.preload = "metadata";
      video.src = source;
    };

    const play = () => {
      load();
      setShowPlay(false);
      video.play().catch((error) => {
        if (error.name === "AbortError") return;
        setShowPlay(true);
      });
      if (background && !mobile) {
        if (!background.hasAttribute("src")) background.src = source;
        background.currentTime = video.currentTime;
        background.play().catch(() => {});
      }
    };
    playRef.current = play;

    const update = () => {
      window.clearTimeout(timer);
      const suspended =
        document.hidden ||
        !!document.querySelector("dialog.media-preview[open]");
      if (suspended || !visible) {
        video.pause();
        background?.pause();
        if (!visible) video.muted = true;
      }
      if (suspended || !near) return;
      if (!video.poster) {
        video.poster = poster;
        if (background) background.poster = poster;
      }

      // Ignore brief intersections during fast scrolling or anchor navigation.
      if (visible) {
        timer = window.setTimeout(play, mobile ? 300 : 150);
      } else if (!mobile && !singleRendition) {
        timer = window.setTimeout(load, 200);
      }
    };

    const proximity = new IntersectionObserver(
      ([entry]) => {
        near = Boolean(entry?.isIntersecting);
        update();
      },
      { rootMargin: mobile ? "160px 0px" : "320px 0px" }
    );
    const viewport = new IntersectionObserver(
      ([entry]) => {
        visible = (entry?.intersectionRatio ?? 0) >= 0.15;
        update();
      },
      { threshold: 0.15 }
    );

    proximity.observe(video);
    viewport.observe(video);
    document.addEventListener("visibilitychange", update);
    document.addEventListener("portfolio-preview-change", update);
    return () => {
      window.clearTimeout(timer);
      proximity.disconnect();
      viewport.disconnect();
      document.removeEventListener("visibilitychange", update);
      document.removeEventListener("portfolio-preview-change", update);
      video.pause();
      background?.pause();
    };
  }, [src, portrait]);

  return (
    <div
      className={
        portrait
          ? "relative flex h-full w-full items-center justify-center overflow-hidden bg-black"
          : "relative w-full"
      }
    >
      {portrait && (
        <video
          ref={backgroundRef}
          loop
          muted
          playsInline
          preload="none"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover blur-2xl brightness-[0.45] saturate-125"
        />
      )}
      <video
        ref={videoRef}
        loop
        muted
        playsInline
        preload="none"
        aria-label={alt}
        onTimeUpdate={
          portrait
            ? (event) => {
                const bg = backgroundRef.current;
                const time = event.currentTarget.currentTime;
                if (bg && !bg.paused && Math.abs(bg.currentTime - time) > 0.15)
                  bg.currentTime = time;
              }
            : undefined
        }
        style={{
          aspectRatio: portrait
            ? "9 / 16"
            : portfolioAspectRatio(src).replace("auto ", ""),
        }}
        className={
          portrait
            ? "relative block h-full w-auto max-w-full object-contain shadow-2xl"
            : "block h-auto w-full"
        }
      />
      {src === VOICE_DEMO_SRC && <VideoSoundToggle videoRef={videoRef} />}
      {showPlay && (
        <button
          type="button"
          aria-label={`播放 ${alt}`}
          onClick={() => playRef.current()}
          className="absolute top-1/2 left-1/2 flex size-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/50 bg-black/60 text-white backdrop-blur-sm"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="size-6 fill-current"
          >
            <path d="M7 4v16l13-8z" />
          </svg>
        </button>
      )}
    </div>
  );
}
