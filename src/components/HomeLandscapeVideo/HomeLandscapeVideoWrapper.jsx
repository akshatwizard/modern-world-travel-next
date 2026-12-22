import { drupalGet, rethrowIfDrupalDown } from "@/lib/drupal";
import { HomeLandscapeVideo } from "./HomeLandscapeVideo";

export default async function HomeLandscapeVideoWrapper() {
    try {
        const response = await drupalGet("api/home-landscape-video");

        console.log('Server: Video Query response:', {
            hasStatus: !!response?.status,
            hasData: !!response?.data,
            isArray: Array.isArray(response?.data),
            dataLength: response?.data?.length,
            sectionInfo: response?.section_info
        });

        if (response?.status === true && Array.isArray(response.data)) {
            return (
                <HomeLandscapeVideo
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
            <HomeLandscapeVideo
                initialData={[]}
                sectionInfo={{
                    title: "Landscape video",
                    heading: "Trusted by Travelers, Loved Across Destinations",
                    sub_heading: "From first trips to repeat journeys, our travelers share their happiness.",
                    description: " "
                }}
            />
        );
    }
}