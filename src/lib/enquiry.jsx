import { Resend } from "resend";
import { render } from "@react-email/components";
import { AcknowledgementTemplate } from "@/components/Email/AcknowledgementTemplate";
import { DRUPAL_BASE_URL } from "@/lib/drupal";
import { isEmail } from "@/lib/contact-fields";

/**
 * Everything the enquiry forms share (server side):
 * spam checks, the email to the office, the acknowledgement to the visitor,
 * and a copy of the enquiry in the admin panel.
 */

const FROM = "Modern World Travel <mwt@modernworldtravel.com>";
const REPLY_TO = "mwt@modernworldtravel.com";
const OFFICE = ["info@modernworldtravel.com", "modernworldtravel@gmail.com", "akshat@wizards.co.in"];

// At most 5 enquiries per visitor in 10 minutes. Kept in memory, so it is a
// speed bump for repeat senders rather than an exact limit.
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const recent = new Map();

export function tooManyEnquiries(request) {
  const ip = (request.headers.get("x-forwarded-for") || "").split(",")[0].trim();
  if (!ip) return false;
  const now = Date.now();
  if (recent.size > 5000) recent.clear();
  const times = (recent.get(ip) || []).filter((t) => now - t < WINDOW_MS);
  times.push(now);
  recent.set(ip, times);
  return times.length > MAX_PER_WINDOW;
}

/** One line of plain text, at most `max` characters. */
export const oneLine = (value, max = 150) =>
  String(value ?? "").replace(/[\u0000-\u001f\u007f\s]+/g, " ").trim().slice(0, max);

/** Free text that may keep its line breaks. */
export const freeText = (value, max = 3000) =>
  String(value ?? "").replace(/[\u0000-\u0009\u000b\u000c\u000e-\u001f\u007f]/g, " ").trim().slice(0, max);

/** The page address, only when it is a page of ours. */
export const ownPageUrl = (value) =>
  /^https?:\/\/([\w-]+\.)*(modernworldtravel\.com|vercel\.app)(\/|$)/i.test(String(value ?? "")) ? String(value).slice(0, 500) : "";

// The name goes into an email sent to an address nobody has verified, so
// anything that looks like a link or an advert is left out of the greeting.
const greetingName = (name) => {
  const clean = oneLine(name, 60);
  return /[/\\<>@]|www|http|\.\w{2,}|\d{3,}/i.test(clean) ? "" : clean;
};

async function saveToAdmin(record) {
  const secret = process.env.REVALIDATE_SECRET;
  if (!secret) return false;
  const response = await fetch(`${DRUPAL_BASE_URL}/api/enquiry/save`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-MWT-Site-Secret": secret },
    body: JSON.stringify(record),
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const result = await response.json();
  if (result?.ok !== true) throw new Error("not confirmed");
  return true;
}

/**
 * Emails the office, saves a copy, and acknowledges the visitor.
 * Succeeds when the office email went out or the copy was saved, so an
 * enquiry is not refused because one of the two is briefly down.
 */
export async function deliverEnquiry({ form, subject, element, record }) {
  const resend = new Resend(process.env.RESEND_API_KEY);
  const visitorEmail = isEmail(record.email) ? record.email : "";

  const [mail, saved] = await Promise.allSettled([
    (async () => {
      const { error } = await resend.emails.send({
        from: FROM,
        to: OFFICE,
        replyTo: visitorEmail || undefined,
        subject: oneLine(subject, 180),
        html: await render(element),
      });
      if (error) throw new Error(error.message);
    })(),
    saveToAdmin({ form, ...record }),
  ]);
  if (mail.status === "rejected") console.error(`Enquiry email failed (${form}):`, mail.reason?.message);
  if (saved.status === "rejected") console.error(`Enquiry not saved in admin (${form}):`, saved.reason?.message);

  const received = mail.status === "fulfilled" || (saved.status === "fulfilled" && saved.value === true);
  if (received && visitorEmail) {
    try {
      const { error } = await resend.emails.send({
        from: FROM,
        to: [visitorEmail],
        replyTo: REPLY_TO,
        subject: "We have received your enquiry | Modern World Travel",
        html: await render(<AcknowledgementTemplate name={greetingName(record.name)} />),
      });
      if (error) throw new Error(error.message);
    } catch (error) {
      console.error(`Acknowledgement failed (${form}):`, error.message);
    }
  }
  return received;
}

export const refuse = (error, status = 400) => Response.json({ error }, { status });
export const accepted = (message = "Enquiry sent successfully") => Response.json({ success: true, message });
export const TOO_MANY = "You have sent several enquiries already. Please wait a few minutes, or call us on +91 98399 01531.";
export const FAILED = "Your enquiry could not be sent. Please try again, or call us on +91 98399 01531.";
