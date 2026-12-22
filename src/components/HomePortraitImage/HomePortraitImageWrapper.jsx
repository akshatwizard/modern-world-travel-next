import { drupalGet, rethrowIfDrupalDown } from "@/lib/drupal";
import { HomePortraitImage } from "./HomePortraitImage";
export default async function HomePortraitImageWrapper() {
    try {
        const response = await drupalGet("api/home-portrait-img");
        if (response?.status === true && Array.isArray(response.data)) {
            return (
                <HomePortraitImage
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
            <HomePortraitImage
                initialData={[]}
                sectionInfo={{
                    title: "Portrait image",
                    heading: "Travel Stories That Speak From the Heart",
                    sub_heading: "Real experiences shared by travelers who trusted us with their journeys.",
                    description: " "
                }}
            />
        );
    }
}