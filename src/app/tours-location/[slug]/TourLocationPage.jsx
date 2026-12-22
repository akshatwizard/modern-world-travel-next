import { JsonLd, Related, TourList } from "@/components/TravelPage/Article";
import { PHONE, PHONE_LINK, PlainButton, QuoteButton, Rich, Section, TravelPage } from "@/components/TravelPage/TravelPage";
import { collectionName, collectionTitle, nightsRange } from "@/lib/collection";
import { plainText, richText, summary, takeLead } from "@/lib/content";

export default function TourLocationPage({ initialData: data }) {
  const name = collectionName(data.title);
  const title = collectionTitle(data.title);
  const about = takeLead(richText(data.tour_category_des), 300);
  const tours = (data.tour_location || []).filter((tour) => tour.url).map((tour) => ({ ...tour, cities: tour.covered_city, text: summary(tour.description, 190) }));
  const cities = new Set(tours.flatMap((tour) => tour.cities || []));

  return (
    <TravelPage
      crumbs={[{ name: "Home", href: "/" }]}
      title={title}
      lead={about.lead}
      points={(data.key_highlights || []).map(plainText)}
      actions={<><QuoteButton>Plan my trip</QuoteButton>{tours.length > 0 && <PlainButton href="#tours">See the {tours.length} tours</PlainButton>}</>}
      photo={{ desktop: data.desktop_banner_image || data.image, mobile: data.mobile_banner_image || data.image, alt: data.desktop_banner_alt || title }}
      facts={[
        { label: "Tours", value: tours.length ? String(tours.length) : "" },
        { label: "Trip length", value: nightsRange(tours) },
        { label: cities.size === 1 ? "City" : "Cities", value: cities.size ? String(cities.size) : "" },
        { label: "Speak to an advisor", value: PHONE, href: PHONE_LINK },
      ]}
      enquiry={{ heading: `Plan a ${name} trip`, about: title }}
    >
      {tours.length > 0 && (
        <JsonLd data={{
          "@context": "https://schema.org", "@type": "ItemList", name: title,
          itemListElement: tours.map((tour, i) => ({ "@type": "ListItem", position: i + 1, name: plainText(tour.title), url: `https://www.modernworldtravel.com/tour-package/${tour.url}` })),
        }} />
      )}
      {tours.length > 0 && <Section id="tours" title="Tours to choose from"><TourList tours={tours} /></Section>}
      {plainText(about.rest) && <Section title={`About the ${name} tours`}><Rich html={about.rest} /></Section>}
      <Related related={data.related} show={["cities", "experiences", "guides", "collections"]} />
    </TravelPage>
  );
}
