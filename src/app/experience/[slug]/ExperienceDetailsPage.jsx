import { ArticleBody, articleData, JsonLd, Related, TourList } from "@/components/TravelPage/Article";
import { Gallery, PHONE, PHONE_LINK, PlainButton, QuoteButton, Section, TravelPage } from "@/components/TravelPage/TravelPage";
import { article, placeLinks } from "@/lib/article";
import { plainText, takeLead } from "@/lib/content";

export default function ExperienceDetailsPage({ initialData: data, slug }) {
  const title = plainText(data.title);
  const related = data.related || {};
  const extra = (data.page_paragraph || []).map((part) => `<h2>${part.title}</h2>${part.content || ""}`).join("");
  const content = article((data.page_intro || "") + extra, { links: placeLinks(related) });
  // The first sentences become the line under the title, and are not repeated below it.
  let lead = "";
  const [first, ...others] = content.opening;
  if (first?.kind === "html") {
    const split = takeLead(first.html.replace(/<\/?a\b[^>]*>/g, ""), 320);
    if (split.lead) {
      lead = split.lead;
      content.opening = [...(plainText(split.rest) ? [{ kind: "html", html: split.rest }] : []), ...others];
    }
  }
  const tours = related.tours || [];
  const gallery = (data.more_img || []).filter((image) => image.image).map((image) => ({ nid: image.nid, url: image.image, alt: image.alt || title }));
  const image = data.desktop_banner_image;

  return (
    <TravelPage
      crumbs={[{ name: "Home", href: "/" }]}
      title={title}
      lead={lead}
      points={(data.key_highlights || []).map(plainText)}
      actions={<><QuoteButton>Plan my trip</QuoteButton>{tours.length > 0 && <PlainButton href="#tours">See {tours.length === 1 ? "the tour" : "related tours"}</PlainButton>}</>}
      photo={{ desktop: image, mobile: data.mobile_banner_image, alt: data.desktop_banner_alt || title, shape: "wide" }}
      facts={[
        { label: "Type", value: data.topic },
        { label: "Reading time", value: `${content.minutes} min` },
        { label: "Speak to an advisor", value: PHONE, href: PHONE_LINK },
      ]}
      enquiry={{ heading: "Plan this experience", about: title }}
    >
      <JsonLd data={articleData({ title, description: plainText(data.meta_description), image, path: `/experience/${slug}`, created: data.created})} />
      <ArticleBody content={content} />
      {tours.length > 0 && <Section id="tours" title="Tours for this experience"><TourList tours={tours} /></Section>}
      {gallery.length > 0 && <Section title="Photos"><Gallery images={gallery} /></Section>}
      <Related related={related} show={["places", "cities", "guides", "experiences"]} />
    </TravelPage>
  );
}
