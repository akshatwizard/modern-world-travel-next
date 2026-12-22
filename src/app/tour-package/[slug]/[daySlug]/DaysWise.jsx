import {
  Cards, DayNav, LinkRows, PlainButton, QuoteButton, Rich, Section, Split, TravelPage,
} from "@/components/TravelPage/TravelPage";
import { duration, plainText, richText, section, takeLead } from "@/lib/content";

const withoutNumber = (title) => plainText(title).replace(/^Day\s*\d+\s*[-–:]\s*/i, "");

export default function DaysWise({ day, itinerary, slug, allDays }) {
  const tour = plainText(itinerary.title);
  const places = (day.destination || []).filter((place) => place.city_url && place.destination_url);
  const split = takeLead(richText(day.day_description), 190);
  const own = day.day_image?.url;
  const around = [day.prev_day, day.next_day].filter(Boolean);

  return (
    <TravelPage
      crumbs={[{ name: "Home", href: "/" }, { name: tour, href: `/tour-package/${slug}` }]}
      title={`Day ${day.day_number}: ${withoutNumber(day.day_title)}`}
      lead={split.lead}
      points={places.slice(0, 6).map((place) => ({ text: plainText(place.title), href: `/destination/${place.city_url}/${place.destination_url}` }))}
      actions={<><QuoteButton /><PlainButton href={`/tour-package/${slug}`}>See the full tour</PlainButton></>}
      photo={own ? { desktop: own, mobile: own, alt: day.day_image.alt } : { desktop: itinerary.desktop_banner_image, mobile: itinerary.mobile_banner_image, alt: itinerary.desktop_banner_alt }}
      facts={[
        { label: "Day", value: `${day.day_number} of ${day.total_days}` },
        { label: "Tour", value: tour },
        { label: "Duration", value: duration(itinerary.duration) },
      ]}
      enquiry={{ heading: "Get a quote for this trip", about: tour }}
    >
      {allDays?.length > 1 && <DayNav slug={slug} count={allDays.length} current={day.day_number} />}
      {split.rest && <Section title="What to expect"><Rich html={split.rest} /></Section>}
      {places.length > 0 && (
        <Section title="Places you'll visit">
          <Cards items={places.map((place) => ({
            href: `/destination/${place.city_url}/${place.destination_url}`, title: plainText(place.title), image: place.destination_image,
          }))} />
        </Section>
      )}
      {(itinerary.inclusions || itinerary.exclusions) && (
        <Section title="What's included in the tour">
          <Split blocks={[{ title: "Included", data: section(itinerary.inclusions) }, { title: "Not included", data: section(itinerary.exclusions) }]} />
        </Section>
      )}
      {around.length > 0 && (
        <Section title="Continue the journey">
          <LinkRows items={around.map((n) => ({
            href: `/tour-package/${slug}/day-${n}`, title: `Day ${n}: ${withoutNumber(allDays?.[n - 1]?.day_title)}`, note: n < day.day_number ? "Previous day" : "Next day",
          }))} />
        </Section>
      )}
    </TravelPage>
  );
}
