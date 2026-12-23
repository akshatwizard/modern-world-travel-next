import Script from "next/script";
import ContactTaps from "./ContactTaps";

/** Modern World Travel property in Google Analytics (a public ID, not a secret). */
const GA_ID = "G-EYDMFQQDY6";

/**
 * Google Analytics 4 on every page. Loads after the page is ready for use.
 * Moving between pages is counted by GA itself (Enhanced measurement).
 * Only the live website is counted, not previews or local copies.
 */
export default function GoogleAnalytics() {
  if (process.env.VERCEL_ENV !== "production") return null;
  return (
    <>
      <Script id="google-analytics" strategy="afterInteractive">
        {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
window.gtag = gtag;
gtag('js', new Date());
gtag('config', '${GA_ID}');`}
      </Script>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
      <ContactTaps />
    </>
  );
}
