import { Heading } from "../Heading/Heading";
import { getMoments } from "@/lib/moments";
import { SOCIAL } from "@/lib/social";

/**
 * Real words of our guests only. Never add an invented review here: ask the
 * guest first, and note where the words were published.
 *
 * The team adds new ones in the admin panel (Guest photos, "Guest feedback").
 * The newest two of those stand before the ones in this list.
 */
const REVIEWS = [
  {
    text: "Our trip was absolutely excellent, and we enjoyed every moment of it! Everything was perfectly arranged, from the hotel accommodation to the driver, vehicle, and overall service.",
    from: "A guest, October 2026",
    href: "https://www.instagram.com/modernworldt/p/De9rm5rDIhs/",
  },
];

const LINK = "text-accent-1 underline";

export async function Testimonials() {
  const added = (await getMoments())
    .filter((moment) => moment.quote && !REVIEWS.some((review) => review.href === moment.instagram))
    .slice(0, 2)
    .map((moment) => ({ text: moment.quote, from: moment.signed || "A guest", href: moment.instagram }));
  const reviews = [...added, ...REVIEWS].slice(0, 3);
  const several = reviews.length > 1;
  return (
    <section className="bg-accent-1-05 layout-pt-lg layout-pb-lg">
      <div className="container text-center">
        <Heading level={2} text="What our guests say" className="text-30 md:text-24" />
        <div className="row justify-center y-gap-30 x-gap-30 mt-10">
          {reviews.map((review) => (
            <figure key={review.text} className={several ? "col-lg-4 col-md-6" : "col-xl-7 col-md-9"}>
              <blockquote className={several ? "text-16 fw-500" : "text-20 md:text-18 fw-500"} style={{ lineHeight: 1.6 }}>“{review.text}”</blockquote>
              <figcaption className="mt-20 text-16">
                {review.from}
                {review.href && <>, <a href={review.href} target="_blank" rel="noopener noreferrer" className={LINK}>shared on our Instagram page</a></>}
              </figcaption>
            </figure>
          ))}
        </div>
        <p className="mt-30 text-16">
          See more of our guests on{" "}
          {SOCIAL.filter((page) => ["Instagram", "Facebook"].includes(page.name)).map((page, i) => (
            <span key={page.name}>{i > 0 && " and "}<a href={page.url} target="_blank" rel="noopener noreferrer" className={LINK}>{page.name}</a></span>
          ))}.
        </p>
      </div>
    </section>
  );
}
