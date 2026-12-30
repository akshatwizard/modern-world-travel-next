import { CONTACTS } from "./collect";
import { isFault, number, pageLink, pageName, pathOf, percent, plural, stateInWords } from "./words";

/** Clicks per 100 appearances that are usual at a place in Google's results. */
const usualCtr = (position) => (position < 1.5 ? 0.25 : position < 2.5 ? 0.13 : position < 3.5 ? 0.09 : position < 5.5 ? 0.05 : 0.025);

const OUR_NAME = /modern\s*world|mwt/i;
/** Pages people open for one fact only, such as the phone number. */
const OFFICE = /^\/(contact-us|about-us)$/;
const sum = (rows, name) => rows.reduce((total, row) => total + (row.now?.[name] || 0), 0);

/**
 * Up to six things to do next week, most useful first. Every point comes from
 * a figure of the report; with too few figures a point is left out.
 */
export function advice({ search, index, visits }) {
  const points = [];
  const add = (weight, title, why, todo, link) => points.push({ weight, title, why, todo, link });

  if (index) {
    const faults = index.pages.filter((page) => !page.shown && isFault(page.state));
    if (faults.length) add(100, `Repair ${plural(faults.length, "page")} that Google cannot use`, `For example: ${faults.slice(0, 3).map((page) => pageName(page.url)).join("; ")}.`, "Send this report to the website team. It is a technical fault.", pageLink(faults[0].url));
    const read = index.pages.filter((page) => /crawled - currently not indexed/i.test(page.state));
    if (read.length) {
      const main = [...read].sort((a, b) => rank(a.url) - rank(b.url));
      add(60, `Improve ${plural(read.length, "page")} that Google read but does not show`, `Start with ${main.slice(0, 3).map((page) => pageName(page.url)).join("; ")}.`, stateInWords(read[0].state).todo, pageLink(main[0].url));
    }
  }

  if (search) {
    const pairs = search.pairs.filter((row) => !OUR_NAME.test(row.keys[0]));
    // Near the first page of results: a small improvement brings visitors.
    const near = pairs.filter((row) => row.position > 7.5 && row.position <= 20 && row.impressions >= 20).sort((a, b) => b.impressions / b.position - a.impressions / a.position);
    const used = new Set();
    for (const row of near) {
      const page = pathOf(row.keys[1]);
      if (used.has(page) || used.size === 2) continue;
      used.add(page);
      add(90 - used.size * 5, `Move “${row.keys[0]}” up in Google`, `We are at place ${row.position.toFixed(0)}. People saw us ${number(row.impressions)} times for this search in 4 weeks, with ${plural(row.clicks, "click")}.`, `Open ${pageName(page)}: use these words in the title and the first lines, answer the question behind the search, and link to the page from two or three others.`, pageLink(page));
    }
    // Seen often, high up, but rarely chosen: the title does not convince.
    const pages = new Map();
    for (const row of pairs) {
      if (row.position > 10) continue;
      const page = pages.get(row.keys[1]) || { clicks: 0, impressions: 0, usual: 0 };
      page.clicks += row.clicks;
      page.impressions += row.impressions;
      page.usual += row.impressions * usualCtr(row.position);
      pages.set(row.keys[1], page);
    }
    const [weak] = [...pages].filter(([address, page]) => !OFFICE.test(pathOf(address)) && page.impressions >= 100 && page.clicks < page.usual / 2).sort((a, b) => b[1].usual - b[1].clicks - (a[1].usual - a[1].clicks));
    if (weak) add(75, `Write a better Google title for ${pageName(weak[0])}`, `It was seen ${number(weak[1].impressions)} times on the first page of Google in 4 weeks, but only ${plural(weak[1].clicks, "person", "people")} clicked. About ${number(weak[1].usual)} would be usual.`, "Change the meta title and meta description in the admin panel: say what is special, such as the number of days, the places and what is included.", pageLink(weak[0]));

    // Lost clicks against the week before.
    const now = new Map(search.pages.map((row) => [row.key, row]));
    const [lost] = search.pagesBefore.map((row) => ({ ...row, now: now.get(row.key)?.clicks || 0 })).filter((row) => row.clicks >= 8 && row.now <= row.clicks * 0.6).sort((a, b) => b.clicks - b.now - (a.clicks - a.now));
    if (lost) add(80, `Look at ${pageName(lost.key)}: fewer clicks from Google`, `${number(lost.now)} clicks this week, ${number(lost.clicks)} the week before.`, "Search for its main words on Google. See who stands above us now, and add what our page is missing. After a festival or a season this can be normal.", pageLink(lost.key));

    for (const map of search.sitemaps) {
      if (Number(map.errors) > 0) add(95, "Correct the sitemap", `Google reports ${plural(Number(map.errors), "error")} in ${map.path}.`, "Send this report to the website team.", map.path);
    }
  }

  if (visits) {
    const sessions = visits.totals[0]?.now.sessions || 0;
    const contacts = sum(visits.contacts, "eventCount");
    if (sessions >= 100 && !contacts) add(85, "Check the contact forms and phone links", `${number(sessions)} visits, but no enquiry, call or WhatsApp tap.`, "Send a test enquiry and tap the phone number and WhatsApp on a phone.", pageLink("/contact-us"));

    const contacted = new Set(visits.contactPages.map((row) => pathOf(row.keys[0])));
    const [quiet] = visits.pages.filter((row) => /^\/(tour-package\/[^/]+|city\/[^/]+)$/.test(pathOf(row.key)) && row.now.activeUsers >= 25 && !contacted.has(pathOf(row.key))).sort((a, b) => b.now.activeUsers - a.now.activeUsers);
    if (quiet) add(65, `Turn readers of ${pageName(quiet.key)} into enquiries`, `${plural(quiet.now.activeUsers, "person", "people")} read this page, and nobody used the form, the phone or WhatsApp there.`, "Check that price information, dates and what is included answer the usual questions. A real guest photo or guest words near the form also help.", pageLink(quiet.key));

    const [leaving] = visits.landings.filter((row) => row.key.startsWith("/") && !OFFICE.test(pathOf(row.key)) && row.now.sessions >= 30 && row.now.engagementRate < 0.4).sort((a, b) => b.now.sessions * (1 - b.now.engagementRate) - a.now.sessions * (1 - a.now.engagementRate));
    if (leaving) add(70, `Keep visitors on ${pageName(leaving.key)}`, `${number(leaving.now.sessions)} visits began here, and only ${percent(leaving.now.engagementRate)} of them stayed to read or open another page.`, "Open the page on a phone. The first screen should answer why people came, and offer a clear next step.", pageLink(leaving.key));

    const [best] = [...visits.contactPages.reduce((map, row) => map.set(pathOf(row.keys[0]), (map.get(pathOf(row.keys[0])) || 0) + row.now.eventCount), new Map())].filter(([path]) => /^\/(tour-package|city|blog)\//.test(path)).sort((a, b) => b[1] - a[1]);
    if (best && best[1] >= 3) add(50, `Share ${pageName(best[0])} on social media`, `It brought ${plural(best[1], "contact")} this week, more than any other tour, city or article.`, "Post its link on Instagram, Facebook and Threads.", pageLink(best[0]));
  }

  return points.sort((a, b) => b.weight - a.weight).slice(0, 6);
}

/** Tours first, then cities, articles and the rest: what brings business. */
const rank = (url) => {
  const path = pathOf(url);
  const at = [/^\/tour-package\/[^/]+$/, /^\/city\//, /^\/(blog|tours-location|experience)\//, /^\/destination\//].findIndex((pattern) => pattern.test(path));
  return at < 0 ? 9 : at;
};
export const byImportance = (a, b) => rank(a.url) - rank(b.url);
export const contactName = (event) => CONTACTS[event] || event;
