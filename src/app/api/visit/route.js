import { createHmac } from "node:crypto";
import { isbot } from "isbot";
import { DRUPAL_BASE_URL } from "@/lib/drupal";
import { visitPath } from "@/lib/visit-path";

/**
 * Receives page visits from VisitCounter and passes real ones to the admin
 * panel (admin/content/visits). Always answers 204, so a sender cannot tell
 * whether the visit was counted.
 *
 * The visitor's IP address is only used here, in memory, to make a code that
 * is different every day. It is never stored or passed on.
 */

const nothing = () => new Response(null, { status: 204 });

// More than 40 pages in 10 minutes from one address is not a person reading.
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 40;
const recent = new Map();
function tooFast(key) {
  const now = Date.now();
  if (recent.size > 10000) recent.clear();
  const times = (recent.get(key) || []).filter((time) => now - time < WINDOW_MS);
  times.push(now);
  recent.set(key, times);
  return times.length > MAX_PER_WINDOW;
}

const EXTRA_BOTS = /headless|phantom|puppeteer|playwright|selenium|lighthouse|pagespeed|gtmetrix|pingdom|uptime|monitor|preview|scan|python|curl|wget|axios|node-fetch|go-http|java\//i;

function looksLikeABot(request) {
  const agent = request.headers.get("user-agent") || "";
  return (
    agent.length < 25 ||
    isbot(agent) ||
    EXTRA_BOTS.test(agent) ||
    /headless/i.test(request.headers.get("sec-ch-ua") || "") ||
    !request.headers.get("accept-language")
  );
}

export async function POST(request) {
  const secret = process.env.REVALIDATE_SECRET;
  // Previews and local copies must not add to the real numbers.
  if (!secret || (process.env.VERCEL_ENV && process.env.VERCEL_ENV !== "production")) return nothing();

  const host = request.headers.get("host");
  const origin = request.headers.get("origin") || "";
  const site = request.headers.get("sec-fetch-site");
  if (origin.replace(/^https?:\/\//, "") !== host || (site && site !== "same-origin") || looksLikeABot(request)) return nothing();

  let path = "";
  try {
    const text = await request.text();
    if (text.length < 500) path = visitPath(JSON.parse(text).path);
  } catch {
    // not one of ours
  }
  if (!path) return nothing();

  let ip = (request.headers.get("x-forwarded-for") || "").split(",")[0].trim();
  if (ip.includes(":")) ip = ip.split(":").slice(0, 4).join(":"); // phones change the rest of an IPv6 address all day
  if (!ip || tooFast(ip)) return nothing();

  const day = new Date(Date.now() + 5.5 * 3600 * 1000).toISOString().slice(0, 10); // India time
  const visitor = createHmac("sha256", secret).update(`${day}|${ip}|${request.headers.get("user-agent")}`).digest("hex").slice(0, 32);
  try {
    const response = await fetch(`${DRUPAL_BASE_URL}/api/visit/save`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-MWT-Site-Secret": secret },
      body: JSON.stringify({ path, visitor }),
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) console.error("Visit not saved:", response.status);
  } catch (error) {
    console.error("Visit not saved:", error.message);
  }
  return nothing();
}
