import { drupalGet, rethrowIfDrupalDown } from "@/lib/drupal";
import { HomeLandscapeImage } from "./HomeLandscapeImage";
export default async function HomeLandscapeImageWrapper() {
    try {
        const response = await drupalGet("api/home-landscape-img");
        if (response?.status === true && Array.isArray(response.data)) {
            return (
                <HomeLandscapeImage
                    initialData={response.data || []}
                    sectionInfo={response.section_info || {}}                   
                />
            );
        } else {
            throw new Error("Invalid API response format");
        }

    } catch (error) {
        rethrowIfDrupalDown(error);
        return (
            <HomeLandscapeImage
                initialData={[]}
                sectionInfo={{
                    title: "Landscape image",
                    heading: "Journeys Our Travelers Will Never Forget",
                    sub_heading: "Memories created, moments cherished, and trips made truly special.",
                    description: " "
                }}
            />
        );
    }
}