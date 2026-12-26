import { cache } from "react";
import { unstable_cache } from "next/cache";
import { DRUPAL_BASE_URL, DRUPAL_CACHE_TAG, DRUPAL_REVALIDATE_SECONDS } from "@/lib/drupal";

/**
 * Photos of our guests, added by the team in the admin panel under
 * "Guest photos" (admin/content/guest-moments).
 *
 * They are an extra on every page that shows them: when the panel cannot be
 * reached, the page appears without them.
 */
const load = unstable_cache(
  async () => {
    const response = await fetch(`${DRUPAL_BASE_URL}/api/guest-moments`, { cache: "no-store", signal: AbortSignal.timeout(15000) });
    if (response.status === 404) return [];
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const { data } = JSON.parse((await response.text()).trim());
    return (Array.isArray(data) ? data : []).filter((moment) => moment?.image && moment.width > 0 && moment.height > 0);
  },
  ["guest-moments"],
  { revalidate: DRUPAL_REVALIDATE_SECONDS, tags: [DRUPAL_CACHE_TAG] }
);

export const getMoments = cache(async () => {
  try {
    return await load();
  } catch (error) {
    console.error("Guest photos not read:", error?.message);
    return [];
  }
});

/** A strip looks empty with fewer photos than this. */
export const MIN_STRIP = 3;

/** Varanasi has one page with its neighbour Sarnath; visitors know it as Varanasi. */
export const cityName = (city) => (city?.title === "Varanasi Sarnath" ? "Varanasi" : city?.title || "");

/** Text for people who cannot see the photo. */
export const momentAlt = (moment) => {
  const what = { arrival: "Guests arriving", tour: "Guests on tour", festival: "Guests on a festival trip", feedback: "Our guests" }[moment.kind] || "Our guests";
  return moment.city ? `${what} in ${cityName(moment.city)}` : what;
};
