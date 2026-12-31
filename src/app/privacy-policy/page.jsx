import { ListPage, Rich, Section } from "@/components/TravelPage/TravelPage";

const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "";
const title = "Privacy Policy | Modern World Travel, Varanasi";
const description = "What information Modern World Travel collects on this website and for your trip, what we use it for, who sees it, and how you can ask us to change or delete it.";

export const metadata = { title, description, alternates: { canonical: `${baseUrl}/privacy-policy` } };

/** Keep this text true: change it together with the forms, Google Analytics or the weekly report. */
export default function PrivacyPolicyPage() {
  return (
    <ListPage crumbs={[{ name: "Home", href: "/" }]} title="Privacy policy" lead="This page explains what information we collect, why we need it, and what you can ask us to do with it. Last changed on 31 December 2026.">
      <div style={{ maxWidth: 760, display: "grid", gap: 40 }}>
        <Section title="Who we are">
          <Rich html="<p>Modern World Travel is a travel agency in Varanasi. Our office is at Mumukshu Bhawan, Assi, Varanasi 221005, India. For any question about your information, write to <a href='mailto:mwt@modernworldtravel.com'>mwt@modernworldtravel.com</a> or call <a href='tel:+919839901531'>+91 98399 01531</a>.</p>" />
        </Section>
        <Section title="What you give us">
          <Rich html="<ul><li><strong>In an enquiry form:</strong> your name and phone number, and, if you wish, your email address, travel month, number of travellers and message. We also see which page you wrote from.</li><li><strong>By phone, WhatsApp or email:</strong> what you tell us or send us.</li><li><strong>When you book:</strong> what hotels, transport companies and authorities ask for, such as names, ages and ID or passport details.</li><li><strong>Photos and feedback:</strong> we show photos of guests on this website only when the guests agreed, and for children, when the parents agreed.</li></ul>" />
        </Section>
        <Section title="What we collect when you visit the website">
          <Rich html="<ul><li><strong>Google Analytics</strong> shows us which pages people read, how they found the website, their approximate region and the kind of device. It uses cookies. We also count when somebody sends a form or taps a phone number, email address, WhatsApp or social media link, but not who it was.</li><li><strong>Our own visitor counter</strong> counts how often a page is read. It uses no cookies and stores no IP address, only a code that changes every day and is deleted after two days.</li><li><strong>For a short time</strong>, our forms use your IP address to stop spam.</li></ul><p>You can block or delete cookies in your browser. The website works without them.</p>" />
        </Section>
        <Section title="What we use it for">
          <Rich html="<ul><li>To answer you, plan your trip and make your bookings.</li><li>To help you during the journey.</li><li>To make the website better and to see which pages are useful.</li><li>To keep the records that the law asks for.</li></ul><p>We do not sell your information.</p>" />
        </Section>
        <Section title="Who else sees it">
          <Rich html="<ul><li><strong>Partners for your trip</strong>, such as hotels, drivers, guides, airlines and visa offices. They get only what they need for your booking.</li><li><strong>Companies that run our website and email</strong>, for hosting, sending emails, statistics and technical support. Some of them, such as Google, may store data outside India.</li><li><strong>Authorities</strong>, when the law requires it.</li></ul>" />
        </Section>
        <Section title="How long we keep it">
          <Rich html="<p>We keep enquiries and bookings as long as we need them for your trip, for questions afterwards and for our legal records. After that, we delete them or remove the personal details.</p>" />
        </Section>
        <Section title="Your choices">
          <Rich html="<p>You can ask us at any time to show you the information we have about you, to correct it, or to delete it. You can also ask us to take a photo or your words off the website. Write to <a href='mailto:mwt@modernworldtravel.com'>mwt@modernworldtravel.com</a>. Sometimes we must keep a record because of the law, and then we will tell you.</p>" />
        </Section>
        <Section title="Our weekly website report">
          <Rich html="<p>We use a small program called “MWT weekly report”. With the permission of the owner of this website, it reads the figures of modernworldtravel.com from Google Search Console and Google Analytics, once a week. It can only read, not change anything. The figures go to our office by email. They contain no names, phone numbers or email addresses of visitors, and we do not give or sell them to anyone else.</p>" />
        </Section>
        <Section title="Changes to this page">
          <Rich html="<p>When we change how we handle information, we change this page and the date at the top.</p>" />
        </Section>
      </div>
    </ListPage>
  );
}
