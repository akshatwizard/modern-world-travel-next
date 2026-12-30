/** @type {import('next').NextConfig} */
const nextConfig = {
  htmlLimitedBots: /.*/,
  // Fonts for the PDF of the weekly report, read from disk at run time.
  outputFileTracingIncludes: { "/api/weekly-report": ["./src/lib/weekly-report/fonts/*"] },
  images: {
    qualities: [62, 75], // 62 for small cards, 75 for everything else
    remotePatterns: [
      {
        protocol: "https",
        hostname: "admin.modernworldtravel.com",
      },
    ],
  },
  async headers() {
    // Files in /public are otherwise checked again on every page view. Styles
    // carry a version (?v=) in layout.js: change it when a style file changes.
    const keep = (days) => [{ key: "Cache-Control", value: `public, max-age=${days * 86400}, stale-while-revalidate=86400` }];
    return [
      { source: "/assets/fonts/:path*", headers: keep(365) },
      { source: "/assets/css/:path*", headers: keep(30) },
      { source: "/assets/modern-img/:path*", headers: keep(30) },
      { source: "/assets/img/:path*", headers: keep(30) },
    ];
  },
  async redirects() {
    return [
      // SEO: permanent (308) redirects from the old, non-friendly slugs
      // (stray/double/leading/trailing dashes) to the cleaned slugs.
      // Deploy together with the matching Drupal field_city_url /
      // field_destination_url updates (api_front_module update 7003).

      // City pages
      { source: "/city/-krabi--packages", destination: "/city/krabi-packages", permanent: true },
      { source: "/city/phuket--packages", destination: "/city/phuket-packages", permanent: true },

      // Destination pages
      { source: "/destination/-krabi--packages/ao-nang", destination: "/destination/krabi-packages/ao-nang", permanent: true },
      { source: "/destination/-krabi--packages/chicken-island", destination: "/destination/krabi-packages/chicken-island", permanent: true },
      { source: "/destination/-krabi--packages/krabi-town-", destination: "/destination/krabi-packages/krabi-town", permanent: true },
      { source: "/destination/phuket--packages/big-buddha-viewpoint", destination: "/destination/phuket-packages/big-buddha-viewpoint", permanent: true },
      { source: "/destination/phuket--packages/maya-bay", destination: "/destination/phuket-packages/maya-bay", permanent: true },
      { source: "/destination/deira-old-dubai-packages/-naif", destination: "/destination/deira-old-dubai-packages/naif", permanent: true },
      { source: "/destination/barsana-packages/prem-sarovar-", destination: "/destination/barsana-packages/prem-sarovar", permanent: true },
      { source: "/destination/govardhan-packages/govardhan-parikrama-", destination: "/destination/govardhan-packages/govardhan-parikrama", permanent: true },
      { source: "/destination/govardhan-packages/kusum-sarovar-", destination: "/destination/govardhan-packages/kusum-sarovar", permanent: true },
      { source: "/destination/mathura-packages/vishram-ghat-mathura-", destination: "/destination/mathura-packages/vishram-ghat-mathura", permanent: true },
      { source: "/destination/mount-abu-packages/dilwara-temples-", destination: "/destination/mount-abu-packages/dilwara-temples", permanent: true },
      { source: "/destination/vrindavan-packages/banke-bihari-temple-", destination: "/destination/vrindavan-packages/banke-bihari-temple", permanent: true },

      // City Palace (Jaipur) was filed under Jodhpur until 23 Dec 2026
      { source: "/destination/jodhpur-the-blue-city-packages/city-palace-jaipur", destination: "/destination/jaipur-the-pink-city-packages/city-palace-jaipur", permanent: true },

      // Duplicate city records merged into one canonical city each
      // (api_front_module update 7005). Specific rules above win because
      // Next.js checks redirects in order.
      { source: "/city/varanasi-packages", destination: "/city/varanasi-sarnath-packages", permanent: true },
      { source: "/city/gaya-packages", destination: "/city/gaya-bodhgaya-packages", permanent: true },
      { source: "/city/kashi-vishwanath-temple-packages", destination: "/destination/varanasi-sarnath-packages/kashi-vishwanath-temple", permanent: true },
      { source: "/city/krabi-old-3941-packages", destination: "/city/krabi-packages", permanent: true },
      { source: "/city/phuket-old-2361-packages", destination: "/city/phuket-packages", permanent: true },
      { source: "/city/varanasi-sarnath-old-2646-packages", destination: "/city/varanasi-sarnath-packages", permanent: true },
      { source: "/destination/varanasi-packages/:slug", destination: "/destination/varanasi-sarnath-packages/:slug", permanent: true },
      { source: "/destination/gaya-packages/:slug", destination: "/destination/gaya-bodhgaya-packages/:slug", permanent: true },
      { source: "/destination/-krabi--packages/:slug", destination: "/destination/krabi-packages/:slug", permanent: true },
      { source: "/destination/phuket--packages/:slug", destination: "/destination/phuket-packages/:slug", permanent: true },
    ];
  },
};

export default nextConfig;
