import { Related } from "@/components/TravelPage/Article";
import { MomentStrip } from "@/components/GuestMoments/GuestMoments";
import AirportServices from "@/components/TravelPage/AirportServices";
import {
  Cards, Gallery, LinkRows, PHONE, PHONE_LINK, PlainButton, QuoteButton, Rich, Section, TravelPage,
} from "@/components/TravelPage/TravelPage";
import { duration, findFact, plainText, richText, section, summary, takeLead } from "@/lib/content";

const OPENING = [/^(opening|visiting|temple opening|temple) hours|^(temple )?timings?$/i, /^(open )?daily$/i, /^open( days)?$/i, /^temple open/i];

export default function CityPage({ initialData, moments = [] }) {
  const { city, destinations = [], tour_cover: tours = [], airport_services: airport = [] } = initialData;
  const name = plainText(city.title);
  const details = richText(city.city_details);
  const tagline = plainText(city.highlights);
  const split = tagline ? { lead: tagline, rest: details } : takeLead(details, destinations.length ? 190 : 420);
  const gallery = city.gallery_images || [];
  const places = destinations.filter((place) => place.url && city.city_url).map((place) => {
    const hours = findFact(section(place.timings || place.timing), OPENING, 48).replace(/^open(ed)?\s+/i, "");
    return {
      href: `/destination/${city.city_url}/${place.url}`,
      title: plainText(place.title),
      image: place.image?.replace("/imagenodes/th/", "/imagenodes/small/"),
      text: summary(place.description, 120),
      note: hours && `Open: ${hours}`,
    };
  });
  const saved = (city.key_highlights || []).map(plainText).filter(Boolean);
  const points = saved.length ? saved.slice(0, 6) : places.slice(0, 6).map(({ title, href }) => ({ text: title, href }));

  return (
    <TravelPage
      crumbs={[{ name: "Home", href: "/" }]}
      title={name}
      lead={split.lead || (points.length ? "" : summary(details, 420))}
      points={points}
      actions={<><QuoteButton>Plan my visit</QuoteButton>{tours.length > 0 && <PlainButton href="#tours">See {tours.length === 1 ? "the tour" : `${tours.length} tours`}</PlainButton>}</>}
      photo={{ desktop: city.desktop_banner_image, mobile: city.mobile_banner_image, alt: city.desktop_banner_alt }}
      facts={[
        { label: "Places to visit", value: places.length ? String(places.length) : "" },
        { label: "Tours that include it", value: tours.length ? String(tours.length) : "" },
        { label: "Speak to an advisor", value: PHONE, href: PHONE_LINK },
      ]}
      enquiry={{ heading: `Plan a trip to ${name}`, about: name }}
    >
      {split.rest && <Section title={`About ${name}`}><Rich html={split.rest} collapse more={`Read more about ${name}`} /></Section>}
      {places.length > 0 && <Section id="places" title="Places to visit"><Cards items={places} /></Section>}
      {tours.length > 0 && (
        <Section id="tours" title={`Tours that include ${name}`}>
          <LinkRows items={tours.filter((tour) => tour.url).map((tour) => ({ href: `/tour-package/${tour.url}`, title: plainText(tour.title), note: duration(tour.duration) }))} />
        </Section>
      )}
      {airport.length > 0 && <Section title="Airport cab and transfers"><AirportServices services={airport} /></Section>}
      <Related related={initialData.related} name={name === "Varanasi Sarnath" ? "Varanasi" : name} show={["guides", "experiences"]} />
      {moments.length > 0 && <Section title={`Our guests in ${name === "Varanasi Sarnath" ? "Varanasi" : name}`}><MomentStrip moments={moments} count={3} /></Section>}
      {gallery.length > 1 && <Section title={`${name} in pictures`}><Gallery images={gallery} /></Section>}
    </TravelPage>
  );
}
