import { CONTACTS, SITE } from "./collect";
import { advice, byImportance, contactName } from "./advice";
import { change, channelName, countryName, dayMonth, isFault, minutes, number, pageLink, pageName, pathOf, percent, plural, stateInWords, weekday } from "./words";

/**
 * Turns the figures into one report: the email and the PDF both draw this.
 *
 * section = { title, note?, tables: [{ title, note?, columns, rows, empty }] }
 * column  = { name, wide?, right? }; cell = text or { text, link?, mood?, bar? }
 */
/** Google Analytics counts the website from this day on. */
const ANALYTICS_SINCE = "2026-12-23";

const text = (name) => ({ name, wide: true });
const figure = (name) => ({ name, right: true });
const page = (address) => ({ text: pageName(address), link: pageLink(address) });
const trend = (now, before, options) => {
  const { text: words, mood } = change(now, before, options);
  return { text: words, mood };
};
/** Places won (+) or lost (−) in Google's results. */
const moved = (places) => (Math.abs(places) < 0.05 ? "same" : { text: `${places > 0 ? "up" : "down"} ${Math.abs(places).toFixed(1)}`, mood: places > 0 ? 1 : -1 });
const total = (rows, name, range = "now") => rows.reduce((all, row) => all + (row[range]?.[name] || 0), 0);
const isPage = (key) => String(key).startsWith("/");

