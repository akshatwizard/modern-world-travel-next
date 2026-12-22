import { TripEnquiryTemplate } from "@/components/Email/TripEnquiryTemplate";
import { isEmail, isPhone, PHONE_HINT } from "@/lib/contact-fields";
import { FAILED, TOO_MANY, accepted, deliverEnquiry, freeText, oneLine, ownPageUrl, refuse, tooManyEnquiries } from "@/lib/enquiry";

/** Enquiry form on package, day, city and destination pages. */
export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return refuse("Invalid request");
  }
  // Hidden field that only a bot fills in: accept quietly, send nothing.
  if (body?.website) return accepted();

  const record = {
    name: oneLine(body?.name, 100),
    phone: oneLine(body?.phone, 30),
    email: oneLine(body?.email, 150),
    about: oneLine(body?.about, 200) || "General enquiry",
    month: oneLine(body?.month, 40),
    travellers: oneLine(body?.travellers, 20),
    message: freeText(body?.message),
    pageUrl: ownPageUrl(body?.pageUrl),
  };
  if (record.name.length < 2) return refuse("Please enter your name");
  if (!isPhone(record.phone)) return refuse(PHONE_HINT);
  if (record.email && !isEmail(record.email)) return refuse("Please enter a valid email address");
  if (tooManyEnquiries(request)) return refuse(TOO_MANY, 429);

  const ok = await deliverEnquiry({
    form: "trip",
    subject: `Website enquiry: ${record.about} - ${record.name}`,
    element: <TripEnquiryTemplate {...record} />,
    record,
  });
  return ok ? accepted() : refuse(FAILED, 500);
}
