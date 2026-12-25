import { Heading } from "../Heading/Heading";
import { SOCIAL } from "@/lib/social";

/**
 * Real words of our guests only. Never add an invented review here: ask the
 * guest first, and note where the words were published.
 */
const REVIEWS = [
  {
    text: "Our trip was absolutely excellent, and we enjoyed every moment of it! Everything was perfectly arranged, from the hotel accommodation to the driver, vehicle, and overall service.",
    from: "A guest, October 2026",
    href: "https://www.instagram.com/modernworldt/p/De9rm5rDIhs/",
  },
];

export const Testimonials = () => (
  <section className="bg-accent-1-05 layout-pt-lg layout-pb-lg">
    <div className="container">
      <div className="row justify-center text-center">
        <div className="col-xl-7 col-md-9">
          <Heading level={2} text="What our guests say" className="text-30 md:text-24" />
          {REVIEWS.map((review) => (
            <figure key={review.href} className="mt-30">
              <blockquote className="text-20 md:text-18 fw-500" style={{ lineHeight: 1.6 }}>“{review.text}”</blockquote>
              <figcaption className="mt-20 text-16">
                {review.from}, <a href={review.href} target="_blank" rel="noopener noreferrer" className="text-accent-1 underline">shared on our Instagram page</a>
              </figcaption>
            </figure>
          ))}
          <p className="mt-30 text-16">
            See more of our guests on{" "}
            {SOCIAL.filter((page) => ["Instagram", "Facebook"].includes(page.name)).map((page, i) => (
              <span key={page.name}>{i > 0 && " and "}<a href={page.url} target="_blank" rel="noopener noreferrer" className="text-accent-1 underline">{page.name}</a></span>
            ))}.
          </p>
        </div>
      </div>
    </div>
  </section>
);
