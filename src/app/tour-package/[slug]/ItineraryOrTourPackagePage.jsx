import { Related } from "@/components/TravelPage/Article";
import { collectionName } from "@/lib/collection";
import {
  Cards, Content, Days, Gallery, LinkRows, PHONE, PHONE_LINK, PlainButton, QuoteButton, Rich, RouteMap, Section, Split, TravelPage,
} from "@/components/TravelPage/TravelPage";
import { duration, escapeText, plainText, points, richText, section, summary, takeLead } from "@/lib/content";

const joinNames = (names) => (names.length > 3 ? `${names.slice(0, 3).join(", ")} and ${names.length - 3} more` : names.join(", "));

export default function ItineraryOrTourPackagePage({ initialData, slug }) {
  const data = initialData;
  const title = plainText(data.title);
  const days = data.for_daywise || [];
  const cities = (data.cover_city || []).filter((city) => city.city_url);
  const saved = (data.key_highlights || []).map(plainText).filter(Boolean);
  const highlights = saved.length ? saved : points(data.highlights);
  const description = richText(data.itinerary_description);
  // The search description makes a good intro line when an editor wrote one
  // (the API otherwise repeats the start of the description).
  const written = plainText(data.meta_description);
  const start = (text) => text.replace(/\W/g, "").slice(0, 40).toLowerCase();
  const own = written.length > 40 && start(written) !== start(plainText(description)) ? written : "";
  const split = own ? { lead: own, rest: description } : takeLead(description);
  const included = section(data.inclusions);
  const excluded = section(data.exclusions);
  const gallery = data.gallery_images || [];
  const collection = data.related?.collections?.[0];

  return (
    <TravelPage
      crumbs={[{ name: "Home", href: "/" }, ...(collection ? [{ name: `${collectionName(collection.title)} tours`, href: `/tours-location/${collection.url}` }] : [])]}
      title={title}
      lead={split.lead}
      points={highlights.slice(0, 6)}
      actions={<><QuoteButton />{days.length > 0 && <PlainButton href="#days">See the day plan</PlainButton>}</>}
      photo={{ desktop: data.desktop_banner_image, mobile: data.mobile_banner_image, alt: data.desktop_banner_alt }}
      facts={[
        { label: "Duration", value: duration(data.duration) },
        { label: cities.length === 1 ? "City" : "Cities", value: joinNames(cities.map((city) => plainText(city.title))) },
        { label: "Speak to an advisor", value: PHONE, href: PHONE_LINK },
      ]}
      enquiry={{ heading: "Get a quote for this trip", about: title }}
    >
      {split.rest && <Section title="About this tour"><Rich html={split.rest} collapse /></Section>}
      {highlights.length > 6 && <Section title="More highlights"><Content data={{ kind: "list", items: highlights.slice(6).map(escapeText) }} /></Section>}
      {days.length > 0 && (
        <Section id="days" title="Day-by-day plan">
          <Days
            slug={slug}
            days={days.map((day, i) => ({
              nid: day.nid,
              title: plainText(day.day_title).replace(/^Day\s*\d+\s*[-–:]\s*/i, "") || `Day ${i + 1}`,
              text: summary(day.day_description, 190),
              image: day.day_image?.url,
              alt: day.day_image?.alt,
            }))}
          />
        </Section>
      )}
      {data.route_map_image?.url && <Section title="Your route"><RouteMap image={data.route_map_image} title={title} /></Section>}
      {(included || excluded) && (
        <Section title="What's included">
          <Split blocks={[{ title: "Included", data: included }, { title: "Not included", data: excluded }]} />
        </Section>
      )}
      {cities.length > 0 && (
        <Section title={cities.length === 1 ? "The city on this tour" : "Cities on this tour"}>
          {cities.length > 9
            ? <LinkRows items={cities.map((city) => ({ href: `/city/${city.city_url}`, title: plainText(city.title) }))} />
            : <Cards what="cities" items={cities.map((city) => ({
                href: `/city/${city.city_url}`, title: plainText(city.title), image: city.city_img_path, text: summary(city.city_details, 110),
              }))} />}
        </Section>
      )}
      <Related related={data.related} show={["guides", "experiences"]} />
      {gallery.length > 0 && <Section title="Photos"><Gallery images={gallery} /></Section>}
    </TravelPage>
  );
}
