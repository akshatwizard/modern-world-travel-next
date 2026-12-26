import Image from "next/image";
import Link from "next/link";
import { cityName, momentAlt } from "@/lib/moments";
import s from "./GuestMoments.module.css";

/** One guest photo, uncut, with its text, the guest's words and links. */
function Moment({ moment, eager }) {
  return (
    <figure className={s.moment}>
      <Image
        src={moment.image} alt={momentAlt(moment)} width={moment.width} height={moment.height}
        sizes="(min-width: 992px) 400px, (min-width: 640px) 46vw, 92vw" loading={eager ? "eager" : "lazy"} className={s.full}
      />
      <figcaption>
        {moment.city && <Link href={`/city/${moment.city.url}`} className={s.place}>{cityName(moment.city)}</Link>}
        <p>{moment.text}</p>
        {moment.quote && (
          <blockquote>
            “{moment.quote}”
            {moment.signed && <cite>{moment.signed}</cite>}
          </blockquote>
        )}
        {moment.tour && <p><Link href={`/tour-package/${moment.tour.url}`} className={s.tour}>See this tour<span className={s.hidden}>: {moment.tour.title}</span></Link></p>}
      </figcaption>
    </figure>
  );
}

/** All photos in two columns, newest first; the rest opens with a button. */
export function MomentWall({ moments, first = 18 }) {
  const rest = moments.slice(first);
  return (
    <div>
      <Columns moments={moments.slice(0, first)} eager={2} />
      {rest.length > 0 && (
        <details className={s.more}>
          <summary>Show {rest.length} more photos</summary>
          <Columns moments={rest} />
        </details>
      )}
    </div>
  );
}

// Each photo goes to the shorter column, so the newest stay at the top and
// tall and wide photos fit together without being cut.
function Columns({ moments, eager = 0 }) {
  const columns = [{ height: 0, items: [] }, { height: 0, items: [] }];
  moments.forEach((moment, order) => {
    const column = columns[0].height <= columns[1].height ? columns[0] : columns[1];
    column.items.push({ moment, order });
    column.height += moment.height / moment.width + 0.35 + (moment.text.length + moment.quote.length) / 700;
  });
  return (
    <div className={s.wall}>
      {columns.map((column, i) => (
        <div key={i} className={s.column}>
          {column.items.map(({ moment, order }) => (
            <div key={moment.id} style={{ order }}><Moment moment={moment} eager={order < eager} /></div>
          ))}
        </div>
      ))}
    </div>
  );
}

/** A row of the newest photos; on a phone it scrolls sideways. */
export function MomentStrip({ moments, count = 4 }) {
  return (
    <ul className={s.strip} data-count={Math.min(count, moments.length)}>
      {moments.slice(0, count).map((moment) => (
        <li key={moment.id}>
          <Link href="/guest-moments">
            <span className={s.tile}>
              <Image src={moment.image} alt={momentAlt(moment)} fill sizes="(min-width: 992px) 310px, 70vw" />
            </span>
            <span className={s.caption}>{moment.text}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
