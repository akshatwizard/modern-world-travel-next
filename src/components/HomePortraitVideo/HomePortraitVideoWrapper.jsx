import { drupalGet, rethrowIfDrupalDown } from "@/lib/drupal";
import { HomePortraitVideo } from "./HomePortraitVideo";
export default async function HomePortraitVideoWrapper() {
    try {
        const response = await drupalGet("api/home-portrait-video");
        if (response?.status === true && Array.isArray(response.data)) {
            return (
                <HomePortraitVideo
                    initialData={response.data || []}
                    sectionInfo={response.section_info || {}}
                />
            );
        } else {
            throw new Error("Invalid video API response format");
        }

    } catch (error) {
        rethrowIfDrupalDown(error);
        return (
            <HomePortraitVideo
                initialData={[]}
                sectionInfo={{
                    title: "Portrait video",
                    heading: "What Our Travelers Say About Us",
                    sub_heading: "Honest words from people who explored the world with us.",
                    description: " "
                }}
            />
        );
    }
}