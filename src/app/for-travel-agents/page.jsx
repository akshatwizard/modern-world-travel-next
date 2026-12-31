import { Content, LinkRows, PlainButton, QuoteButton, Rich, Section, Split, TravelPage, PHONE, PHONE_LINK } from "@/components/TravelPage/TravelPage";

const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "";
const title = "For Travel Agents | Local Partner (DMC) in Varanasi, UP & Bihar";
const description = "Your local partner in Varanasi since 2008: hotels, cars, guides, pilgrimages, the Buddhist circuit, groups and company tours in Uttar Pradesh and Bihar.";
const photo = {
  desktop: "/assets/modern-img/agents-varanasi-desktop.webp",
  mobile: "/assets/modern-img/agents-varanasi-mobile.webp",
  alt: "Boats at the ghats of Varanasi in soft golden light",
};

export const metadata = {
  title,
  description,
  openGraph: {
    title, description, url: `${baseUrl}/for-travel-agents`, siteName: "Modern World Travel", locale: "en_US", type: "website",
    images: [{ url: "/assets/modern-img/agents-varanasi-share.jpg", width: 1200, height: 630, alt: photo.alt }],
  },
  twitter: { card: "summary_large_image", title, description, images: ["/assets/modern-img/agents-varanasi-share.jpg"] },
  alternates: { canonical: `${baseUrl}/for-travel-agents` },
};

const list = (...items) => ({ kind: "list", items });

export default function ForTravelAgentsPage() {
  return (
    <TravelPage
      crumbs={[{ name: "Home", href: "/" }]}
      title="Your local partner in Varanasi"
      lead="Are your guests coming to Varanasi, Ayodhya, Prayagraj or the Buddhist circuit? We look after them on the ground, so you have one reliable contact for Uttar Pradesh and Bihar."
      points={["In Varanasi since 2008", "Own vehicles and licensed guides", "Single guests, families, groups and companies", "One contact person for your booking"]}
      actions={<><QuoteButton>Ask for agent rates</QuoteButton><PlainButton href={PHONE_LINK}>Call {PHONE}</PlainButton></>}
      photo={photo}
      facts={[
        { label: "Area", value: "Uttar Pradesh and Bihar" },
        { label: "Office", value: "Mumukshu Bhawan, Assi, Varanasi" },
        { label: "Speak to us", value: PHONE, href: PHONE_LINK },
      ]}
      enquiry={{ heading: "Send us your guests' plan", about: "For travel agents" }}
    >
      <Section title="What we do for your guests">
        <Split blocks={[
          { title: "On the ground", data: list("Pick-up at the airport or station", "Hotels for every budget", "Cars, vans and buses with drivers", "Licensed guides in several languages", "Boat rides, aarti and temple visits") },
          { title: "Special trips", data: list("Pind Daan in Gaya, Prayagraj and Varanasi", "The Buddhist circuit, with Lumbini in Nepal", "Ayodhya, Prayagraj, Chitrakoot and Braj", "Magh Mela, Dev Deepawali and other festivals") },
          { title: "Groups and companies", data: list("Family and senior citizen groups", "School and college tours", "Company trips, meetings and events (MICE)", "Large pilgrim groups with several buses") },
        ]} />
      </Section>

      <Section title="How we work with you">
        <Content data={{ kind: "table", head: ["Step", "What happens"], rows: [
          ["1. You send the plan", "Dates, number of guests, hotel class and special wishes. A short message is enough."],
          ["2. We send the offer", "Day plan, hotels, vehicles and our price for you. Usually by the next working day."],
          ["3. You confirm", "We book everything, and send you the names and numbers of the driver and the guide."],
          ["4. Your guests travel", "One contact person looks after them, and tells you when something changes."],
          ["5. After the trip", "You get the final bill, and we ask how it went."],
        ] }} />
      </Section>

      <Section title="What you can rely on">
        <Rich html="<ul><li><strong>Your guests stay your guests.</strong> We do not offer them our own tours. If they ask us for another trip, we send them to you.</li><li><strong>Your name comes first.</strong> If you wish, the welcome board shows the name of your agency.</li><li><strong>Honest advice.</strong> We tell you when a plan has too many hours on the road, or when a festival closes the streets.</li><li><strong>Help when something changes.</strong> Late trains, fog, a guest who falls ill: we find a solution on the spot, and you hear about it from us first.</li></ul>" />
      </Section>

      <Section title="Tours you can offer right away">
        <Rich html="<p>All our tours have a full day plan, a route map and a list of what is included. Use them as they are, or tell us what to change.</p>" />
        <LinkRows items={[
          { href: "/city/varanasi-sarnath-packages", title: "Varanasi and Sarnath", note: "City tours" },
          { href: "/tours-location/kashi-prayagraj-circuit-12", title: "Kashi, Prayagraj and Ayodhya", note: "Pilgrimage tours" },
          { href: "/tours-location/buddhist-circuit-16", title: "Buddhist circuit", note: "Uttar Pradesh, Bihar and Lumbini" },
          { href: "/tours-location/pind-daan-yatra", title: "Pind Daan", note: "Gaya, Prayagraj, Varanasi" },
          { href: "/blog/magh-mela-2027-prayagraj-dates-stay-travel", title: "Magh Mela 2027", note: "15 January to 6 March" },
        ]} />
      </Section>
    </TravelPage>
  );
}
