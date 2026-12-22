import { ContactUsTemplate } from "@/components/Email/ContactUsTemplate";
import { isEmail, isPhone, PHONE_HINT } from "@/lib/contact-fields";
import { FAILED, TOO_MANY, accepted, deliverEnquiry, freeText, oneLine, refuse, tooManyEnquiries } from "@/lib/enquiry";

/** Contact page form. */
export async function POST(request) {
  try {
    const body = await request.json();
    if (body.website) return accepted("Message sent successfully");
    const name = oneLine(body.name, 100);
    const phone = oneLine(body.phone, 30);
    const email = oneLine(body.email, 150);
    const message = freeText(body.message);
    if (!name || !phone || !email || !message) return refuse("Missing required fields");
    if (!isPhone(phone)) return refuse(PHONE_HINT);
    if (!isEmail(email)) return refuse("Invalid email address");
    if (tooManyEnquiries(request)) return refuse(TOO_MANY, 429);

    const ok = await deliverEnquiry({
      form: "contact",
      subject: `New Contact Form Submission - ${name}`,
      element: <ContactUsTemplate {...{ name, phone, email, message }} />,
      record: { name, phone, email, about: "Contact page", message },
    });
    return ok ? accepted("Message sent successfully") : refuse(FAILED, 500);
  } catch (error) {
    console.error("Server error:", error);
    return refuse("Internal server error", 500);
  }
}
