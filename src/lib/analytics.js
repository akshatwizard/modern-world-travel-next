/**
 * Sends an event to Google Analytics. Does nothing in previews or when a
 * visitor blocks Analytics. Never pass a name, phone number, email or message:
 * Google does not allow personal details.
 */
export function track(name, details = {}) {
  if (typeof window !== "undefined") window.gtag?.("event", name, details);
}

/** An enquiry was received. "generate_lead" is Google's own name for this. */
export const trackEnquiry = (form, about = "") =>
  track("generate_lead", { form_name: form, ...(about ? { enquiry_about: about.slice(0, 100) } : {}) });
