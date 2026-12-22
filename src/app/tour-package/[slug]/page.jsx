// Cached for 5 minutes (see src/lib/drupal.js); refreshed in the background.
export const revalidate = 300;
import { drupalGet, rethrowIfDrupalDown } from "@/lib/drupal";
// Build no pages up front: each one is rendered on its first visit, then
// cached and refreshed like the rest of the site.
export async function generateStaticParams() {
    return [];
}
import React from 'react';
import { redirect } from 'next/navigation';
import ItineraryOrTourPackagePage from './ItineraryOrTourPackagePage';
const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || '';
async function getItineraryDetails(slug) {
    try {
        const response = await drupalGet(`api/itinerary/${slug}`);
        return response.data;
    } catch (error) {
        rethrowIfDrupalDown(error);
        console.error("Error fetching Itinerary details:", error);
        return null;
    }
}

export async function generateMetadata({ params }) {
    const { slug } = await params;
    try {
        const data = await getItineraryDetails(slug);
        if (!data?.status) {
            return {
                title: 'Itinerary not found - Modern World Travel',
                description: 'Itinerary details not found',
                alternates: {
                    canonical: `${baseUrl}/tour-package/${slug}`,
                },
            };
        }
        return {
            title:
                data.meta_title ||
                `${data.title || "Itinerary"} - Modern World Travel`,

            description:
                data.meta_description ||
                `Explore ${data.title || "this Itinerary"} with Modern World Travel`,
                alternates: {
                    canonical: `${baseUrl}/tour-package/${slug}`,
                },
        };

    } catch (error) {
        rethrowIfDrupalDown(error);
        return {
            title: 'Modern World Travel',
            description: 'Explore tour packages',
        };
    }
}

export default async function Page({ params }) {
    const { slug } = await params;
    const placeData = await getItineraryDetails(slug);
    if (!placeData?.status) {
        redirect("/");
    }
    return (
        <ItineraryOrTourPackagePage
            initialData={placeData}
            slug={slug}
        />
    );
}
