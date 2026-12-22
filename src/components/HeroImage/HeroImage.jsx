import { getImageProps } from "next/image";

const usable = (src) => (typeof src === "string" && src.trim() ? src : null);

/**
 * Banner image with a separate desktop and mobile picture.
 *
 * Renders one <picture>, so a phone downloads only the mobile image and a
 * desktop only the desktop one, each resized and converted to WebP/AVIF by
 * Next.js image optimisation. Fills its parent, which must be `relative`
 * and have a height. With no picture at all it shows a plain brand panel
 * with `label` (the place or tour name), never a photo of somewhere else.
 */
export default function HeroImage({
    desktop,
    mobile,
    alt = "",
    desktopSizes = "(min-width: 1024px) 50vw, 100vw",
    mobileSizes = "100vw",
    className = "object-cover",
    label = "",
}) {
    const desktopSrc = usable(desktop) || usable(mobile);
    const mobileSrc = usable(mobile) || desktopSrc;
    if (!desktopSrc) {
        return (
            <div
                aria-hidden="true"
                className="absolute inset-0 flex items-center justify-center bg-[#004d91] p-6 text-center text-2xl font-semibold leading-snug text-white md:text-3xl"
            >
                {label}
            </div>
        );
    }
    const common = { alt, fill: true, loading: "eager", fetchPriority: "high" };

    const {
        props: { srcSet: desktopSrcSet, sizes: desktopSizesAttr },
    } = getImageProps({ ...common, src: desktopSrc, sizes: desktopSizes });
    const { props: mobileProps } = getImageProps({ ...common, src: mobileSrc, sizes: mobileSizes });

    return (
        <picture>
            <source media="(min-width: 768px)" srcSet={desktopSrcSet} sizes={desktopSizesAttr} />
            <img {...mobileProps} alt={alt} className={className} />
        </picture>
    );
}
