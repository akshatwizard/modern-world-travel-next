import { MomentWall } from "@/components/GuestMoments/GuestMoments";
import { PHONE, PHONE_LINK, PlainButton, QuoteButton, Rich, Section, TravelPage } from "@/components/TravelPage/TravelPage";
import { cityName, getMoments, momentAlt } from "@/lib/moments";
import { SOCIAL } from "@/lib/social";

// Refreshed at once when a photo is saved in the admin panel.
export const revalidate = 300;

const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "";
const title = "Guest Moments | Modern World Travel, Varanasi";
const description = "Photos of our guests in Varanasi, Ayodhya, Prayagraj and other places: arrivals, temple visits, boat rides and festival trips with Modern World Travel.";
const FALLBACK = {
  desktop: "/assets/modern-img/about-varanasi-desktop.webp",
  mobile: "/assets/modern-img/about-varanasi-mobile.webp",
  alt: "Ghats of Varanasi seen from a boat on the Ganga",
};

export async function generateMetadata() {
  const moments = await getMoments();
  return {
    title,
    description,
    alternates: { canonical: `${baseUrl}/guest-moments` },
    openGraph: {
      title, description, url: `${baseUrl}/guest-moments`, siteName: "Modern World Travel", locale: "en_US", type: "website",
      images: [{ url: "/assets/modern-img/Varanasi.jpg", width: 1080, height: 1080, alt: FALLBACK.alt }],
    },
    // An empty page is of no use on Google.
    ...(moments.length ? {} : { robots: { index: false, follow: true } }),
  };
}

export default async function GuestMomentsPage() {
  const moments = await getMoments();
  // Only a wide photo fits the top of the page.
  const wide = moments.find((moment) => moment.width >= moment.height * 1.2 && moment.width >= 1000);
  const cities = new Set(moments.map((moment) => cityName(moment.city)).filter(Boolean));
  const instagram = SOCIAL.find((page) => page.name === "Instagram").url;
  return (
    <TravelPage
      crumbs={[{ name: "Home", href: "/" }]}
      title="Guest moments"
      lead="Photos of the people who travelled with us: at the airport, at the temples, on the river and at festivals."
      actions={<><QuoteButton>Plan my trip</QuoteButton><PlainButton href={instagram}>See us on Instagram</PlainButton></>}
      photo={wide ? { desktop: wide.image, mobile: wide.image, alt: momentAlt(wide) } : FALLBACK}
      facts={[
        { label: "Cities in the photos", value: cities.size > 2 ? [...cities].slice(0, 3).join(", ") + (cities.size > 3 ? " and more" : "") : "" },
        { label: "Speak to an advisor", value: PHONE, href: PHONE_LINK },
      ]}
      enquiry={{ heading: "Plan your own trip", about: "Guest moments" }}
    >
      {moments.length > 0
        ? <Section title="Our guests"><MomentWall moments={moments} /></Section>
        : <Section title="Our guests"><Rich html={`<p>New photos are coming soon. Until then, you can meet our guests on <a href="${instagram}" target="_blank" rel="noopener noreferrer">our Instagram page</a>.</p>`} /></Section>}
    </TravelPage>
  );
}
