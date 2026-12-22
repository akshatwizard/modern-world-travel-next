import { drupalGet, rethrowIfDrupalDown } from "@/lib/drupal";
import { Footer } from "./Footer";

export default async function FooterWrapper() {
  try {
    const data = await drupalGet("api/home-trending-destinations");

    return <Footer initialData={data} />;
  } catch (error) {
    rethrowIfDrupalDown(error);
    console.error("Failed to fetch trending destinations:", error);
    return <Footer initialData={[]} />;
  }
}