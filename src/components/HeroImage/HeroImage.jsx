import { getImageProps } from "next/image";

const FALLBACK = "/assets/img/hero/1.png";

/**
 * Banner image with a separate desktop and mobile picture.
 *
 * Renders one <picture>, so a phone downloads only the mobile image and a
 * desktop only the desktop one, each resized and converted to WebP/AVIF by
 * Next.js image optimisation. Fills its parent, which must be `relative`
 * and have a height.
 */
export default function HeroImage({
    desktop,
    mobile,
    alt = "",
    desktopSizes = "(min-width: 1024px) 50vw, 100vw",
    mobileSizes = "100vw",
    className = "object-cover",
}) {
    const desktopSrc = desktop || mobile || FALLBACK;
    const mobileSrc = mobile || desktop || FALLBACK;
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
