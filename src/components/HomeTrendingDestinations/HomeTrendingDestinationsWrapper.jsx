import { drupalGet, rethrowIfDrupalDown } from "@/lib/drupal";
import { HomeTrendingDestinations } from "./HomeTrendingDestinations";

export default async function HomeTrendingDestinationsWrapper() {
  try {
    const data = await drupalGet("api/home-trending-destinations");

    return <HomeTrendingDestinations initialData={data} />;
  } catch (error) {
    rethrowIfDrupalDown(error);
    console.error("Failed to fetch trending destinations:", error);
    return <HomeTrendingDestinations initialData={[]} />;
  }
}