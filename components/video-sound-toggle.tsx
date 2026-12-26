"use client";

import { Volume2, VolumeX } from "lucide-react";
import { useEffect, useState, type RefObject } from "react";

interface VideoSoundToggleProps {
  videoRef: RefObject<HTMLVideoElement | null>;
  preview?: boolean;
}

export function VideoSoundToggle({ videoRef, preview }: VideoSoundToggleProps) {
  const [muted, setMuted] = useState(true);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const sync = () => setMuted(video.muted || video.volume === 0);
    sync();
    video.addEventListener("volumechange", sync);
    return () => video.removeEventListener("volumechange", sync);
  }, [videoRef]);

  const label = muted ? "开启视频声音" : "静音视频";
  const Icon = muted ? VolumeX : Volume2;
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      onClick={() => {
        const video = videoRef.current;
        if (!video) return;
        if (!video.volume) video.volume = 1;
        video.muted = !muted;
      }}
      className={`absolute z-10 grid size-11 cursor-pointer place-items-center rounded-full border border-white/20 bg-black/45 text-white backdrop-blur-md transition-colors hover:bg-white/25 ${preview ? "top-4 right-17 sm:top-6 sm:right-19" : "top-3 right-3 sm:top-5 sm:right-5"}`}
    >
      <Icon size={20} strokeWidth={1.75} aria-hidden="true" />
    </button>
  );
}
