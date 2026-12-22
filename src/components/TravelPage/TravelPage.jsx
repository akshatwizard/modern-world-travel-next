import Image from "next/image";
import Link from "next/link";
import HeroImage from "@/components/HeroImage/HeroImage";
import { splitText } from "@/lib/content";
import EnquiryForm from "./EnquiryForm";
import s from "./TravelPage.module.css";

/**
 * Building blocks for package, day, city and destination pages.
 * Server components: only the enquiry form runs in the browser.
 */

export const PHONE = "+91 98399 01531";
export const PHONE_LINK = "tel:+919839901531";

const Tick = () => (
  <svg aria-hidden="true" width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.2">
    <path d="M4 10.5l4 4 8-9" />
  </svg>
);

/** Structured data, so Google can show the page's place in the site. */
function CrumbData({ crumbs, title }) {
  const site = "https://www.modernworldtravel.com";
  const items = [...crumbs, { name: title }].map((crumb, i) => ({
    "@type": "ListItem", position: i + 1, name: crumb.name, ...(crumb.href ? { item: site + crumb.href } : {}),
  }));
  const json = JSON.stringify({ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: items }).replace(/</g, "\\u003c");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}

/**
 * Page frame: top section, key facts, content beside the enquiry form, and
 * the fixed Call / Get a quote bar on phones.
 *
 * points: strings, { label, text } or { text, href }
 */
export function TravelPage({ crumbs = [], title, lead, points = [], actions, photo, facts = [], enquiry, children }) {
  const shown = facts.filter((fact) => fact?.value);
  // Designed graphics carry text, so they are never cropped.
  const shape = photo?.shape ? photo.shape : /-day-\d+\.jpe?g/i.test(photo?.desktop || "") ? "graphic" : /-card(-desktop)?\.jpe?g/i.test(photo?.desktop || "") ? "card" : "photo";
  return (
    <div className={s.page} data-travel-page="">
      <CrumbData crumbs={crumbs} title={title} />
      <section className={s.hero}>
        <div className={`${s.wrap} ${s.heroGrid}`}>
          <div className={s.heroText}>
            <nav aria-label="Breadcrumb" className={s.crumbs}>
              {crumbs.map((crumb, i) => (
                <span key={crumb.href}>{i > 0 && " / "}<Link href={crumb.href}>{crumb.name}</Link></span>
              ))}
            </nav>
            <h1 className={s.title}>{title}</h1>
            {lead && <p className={s.lead}>{lead}</p>}
            {points.length > 0 && (
              <ul className={s.points} data-single={points.some((p) => p.label) ? "" : undefined}>
                {points.map((point, i) => (
                  <li key={i}>
                    <Tick />
                    <span>
                      {point.label && <strong>{point.label}: </strong>}
                      {point.href ? <Link href={point.href}>{point.text}</Link> : point.text ?? point}
                    </span>
                  </li>
                ))}
              </ul>
            )}
            <div className={s.actions}>{actions}</div>
          </div>
          <div className={s.heroPhoto} data-shape={shape}>
            <HeroImage desktop={photo?.desktop} mobile={shape === "photo" || shape === "wide" ? photo?.mobile : photo?.desktop} alt={photo?.alt || title} label={title} />
          </div>
        </div>
      </section>

      <div className={s.wrap}>
        {shown.length > 0 && (
          <dl className={s.facts}>
            {shown.map((fact) => (
              <div key={fact.label}>
                <dt>{fact.label}</dt>
                <dd>{fact.href ? <a href={fact.href}>{fact.value}</a> : fact.value}</dd>
              </div>
            ))}
          </dl>
        )}
        <div className={s.columns}>
          <div className={s.main}>{children}</div>
          <aside id="enquire" className={s.aside}>
            <div className={s.sticky}>
              <EnquiryForm heading={enquiry.heading} about={enquiry.about} />
            </div>
          </aside>
        </div>
      </div>

      <div className={s.bar}>
        <a className={s.buttonLine} href={PHONE_LINK}>Call us</a>
        <a className={s.button} href="#enquire">Get a quote</a>
      </div>
    </div>
  );
}

/** Page frame for a list, such as the blog: title across the top, full-width content. */
export function ListPage({ crumbs, title, lead, children }) {
  return (
    <div className={s.page} data-travel-page="">
      <CrumbData crumbs={crumbs} title={title} />
      <section className={s.hero}>
        <div className={`${s.wrap} ${s.listHead}`}>
          <nav aria-label="Breadcrumb" className={s.crumbs}>
            {crumbs.map((crumb, i) => <span key={crumb.href}>{i > 0 && " / "}<Link href={crumb.href}>{crumb.name}</Link></span>)}
          </nav>
          <h1 className={s.title}>{title}</h1>
          <p className={s.lead}>{lead}</p>
        </div>
      </section>
      <div className={`${s.wrap} ${s.listBody}`}>{children}</div>
    </div>
  );
}

export const QuoteButton = ({ children = "Get a quote" }) => <a className={s.button} href="#enquire">{children}</a>;
export const PlainButton = ({ href, children }) => <a className={s.buttonLine} href={href}>{children}</a>;

export function Section({ id, title, children }) {
  return (
    <section id={id} className={s.section}>
      <h2 className={s.heading}>{title}</h2>
      {children}
    </section>
  );
}

