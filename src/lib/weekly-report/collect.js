/** Reads everything the weekly report needs. */
const SEARCH = "https://searchconsole.googleapis.com";
const ANALYTICS = "https://analyticsdata.googleapis.com/v1beta";
export const SITE = "https://www.modernworldtravel.com";
const DOMAIN = "modernworldtravel.com";

/* ---------------------------------------------------------------- dates */

const DAY = 86400000;
const iso = (time) => new Date(time).toISOString().slice(0, 10);

/** The last full week, Monday to Sunday in India, the week before, and 28 days for the advice. */
export function periods(now = Date.now()) {
  const today = Date.parse(`${iso(now + 5.5 * 3600000)}T00:00:00Z`);
  const end = today - (new Date(today).getUTCDay() || 7) * DAY;
  return {
    week: { from: iso(end - 6 * DAY), to: iso(end) },
    before: { from: iso(end - 13 * DAY), to: iso(end - 7 * DAY) },
    month: { from: iso(end - 27 * DAY), to: iso(end) },
  };
}

/* ------------------------------------------------------- Search Console */

/** Our property: the whole domain if there is one, else the www address. */
async function property(call) {
  const { siteEntry = [] } = await call(`${SEARCH}/webmasters/v3/sites`);
  const ours = siteEntry.filter((site) => site.permissionLevel !== "siteUnverifiedUser" && site.siteUrl.replace(/\/$/, "").endsWith(DOMAIN));
  const found = [`sc-domain:${DOMAIN}`, `${SITE}/`].map((url) => ours.find((site) => site.siteUrl === url)).find(Boolean) || ours[0];
  if (!found) throw new Error("The Google account that gave the permission has no access to modernworldtravel.com in Search Console.");
  return found.siteUrl;
}

export async function searchData(call, { week, before, month }) {
  const site = await property(call);
  const base = `${SEARCH}/webmasters/v3/sites/${encodeURIComponent(site)}`;
  const ask = (range, dimensions = [], rowLimit = 1000) =>
    call(`${base}/searchAnalytics/query`, { startDate: range.from, endDate: range.to, dimensions, rowLimit, type: "web", dataState: "all" });
  const rows = (result) => (result.rows || []).map(({ keys = [], ...figures }) => ({ key: keys[0], keys, ...figures }));
  const total = (result) => rows(result)[0] || { clicks: 0, impressions: 0, ctr: 0, position: 0 };

  const [now, then, days, queries, queriesBefore, pages, pagesBefore, devices, countries, pairs, sitemaps] = await Promise.all([
    ask(week), ask(before), ask(week, ["date"]), ask(week, ["query"]), ask(before, ["query"]), ask(week, ["page"]), ask(before, ["page"]),
    ask(week, ["device"]), ask(week, ["country"]), ask(month, ["query", "page"], 5000), call(`${base}/sitemaps`),
  ]);
  return {
    site,
    total: total(now),
    totalBefore: total(then),
    days: rows(days),
    // Google is still counting from this day on.
    openFrom: days.metadata?.first_incomplete_date || days.metadata?.firstIncompleteDate || "",
    queries: rows(queries),
    queriesBefore: rows(queriesBefore),
    pages: rows(pages),
    pagesBefore: rows(pagesBefore),
    devices: rows(devices),
    countries: rows(countries),
    pairs: rows(pairs),
    sitemaps: sitemaps.sitemap || [],
  };
}

/**
 * Asks Google about every page of our sitemap: is it in the search results?
 * Google allows 600 questions a minute and 2,000 a day.
 */
export async function indexData(call, site, deadline) {
  const xml = await fetch(`${SITE}/sitemap.xml`, { cache: "no-store", signal: AbortSignal.timeout(30000) }).then((response) => response.text());
  const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1].replace(/&amp;/g, "&"));
  if (!urls.length) throw new Error("The sitemap could not be read.");
  const pages = [];
  let next = 0;
  let failed = 0;
  let reason;
  const worker = async () => {
    while (next < urls.length && Date.now() < deadline && failed < 15) {
      const url = urls[next++];
      const started = Date.now();
      try {
        const { inspectionResult } = await call(`${SEARCH}/v1/urlInspection/index:inspect`, { inspectionUrl: url, siteUrl: site });
        const status = inspectionResult?.indexStatusResult || {};
        pages.push({ url, shown: status.verdict === "PASS", state: status.coverageState || "Unknown", crawled: status.lastCrawlTime || "" });
      } catch (error) {
        failed++;
        reason = error;
      }
      const rest = 900 - (Date.now() - started);
      if (rest > 0) await new Promise((done) => setTimeout(done, rest));
    }
  };
  await Promise.all(Array.from({ length: 8 }, worker));
  if (!pages.length) throw reason || new Error("There was no time to check the pages.");
  return { total: urls.length, pages };
}

