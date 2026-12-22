import { parse } from "node-html-parser";

/**
 * Turns the HTML that editors type in Drupal into clean, predictable content
 * for the page templates. Runs on the server only.
 *
 * Editors' tables often arrive as one table per row, and lists as plain
 * lines, so the shape is worked out here instead of being styled around.
 */

const KEEP = new Set(["p", "ul", "ol", "li", "strong", "em", "br", "a", "h3", "h4", "blockquote", "table", "thead", "tbody", "tr", "th", "td"]);
const RENAME = { b: "strong", i: "em", h1: "h3", h2: "h3", h5: "h4", h6: "h4" };
const DROP = new Set(["script", "style", "iframe", "object", "embed", "form", "input", "button", "svg", "noscript"]);
const BLOCK = new Set(["p", "ul", "ol", "li", "h3", "h4", "blockquote", "div", "table", "tr"]);

const squash = (text) =>
  String(text ?? "")
    .replace(/&nbsp;|\u00a0/g, " ")
    .replace(/[\ue000-\uf8ff\u200b\ufeff]/g, "")
    .replace(/\s+/g, " ");

const ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", ndash: "–", mdash: "—", rsquo: "’", lsquo: "‘", rdquo: "”", ldquo: "“", hellip: "…", bull: "•", middot: "·", eacute: "é", deg: "°", rupee: "₹" };
const decode = (text) =>
  text
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&([a-z]+);/gi, (whole, name) => ENTITIES[name] ?? whole);

export const escapeText = (text) => String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;");

const root = (html) => parse(String(html ?? ""), { comment: false });

/** Plain text of an HTML string or parsed node, with entities decoded. */
export function plainText(source) {
  if (source === null || source === undefined) return "";
  const node = typeof source === "string" ? root(source.replace(/<\/(p|li|div|h\d|td|tr)>|<br\s*\/?>/gi, "$& ")) : source;
  return squash(decode(node.text ?? "")).trim();
}

const safeHref = (href) => {
  const url = String(href ?? "").trim();
  return /^(https?:\/\/|mailto:|tel:|\/(?!\/)|#)/i.test(url) ? url.replace(/"/g, "&quot;") : "";
};

function clean(node, inline = false) {
  if (node.nodeType === 3) return squash(node.rawText);
  const raw = (node.rawTagName || "").toLowerCase();
  if (DROP.has(raw)) return "";
  const tag = RENAME[raw] || raw;
  const inner = node.childNodes.map((child) => clean(child, inline)).join("");
  if (!tag || !KEEP.has(tag) || (inline && BLOCK.has(tag))) {
    return inline && BLOCK.has(tag) ? `${inner} ` : inner;
  }
  if (tag === "br") return "<br>";
  if (!inner.replace(/<br>/g, "").trim()) return "";
  if (tag === "a") {
    const href = safeHref(node.getAttribute("href"));
    return href ? `<a href="${href}">${inner}</a>` : inner;
  }
  // <li><p>text</p></li> → <li>text</li>
  if (tag === "li") return `<li>${inner.trim().replace(/^<p>([\s\S]*)<\/p>$/, (whole, only) => (only.includes("<p>") ? whole : only))}</li>`;
  return `<${tag}>${inner.trim()}</${tag}>`;
}

const inlineHtml = (node) => node.childNodes.map((child) => clean(child, true)).join("").replace(/\s+/g, " ").replace(/^(<br>|\s)+|(<br>|\s)+$/g, "");

/** Clean HTML for a text block. Plain text with line breaks becomes paragraphs. */
export function richText(html) {
  let source = String(html ?? "");
  if (!source.trim()) return "";
  if (!/<(p|ul|ol|table|h\d|div|br)\b/i.test(source)) {
    source = source.split(/\r?\n\s*\r?\n|\r?\n/).filter((line) => line.trim()).map((line) => `<p>${line}</p>`).join("");
  }
  const out = root(source).childNodes.map((node) => clean(node)).join("").trim();
  // Editors sometimes paste the section's own number and title: "7. History and Legacy".
  return out.replace(/^<p>(<strong>)?\s*\d+\.\s*[A-Z][^<]{2,40}(<\/strong>)?<\/p>/, "").trim();
}

/** Splits long text after `count` paragraphs (or when the first part is long enough). */
export function splitText(html, words = 110) {
  const blocks = html.match(/<(p|ul|ol|h3|h4|blockquote|table)>[\s\S]*?<\/\1>/g) || (html ? [html] : []);
  const intro = [];
  let count = 0;
  while (blocks.length && (count === 0 || count < words)) {
    if (count > 0 && !/^<p>/.test(blocks[0])) break;
    const block = blocks.shift();
    intro.push(block);
    count += plainText(block).split(" ").length;
  }
  const restWords = plainText(blocks.join("")).split(" ").filter(Boolean).length;
  return restWords < 40 ? { intro: html, rest: "" } : { intro: intro.join(""), rest: blocks.join("") };
}

/** First sentences of a text, at most `max` characters, never cut mid-sentence unless it has to be. */
export function summary(html, max = 230) {
  const text = plainText(html);
  if (text.length <= max) return text;
  const sentences = text.match(/[^.!?]+[.!?]+(?=\s|$)/g) || [];
  let out = "";
  for (const sentence of sentences) {
    if ((out + sentence).trim().length > max) break;
    out += sentence;
  }
  return out.trim() || `${text.slice(0, max).replace(/\s+\S*$/, "")}…`;
}

/**
 * An intro line taken from the start of a text, and the text without it, so
 * the same words are not shown twice on a page. `lead` is "" when the text
 * cannot be split cleanly.
 */
export function takeLead(html, max = 190) {
  const first = html.match(/^<p>([^<]*)<\/p>/);
  // A short first paragraph is the intro on its own; the next one stays in the text.
  const lead = summary(first && first[1].length > 60 ? first[0] : html, max);
  if (!lead || lead.endsWith("…") || !first) return { lead: "", rest: html };
  const text = squash(decode(first[1])).trim();
  if (!text.startsWith(lead)) return { lead: "", rest: html };
  const left = text.slice(lead.length).trim();
  return { lead, rest: (left ? `<p>${escapeText(left)}</p>` : "") + html.slice(first[0].length) };
}

/** A list of short points from a list, lines, bullets, or lines that lost their breaks. */
export function points(html, max = 12) {
  const source = String(html ?? "");
  if (!source.trim()) return [];
  let items = root(source).querySelectorAll("li").map((li) => plainText(li));
  if (!items.length) {
    const text = source.replace(/<\/(p|div)>|<br\s*\/?>/gi, "\n").replace(/<[^>]+>/g, "");
    items = decode(text).split(/\r?\n|[•●▪]/);
    if (items.filter((item) => item.trim()).length < 2) items = decode(text).split(/(?<=[a-z)])(?=[A-Z][a-z])/);
  }
  return items.map((item) => squash(item).replace(/^[\s\-–•*✓]+/, "").trim()).filter((item) => item.length > 2 && !item.endsWith(":")).slice(0, max);
}

