import { EnquiryModalTemplate } from "@/components/Email/EnquiryModalTemplate";
import { isEmail, isPhone, PHONE_HINT } from "@/lib/contact-fields";
import { FAILED, TOO_MANY, accepted, deliverEnquiry, freeText, oneLine, ownPageUrl, refuse, tooManyEnquiries } from "@/lib/enquiry";

/** "Book This Tour" pop-up. */
export async function POST(request) {
  try {
    const body = await request.json();
    if (body.website) return accepted();
    const title = oneLine(body.title, 200);
    const name = oneLine(body.name, 100);
    const phone = oneLine(body.phone, 30);
    const email = oneLine(body.email, 150);
    const message = freeText(body.message);
    const currenturl = ownPageUrl(body.currenturl);
    if (!name || !phone) return refuse("Missing required fields");
    if (!isPhone(phone)) return refuse(PHONE_HINT);
    if (email && !isEmail(email)) return refuse("Invalid email address");
    if (tooManyEnquiries(request)) return refuse(TOO_MANY, 429);

    const ok = await deliverEnquiry({
      form: "book-tour",
      subject: `New Itinerary Enquiry From - ${name}`,
      element: <EnquiryModalTemplate {...{ title, name, phone, email, message, currenturl }} source={oneLine(body.source)} />,
      record: { name, phone, email, about: title, message, pageUrl: currenturl },
    });
    return ok ? accepted() : refuse(FAILED, 500);
  } catch (error) {
    console.error("Server error:", error);
    return refuse("Internal server error", 500);
  }
}
