"use client";

import { useEffect, useRef } from "react";
import { scrollState, damp } from "@/lib/scrollState";

/**
 * Full-bleed video scrubbed by scroll. Reads scrollState.progress
 * (written by the Hero ScrollTrigger) every frame and seeks the video
 * toward it with exponential damping — no React re-renders per tick.
 */
export default function ScrollVideo({ src }: { src: string }) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    let raf = 0;
    let last = performance.now();
    let duration = 0;
    let seeking = false;
    let pendingTime = -1;

    const onMeta = () => {
      duration = video.duration || 0;
    };
    if (video.readyState >= 1) onMeta();
    else video.addEventListener("loadedmetadata", onMeta);

    // iOS/Safari refuse to seek an un-touched video — prime it with a
    // muted play/pause on first interaction opportunity.
    const prime = () => {
      video.play().then(() => video.pause()).catch(() => {});
    };
    prime();

    // Serialize seeks: only issue the next one once the previous lands,
    // otherwise Chrome queues them and playback rubber-bands.
    const onSeeked = () => {
      seeking = false;
      if (pendingTime >= 0) {
        const t = pendingTime;
        pendingTime = -1;
        seeking = true;
        video.currentTime = t;
      }
    };
    video.addEventListener("seeked", onSeeked);

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.1);
      last = now;

      scrollState.smooth = damp(
        scrollState.smooth,
        scrollState.progress,
        8,
        dt
      );

      if (duration > 0) {
        const target = scrollState.smooth * Math.max(duration - 0.05, 0);
        if (Math.abs(target - video.currentTime) > 1 / 60) {
          if (seeking) {
            pendingTime = target;
          } else {
            seeking = true;
            video.currentTime = target;
          }
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      video.removeEventListener("loadedmetadata", onMeta);
      video.removeEventListener("seeked", onSeeked);
    };
  }, []);

  return (
    <video
      ref={videoRef}
      src={src}
      muted
      playsInline
      preload="auto"
      aria-hidden
      className="absolute inset-0 h-full w-full object-cover"
    />
  );
}
