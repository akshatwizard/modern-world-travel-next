import { parse } from "node-html-parser";
import { escapeText, plainText, richText, section } from "./content";

/**
 * Turns one long text typed in the admin panel (a blog post or an experience)
 * into an article: sections with their own headings, real tables, and the
 * questions and answers at the end. Runs on the server only.
 */

const HEADING = new Set(["h1", "h2", "h3", "h4", "h5", "h6"]);
const WRAPPER = new Set(["div", "section", "article", "span", "main"]);
const FAQ_TITLE = /^(faqs?|frequently asked|common questions|questions? (and|&) answers?)/i;

const tagOf = (node) => (node.nodeType === 1 ? (node.rawTagName || "").toLowerCase() : "");

/** Top-level blocks, with the layers of <div> around them taken away. */
function blocksOf(node) {
  return node.childNodes.flatMap((child) => {
    const tag = tagOf(child);
    if (WRAPPER.has(tag) && child.querySelector("p,h1,h2,h3,h4,h5,h6,ul,ol,table,div")) return blocksOf(child);
    return child.nodeType === 3 && !plainText(child) ? [] : [child];
  });
}

const slugOf = (text) => text.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60).replace(/-+$/, "");
const headingText = (node) => plainText(node).replace(/\s*:\s*$/, "");
/** Links to our own site stay on the site, whatever way the editor wrote them. */
const ownLinks = (html) => html.replace(/href="https?:\/\/(?:www\.)?modernworldtravel\.com\/?([^"]*)"/gi, 'href="/$1"');

function tableBlock(node) {
  const data = section(node.outerHTML);
  if (data?.kind !== "table") return data ? { kind: "html", html: richText(node.outerHTML) } : null;
  if (!data.head && data.rows.length > 2) {
    // Editors mark the first row by making every cell bold, or by naming the columns.
    const [first, ...rest] = data.rows;
    const names = first.map(plainText);
    const bold = first.every((cell) => /^<strong>[^]*<\/strong>$/.test(cell)) && !rest.some((row) => row.every((cell) => /^<strong>/.test(cell)));
    const named = names.length > 1 && /(details?|type|name|station|area|month|option|mode|number|no\.?|temple|item)$/i.test(names[0]) && names.every((name) => name && name.length < 32 && !/\d/.test(name));
    if (bold || named) return { kind: "table", data: { ...data, head: names, rows: rest } };
  }
  return { kind: "table", data };
}

const cleanQuestion = (text) => text.replace(/^\s*(?:Q(?:uestion)?\s*\.?\s*\d*\s*[.:)\-–]*|\d+\s*[.)])\s*/i, "").trim();

/** Questions typed as small headings or as bold lines, with the text under each one. */
function questions(nodes) {
  const items = [];
  const other = [];
  for (const node of nodes) {
    const tag = tagOf(node);
    const text = plainText(node);
    if (!text) continue;
    const strong = tag === "p" ? node.querySelector("strong,b") : null;
    const lead = strong ? plainText(strong) : "";
    if (HEADING.has(tag) || (lead && lead === text && /\?$|^Q?\d+[.)]/.test(text))) {
      items.push({ q: cleanQuestion(text), a: "" });
    } else if (lead && lead.endsWith("?") && text.startsWith(lead)) {
      const rest = richText(`<p>${node.innerHTML.replace(strong.outerHTML, "").replace(/^(\s|<br\s*\/?>|&nbsp;)+/i, "")}</p>`);
      items.push({ q: cleanQuestion(lead), a: rest });
    } else if (items.length) {
      items[items.length - 1].a += ownLinks(richText(node.outerHTML || `<p>${node.rawText}</p>`)).replace(/^<p>\s*(?:<strong>)?A(?:ns(?:wer)?)?\s*[.:]\s*(?:<\/strong>)?\s*/i, "<p>");
    } else {
      other.push(node);
    }
  }
  const complete = items.filter((item) => item.q && plainText(item.a));
  return complete.length > 1 && complete.length === items.length ? { items: complete, other } : null;
}

