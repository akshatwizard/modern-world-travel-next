/** The pages we count, as one clean address each ("" when it is not one of them). */
const PAGES = /^\/(?:|about-us|contact-us|blog|destination|international-tour-package|varanasi-airport-services|(?:blog|city|experience|gallery|tours-location)\/[^/]+|destination\/[^/]+\/[^/]+|tour-package\/[^/]+(?:\/day-\d{1,2})?)$/;

export function visitPath(pathname) {
  const path = String(pathname ?? "").replace(/(.)\/+$/, "$1");
  return path.length <= 190 && !/[\s<>"?#]/.test(path) && PAGES.test(path) ? path : "";
}