/**
 * A section that may hold tables, lists or text:
 * { kind: "table", head, rows, after } | { kind: "list", items } | { kind: "text", html } | null
 */
export function section(html) {
  const doc = root(html);
  const text = plainText(html);
  if (!text) return null;

  const tables = doc.querySelectorAll("table").filter((table) => !table.querySelector("table"));
  if (tables.length) {
    let head = null;
    const rows = [];
    tables.forEach((table) => {
      table.querySelectorAll("tr").forEach((tr) => {
        const cells = tr.childNodes.filter((cell) => ["td", "th"].includes((cell.rawTagName || "").toLowerCase()));
        const values = cells.map(inlineHtml);
        if (!values.some((value) => plainText(value))) return;
        const isHead = cells.length > 1 && cells.every((cell) => cell.rawTagName.toLowerCase() === "th");
        if (isHead) head = head || values.map(plainText);
        else rows.push(values);
      });
      table.remove();
    });
    const rest = richText(doc.toString());
    const width = Math.max(0, ...rows.map((row) => row.length), head ? head.length : 0);
    if (rows.length && width <= 1) return { kind: "list", items: rows.map((row) => row[0]) };
    if (rows.length) {
      // Columns that are empty in every row (and unnamed) are dropped.
      const used = [...Array(width).keys()].filter((c) => rows.some((row) => plainText(row[c] ?? "")));
      return {
        kind: "table",
        head: head ? used.map((c) => head[c] ?? "") : null,
        rows: rows.map((row) => used.map((c) => row[c] ?? "")),
        after: plainText(rest) ? rest : "",
      };
    }
  }

  const items = doc.querySelectorAll("li").filter((li) => !li.querySelector("li"));
  const outside = plainText(richText(html).replace(/<(ul|ol)>[\s\S]*?<\/\1>/g, ""));
  if (items.length && !outside) {
    const values = items.map(inlineHtml).filter((value) => plainText(value));
    const pairs = values.map((value) => value.match(/^<strong>([^<]{2,40}?):?\s*<\/strong>\s*:?\s*(.+)$/));
    // "Opening Hours: 6 am – 6 pm" lists read better as a table.
    if (values.length > 1 && pairs.every((pair, i) => pair && (/:/.test(values[i].slice(0, pair[1].length + 25))) && !/^[–-]/.test(pair[2]))) {
      return { kind: "table", head: null, rows: pairs.map((pair) => [pair[1].trim(), pair[2].trim()]), after: "" };
    }
    return { kind: "list", items: values };
  }
  return { kind: "text", html: richText(html) };
}

/** "key: value" facts found in timing and fee tables, short enough for the facts strip. */
export function findFact(sectionData, patterns, max = 60) {
  if (sectionData?.kind !== "table" || sectionData.head) return "";
  for (const pattern of patterns) {
    const row = sectionData.rows.find((cells) => cells.length === 2 && pattern.test(plainText(cells[0])));
    const value = row ? plainText(row[1]) : "";
    if (value && value.length <= max) return value;
  }
  return "";
}

/** "2Nights / 3 Days " → "2 nights / 3 days" */
export const duration = (value) =>
  squash(value).replace(/(\d+)\s*(nights?|days?)/gi, (_, n, unit) => `${n} ${unit.toLowerCase().replace(/s$/, "")}${Number(n) === 1 ? "" : "s"}`).trim();

/**
 * Page title for a destination. Some headings are slogans that never name the
 * place ("A Timeless Symbol of Love…" for the Taj Mahal). Then the name comes
 * from the page address and the slogan is returned separately.
 */
export function placeTitle(heading, slug) {
  const clean = plainText(heading).replace(/^[.\s]+/, "");
  const words = decodeURIComponent(String(slug ?? "")).toLowerCase().split("-").filter((word) => /[a-z]/.test(word) && !["the", "and", "of", "in", "at"].includes(word));
  if (!words.length) return { name: clean, slogan: "" };
  const inHeading = ` ${clean.toLowerCase().replace(/['’]/g, "").replace(/[^a-z0-9]+/g, " ")} `;
  const present = words.filter((word) => inHeading.includes(` ${word}`));
  if (!clean || (!present.includes(words[0]) && present.length < words.length / 2)) {
    return { name: words.map((word) => word[0].toUpperCase() + word.slice(1)).join(" ").replace(/ Travel Guide$/, ""), slogan: clean };
  }
  return { name: clean, slogan: "" };
}