/* ------------------------------------------------------------ Analytics */

export const CONTACTS = { generate_lead: "Enquiry forms", phone_tap: "Taps on the phone number", whatsapp_tap: "Taps on WhatsApp", email_tap: "Taps on the email address" };

export async function visitData(call, { week, before }) {
  const id = (process.env.GA4_PROPERTY_ID || "").replace(/\D/g, "");
  if (!id) throw new Error("The setting GA4_PROPERTY_ID is missing in Vercel.");
  const now = { startDate: week.from, endDate: week.to, name: "now" };
  const then = { startDate: before.from, endDate: before.to, name: "then" };
  const contactsOnly = { filter: { fieldName: "eventName", inListFilter: { values: Object.keys(CONTACTS) } } };
  const report = (dimensions, metrics, { compare = false, limit = 50, filter } = {}) => ({
    dateRanges: compare ? [now, then] : [now],
    dimensions: dimensions.map((name) => ({ name })),
    metrics: metrics.map((name) => ({ name })),
    orderBys: [{ metric: { metricName: metrics[0] }, desc: true }],
    limit,
    ...(filter ? { dimensionFilter: filter } : {}),
  });
  const wanted = {
    totals: report([], ["activeUsers", "newUsers", "sessions", "screenPageViews", "engagementRate", "averageSessionDuration", "screenPageViewsPerSession"], { compare: true }),
    channels: report(["sessionDefaultChannelGroup"], ["sessions", "engagementRate"], { compare: true }),
    sources: report(["sessionSource", "sessionMedium"], ["sessions", "engagementRate"]),
    landings: report(["landingPage"], ["sessions", "engagementRate", "screenPageViewsPerSession"], { limit: 100 }),
    pages: report(["pagePath"], ["screenPageViews", "activeUsers", "userEngagementDuration"], { compare: true, limit: 500 }),
    steps: report(["pageReferrer", "pagePath"], ["eventCount"], { limit: 1000, filter: { filter: { fieldName: "eventName", stringFilter: { value: "page_view" } } } }),
    contacts: report(["eventName"], ["eventCount"], { compare: true, filter: contactsOnly }),
    contactPages: report(["pagePath", "eventName"], ["eventCount"], { limit: 200, filter: contactsOnly }),
    contactChannels: report(["sessionDefaultChannelGroup", "eventName"], ["eventCount"], { limit: 200, filter: contactsOnly }),
    devices: report(["deviceCategory"], ["activeUsers"]),
    countries: report(["country"], ["activeUsers"]),
    cities: report(["city"], ["activeUsers"]),
  };
  const names = Object.keys(wanted);
  const groups = [names.slice(0, 5), names.slice(5, 10), names.slice(10)];
  const answers = (await Promise.all(groups.map((group) => call(`${ANALYTICS}/properties/${id}:batchRunReports`, { requests: group.map((name) => wanted[name]) })))).flatMap((answer) => answer.reports);

  const data = {};
  names.forEach((name, i) => {
    const { dimensionHeaders = [], metricHeaders = [], rows = [] } = answers[i] || {};
    const rangeAt = dimensionHeaders.findIndex((header) => header.name === "dateRange");
    const found = new Map();
    for (const row of rows) {
      const keys = (row.dimensionValues || []).map((cell) => cell.value).filter((_, at) => at !== rangeAt);
      const range = rangeAt < 0 ? "now" : row.dimensionValues[rangeAt].value;
      const id = keys.join("\u0000");
      if (!found.has(id)) found.set(id, { key: keys[0] ?? "", keys, now: {}, then: {} });
      found.get(id)[range] = Object.fromEntries(metricHeaders.map((header, at) => [header.name, Number(row.metricValues[at].value) || 0]));
    }
    data[name] = [...found.values()];
  });
  return data;
}
