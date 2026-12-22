import { cache } from "react";
import { unstable_cache } from "next/cache";

/**
 * Shared, cached access to the Drupal API at admin.modernworldtravel.com.
 *
 * Why: every page used to fetch Drupal fresh on every visit (force-dynamic,
 * no-store), and Drupal takes 1.5-2 s per request on its shared host. Now:
 *
 * - A successful Drupal answer is cached for DRUPAL_REVALIDATE_SECONDS and
 *   shared by all visitors. After that, the next visit still gets the cached
 *   copy at once while a fresh one is fetched in the background.
 * - A failed request (network error, HTTP 5xx, non-JSON reply) is never
 *   cached. It throws DrupalUnavailableError, so a page being refreshed
 *   keeps serving its last good version instead of an empty page or a
 *   redirect to the home page.
 * - "Not found" answers are normal JSON (HTTP 200, status false), so they
 *   are cached like any other answer and pages handle them as before.
 * - The same path is fetched once per page render, even when both
 *   generateMetadata() and the page itself ask for it.
 * - Everything is tagged DRUPAL_CACHE_TAG, so it can all be refreshed at
 *   once through /api/revalidate.
 */

// DRUPAL_BASE_URL can point at a test copy of Drupal; production uses the default.
export const DRUPAL_BASE_URL = process.env.DRUPAL_BASE_URL || "https://admin.modernworldtravel.com";
export const DRUPAL_REVALIDATE_SECONDS = 300;
export const DRUPAL_CACHE_TAG = "drupal";
const REQUEST_TIMEOUT_MS = 20000;

export class DrupalUnavailableError extends Error {
  constructor(message) {
    super(message);
    this.name = "DrupalUnavailableError";
  }
}

async function fetchDrupalJson(path) {
  const url = `${DRUPAL_BASE_URL}/${String(path).replace(/^\/+/, "")}`;
  let lastError;
  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      const res = await fetch(url, {
        cache: "no-store",
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      });
      if (res.status >= 500) {
        throw new Error(`HTTP ${res.status}`);
      }
      // Drupal prints a little whitespace before the JSON; JSON.parse
      // accepts that, but trim anyway.
      return JSON.parse((await res.text()).trim());
    } catch (error) {
      lastError = error;
    }
  }
  throw new DrupalUnavailableError(
    `Drupal request failed: ${url} (${lastError?.message || lastError})`
  );
}

/**
 * Returns the parsed JSON body for a Drupal API path, e.g. "api/city/agra".
 * Throws DrupalUnavailableError when Drupal cannot be reached.
 */
export const drupalGet = cache(async (path) => {
  const cached = unstable_cache(
    () => fetchDrupalJson(path),
    ["drupal-api", String(path)],
    { revalidate: DRUPAL_REVALIDATE_SECONDS, tags: [DRUPAL_CACHE_TAG] }
  );
  return cached();
});

/**
 * Use at the top of a catch block around drupalGet(): lets "Drupal is
 * down" propagate (so the last good page keeps being served) while other
 * errors fall through to the existing fallback handling.
 */
export function rethrowIfDrupalDown(error) {
  if (error instanceof DrupalUnavailableError || error?.name === "DrupalUnavailableError") {
    throw error;
  }
}