/** Editor text. With `collapse`, long text continues under "Read the full description". */
export function Rich({ html, collapse = false, more = "Read the full description" }) {
  if (!html) return null;
  const { intro, rest } = collapse ? splitText(html) : { intro: html, rest: "" };
  return (
    <>
      <div className={s.rich} dangerouslySetInnerHTML={{ __html: intro }} />
      {rest && (
        <details className={s.more}>
          <summary>{more}</summary>
          <div className={s.rich} dangerouslySetInnerHTML={{ __html: rest }} />
        </details>
      )}
    </>
  );
}

const Cell = ({ as: Tag = "td", html, ...rest }) => <Tag {...rest} dangerouslySetInnerHTML={{ __html: html }} />;

/** One real table, a list, or text, whichever the editor's content turned out to be. */
export function Content({ data, head }) {
  if (!data) return null;
  if (data.kind === "list") {
    return <ul className={s.list}>{data.items.map((item, i) => <li key={i} dangerouslySetInnerHTML={{ __html: item }} />)}</ul>;
  }
  if (data.kind === "text") return <Rich html={data.html} />;
  const columns = data.head || head;
  const pairs = data.rows.every((row) => row.length === 2);
  return (
    <>
      <div className={s.tableBox}>
        <table className={`${s.table} ${pairs ? s.pairs : ""}`}>
          {columns && <thead><tr>{columns.map((name, i) => <th key={i} scope="col">{name}</th>)}</tr></thead>}
          <tbody>
            {data.rows.map((row, r) => (
              <tr key={r}>{row.map((cell, c) => <Cell key={c} html={cell} {...(c === 0 ? { as: "th", scope: "row" } : {})} />)}</tr>
            ))}
          </tbody>
        </table>
      </div>
      {data.after && <Rich html={data.after} />}
    </>
  );
}

const Pin = () => (
  <svg aria-hidden="true" width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
    <path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" />
  </svg>
);

/** Picture for a card, or a quiet placeholder while there is no photo. */
export function Photo({ src, alt, sizes = "(min-width: 992px) 270px, (min-width: 640px) 45vw, 92vw" }) {
  return (
    <span className={s.photo}>
      {src ? <Image src={src} alt={alt || ""} fill sizes={sizes} /> : <span className={s.noPhoto}><Pin /></span>}
    </span>
  );
}

function Card({ href, image, title, text, note, photos }) {
  return (
    <article className={s.card}>
      {photos && <Link href={href} tabIndex={-1} aria-hidden="true"><Photo src={image} alt={title} /></Link>}
      <h3 className={`${s.subheading} ${s.cardTitle}`}><Link href={href}>{title}</Link></h3>
      {text && <p>{text}</p>}
      {note && <p className={s.note}>{note}</p>}
    </article>
  );
}

/** Cards, with everything after the first `first` behind a "Show all" button. */
export function Cards({ items, first = 9, what = "places" }) {
  const cut = items.length > first + 2 ? first : items.length;
  // With no photo at all, plain text cards look better than empty frames.
  const photos = items.some((item) => item.image);
  return (
    <div>
      <div className={s.cards}>{items.slice(0, cut).map((item) => <Card key={item.href} photos={photos} {...item} />)}</div>
      {cut < items.length && (
        <details className={s.moreCards}>
          <summary className={s.buttonLine}>Show all {items.length} {what}</summary>
          <div className={s.cards}>{items.slice(cut).map((item) => <Card key={item.href} photos={photos} {...item} />)}</div>
        </details>
      )}
    </div>
  );
}

export function LinkRows({ items }) {
  return (
    <ul className={s.rows}>
      {items.map((item) => <li key={item.href}><Link href={item.href}><span>{item.title}</span>{item.note && <span>{item.note}</span>}</Link></li>)}
    </ul>
  );
}

/** Two or three short blocks side by side. */
export function Split({ blocks }) {
  return (
    <div className={s.split}>
      {blocks.filter((block) => block.data).map((block) => (
        <div key={block.title}><h3 className={s.subheading}>{block.title}</h3><Content data={block.data} /></div>
      ))}
    </div>
  );
}

export function Days({ slug, days }) {
  return (
    <div className={s.days}>
      {days.map((day, i) => (
        <article key={day.nid || i} className={s.day} data-photo={day.image ? "" : undefined}>
          {day.image && <Photo src={day.image} alt={day.alt || day.title} sizes="(min-width: 640px) 240px, 92vw" />}
          <div className={s.dayText}>
            <p className={s.dayNumber}>Day {i + 1}</p>
            <h3 className={s.subheading}>{day.title}</h3>
            {day.text && <p>{day.text}</p>}
            <div><Link className={s.textLink} href={`/tour-package/${slug}/day-${i + 1}`}>Day {i + 1} in detail</Link></div>
          </div>
        </article>
      ))}
    </div>
  );
}

export function DayNav({ slug, count, current }) {
  return (
    <ul className={s.dayNav}>
      {Array.from({ length: count }, (_, i) => (
        <li key={i}><Link href={`/tour-package/${slug}/day-${i + 1}`} aria-current={i + 1 === current ? "page" : undefined}>Day {i + 1}</Link></li>
      ))}
    </ul>
  );
}

export function RouteMap({ image, title }) {
  return (
    <a className={s.map} href={image.url} target="_blank" rel="noopener" title="Open the route map full size">
      <Image src={image.url} alt={image.alt || `Route map: ${title}`} fill sizes="(min-width: 992px) 820px, 94vw" />
    </a>
  );
}

export function Gallery({ images }) {
  return (
    <div className={s.gallery}>
      {images.map((image) => <Photo key={image.nid || image.url} src={image.url} alt={image.alt} sizes="(min-width: 992px) 270px, 46vw" />)}
    </div>
  );
}
