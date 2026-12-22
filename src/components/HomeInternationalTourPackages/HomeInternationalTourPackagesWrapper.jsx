import { drupalGet, rethrowIfDrupalDown } from "@/lib/drupal";
import { HomeInternationalTourPackages } from "./HomeInternationalTourPackages";

export default async function HomeInternationalTourPackagesWrapper() {
  try {
    const data = await drupalGet("api/home-international-tour");

    return <HomeInternationalTourPackages initialData={data} />;
  } catch (error) {
    rethrowIfDrupalDown(error);
    console.error("Failed to fetch trending destinations:", error);
    return <HomeInternationalTourPackages initialData={[]} />;
  }
}