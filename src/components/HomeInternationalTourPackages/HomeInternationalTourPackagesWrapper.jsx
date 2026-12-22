import { drupalGet, rethrowIfDrupalDown } from "@/lib/drupal";
import { summary } from "@/lib/content";
import { HomeInternationalTourPackages } from "./HomeInternationalTourPackages";

export default async function HomeInternationalTourPackagesWrapper() {
  try {
    const tours = await drupalGet("api/home-international-tour");
    // Descriptions are typed with formatting; the card shows plain text.
    const data = (Array.isArray(tours) ? tours : []).map((tour) => ({ ...tour, description: summary(tour.description, 260) }));

    return <HomeInternationalTourPackages initialData={data} />;
  } catch (error) {
    rethrowIfDrupalDown(error);
    console.error("Failed to fetch trending destinations:", error);
    return <HomeInternationalTourPackages initialData={[]} />;
  }
}