export function buildReport({ range, search, index, visits, problems }) {
  const { week, before } = range;
  const summary = [];
  const sentences = [];
  const sections = [];

  /* ----- in short ----- */
  if (visits) {
    const all = visits.totals[0] || { now: {}, then: {} };
    const contacts = total(visits.contacts, "eventCount");
    const contactsBefore = total(visits.contacts, "eventCount", "then");
    summary.push(
      { label: "Visitors", value: number(all.now.activeUsers), ...pick(change(all.now.activeUsers, all.then.activeUsers)) },
      { label: "Contacts", value: number(contacts), ...pick(change(contacts, contactsBefore)) },
    );
    const parts = visits.contacts.filter((row) => row.now.eventCount).map((row) => `${contactName(row.key)[0].toLowerCase()}${contactName(row.key).slice(1)}: ${number(row.now.eventCount)}`);
    sentences.push(`${plural(all.now.activeUsers, "person", "people")} visited the website and looked at ${plural(all.now.screenPageViews, "page")}.`);
    sentences.push(contacts ? `The website brought ${plural(contacts, "contact")} (${parts.join(", ")}).` : "Nobody used the enquiry form, the phone number or WhatsApp on the website this week.");
    const [first] = [...visits.channels].sort((a, b) => (b.now.sessions || 0) - (a.now.sessions || 0));
    const visitsNow = total(visits.channels, "sessions");
    if (first && visitsNow) sentences.push(`Most visits came from: ${channelName(first.key)} (${percent(first.now.sessions / visitsNow)}).`);
  }
  if (search) {
    summary.push(
      { label: "Seen on Google", value: number(search.total.impressions), ...pick(change(search.total.impressions, search.totalBefore.impressions)) },
      { label: "Clicks from Google", value: number(search.total.clicks), ...pick(change(search.total.clicks, search.totalBefore.clicks)) },
    );
    sentences.push(`Our pages appeared ${plural(search.total.impressions, "time")} in Google's results and got ${plural(search.total.clicks, "click")}.`);
  }
  if (index) {
    const shown = index.pages.filter((item) => item.shown).length;
    sentences.push(`Google shows ${number(shown)} of the ${number(index.pages.length)} pages we asked about.`);
  }

  /* ----- appearance on Google ----- */
  if (search) {
    const { total: now, totalBefore: then } = search;
    const old = new Map(search.queriesBefore.map((row) => [row.key, row]));
    const oldPages = new Map(search.pagesBefore.map((row) => [row.key, row]));
    const nowQueries = new Map(search.queries.map((row) => [row.key, row]));
    const most = Math.max(1, ...search.days.map((row) => row.impressions));
    const moves = search.queries.filter((row) => row.impressions >= 5 && (old.get(row.key)?.impressions || 0) >= 5)
      .map((row) => ({ ...row, was: old.get(row.key).position, moved: old.get(row.key).position - row.position })).filter((row) => Math.abs(row.moved) >= 1);
    const fresh = search.queries.filter((row) => !old.has(row.key)).sort((a, b) => b.impressions - a.impressions).slice(0, 8);
    const gone = [...old.values()].filter((row) => row.clicks > 0 && !(nowQueries.get(row.key)?.clicks > 0)).sort((a, b) => b.clicks - a.clicks).slice(0, 5);
    sections.push({
      title: "How we appear on Google",
      note: search.openFrom && search.openFrom <= week.to ? `Google is still counting the days from ${dayMonth(search.openFrom)}. These figures can still rise a little.` : "",
      tables: [
        {
          title: "Overview",
          columns: [text("Figure"), figure("This week"), figure("Week before"), figure("Change")],
          rows: [
            ["Seen in the results", number(now.impressions), number(then.impressions), trend(now.impressions, then.impressions)],
            ["Clicks to our website", number(now.clicks), number(then.clicks), trend(now.clicks, then.clicks)],
            ["Clicks per 100 times seen", (now.ctr * 100).toFixed(1), (then.ctr * 100).toFixed(1), trend(now.ctr * 100, then.ctr * 100, { digits: 1 })],
            ["Average place (1 is the top)", now.impressions ? now.position.toFixed(1) : "–", then.impressions ? then.position.toFixed(1) : "–", now.impressions && then.impressions ? moved(then.position - now.position) : "–"],
          ],
        },
        {
          title: "Day by day",
          columns: [{ name: "Day" }, text("Times seen"), figure("Seen"), figure("Clicks")],
          rows: search.days.map((row) => [`${weekday(row.key)}, ${dayMonth(row.key)}`, { text: "", bar: row.impressions / most }, number(row.impressions), number(row.clicks)]),
        },
        {
          title: "What people searched for",
          note: "Google hides rare searches, so the list does not add up to all clicks.",
          columns: [text("Search"), figure("Seen"), figure("Clicks"), figure("Place"), figure("Clicks before")],
          rows: [...search.queries].sort((a, b) => b.clicks - a.clicks || b.impressions - a.impressions).slice(0, 15).map((row) => [row.key, number(row.impressions), number(row.clicks), row.position.toFixed(1), number(old.get(row.key)?.clicks)]),
        },
        {
          title: "Searches where we moved",
          columns: [text("Search"), figure("Place now"), figure("Place before"), figure("Change")],
          rows: [...moves].sort((a, b) => Math.abs(b.moved) * Math.sqrt(b.impressions) - Math.abs(a.moved) * Math.sqrt(a.impressions)).slice(0, 10)
            .map((row) => [row.key, row.position.toFixed(1), row.was.toFixed(1), moved(row.moved)]),
          empty: "No clear moves this week.",
        },
        {
          title: "New searches that found us",
          columns: [text("Search"), figure("Seen"), figure("Clicks"), figure("Place")],
          rows: fresh.map((row) => [row.key, number(row.impressions), number(row.clicks), row.position.toFixed(1)]),
          empty: "No new searches this week.",
        },
        ...(gone.length ? [{
          title: "Searches that brought clicks last week, but not this week",
          columns: [text("Search"), figure("Clicks before"), figure("Place before")],
          rows: gone.map((row) => [row.key, number(row.clicks), row.position.toFixed(1)]),
        }] : []),
        {
          title: "Our pages on Google",
          columns: [text("Page"), figure("Seen"), figure("Clicks"), figure("Place"), figure("Clicks before")],
          rows: [...search.pages].sort((a, b) => b.clicks - a.clicks || b.impressions - a.impressions).slice(0, 15).map((row) => [page(row.key), number(row.impressions), number(row.clicks), row.position.toFixed(1), number(oldPages.get(row.key)?.clicks)]),
        },
        {
          title: "Searches by device and country",
          columns: [text("Where"), figure("Seen"), figure("Clicks")],
          rows: [
            ...search.devices.map((row) => [{ MOBILE: "Phone", DESKTOP: "Computer", TABLET: "Tablet" }[row.key] || row.key, number(row.impressions), number(row.clicks)]),
            ...[...search.countries].sort((a, b) => b.clicks - a.clicks || b.impressions - a.impressions).slice(0, 5).map((row) => [countryName(row.key), number(row.impressions), number(row.clicks)]),
          ],
        },
      ],
    });
  }

  /* ----- visitors ----- */
  if (visits) {
    const all = visits.totals[0] || { now: {}, then: {} };
    const visitsNow = total(visits.channels, "sessions");
    const share = (value) => percent(value / Math.max(1, visitsNow));
    const mostUsers = Math.max(1, ...visits.devices.map((row) => row.now.activeUsers));
    const contactBy = (rows) => rows.reduce((map, row) => map.set(row.keys[0], (map.get(row.keys[0]) || 0) + row.now.eventCount), new Map());
    const channelContacts = contactBy(visits.contactChannels);
    sections.push({
      title: "How visitors reach the website",
      tables: [
        {
          title: "Where visits come from",
          columns: [text("Way"), figure("Visits"), figure("Share"), figure("Change"), figure("Contacts")],
          rows: [...visits.channels].filter((row) => row.now.sessions || row.then.sessions).sort((a, b) => (b.now.sessions || 0) - (a.now.sessions || 0))
            .map((row) => [channelName(row.key), number(row.now.sessions), share(row.now.sessions || 0), trend(row.now.sessions, row.then.sessions), number(channelContacts.get(row.key))]),
        },
        {
          title: "The exact sources",
          columns: [text("Source"), text("Kind"), figure("Visits"), figure("Stayed")],
          rows: visits.sources.slice(0, 10).map((row) => [row.keys[0] === "(direct)" ? "Direct" : row.keys[0], { "(none)": "no source known", organic: "search", referral: "link", social: "social media", cpc: "ad" }[row.keys[1]] || row.keys[1], number(row.now.sessions), percent(row.now.engagementRate)]),
        },
        {
          title: "First page of the visit",
          note: "“Stayed” means that people read for at least 10 seconds, opened a second page or contacted us.",
          columns: [text("Page"), figure("Visits"), figure("Stayed"), figure("Pages per visit")],
          rows: visits.landings.filter((row) => isPage(row.key)).slice(0, 12).map((row) => [page(row.key), number(row.now.sessions), percent(row.now.engagementRate), row.now.screenPageViewsPerSession.toFixed(1)]),
        },
        {
          title: "Phone or computer",
          columns: [{ name: "Device" }, text("Share"), figure("Visitors")],
          rows: visits.devices.map((row) => [{ mobile: "Phone", desktop: "Computer", tablet: "Tablet" }[row.key] || row.key, { text: "", bar: row.now.activeUsers / mostUsers }, number(row.now.activeUsers)]),
        },
        ...[["Countries", "Country", visits.countries], ["Cities", "City", visits.cities]].map(([title, name, rows]) => ({
          title,
          columns: [text(name), figure("Visitors")],
          rows: rows.filter((row) => row.key && row.key !== "(not set)").slice(0, 8).map((row) => [row.key, number(row.now.activeUsers)]),
        })),
      ],
    });

    // From one page of ours to the next: Google Analytics keeps the page before.
    const steps = new Map();
    for (const row of visits.steps) {
      const [from, to] = row.keys;
      if (!/^https?:\/\/(www\.)?modernworldtravel\.com(\/|$)/.test(from) || !isPage(to) || pathOf(from) === pathOf(to)) continue;
      const key = `${pathOf(from)}\n${pathOf(to)}`;
      steps.set(key, (steps.get(key) || 0) + row.now.eventCount);
    }
    const contactPages = new Map();
    for (const row of visits.contactPages) {
      const entry = contactPages.get(pathOf(row.keys[0])) || {};
      entry[row.keys[1]] = (entry[row.keys[1]] || 0) + row.now.eventCount;
      contactPages.set(pathOf(row.keys[0]), entry);
    }
    sections.push({
      title: "What visitors do on the website",
      tables: [
        {
          title: "Overview",
          columns: [text("Figure"), figure("This week"), figure("Week before"), figure("Change")],
          rows: [
            ["Visitors", number(all.now.activeUsers), number(all.then.activeUsers), trend(all.now.activeUsers, all.then.activeUsers)],
            ["New visitors", number(all.now.newUsers), number(all.then.newUsers), trend(all.now.newUsers, all.then.newUsers)],
            ["Visits", number(all.now.sessions), number(all.then.sessions), trend(all.now.sessions, all.then.sessions)],
            ["Pages opened", number(all.now.screenPageViews), number(all.then.screenPageViews), trend(all.now.screenPageViews, all.then.screenPageViews)],
            ["Pages per visit", (all.now.screenPageViewsPerSession || 0).toFixed(1), (all.then.screenPageViewsPerSession || 0).toFixed(1), trend(all.now.screenPageViewsPerSession, all.then.screenPageViewsPerSession, { digits: 1 })],
            ["Average length of a visit", minutes(all.now.averageSessionDuration), minutes(all.then.averageSessionDuration), trendTime(all.now.averageSessionDuration, all.then.averageSessionDuration)],
          ],
        },
        {
          title: "Most read pages",
          columns: [text("Page"), figure("Opened"), figure("Visitors"), figure("Reading time"), figure("Change")],
          rows: visits.pages.filter((row) => isPage(row.key) && row.now.screenPageViews).sort((a, b) => b.now.screenPageViews - a.now.screenPageViews).slice(0, 15)
            .map((row) => [page(row.key), number(row.now.screenPageViews), number(row.now.activeUsers), minutes(row.now.userEngagementDuration / Math.max(1, row.now.activeUsers)), trend(row.now.screenPageViews, row.then.screenPageViews)]),
        },
        {
          title: "From one page to the next",
          note: "The steps that visitors took most often.",
          columns: [text("From"), text("To"), figure("Times")],
          rows: [...steps].sort((a, b) => b[1] - a[1]).slice(0, 12).map(([key, times]) => [...key.split("\n").map(page), number(times)]),
          empty: "Too few visitors opened a second page to show a pattern.",
        },
      ],
    });
    sections.push({
      title: "Enquiries, calls and WhatsApp",
      note: "A tap on the phone number or WhatsApp is counted when it happens. Whether a talk followed, only the office knows. Names and numbers of guests are not in this report.",
      tables: [
        {
          title: "How people contacted us",
          columns: [text("Way"), figure("This week"), figure("Week before"), figure("Change")],
          rows: Object.keys(CONTACTS).map((event) => {
            const row = visits.contacts.find((item) => item.key === event) || { now: {}, then: {} };
            return [CONTACTS[event], number(row.now.eventCount), number(row.then.eventCount), trend(row.now.eventCount, row.then.eventCount)];
          }),
        },
        {
          title: "Pages where people contacted us",
          columns: [text("Page"), figure("Form"), figure("Phone"), figure("WhatsApp"), figure("Email")],
          rows: [...contactPages].map(([path, counts]) => ({ path, counts, all: Object.values(counts).reduce((a, b) => a + b, 0) })).sort((a, b) => b.all - a.all).slice(0, 12)
            .map(({ path, counts }) => [page(path), ...Object.keys(CONTACTS).map((event) => number(counts[event]))]),
          empty: "No contacts this week.",
        },
      ],
    });
  }

  /* ----- problems ----- */
  if (index || search) {
    const tables = [];
    if (index) {
      const hidden = index.pages.filter((item) => !item.shown);
      const groups = [...hidden.reduce((map, item) => map.set(item.state, [...(map.get(item.state) || []), item]), new Map())].sort((a, b) => Number(isFault(b[0])) - Number(isFault(a[0])) || b[1].length - a[1].length);
      const shown = index.pages.length - hidden.length;
      tables.push({
        title: "Pages in Google",
        note: `${index.pages.length < index.total ? `Google answered for ${number(index.pages.length)} of our ${number(index.total)} pages this time. ` : ""}Shown by Google: ${number(shown)}. Not shown: ${number(hidden.length)}.`,
        columns: [text("Why a page is not shown"), text("What to do"), figure("Pages")],
        rows: groups.map(([state, items]) => { const { meaning, todo } = stateInWords(state); return [{ text: meaning, mood: isFault(state) ? -1 : 0 }, todo, number(items.length)]; }),
        empty: "Google shows all of them.",
      });
      if (hidden.length) tables.push({
        title: "The most important pages that Google does not show",
        columns: [text("Page"), text("Reason")],
        rows: [...hidden].sort((a, b) => Number(isFault(b.state)) - Number(isFault(a.state)) || byImportance(a, b)).slice(0, 12).map((item) => [page(item.url), stateInWords(item.state).meaning]),
      });
    }
    if (search) tables.push({
      title: "Sitemap",
      columns: [text("File"), figure("Pages"), figure("Errors"), figure("Warnings"), figure("Read by Google")],
      rows: search.sitemaps.map((map) => [map.path.replace(SITE, ""), number(Number(map.contents?.[0]?.submitted || 0)), { text: number(Number(map.errors)), mood: Number(map.errors) ? -1 : 0 }, number(Number(map.warnings)), map.lastDownloaded ? dayMonth(map.lastDownloaded.slice(0, 10)) : "not yet"]),
      empty: `No sitemap is entered in Search Console. Please add ${SITE}/sitemap.xml there.`,
    });
    sections.push({ title: "Problems that Google reports", tables });
  }

  const notes = [...problems];
  if (visits && before.from < ANALYTICS_SINCE) notes.push(`Google Analytics counts visitors since ${dayMonth(ANALYTICS_SINCE)} ${ANALYTICS_SINCE.slice(0, 4)}. Until two full weeks are complete, the changes in visitor figures say little.`);

  const points = advice({ search, index, visits });
  return {
    title: "Weekly website report",
    site: "modernworldtravel.com",
    period: `${dayMonth(week.from)} to ${dayMonth(week.to)} ${week.to.slice(0, 4)}`,
    compared: `Compared with ${dayMonth(before.from)} to ${dayMonth(before.to)}`,
    summary, sentences, notes, advice: points, sections,
  };
}

const pick = ({ text: words, mood }) => ({ change: words, mood });
const trendTime = (now = 0, before = 0) => {
  const seconds = Math.round(now - before);
  return seconds === 0 ? { text: "same", mood: 0 } : { text: `${seconds > 0 ? "+" : "−"}${minutes(Math.abs(seconds))}`, mood: seconds > 0 ? 1 : -1 };
};
