import { HomeEmailTemplate } from "@/components/Email/HomeEmailTemplate";
import { isEmail, isPhone } from "@/lib/contact-fields";
import { FAILED, TOO_MANY, accepted, deliverEnquiry, oneLine, refuse, tooManyEnquiries } from "@/lib/enquiry";

/** Home page banner form. "phoneEmail" is one box that takes either. */
export async function POST(request) {
  try {
    const body = await request.json();
    if (body.website) return accepted("Email sent successfully");
    const name = oneLine(body.name, 100);
    const phoneEmail = oneLine(body.phoneEmail, 150);
    const destination = oneLine(body.destination, 200);
    const formattedDate = oneLine(body.formattedDate, 60);
    if (!name || !phoneEmail || !destination || !formattedDate) return refuse("Missing required fields");
    if (!isEmail(phoneEmail) && !isPhone(phoneEmail)) return refuse("Please enter a valid phone number or email");
    if (tooManyEnquiries(request)) return refuse(TOO_MANY, 429);

    const ok = await deliverEnquiry({
      form: "home",
      subject: `Modern World Travel Home Enquiry from ${name}`,
      element: <HomeEmailTemplate {...{ name, phoneEmail, destination, formattedDate }} />,
      record: {
        name,
        phone: isPhone(phoneEmail) ? phoneEmail : "",
        email: isEmail(phoneEmail) ? phoneEmail : "",
        about: destination,
        month: formattedDate,
      },
    });
    return ok ? accepted("Email sent successfully") : refuse(FAILED, 500);
  } catch (error) {
    console.error("Server error:", error);
    return refuse("Internal server error", 500);
  }
}
