"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";

interface AudioToggleProps {
  theme?: "light" | "dark";
  src?: string;
}

const DEFAULT_BGM_SRC = "/audio/bgm.m4a";
const WAVE_SAMPLES = 24;
const WAVE_START_X = 4;
const WAVE_WIDTH = 16;
const WAVE_CENTER_Y = 12;
const MAX_AMPLITUDE = 4.4;
const TARGET_VOLUME = 0.55;

function buildWavePath(phase: number, amplitude: number): string {
  if (amplitude < 0.05) {
    return `M ${WAVE_START_X} ${WAVE_CENTER_Y} L ${WAVE_START_X + WAVE_WIDTH} ${WAVE_CENTER_Y}`;
  }

  let d = "";
  for (let i = 0; i <= WAVE_SAMPLES; i += 1) {
    const t = i / WAVE_SAMPLES;
    const x = WAVE_START_X + t * WAVE_WIDTH;
    const envelope = 0.72 + 0.28 * Math.sin(t * Math.PI);
    const y =
      WAVE_CENTER_Y +
      Math.sin(t * Math.PI * 2.2 - phase) * amplitude * envelope;
    d += `${i === 0 ? "M" : " L"} ${x.toFixed(2)} ${y.toFixed(2)}`;
  }
  return d;
}

export function AudioToggle({
  theme = "light",
  src = DEFAULT_BGM_SRC,
}: AudioToggleProps): ReactNode {
  const [isPlaying, setIsPlaying] = useState(false);
  const pathRef = useRef<SVGPathElement>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const isPlayingRef = useRef(false);
  const fadeFrameRef = useRef(0);
  const phaseRef = useRef(0);
  const amplitudeRef = useRef(0);

  const fadeAudioTo = useCallback(
    (audio: HTMLAudioElement, targetVol: number, onComplete?: () => void) => {
      cancelAnimationFrame(fadeFrameRef.current);
      const startVol = audio.volume;
      const startTime = performance.now();
      const duration = 360;

      const step = (now: number) => {
        const progress = Math.min(1, (now - startTime) / duration);
        audio.volume = Math.max(
          0,
          Math.min(1, startVol + (targetVol - startVol) * progress)
        );
        if (progress < 1) {
          fadeFrameRef.current = requestAnimationFrame(step);
        } else {
          onComplete?.();
        }
      };

      fadeFrameRef.current = requestAnimationFrame(step);
    },
    []
  );

  // Initialize audio element (muted/paused by default, zero preload traffic)
  useEffect(() => {
    const audio = new Audio(src);
    audio.loop = true;
    audio.preload = "none";
    audio.volume = 0;
    audioRef.current = audio;

    // Capture native volume changes as well as the inline sound button.
    const stopForVideo = (event: Event) => {
      const video = event.target;
      if (!(video instanceof HTMLVideoElement) || video.muted || !video.volume) return;
      cancelAnimationFrame(fadeFrameRef.current);
      audio.pause();
      isPlayingRef.current = false;
      setIsPlaying(false);
    };
    document.addEventListener("volumechange", stopForVideo, true);

    return () => {
      document.removeEventListener("volumechange", stopForVideo, true);
      cancelAnimationFrame(fadeFrameRef.current);
      audio.pause();
      audio.src = "";
      audioRef.current = null;
    };
  }, [src]);

  // Continuous sine-wave flow animation with smooth morph to a flat line when muted
  useEffect(() => {
    isPlayingRef.current = isPlaying;

    let rafId = 0;
    let lastTime = performance.now();

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (reducedMotion) {
      amplitudeRef.current = isPlaying ? MAX_AMPLITUDE : 0;
      if (pathRef.current) {
        pathRef.current.setAttribute(
          "d",
          buildWavePath(0.6, amplitudeRef.current)
        );
      }
      return;
    }

    const animate = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const targetAmp = isPlayingRef.current ? MAX_AMPLITUDE : 0;
      amplitudeRef.current +=
        (targetAmp - amplitudeRef.current) * Math.min(1, dt * 10);

      if (amplitudeRef.current > 0.04) {
        phaseRef.current += dt * 5.2;
      }

      if (pathRef.current) {
        pathRef.current.setAttribute(
          "d",
          buildWavePath(phaseRef.current, amplitudeRef.current)
        );
      }

      if (isPlayingRef.current || amplitudeRef.current > 0.04) {
        rafId = requestAnimationFrame(animate);
      } else {
        amplitudeRef.current = 0;
        if (pathRef.current) {
          pathRef.current.setAttribute("d", buildWavePath(phaseRef.current, 0));
        }
        rafId = 0;
      }
    };

    rafId = requestAnimationFrame(animate);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [isPlaying]);

  const handleToggle = () => {
    const nextPlaying = !isPlaying;
    setIsPlaying(nextPlaying);
    isPlayingRef.current = nextPlaying;

    const audio = audioRef.current;
    if (!audio) return;

    if (nextPlaying) {
      document.querySelectorAll("video").forEach((video) => {
        if (!video.muted) video.muted = true;
      });
      cancelAnimationFrame(fadeFrameRef.current);
      audio.currentTime = 0;
      audio.volume = 0;
      const playPromise = audio.play();
      if (playPromise) {
        playPromise
          .then(() => {
            if (isPlayingRef.current) {
              fadeAudioTo(audio, TARGET_VOLUME);
            } else {
              audio.pause();
            }
          })
          .catch(() => {
            // Ignore autoplay/load interruptions
          });
      }
    } else {
      fadeAudioTo(audio, 0, () => {
        if (!isPlayingRef.current) {
          audio.pause();
          audio.currentTime = 0;
        }
      });
    }
  };

  const isDark = theme === "dark";

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-label={isPlaying ? "关闭背景音乐" : "开启背景音乐"}
      aria-pressed={isPlaying}
      title={isPlaying ? "点击静音" : "点击播放背景音乐"}
      className={`focus-ring group relative flex h-10 w-10 cursor-pointer items-center justify-center rounded-full backdrop-blur-md transition-all duration-300 active:scale-95 sm:h-11 sm:w-11 ${
        isDark
          ? "border border-white/15 bg-white/15 text-white hover:bg-white/25"
          : "border border-black/[0.06] bg-black/[0.07] text-[#111113] hover:bg-black/[0.12]"
      }`}
    >
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        className="h-[22px] w-[22px] overflow-visible"
      >
        <path
          ref={pathRef}
          d={buildWavePath(0, 0)}
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  );
}
