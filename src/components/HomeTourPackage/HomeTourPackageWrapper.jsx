import { drupalGet, rethrowIfDrupalDown } from "@/lib/drupal";
import { HomeTourPackage } from "./HomeTourPackage";
export default async function HomeTourPackageWrapper() {
    try {
        const response = await drupalGet("api/home-tour-package-in-varanasi");
        return (
            <HomeTourPackage
                initialData={response}
            />
        );
    } catch (error) {
        rethrowIfDrupalDown(error);
        console.error("Failed to fetch tour packages:", error);
        return (
            <HomeTourPackage
                initialData={{
                    status: false,
                    title: "",
                    details: "",
                    data: []
                }}
            />
        );
    }
}
