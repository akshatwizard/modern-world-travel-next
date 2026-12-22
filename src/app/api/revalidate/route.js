import { revalidateTag } from "next/cache";
import { DRUPAL_CACHE_TAG } from "@/lib/drupal";

/**
 * Refreshes all cached Drupal data, so edits made in the admin panel show
 * on the site without waiting for the 5-minute cache to expire.
 *
 *   POST /api/revalidate
 *   Header: x-revalidate-secret: <REVALIDATE_SECRET>
 *
 * REVALIDATE_SECRET is a Vercel environment variable. Without it this
 * endpoint stays switched off. The cached Drupal data expires at once, so the
 * next visit to any page fetches fresh content.
 *
 * Drupal calls this automatically after every save (mwt_manage_api module,
 * $conf['mwt_site_revalidate_secret'] in settings.php).
 */
export async function POST(request) {
  const secret = process.env.REVALIDATE_SECRET;
  if (!secret) {
    return Response.json({ ok: false, error: "Revalidation is not configured." }, { status: 503 });
  }
  if (request.headers.get("x-revalidate-secret") !== secret) {
    return Response.json({ ok: false, error: "Invalid secret." }, { status: 401 });
  }
  revalidateTag(DRUPAL_CACHE_TAG, { expire: 0 });
  return Response.json({ ok: true, revalidated: DRUPAL_CACHE_TAG, at: new Date().toISOString() });
}
