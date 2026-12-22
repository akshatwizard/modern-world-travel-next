import Image from "next/image";

/**
 * Photo grid for `gallery_images` from the Drupal API: [{ nid, url, alt }].
 * Renders nothing when there are no images.
 */
export default function ImageGallery({ images, title = "Photo gallery", className = "" }) {
    const list = Array.isArray(images) ? images.filter((img) => img && img.url) : [];
    if (list.length === 0) return null;

    // A large first photo only when the rest fill complete rows of three;
    // otherwise an even grid (two columns for 2 or 4 photos).
    const n = list.length;
    const featured = n >= 3 && n % 3 === 0;
    const mdCols = featured || n % 3 === 0 || n % 2 === 1 ? "md:grid-cols-3" : "md:grid-cols-2";

    return (
        <section className={`image-gallery ${className}`}>
            {title && (
                <h2 className="mb-4 text-2xl font-semibold text-[#004d91]">{title}</h2>
            )}
            <div className={`grid grid-cols-2 gap-2 md:gap-3 ${mdCols}`}>
                {list.map((img, index) => (
                    <figure
                        key={img.nid || img.url}
                        className={`relative m-0 overflow-hidden rounded-2xl bg-gray-100 ${
                            index === 0 && featured ? "col-span-2 row-span-2 aspect-square md:aspect-[3/2]" : "aspect-[3/2]"
                        }`}
                    >
                        <Image
                            src={img.url}
                            alt={img.alt || ""}
                            fill
                            sizes={index === 0 && featured ? "(min-width: 768px) 66vw, 100vw" : "(min-width: 768px) 33vw, 50vw"}
                            className="object-cover transition-transform duration-700 hover:scale-105"
                        />
                    </figure>
                ))}
            </div>
        </section>
    );
}
