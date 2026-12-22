/** Field checks shared by the enquiry forms and the server. */

export const isEmail = (value) =>
  /^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]{2,}$/.test(String(value ?? "").trim()) && String(value).trim().length <= 150;

/** Indian or international number: 8 to 15 digits, with an optional + and spaces, dashes, dots or brackets. */
export const isPhone = (value) => {
  const text = String(value ?? "").trim();
  const digits = text.replace(/\D/g, "");
  return /^\+?[\d\s().-]+$/.test(text) && digits.length >= 8 && digits.length <= 15;
};

export const PHONE_HINT = "Enter a valid phone number, with the country code if you are outside India";
