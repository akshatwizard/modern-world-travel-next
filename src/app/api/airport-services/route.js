import { AirportEnquiryTemplate } from "@/components/Email/AirportEnquiryTemplate";
import { isEmail, isPhone, PHONE_HINT } from "@/lib/contact-fields";
import { FAILED, TOO_MANY, accepted, deliverEnquiry, freeText, oneLine, ownPageUrl, refuse, tooManyEnquiries } from "@/lib/enquiry";

/** Airport services pop-up. */
export async function POST(request) {
  try {
    const body = await request.json();
    if (body.website) return accepted();
    const name = oneLine(body.name, 100);
    const phone = oneLine(body.phone, 30);
    const email = oneLine(body.email, 150);
    const nationality = oneLine(body.nationality, 80);
    const city = oneLine(body.city, 120);
    const date = oneLine(body.date, 40);
    const guests = oneLine(body.guests, 20);
    const language = oneLine(body.language, 60);
    const services = oneLine(Array.isArray(body.services) ? body.services.join(", ") : body.services, 400);
    const message = freeText(body.message);
    const currenturl = ownPageUrl(body.currenturl);
    if (!name || !phone || !nationality || !city || !date || !guests) {
      return refuse("Missing required fields. Please fill all required fields.");
    }
    if (!isPhone(phone)) return refuse(PHONE_HINT);
    if (email && !isEmail(email)) return refuse("Invalid email address");
    if (tooManyEnquiries(request)) return refuse(TOO_MANY, 429);

    const extra = [`Nationality: ${nationality}`, language && `Language: ${language}`, services && `Services: ${services}`, message];
    const ok = await deliverEnquiry({
      form: "airport",
      subject: `New Airport Service Enquiry From - ${name}`,
      element: (
        <AirportEnquiryTemplate
          {...{ name, phone, email, nationality, city, guests, language, services, message, currenturl }}
          travelDate={date}
          source={oneLine(body.source)}
          defaultCity={oneLine(body.defaultCity, 120)}
        />
      ),
      record: {
        name, phone, email, about: `Airport services: ${city}`, month: date, travellers: guests,
        message: extra.filter(Boolean).join("\n"), pageUrl: currenturl,
      },
    });
    return ok ? accepted() : refuse(FAILED, 500);
  } catch (error) {
    console.error("Server error:", error);
    return refuse("Internal server error", 500);
  }
}
