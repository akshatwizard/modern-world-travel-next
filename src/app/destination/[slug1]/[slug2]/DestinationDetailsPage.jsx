import { Related } from "@/components/TravelPage/Article";
import {
  Content, Gallery, LinkRows, QuoteButton, Rich, Section, Split, TravelPage,
} from "@/components/TravelPage/TravelPage";
import { findFact, placeTitle, plainText, richText, section, takeLead } from "@/lib/content";

const OPEN = [/^(opening|visiting|temple opening|temple|museum|fort|park) (hours|timings?)|^timings?$/i, /^(open )?daily$/i, /^archaeological site$/i, /^open( days)?$/i, /^temple open/i, /^morning darshan/i, /^general/i];
const ENTRY = [/^entry( fee| ticket)?s?( \(2026\))?$/i, /^(entry )?fees?$/i, /^general/i, /^adults?/i, /^entry$/i];
const INDIAN = [/^(entry fee \()?indian/i];
const FOREIGN = [/^(entry fee \()?foreign/i];

/** Entry price; prices for one group of visitors always say which group. */
const entryFee = (fees) => {
  const general = findFact(fees, ENTRY);
  if (general) return general;
  const indian = findFact(fees, INDIAN, 24);
  const foreign = findFact(fees, FOREIGN, 24);
  const short = (price) => price.replace(/\s*per (person|adult|head)$/i, "");
  if (indian && foreign) return `${short(indian)} for Indians, ${short(foreign)} for foreign visitors`;
  return "";
};
const BEST = [/^best (time|season|visiting)/i, /^ideal time/i];
const TIME = [/^(time needed|recommended duration|duration|average visit|ideal duration)/i];
const NEARBY = { 4: ["Place", "Distance", "Time", "How to go"], 3: ["Place", "Distance", "Time"], 2: ["Place", "Distance"] };

/** Opening hours, also when opening and closing time are separate rows. */
const openHours = (timings) => {
  const from = findFact(timings, [/^opening time$/i], 20);
  const to = findFact(timings, [/^closing time$/i], 20);
  return from && to ? `${from} to ${to}` : findFact(timings, OPEN).replace(/^open(ed)?\s+/i, "");
};

/** Column names for "nearby" tables that have none, only when the columns look right. */
const nearbyHead = (data) => {
  if (data?.kind !== "table" || data.head) return null;
  const width = data.rows[0].length;
  const distances = data.rows.filter((row) => /\d.*(km|m\b|min)/i.test(plainText(row[1] ?? ""))).length;
  return distances >= data.rows.length / 2 ? NEARBY[width] ?? null : null;
};

export default function DestinationDetailsPage({ initialData: data, slug2 }) {
  if (!data) return null;
  const { name, slogan } = placeTitle(data.title, slug2);
  const city = plainText(data.city_title);
  const timings = section(data.opening_closing_time_days);
  const fees = section(data.booking_entry_fees);
  const nearby = section(data.nearby_destination);
  const about = richText(data.destination_content);
  const extras = [
    { title: "Visitor tips", data: section(data.tourist_guidelines) },
    { title: "Things to buy", data: section(data.top_things_to_buy) },
    { title: "Places to eat", data: section(data.places_to_eat_nearby) },
  ];
  const tours = (data.tour_cover || []).filter((tour) => tour.tour_page_url);
  const gallery = data.gallery_images || [];
  const facts = [
    { label: "Open", value: openHours(timings) },
    { label: "Closed", value: findFact(timings, [/^closed( on)?$/i], 40) },
    { label: "Entry", value: entryFee(fees) },
    { label: "Best time", value: findFact(timings, BEST) },
    { label: "Time needed", value: findFact(timings, TIME) },
  ].filter((fact) => fact.value);
  const highlights = (data.key_highlights || []).map(plainText).filter(Boolean).slice(0, 6);
  const tagline = slogan || plainText(data.dest_sub_heading);
  const split = tagline ? { lead: tagline, rest: about } : takeLead(about, 300);

  return (
    <TravelPage
      crumbs={[{ name: "Home", href: "/" }, ...(data.city_url ? [{ name: city, href: `/city/${data.city_url}` }] : [])]}
      title={name}
      lead={split.lead}
      // Until a destination has its own highlights, its key facts take their place.
      points={highlights.length ? highlights : facts.map((fact) => ({ label: fact.label, text: fact.value }))}
      actions={<QuoteButton>Plan my visit</QuoteButton>}
      photo={{ desktop: data.desktop_banner_image, mobile: data.mobile_banner_image, alt: data.desktop_banner_alt }}
      facts={highlights.length ? facts : []}
      enquiry={{ heading: `Plan a visit to ${name}`, about: city && !name.includes(city) ? `${name}, ${city}` : name }}
    >
      {split.rest && <Section title={`About ${name}`}><Rich html={split.rest} /></Section>}
      {timings && <Section title="Opening hours"><Content data={timings} /></Section>}
      {fees && <Section title="Tickets and entry fees"><Content data={fees} /></Section>}
      {data.history_legacy && <Section title="History"><Content data={section(data.history_legacy)} /></Section>}
      {nearby && <Section title="Nearby places"><Content data={nearby} head={nearbyHead(nearby)} /></Section>}
      {extras.some((block) => block.data) && <Section title="Before you go"><Split blocks={extras} /></Section>}
      {tours.length > 0 && (
        <Section title={`Tours that visit ${name}`}>
          <LinkRows items={tours.map((tour) => ({ href: `/tour-package/${tour.tour_page_url}`, title: plainText(tour.title), note: "See the tour" }))} />
        </Section>
      )}
      <Related related={data.related} show={["guides", "experiences"]} />
      {gallery.length > 0 && <Section title="Photos"><Gallery images={gallery} /></Section>}
    </TravelPage>
  );
}
