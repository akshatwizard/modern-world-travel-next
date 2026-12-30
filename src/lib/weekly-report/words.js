import { SITE } from "./collect";

/* Small helpers that turn figures and addresses into plain words. */

export const number = (value) => Math.round(value || 0).toLocaleString("en-IN");
export const percent = (share, digits = 0) => `${((share || 0) * 100).toFixed(digits)}%`;
export const minutes = (seconds) => {
  const whole = Math.round(seconds || 0);
  return whole < 60 ? `${whole} sec` : `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")} min`;
};
export const plural = (count, one, many = `${one}s`) => `${number(count)} ${Math.round(count) === 1 ? one : many}`;

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
export const dayMonth = (date) => `${Number(date.slice(8))} ${MONTHS[Number(date.slice(5, 7)) - 1]}`;
export const weekday = (date) => ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][new Date(`${date}T00:00:00Z`).getUTCDay()];

/**
 * Change against the week before. Below 10 a percentage misleads ("+200%" for
 * 1 to 3), so the difference itself is shown.
 */
export function change(now, before, { lowerIsBetter = false, digits = 0 } = {}) {
  now = now || 0;
  before = before || 0;
  const difference = now - before;
  if (Math.abs(difference) < 0.5 / 10 ** digits) return { text: "same", mood: 0 };
  const sign = difference > 0 ? "+" : "−";
  const size = Math.abs(difference);
  const text = before >= 10 && !digits ? `${sign}${Math.max(1, Math.round((size / before) * 100))}%` : `${sign}${digits ? size.toFixed(digits) : number(size)}`;
  return { text, mood: (difference > 0) === lowerIsBetter ? -1 : 1 };
}

const SMALL = /^(and|to|of|in|the|with|from|a|for|or)$/;
const titled = (slug) =>
  decodeURIComponent(slug).replace(/-packages$/, "").replace(/-\d+$/, "").split(/[-_]+/).filter(Boolean)
    .map((word, i) => (i && SMALL.test(word) ? word : word[0].toUpperCase() + word.slice(1))).join(" ");

const FIXED = {
  "/": "Home page", "/about-us": "About Us", "/contact-us": "Contact Us", "/blog": "Blog list", "/guest-moments": "Guest moments",
  "/international-tour-package": "International tours", "/tours-location": "Tour collections", "/destination": "Places list",
};

/** The path of one of our pages, without the domain and what follows "?". */
export const pathOf = (address) => {
  const path = String(address || "").replace(/^https?:\/\/[^/]+/, "").split(/[?#]/)[0].replace(/\/+$/, "");
  return path || "/";
};

/** A name people recognise: "/city/lucknow-packages" is "Lucknow (city)". */
export function pageName(address) {
  const path = pathOf(address);
  if (FIXED[path]) return FIXED[path];
  const [kind, first, second] = path.split("/").filter(Boolean);
  try {
    if (kind === "tour-package" && second) return `${titled(first)}, ${second.replace("-", " ")}`;
    if (kind === "tour-package" && first) return `${titled(first)} (tour)`;
    if (kind === "city" && first) return `${titled(first)} (city)`;
    if (kind === "destination" && second) return `${titled(second)}, ${titled(first)}`;
    if (kind === "tours-location" && first) return `${titled(first)} (tour collection)`;
    if (kind === "experience" && first) return `${titled(first)} (experience)`;
    if (kind === "blog" && first) return `${titled(first)} (article)`;
  } catch { /* an address with broken characters: shown as it is */ }
  return path;
}
export const pageLink = (address) => SITE + (pathOf(address) === "/" ? "" : pathOf(address));

const CHANNELS = {
  "Organic Search": "Google and other search engines", Direct: "Typed the address, bookmark or unknown", "Organic Social": "Social media", Referral: "Links on other websites",
  "Paid Search": "Search ads", "Paid Social": "Social media ads", Email: "Email", Unassigned: "Unknown", "Organic Video": "YouTube and other videos", "Organic Shopping": "Shopping sites",
  "Cross-network": "Google ads (mixed)", Display: "Banner ads", "AI Assistant": "AI assistants such as ChatGPT",
};
export const channelName = (name) => CHANNELS[name] || name || "Unknown";

const COUNTRIES = { ind: "India", usa: "United States", gbr: "United Kingdom", are: "UAE", npl: "Nepal", lka: "Sri Lanka", tha: "Thailand", vnm: "Vietnam", btn: "Bhutan", can: "Canada", aus: "Australia", sgp: "Singapore", deu: "Germany", fra: "France", jpn: "Japan", mys: "Malaysia", idn: "Indonesia", bgd: "Bangladesh", pak: "Pakistan", rus: "Russia", esp: "Spain", ita: "Italy", nld: "Netherlands", mmr: "Myanmar", kor: "South Korea", chn: "China", sau: "Saudi Arabia", qat: "Qatar", omn: "Oman", kwt: "Kuwait", zaf: "South Africa", bra: "Brazil", nzl: "New Zealand", zzz: "Unknown" };
export const countryName = (code) => COUNTRIES[code] || String(code || "").toUpperCase();

/** What Google's words about a page mean, and what to do. */
const STATES = [
  [/crawled - currently not indexed/i, "Google read the page, but does not show it", "Usually the text is thin or close to another page. Add useful text and link to the page from others."],
  [/discovered - currently not indexed/i, "Google knows the page, but has not read it yet", "Normal for new pages. Links from the home page and city pages help."],
  [/unknown to google/i, "Google has not found the page yet", "Normal for new pages. It is in the sitemap, so Google should find it."],
  [/duplicate|alternate page/i, "Google sees it as a copy of another page", "Make the text of the two pages clearly different."],
  [/noindex/i, "The page tells Google to stay out", "Correct only if the page should be hidden."],
  [/not found|soft 404/i, "Google found an empty or missing page", "Open the page and check it. If it is gone, take it out of the sitemap."],
  [/redirect/i, "The address leads to another page", "The sitemap should list the final address."],
  [/blocked|forbidden|unauthori[sz]ed|server error|5xx|4xx/i, "Google could not open the page", "Tell the website team. This is a technical fault."],
];
export const stateInWords = (state) => {
  const found = STATES.find(([pattern]) => pattern.test(state));
  return found ? { meaning: found[1], todo: found[2] } : { meaning: state, todo: "Open the page in Search Console to see the reason." };
};
export const isFault = (state) => /not found|soft 404|redirect|blocked|forbidden|unauthori|server error|5xx|4xx|noindex/i.test(state);
