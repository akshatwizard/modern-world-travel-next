"use client";
import Image from "next/image";

const FALLBACK = "/assets/modern-img/varanasi-sarnath.jpg";

/**
 * A picture from the admin panel at the size the visitor's screen needs, in
 * WebP, loaded only when it comes near the screen. Shows a stand-in when the
 * file is missing.
 */
export default function SmartImage({ src, alt = "", width = 700, height = 525, fallback = FALLBACK, ...rest }) {
  return (
    <Image
      src={src || fallback}
      alt={alt}
      width={width}
      height={height}
      // Below the first screen: never ahead of the main picture and the text.
      fetchPriority="low"
      quality={62}
      onError={(event) => {
        const image = event.currentTarget;
        if (image.dataset.failed) return;
        image.dataset.failed = "1";
        image.srcset = "";
        image.src = fallback;
      }}
      {...rest}
    />
  );
}
