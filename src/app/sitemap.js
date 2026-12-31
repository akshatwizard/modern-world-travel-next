import { DRUPAL_BASE_URL } from "@/lib/drupal";
import { getMoments } from "@/lib/moments";

export const dynamic = "force-static";
export const revalidate = 3600;

/**
 * sitemap.xml: every page we want on Google, once, at its final address.
 *
 * lastModified is only given when the admin panel knows the real date.
 * Google ignores the dates of a site that marks every page as changed today.
 */

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://www.modernworldtravel.com";

// Old or duplicate city records. Their addresses redirect (see next.config.mjs).
const REDIRECTED_CITIES = new Set([
  "varanasi-packages",
  "gaya-packages",
  "kashi-vishwanath-temple-packages",
  "-krabi--packages",
  "phuket--packages",
]);
// Shorter than this with no places listed is an unfinished city page.
const MIN_CITY_TEXT = 150;

const STATIC_PAGES = [
  ["", "daily", 1],
  ["/about-us", "monthly", 0.8],
  ["/contact-us", "monthly", 0.8],
  ["/for-travel-agents", "monthly", 0.6],
  ["/privacy-policy", "yearly", 0.2],
  ["/international-tour-package", "monthly", 0.8],
  ["/varanasi-airport-services", "monthly", 0.8],
  ["/blog", "daily", 0.9],
  ["/gallery/landscape-image", "monthly", 0.5],
  ["/gallery/landscape-video", "monthly", 0.5],
  ["/gallery/portrait-image", "monthly", 0.5],
  ["/gallery/portrait-video", "monthly", 0.5],
];

const list = (value) => (Array.isArray(value) ? value : []);

async function getData(name) {
  try {
    const response = await fetch(`${DRUPAL_BASE_URL}/api/${name}`, { cache: "no-store", signal: AbortSignal.timeout(20000) });
    if (!response.ok) throw new Error(`status ${response.status}`);
    return (await response.json())?.data;
  } catch (error) {
    // When the hourly refresh fails, stopping here keeps the last good sitemap
    // online. A new build has none to keep, so it goes on without this part.
    if (process.env.NEXT_PHASE !== "phase-production-build") throw new Error(`Sitemap: ${name}: ${error.message}`);
    console.error(`Sitemap: ${name} not read: ${error.message}`);
    return null;
  }
}

const page = (path, changeFrequency, priority, changed) => ({
  url: `${SITE}${path}`,
  ...(changed ? { lastModified: new Date(changed * 1000) } : {}),
  changeFrequency,
  priority,
});

function menuPages(menus, changed) {
  return list(menus).flatMap((menu) =>
    list(menu.sections)
      .filter((section) => section.title !== "Favourite Cities") // listed from the feed
      .flatMap((section) => list(section.items))
      .filter((item) => item?.url)
      .map((item) => {
        const folder = { Packages: "tour-package", Experience: "experience" }[menu.title] || "tours-location";
        return page(`/${folder}/${item.url}`, "weekly", 0.7, folder === "experience" ? Number(changed?.[item.nid]) : undefined);
      })
  );
}

function cityPages(feed) {
  // all_cities comes with the December 2026 admin panel update; "city" is the older, shorter list.
  const cities = feed?.all_cities
    ? list(feed.all_cities).filter((city) => city.places > 0 || city.length >= MIN_CITY_TEXT)
    : list(feed?.city).map((city) => ({ url: city.city_url }));
  return cities
    .filter((city) => city.url && !REDIRECTED_CITIES.has(city.url) && !/-old-\d+/.test(city.url))
    .map((city) => page(`/city/${city.url}`, "weekly", 0.7, city.changed));
}

// One address per day of a tour: /tour-package/{tour}/day-1, day-2, …
// No date here: the feed knows when the tour was changed, not each day.
function dayPages(packages) {
  return list(packages)
    .filter((item) => item.url)
    .flatMap((item) => Array.from({ length: Number(item.days) || 0 }, (_, i) => page(`/tour-package/${item.url}/day-${i + 1}`, "weekly", 0.6)));
}

export default async function sitemap() {
  const [feed, menu, blogs, tours, moments] = await Promise.all([
    getData("sitemap"),
    getData("header-menu"),
    getData("blog"),
    getData("international-tour-package"),
    getMoments(),
  ]);

  const pages = [
    ...STATIC_PAGES.map(([path, often, priority]) => page(path, often, priority)),
    // Only once the team has added photos.
    ...(moments.length ? [page("/guest-moments", "weekly", 0.6, Math.max(...moments.map((moment) => Number(moment.changed) || 0)))] : []),
    // Pages with a real change date come first, because the first copy of an address wins.
    ...list(feed?.package).filter((item) => item.url).map((item) => page(`/tour-package/${item.url}`, "weekly", 0.9, item.changed)),
    ...dayPages(feed?.package),
    ...cityPages(feed),
    ...list(feed?.destination)
      .filter((item) => item?.city_url && item?.destination_url)
      .map((item) => page(`/destination/${item.city_url}/${item.destination_url}`, "weekly", 0.7, Number(feed.changed?.[item.nid]))),
    ...menuPages(menu, feed?.changed),
    ...list(tours).filter((tour) => tour?.url).map((tour) => page(`/tour-package/${tour.url}`, "weekly", 0.8)),
    ...list(blogs).filter((blog) => blog?.url).map((blog) => page(`/blog/${blog.url}`, "weekly", 0.8, Number(feed?.changed?.[blog.nid]))),
  ];

  const unique = new Map();
  for (const item of pages) if (!unique.has(item.url)) unique.set(item.url, item);
  return [...unique.values()];
}
