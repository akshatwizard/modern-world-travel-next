"use client";
import { useEffect, useRef } from "react";

/**
 * A silent video that is downloaded only when it comes on screen, plays while
 * it is visible and pauses when it is not. All other video attributes pass through.
 */
export default function SmartVideo({ src, ...rest }) {
  const ref = useRef(null);
  useEffect(() => {
    const video = ref.current;
    if (!video || !src) return;
    let stoppedByUs = false;
    let userPaused = false;
    const onPause = () => {
      // The visitor pressed pause: do not start it again on the next scroll.
      if (!stoppedByUs && !video.ended) userPaused = true;
      stoppedByUs = false;
    };
    const onPlay = () => { userPaused = false; };
    video.addEventListener("pause", onPause);
    video.addEventListener("play", onPlay);
    const watch = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        if (!video.getAttribute("src")) video.src = src;
        if (!userPaused && !video.ended) video.play().catch(() => {});
      } else if (!video.paused) {
        stoppedByUs = true;
        video.pause();
      }
    }, { threshold: 0.2 });
    watch.observe(video);
    return () => {
      watch.disconnect();
      video.removeEventListener("pause", onPause);
      video.removeEventListener("play", onPlay);
    };
  }, [src]);
  return <video ref={ref} muted playsInline preload="none" {...rest} />;
}
