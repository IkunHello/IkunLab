"use client";

import { VOICE_DEMO_SRC } from "@/lib/portfolio-data";
import { VideoSoundToggle } from "./video-sound-toggle";
import { jumpToY } from "@/lib/scroll";
import { X } from "lucide-react";
import { useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

interface PreviewProps {
  src: string;
  alt: string;
  inlineVideo: HTMLVideoElement | null;
  onDismiss: () => void;
}

export function MediaPreview({
  src,
  alt,
  inlineVideo,
  onDismiss,
}: PreviewProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const playerRef = useRef<HTMLVideoElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const [zoomed, setZoomed] = useState(false);

  useLayoutEffect(() => {
    const area = viewport.current;
    if (zoomed && area) {
      area.scrollLeft = (area.scrollWidth - area.clientWidth) / 2;
      area.scrollTop = (area.scrollHeight - area.clientHeight) / 2;
    }
  }, [zoomed]);

  useLayoutEffect(() => {
    const dialog = dialogRef.current!;
    const player = playerRef.current;
    jumpToY(window.scrollY);
    dialog.showModal();
    document.dispatchEvent(new Event("portfolio-preview-change"));
    if (player && inlineVideo) {
      player.muted = inlineVideo.muted;
      player.volume = inlineVideo.volume;
      player.currentTime = inlineVideo.currentTime;
      player.play().catch(() => {
        // Native controls remain available if autoplay is blocked.
      });
    }
    return () => {
      if (player && inlineVideo) {
        player.pause();
        inlineVideo.muted = player.muted;
        inlineVideo.volume = player.volume;
        if (player.readyState >= 1 && inlineVideo.readyState >= 1) {
          inlineVideo.currentTime = player.currentTime;
        }
      }
      dialog.close();
      document.dispatchEvent(new Event("portfolio-preview-change"));
    };
  }, [inlineVideo]);

  return createPortal(
    <dialog
      ref={dialogRef}
      aria-label={alt}
      data-lenis-prevent
      className="media-preview fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none overflow-hidden border-0 bg-transparent p-0 text-white backdrop:bg-black/75 backdrop:backdrop-blur-xl"
      onCancel={(event) => {
        event.preventDefault();
        onDismiss();
      }}
    >
      <button
        type="button"
        aria-label="关闭预览"
        onClick={onDismiss}
        className="absolute top-4 right-4 z-10 grid size-11 cursor-pointer place-items-center rounded-full border border-white/20 bg-black/45 backdrop-blur-md transition-colors hover:bg-white/25 sm:top-6 sm:right-6"
      >
        <X size={22} strokeWidth={1.75} />
      </button>
      {src === VOICE_DEMO_SRC && <VideoSoundToggle videoRef={playerRef} preview />}
      <div
        ref={viewport}
        className="flex h-full w-full overflow-auto overscroll-contain"
        onClick={(event) => {
          if (event.target === event.currentTarget) onDismiss();
        }}
      >
        {inlineVideo ? (
          <video
            ref={playerRef}
            src={src}
            poster={inlineVideo.poster}
            aria-label={alt}
            muted
            playsInline
            controls
            controlsList="nodownload"
            className="m-auto max-h-[92dvh] w-auto max-w-[96vw] shrink-0 object-contain shadow-2xl sm:max-w-[92vw]"
            style={{ aspectRatio: inlineVideo.style.aspectRatio }}
          />
        ) : (
          <button
            type="button"
            className={`m-auto block shrink-0 ${zoomed ? "cursor-zoom-out" : "cursor-zoom-in"}`}
            aria-label={zoomed ? "适应屏幕" : "放大图片"}
            onClick={() => setZoomed(!zoomed)}
          >
            <img
              src={src}
              alt={alt}
              draggable={false}
              onLoad={({ currentTarget: image }) => {
                const ratio = image.naturalWidth / image.naturalHeight;
                image.style.setProperty("--fit-width", `${92 * ratio}dvh`);
              }}
              className={
                zoomed
                  ? "block w-[max(180vw,1440px)] max-w-none"
                  : "block w-[min(96vw,var(--fit-width))] max-w-none shadow-2xl"
              }
            />
          </button>
        )}
      </div>
    </dialog>,
    document.body
  );
}
