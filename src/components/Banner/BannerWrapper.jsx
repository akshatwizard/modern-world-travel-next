import { drupalGet, rethrowIfDrupalDown } from "@/lib/drupal";
import { Banner } from "./Banner";
export default async function BannerWrapper() {
    try {
        
        const data = await drupalGet("api/banner-img");
        if (data?.status && Array.isArray(data.data)) {
            return <Banner initialData={data.data} />;
        } else {
            throw new Error("Invalid API response format");
        }
    } catch (error) {
        rethrowIfDrupalDown(error);
        console.error("Failed to fetch banner data:", error);
        return <Banner initialData={[]} />;
    }
}