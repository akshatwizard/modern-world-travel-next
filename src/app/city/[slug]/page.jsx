// Cached for 5 minutes (see src/lib/drupal.js); refreshed in the background.
export const revalidate = 300;
import { drupalGet, rethrowIfDrupalDown } from "@/lib/drupal";
// Build no pages up front: each one is rendered on its first visit, then
// cached and refreshed like the rest of the site.
export async function generateStaticParams() {
    return [];
}
import { redirect } from "next/navigation";
import React from 'react';
import CityPage from './CityPage';
import { getMoments } from "@/lib/moments";
const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || '';
async function getCityDetails(slug) {
    try {
        const response = await drupalGet(`api/city/${slug}`);
        return response.data;
    } catch (error) {
        rethrowIfDrupalDown(error);
        console.error("Error fetching city details:", error);
        return null;
    }
}

export async function generateMetadata({ params }) {
    const { slug } = await params;
    try {
        const data = await getCityDetails(slug);
        if (!data?.status || !data.city) {
            return {
                title: 'City not found - Modern World Travel',
                description: 'City details not found',
                alternates: {
                    canonical: `${baseUrl}/city/${slug}`,
                },
            };
        }

        return {
            title: data.city.meta_title || `${data.city.title || "City"} - Modern World Travel`,
            description: data.city.meta_description ||
                String(data.city.city_details || "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim().substring(0, 160) ||
                `Explore ${data.city.title || "this city"} with Modern World Travel`,
            alternates: {
                canonical: `${baseUrl}/city/${slug}`,
            },
        };
    } catch (error) {
        rethrowIfDrupalDown(error);
        return {
            title: 'Modern World Travel',
            description: 'Explore city details and packages',
            alternates: {
                canonical: `${baseUrl}/city/${slug}`,
            },
        };
    }
}

export default async function Page({ params }) {
    const { slug } = await params;
    const placeData = await getCityDetails(slug);
    if (!placeData?.status || !placeData.city) {
        redirect("/");
    }
    const moments = (await getMoments()).filter((moment) => moment.city?.url === (placeData.city.city_url || slug));
    return <CityPage initialData={placeData} slug={slug} moments={moments} />;
}