import React from "react";

/** Sent to the visitor after an enquiry. Never repeats what they typed, apart from their name. */
export function AcknowledgementTemplate({ name }) {
  return (
    <div style={{ fontFamily: "Arial, sans-serif", fontSize: "16px", lineHeight: 1.6, color: "#1d2b3a", maxWidth: "560px" }}>
      <p>{name ? `Dear ${name},` : "Hello,"}</p>
      <p>
        Thank you for writing to Modern World Travel. We have received your enquiry, and one of our
        travel advisors will contact you to talk through your dates and plans.
      </p>
      <p>
        If it is urgent, call us on{" "}
        <a href="tel:+919839901531" style={{ color: "#004d91" }}>+91 98399 01531</a> or{" "}
        <a href="tel:+919451311551" style={{ color: "#004d91" }}>+91 94513 11551</a>. You can also reply to
        this email.
      </p>
      <p>
        Warm regards,
        <br />
        Modern World Travel
        <br />
        Mumukshu Bhawan, Assi, Varanasi 221005
        <br />
        <a href="https://www.modernworldtravel.com" style={{ color: "#004d91" }}>www.modernworldtravel.com</a>
      </p>
      <p style={{ fontSize: "13px", color: "#5a6875" }}>
        You are receiving this because this email address was entered in an enquiry form on our website.
        If that wasn&apos;t you, you can ignore it.
      </p>
    </div>
  );
}
