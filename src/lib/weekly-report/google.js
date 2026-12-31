/**
 * Reads Google Search Console and Google Analytics with the permission of the
 * person who owns both, for reading only.
 *
 * Google's "service accounts" would be the usual way, but since April 2026
 * Search Console and Analytics refuse new ones ("email not found").
 *
 * Settings in Vercel: GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET (Google Cloud
 * project "mwt-weekly-report") and GOOGLE_REFRESH_TOKEN, the permission itself.
 * To end it: https://myaccount.google.com/connections
 */
const SETTINGS = ["GOOGLE_CLIENT_ID", "GOOGLE_CLIENT_SECRET", "GOOGLE_REFRESH_TOKEN"];

/** Logs in once and returns a function that calls Google. */
export async function connect() {
  const [id, secret, permission] = SETTINGS.map((name) => (process.env[name] || "").trim());
  const missing = SETTINGS.filter((name) => !process.env[name]?.trim());
  if (missing.length) throw new Error(`Missing in the Vercel settings: ${missing.join(", ")}.`);

  const login = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    body: new URLSearchParams({ grant_type: "refresh_token", client_id: id, client_secret: secret, refresh_token: permission }),
    cache: "no-store",
    signal: AbortSignal.timeout(20000),
  });
  const { access_token: token, error, error_description: problem } = await login.json().catch(() => ({}));
  if (!token) {
    if (error === "invalid_grant") throw new Error("The Google permission has ended. Please give it again and save the new GOOGLE_REFRESH_TOKEN in Vercel.");
    throw new Error(`Google refused the login: ${problem || error || `HTTP ${login.status}`}`);
  }

  return async function call(url, body) {
    for (let attempt = 1; ; attempt++) {
      let response;
      try {
        response = await fetch(url, {
          method: body ? "POST" : "GET",
          headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
          body: body ? JSON.stringify(body) : undefined,
          cache: "no-store",
          signal: AbortSignal.timeout(30000),
        });
      } catch (error) {
        if (attempt < 3) continue;
        throw error;
      }
      const result = await response.json().catch(() => ({}));
      if (response.ok) return result;
      if (attempt < 3 && (response.status >= 500 || response.status === 429)) {
        await new Promise((done) => setTimeout(done, attempt * 2000));
        continue;
      }
      throw Object.assign(new Error(result.error?.message || `HTTP ${response.status}`), { status: response.status });
    }
  };
}
