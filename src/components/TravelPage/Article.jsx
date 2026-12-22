import Link from "next/link";
import { dateText } from "@/lib/article";
import { duration, plainText, summary } from "@/lib/content";
import { Cards, Content, LinkRows, Photo, Rich, Section } from "./TravelPage";
import s from "./TravelPage.module.css";

/** Parts shared by blog posts, experiences and tour collections. Server components. */

const SITE = "https://www.modernworldtravel.com";
const bigger = (url) => url?.replace("/imagenodes/th/", "/imagenodes/small/");

export const JsonLd = ({ data }) => (
  <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />
);

/**
 * No "modified" date: Drupal changes it on every save, even when only a link
 * was added, and Google distrusts pages that look updated when they are not.
 */
export function articleData({ type = "Article", title, description, image, path, created }) {
  const publisher = { "@type": "Organization", name: "Modern World Travel", url: SITE };
  return {
    "@context": "https://schema.org",
    "@type": type,
    headline: title,
    ...(description ? { description } : {}),
    ...(image ? { image: [image] } : {}),
    ...(created ? { datePublished: new Date(created * 1000).toISOString() } : {}),
    author: publisher,
    publisher,
    mainEntityOfPage: `${SITE}${path}`,
  };
}

/** Links to the parts of a long page. */
export function Contents({ sections, faq = false }) {
  // Closing words and our own invitation are not something to look up.
  const closing = /^(conclusion|final thoughts|in short|plan (your|a) .*(modern world travel|today))/i;
  const items = [...sections.filter((part) => part.title && !closing.test(part.title)), ...(faq ? [{ id: "questions", title: "Common questions" }] : [])];
  if (items.length < 3) return null;
  return (
    <nav className={s.contents} aria-label="In this guide">
      <h2 className={s.subheading}>In this guide</h2>
      <ul>{items.map((part) => <li key={part.id}><a href={`#${part.id}`}>{part.title}</a></li>)}</ul>
    </nav>
  );
}

const Blocks = ({ blocks }) => (
  <div className={s.blocks}>
    {blocks.map((block, i) => (block.kind === "table" ? <Content key={i} data={block.data} /> : <Rich key={i} html={block.html} />))}
  </div>
);

export function ArticleBody({ content }) {
  return (
    <>
      {content.opening.length > 0 && <section className={s.section}><Blocks blocks={content.opening} /></section>}
      <Contents sections={content.sections} faq={content.faq.length > 0} />
      {content.sections.map((part) => <Section key={part.id} id={part.id} title={part.title}><Blocks blocks={part.blocks} /></Section>)}
      {content.faq.length > 0 && (
        <Section id="questions" title="Common questions">
          <div className={s.faq}>
            {content.faq.map((item, i) => (
              <details key={i} open={i === 0}>
                <summary>{item.q}</summary>
                <Rich html={item.a} />
              </details>
            ))}
          </div>
        </Section>
      )}
    </>
  );
}

/** Tours as wide rows: picture, length, cities and a short text. */
export function TourList({ tours }) {
  return (
    <div className={s.days}>
      {tours.map((tour) => {
        const cities = (tour.cities || []).map((city) => city.replace(/ – .*$/, ""));
        return (
          <article key={tour.url} className={s.day} data-photo="">
            <Link href={`/tour-package/${tour.url}`} tabIndex={-1} aria-hidden="true">
              <Photo src={bigger(tour.image)} alt={tour.alt || tour.title} sizes="(min-width: 640px) 240px, 92vw" />
            </Link>
            <div className={s.dayText}>
              {tour.duration && <p className={s.dayNumber}>{duration(tour.duration)}</p>}
              <h3 className={s.subheading}><Link href={`/tour-package/${tour.url}`}>{plainText(tour.title)}</Link></h3>
              {cities.length > 0 && <p className={s.stops}>{cities.join(" · ")}</p>}
              {tour.text && <p>{tour.text}</p>}
              <div><Link className={s.textLink} href={`/tour-package/${tour.url}`}>See this tour</Link></div>
            </div>
          </article>
        );
      })}
    </div>
  );
}

export const guideCard = (guide) => ({
  href: `/blog/${guide.url}`,
  title: plainText(guide.title),
  image: guide.image,
  text: summary(guide.text ?? guide.blog_intro, 110),
  note: dateText(guide.created),
});

/**
 * The closing sections of a page: the places it is about, then more to read.
 * Lists the admin panel does not send yet are simply left out.
 */
export function Related({ related = {}, name = "", show = ["places", "cities", "guides", "experiences"] }) {
  const { places = [], cities = [], guides = [], experiences = [], collections = [] } = related || {};
  const wants = (part) => show.includes(part);
  return (
    <>
      {wants("places") && places.length > 0 && (
        <Section title="Places in this guide">
          <Cards items={places.map((place) => ({ href: `/destination/${place.city_url}/${place.url}`, title: plainText(place.title), image: bigger(place.image), text: summary(place.text, 110) }))} />
        </Section>
      )}
      {wants("cities") && cities.length > 0 && (
        <Section title={cities.length === 1 ? "The city" : "Cities to visit"}>
          <Cards what="cities" items={cities.map((city) => ({ href: `/city/${city.url}`, title: plainText(city.title), image: bigger(city.image), text: summary(city.text, 110) }))} />
        </Section>
      )}
      {wants("guides") && guides.length > 0 && (
        <Section title={name ? `Travel guides for ${name}` : "More travel guides"}><Cards what="guides" items={guides.map(guideCard)} /></Section>
      )}
      {wants("experiences") && experiences.length > 0 && (
        <Section title="Experiences">
          <LinkRows items={experiences.map((item) => ({ href: `/experience/${item.url}`, title: plainText(item.title), note: item.topic }))} />
        </Section>
      )}
      {wants("collections") && collections.length > 0 && (
        <Section title="More tour collections">
          <LinkRows items={collections.map((item) => ({ href: `/tours-location/${item.url}`, title: plainText(item.title), note: "See the tours" }))} />
        </Section>
      )}
    </>
  );
}

/** The JPEG or PNG a WebP copy was made from ("photo.jpg.webp"). WhatsApp and some other apps cannot show WebP. */
export const originalImage = (url) => String(url).replace(/\.(jpe?g|png)\.webp$/i, ".$1");

/** Search and sharing details (WhatsApp, Facebook) for one page. */
export function pageMetadata({ title, description, path, image, type = "website", created }) {
  return {
    title,
    description,
    alternates: { canonical: `${process.env.NEXT_PUBLIC_SITE_URL || ""}${path}` },
    openGraph: {
      title,
      description,
      url: path,
      siteName: "Modern World Travel",
      type,
      ...(image ? { images: [originalImage(image)] } : {}),
      ...(type === "article" && created ? { publishedTime: new Date(created * 1000).toISOString() } : {}),
    },
  };
}