/** Links the first mention of each place to its page. Headings, links and tables are left alone. */
export function linkNames(html, links, used) {
  let skip = 0;
  return html.replace(/<(\/?)(\w+)[^>]*>|[^<]+/g, (token, close, tag) => {
    if (tag) {
      if (/^(a|h3|h4)$/i.test(tag)) skip += close ? -1 : 1;
      return token;
    }
    if (skip > 0) return token;
    for (const link of links) {
      if (used.has(link.href)) continue;
      const found = token.match(new RegExp(`(^|[^\\p{L}\\p{N}])(${link.name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})(?![\\p{L}\\p{N}])`, "u"));
      if (!found) continue;
      used.add(link.href);
      const at = found.index + found[1].length;
      // The text before and after may hold other names.
      return `${linkNames(token.slice(0, at), links, used)}<a href="${link.href}">${found[2]}</a>${linkNames(token.slice(at + link.name.length), links, used)}`;
    }
    return token;
  });
}

/**
 * { opening, sections: [{ id, title, blocks }], faq: [{ q, a }], minutes }
 *
 * links: [{ name, href }] places to link in the text.
 */
export function article(html, { links = [] } = {}) {
  const nodes = blocksOf(parse(String(html ?? ""), { comment: false }));
  const levels = nodes.map(tagOf);
  // Some texts start at h3; the largest heading that is used twice makes the sections.
  const main = ["h1", "h2", "h3", "h4"].find((level) => levels.filter((tag) => tag === level).length > 1) || "h2";
  const tops = new Set(["h1", "h2", "h3", "h4"].filter((level) => level <= main));

  const groups = [{ title: "", nodes: [] }];
  for (const node of nodes) {
    if (tops.has(tagOf(node))) {
      const title = headingText(node);
      if (title) groups.push({ title, nodes: [] });
    } else {
      groups[groups.length - 1].nodes.push(node);
    }
  }

  const used = new Set([...String(html ?? "").matchAll(/href="([^"]+)"/g)].map((m) => ownLinks(`href="${m[1]}"`).slice(6, -1)));
  const ids = new Set(["enquire"]);
  const sections = [];
  let faq = [];
  for (const group of groups) {
    let rest = group.nodes;
    if (FAQ_TITLE.test(group.title)) {
      const found = questions(rest);
      if (found) {
        faq = faq.concat(found.items);
        rest = found.other;
        if (!rest.length) continue;
      }
    }
    const blocks = [];
    let run = "";
    const flush = () => {
      const clean = ownLinks(richText(run));
      if (plainText(clean)) blocks.push({ kind: "html", html: linkNames(clean, links, used) });
      run = "";
    };
    for (const node of rest) {
      if (tagOf(node) === "table") {
        flush();
        const block = tableBlock(node);
        if (block) blocks.push(block);
      } else {
        run += node.nodeType === 3 ? `<p>${escapeText(plainText(node))}</p>` : node.outerHTML;
      }
    }
    flush();
    if (!group.title && !blocks.length) continue;
    let id = slugOf(group.title) || "start";
    for (let n = 2; ids.has(id); n++) id = `${slugOf(group.title)}-${n}`;
    ids.add(id);
    sections.push({ id, title: group.title, blocks });
  }
  const opening = sections[0]?.title === "" ? sections.shift().blocks : [];
  // A heading with nothing under it introduces the next one.
  const filled = sections.filter((part) => part.blocks.length);
  const words = plainText(String(html ?? "")).split(" ").length;
  return { opening, sections: filled, faq, minutes: Math.max(1, Math.round(words / 200)) };
}

/** The place name without the words added for search engines: "Assi Ghat Travel Guide" → "Assi Ghat". */
export const shortName = (title) =>
  plainText(title).replace(/\s+Travel( Guide)?$/i, "").replace(/\s*[(,:|–].*$/, "").replace(/\s+-\s.*$/, "").trim();

const SAME_CITY = { "Varanasi Sarnath": ["Varanasi"], ChitraKoot: ["Chitrakoot"] };

/** Names to look for in a text, longest first, from the related places and cities. */
export function placeLinks(related = {}) {
  const places = (related.places || []).map((place) => ({ name: shortName(place.title), href: `/destination/${place.city_url}/${place.url}` }));
  const cities = (related.cities || []).flatMap((city) => {
    const name = shortName(city.title);
    return (SAME_CITY[name] || name.split(/\s*\/\s*/)).map((part) => ({ name: part, href: `/city/${city.url}` }));
  });
  return [...places, ...cities].filter((link) => link.name.length > 3).sort((a, b) => b.name.length - a.name.length);
}

/** "22 December 2026" from a Unix time. */
export const dateText = (seconds) =>
  seconds ? new Date(seconds * 1000).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" }) : "";
