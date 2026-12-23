import "./globals.css";
import "./tailwind-prefixed.css";
import { Suspense } from "react";
import { TopToBottomButton } from "@/components/TopToBottomButton/TopToBottomButton";
import { Header } from "@/components/Header/Header";
import { Footer } from "@/components/Footer/Footer";
import GoogleAnalytics from "@/components/GoogleAnalytics/GoogleAnalytics";
import VisitCounter from "@/components/VisitCounter/VisitCounter";
import HeaderWrapper from "@/components/Header/HeaderWrapper";
import FooterWrapper from "@/components/Footer/FooterWrapper";
// Every page shows Drupal data (header menu, footer). Cache pages for 5
// minutes and refresh them in the background; see src/lib/drupal.js.
export const revalidate = 300;
export const metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "https://www.modernworldtravel.com"
  ),
  title: "Modern World Travel Packages for Varanasi, India, International",
  description:
    "Spend your days as close the Ganges & the ghats as you can please, you will not regret it. Take one of our Highlight Varanasi Tour Packages",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-x="html" data-x-toggle="html-overflow-hidden">
      <head>
        {/* <meta charSet="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" /> */}
        <link rel="icon" href="/assets/modern-img/fav.png" type="image/x-icon"/>
        <link rel="preload" as="font" type="font/woff2" crossOrigin="" href="/assets/fonts/poppins/poppins-latin-400-normal.woff2" />
        <link rel="preload" as="font" type="font/woff2" crossOrigin="" href="/assets/fonts/p22-mackinac/P22Mackinac-Medium.woff2" />
        <link rel="stylesheet" href="/assets/css/vendors.css?v=1210202671613"/>
        <link rel="stylesheet" href="/assets/css/main.css?v=20261223b"/>
      </head>
      <body>
          <Suspense>
            <TopToBottomButton />
            <VisitCounter />
          </Suspense>
          <HeaderWrapper />
          <main>
            {children}
            <FooterWrapper />
          </main>
          <GoogleAnalytics />
      </body>
    </html>
  );
}
