"use client";
import { useEffect } from "react";

/** Loads the picture viewer only when its section comes near the screen. */
export function useLightbox(section, options) {
  useEffect(() => {
    const element = section.current;
    if (!element) return;
    let viewer;
    let gone = false;
    const watch = new IntersectionObserver(async ([entry]) => {
      if (!entry.isIntersecting) return;
      watch.disconnect();
      const [{ Fancybox }] = await Promise.all([import("@fancyapps/ui"), import("@fancyapps/ui/dist/fancybox/fancybox.css")]);
      if (gone) return;
      viewer = Fancybox;
      Fancybox.bind(element, "[data-fancybox]", options);
    }, { rootMargin: "600px 0px" });
    watch.observe(element);
    return () => {
      gone = true;
      watch.disconnect();
      if (viewer) {
        viewer.unbind(element);
        viewer.close();
      }
    };
  }, [section, options]);
}

export const VIEWER_OPTIONS = {
  Thumbs: { autoStart: true },
  Toolbar: {
    display: {
      left: ["infobar"],
      middle: ["zoomIn", "zoomOut", "toggle1to1", "rotateCCW", "rotateCW", "flipX", "flipY"],
      right: ["slideshow", "fullscreen", "close"],
    },
  },
};
