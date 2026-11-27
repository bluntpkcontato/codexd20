"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

type OptimizedLoopVideoProps = {
  src: string;
  poster?: string;
  className?: string;
  videoClassName?: string;
  label?: string;
};

export function OptimizedLoopVideo({
  src,
  poster,
  className,
  videoClassName,
  label,
}: OptimizedLoopVideoProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let isVisible = false;

    const syncPlayback = () => {
      const canPlay = isVisible && !document.hidden && !reducedMotion.matches;
      if (canPlay) {
        video.play().catch(() => undefined);
      } else {
        video.pause();
      }
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
        syncPlayback();
      },
      { threshold: 0.12 },
    );

    observer.observe(video);
    document.addEventListener("visibilitychange", syncPlayback);
    reducedMotion.addEventListener("change", syncPlayback);

    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", syncPlayback);
      reducedMotion.removeEventListener("change", syncPlayback);
    };
  }, [src]);

  return (
    <div className={cn("overflow-hidden bg-black", className)}>
      <video
        ref={videoRef}
        loop
        muted
        playsInline
        preload="metadata"
        poster={poster}
        aria-label={label}
        aria-hidden={label ? undefined : true}
        data-ambient-loop
        className={cn("h-full w-full object-cover", videoClassName)}
      >
        <source src={src} type="video/mp4" />
      </video>
    </div>
  );
}
