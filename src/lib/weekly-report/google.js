import { createSign } from "node:crypto";

/**
 * Reads Google Search Console and Google Analytics with a "service account":
 * a Google login made only for this report, with permission to read.
 *
 * GOOGLE_SERVICE_ACCOUNT (Vercel) holds the content of its JSON key file.
 */
const SCOPES = "https://www.googleapis.com/auth/webmasters.readonly https://www.googleapis.com/auth/analytics.readonly";

const encode = (value) => Buffer.from(typeof value === "string" ? value : JSON.stringify(value)).toString("base64url");

function account() {
  const raw = process.env.GOOGLE_SERVICE_ACCOUNT;
  if (!raw) throw new Error("The setting GOOGLE_SERVICE_ACCOUNT is missing in Vercel.");
  let key;
  try {
    key = JSON.parse(raw);
  } catch {
    throw new Error("GOOGLE_SERVICE_ACCOUNT is not complete. Paste the whole content of the key file, from { to }.");
  }
  if (!key.client_email || !key.private_key) throw new Error("GOOGLE_SERVICE_ACCOUNT is not a service account key.");
  return { email: key.client_email, privateKey: key.private_key.replace(/\\n/g, "\n") };
}

/** Logs in once and returns a function that calls Google. */
export async function connect() {
  const { email, privateKey } = account();
  const now = Math.floor(Date.now() / 1000);
  const claim = `${encode({ alg: "RS256", typ: "JWT" })}.${encode({ iss: email, scope: SCOPES, aud: "https://oauth2.googleapis.com/token", iat: now - 30, exp: now + 3000 })}`;
  const signature = createSign("RSA-SHA256").update(claim).sign(privateKey, "base64url");
  const login = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion: `${claim}.${signature}` }),
    cache: "no-store",
    signal: AbortSignal.timeout(20000),
  });
  const { access_token: token, error_description: problem } = await login.json().catch(() => ({}));
  if (!token) throw new Error(`Google refused the login: ${problem || `HTTP ${login.status}`}`);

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
