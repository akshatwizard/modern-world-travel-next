import { drupalGet, rethrowIfDrupalDown } from "@/lib/drupal";
import { getMoments } from "@/lib/moments";
import { Footer } from "./Footer";

export default async function FooterWrapper() {
  try {
    const [data, moments] = await Promise.all([drupalGet("api/home-trending-destinations"), getMoments()]);

    return <Footer initialData={data} guests={moments.length > 0} />;
  } catch (error) {
    rethrowIfDrupalDown(error);
    console.error("Failed to fetch trending destinations:", error);
    return <Footer initialData={[]} />;
  }
}