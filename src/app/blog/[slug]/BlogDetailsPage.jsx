import { ArticleBody, articleData, JsonLd, Related, TourList } from "@/components/TravelPage/Article";
import { PHONE, PHONE_LINK, PlainButton, QuoteButton, Section, TravelPage } from "@/components/TravelPage/TravelPage";
import { article, dateText, placeLinks } from "@/lib/article";
import { plainText } from "@/lib/content";

export default function BlogDetailsPage({ initialData: data, slug }) {
  const title = plainText(data.title);
  const related = data.related || {};
  const parts = data.sections || [];
  // Older posts keep each part in its own heading and message; newer ones are one long text.
  const html = parts.map((part, i) => (part.heading && (parts.length > 1 || i > 0) ? `<h2>${part.heading}</h2>` : "") + (part.message || "")).join("");
  const content = article(html, { links: placeLinks(related) });
  const tours = related.tours?.length ? related.tours : (data.associated_itinarery || []).map((tour) => ({ ...tour, text: "" }));
  const image = data.main_image || data.desktop_banner_image || parts[0]?.image;

  return (
    <TravelPage
      crumbs={[{ name: "Home", href: "/" }, { name: "Blog", href: "/blog" }]}
      title={title}
      lead={plainText(data.intro)}
      points={(data.key_highlights || []).map(plainText)}
      actions={<><QuoteButton>Plan my trip</QuoteButton>{tours.length > 0 && <PlainButton href="#tours">See {tours.length === 1 ? "the tour" : "related tours"}</PlainButton>}</>}
      photo={{ desktop: image, mobile: image, alt: data.main_image_alt || title, shape: "wide" }}
      facts={[
        { label: "Published", value: dateText(data.created) },
        { label: "Reading time", value: `${content.minutes} min` },
        { label: "Topic", value: data.topic },
        { label: "Speak to an advisor", value: PHONE, href: PHONE_LINK },
      ]}
      enquiry={{ heading: "Plan a trip with us", about: title }}
    >
      <JsonLd data={articleData({ type: "BlogPosting", title, description: plainText(data.meta_description), image, path: `/blog/${slug}`, created: data.created })} />
      <ArticleBody content={content} />
      {tours.length > 0 && <Section id="tours" title="Tours for this trip"><TourList tours={tours} /></Section>}
      <Related related={related} show={related.places?.length ? ["places", "guides", "experiences"] : ["cities", "guides", "experiences"]} />
    </TravelPage>
  );
}
