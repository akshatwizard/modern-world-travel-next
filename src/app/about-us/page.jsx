import { MomentStrip } from "@/components/GuestMoments/GuestMoments";
import { getMoments, MIN_STRIP } from "@/lib/moments";
import { Content, LinkRows, PlainButton, QuoteButton, Rich, Section, Split, TravelPage, PHONE, PHONE_LINK } from "@/components/TravelPage/TravelPage";

// Refreshed at once when a guest photo is saved in the admin panel.
export const revalidate = 300;

const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "";
const title = "About Us | Travel Agency in Varanasi Since 2008";
const description = "Modern World Travel has planned journeys from Varanasi since 2008: hotels, cars, guides, pilgrimages, group tours and holidays abroad, with honest advice.";
const photo = {
  desktop: "/assets/modern-img/about-varanasi-desktop.webp",
  mobile: "/assets/modern-img/about-varanasi-mobile.webp",
  alt: "Ghats of Varanasi seen from a boat on the Ganga",
};

export const metadata = {
  title,
  description,
  authors: [{ name: "Modern World Travel" }],
  openGraph: {
    title, description, url: `${baseUrl}/about-us`, siteName: "Modern World Travel", locale: "en_US", type: "website",
    images: [{ url: "/assets/modern-img/Varanasi.jpg", width: 1080, height: 1080, alt: photo.alt }],
  },
  twitter: { card: "summary_large_image", title, description, images: ["/assets/modern-img/Varanasi.jpg"] },
  alternates: { canonical: `${baseUrl}/about-us` },
};

const list = (...items) => ({ kind: "list", items });

export default async function AboutUsPage() {
  const moments = await getMoments();
  return (
    <TravelPage
      crumbs={[{ name: "Home", href: "/" }]}
      title="Your travel partner in Varanasi since 2008"
      lead="Modern World Travel is one of the experienced travel agencies in Varanasi. We know the city, the people and the small things that make a journey easy. Tell us what you need, and we take care of the rest."
      points={["One contact for the whole trip", "Honest advice before you book", "Own vehicles and licensed guides", "Help on the way when plans change"]}
      actions={<><QuoteButton>Ask us for a plan</QuoteButton><PlainButton href={PHONE_LINK}>Call {PHONE}</PlainButton></>}
      photo={photo}
      facts={[
        { label: "In Varanasi since", value: "2008" },
        { label: "Head office", value: "Mumukshu Bhawan, Assi, Varanasi" },
        { label: "Speak to an advisor", value: PHONE, href: PHONE_LINK },
      ]}
      enquiry={{ heading: "Tell us about your trip", about: "About Us page" }}
    >
      <Section title="Everything for your journey, from one place">
        <Split blocks={[
          { title: "For your trip", data: list("Hotels and stays for every budget", "Cars, vans and buses with drivers", "Airport and station pick-up", "Licensed guides in several languages", "Boat rides on the Ganga") },
          { title: "For your faith", data: list("Temple visits in Varanasi, Ayodhya, Prayagraj and Chitrakoot", "Pind Daan in Gaya, Varanasi and Prayagraj", "The Buddhist circuit in Uttar Pradesh and Bihar", "Festivals such as Magh Mela and Dev Deepawali") },
          { title: "For groups and abroad", data: list("Family, senior citizen and company groups", "Tours in India, such as Rajasthan and Braj", "Holidays in Bhutan, Nepal, Sri Lanka, Thailand, Vietnam and Dubai") },
        ]} />
      </Section>

      <Section title="Good advice comes first">
        <Rich html="<p>A good trip starts with the right questions. Who is travelling? Can everybody walk long distances? Is the date a festival day? We ask these things before we plan.</p><p>Then we tell you what we would do ourselves. If three cities in two days are too many, we say so. If a hotel near the ghats can only be reached on foot, you hear it before you book, and not when you arrive with your bags.</p>" />
      </Section>

      <Section title="When something goes wrong, we solve it">
        <Content data={{ kind: "table", head: ["The problem", "How we help"], rows: [
          ["Your flight or train is late", "Tell us, and we move the pick-up and change the plan for that day."],
          ["Roads are closed for a festival", "We know the walking routes and parking places, and plan enough time."],
          ["Parents or grandparents cannot walk far", "We choose hotels with easy access, and arrange a wheelchair or a boat where possible."],
          ["Fog, rain or high water in the river", "We change the order of the visits, or offer another programme."],
          ["Somebody falls ill", "We help you find a doctor and stay in touch with the family."],
          ["You want to stay longer or leave early", "We talk to the hotel and the driver for you."],
        ] }} />
      </Section>

      <Section title="A network you can rely on">
        <Rich html="<p>In more than 15 years, we have built up a wide network of hotels, drivers, guides, boatmen and priests in Uttar Pradesh and Bihar. We also work with partners in other parts of India and in Asia. So there is always somebody close to you who can help.</p><p>Travel agents from other cities trust us too. We look after their guests in Varanasi and on the Buddhist circuit. <a href='/for-travel-agents'>More for travel agents</a></p>" />
        <LinkRows items={[
          { href: "/city/varanasi-sarnath-packages", title: "Varanasi and Sarnath", note: "Our home" },
          { href: "/tours-location/kashi-prayagraj-circuit-12", title: "Kashi, Prayagraj and Ayodhya", note: "Pilgrimage tours" },
          { href: "/tours-location/buddhist-circuit-16", title: "Buddhist circuit", note: "Uttar Pradesh and Bihar" },
          { href: "/tours-location/pind-daan-yatra", title: "Pind Daan", note: "Gaya, Varanasi, Prayagraj" },
          { href: "/international-tour-package", title: "Holidays abroad", note: "Six countries" },
        ]} />
      </Section>

      {moments.length >= MIN_STRIP && <Section title="Some of our guests"><MomentStrip moments={moments} count={3} /></Section>}
    </TravelPage>
  );
}
