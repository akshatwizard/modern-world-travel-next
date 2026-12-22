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
import TourLocationPage from './TourLocationPage';
import { pageMetadata } from '@/components/TravelPage/Article';
import { collectionTitle } from '@/lib/collection';
import { summary } from '@/lib/content';
const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || '';
async function getTourLocationDetails(slug) {
    try {
        const response = await drupalGet(`api/tour-location/${slug}`);
        return response.data;
    } catch (error) {
        rethrowIfDrupalDown(error);
        console.error("Error fetching tour location details:", error);
        return null;
    }
}
export async function generateMetadata({ params }) {
    const { slug } = await params;
    try {
        const data = await getTourLocationDetails(slug);        
        if (!data?.status) {
            return {
                title: 'Tour Location not found - Modern World Travel',
                description: 'Tour location details not found',
                alternates: {
                    canonical: `${baseUrl}/tours-location/${slug}`,
                },
            };
        }
        const title = collectionTitle(data.title);
        return pageMetadata({
            // An older title repeats itself: "Pind Daan Yatra Packages Tour Packages".
            title: /(tour )?packages tour packages|tourism tour packages/i.test(data.meta_title || "") || !data.meta_title ? `${title} | Modern World Travel` : data.meta_title,
            description: data.meta_description && !/ \| /.test(data.meta_description) ? data.meta_description : summary(data.tour_category_des, 155),
            path: `/tours-location/${slug}`,
            image: data.desktop_banner_image || data.image,
        });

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
    const placeData = await getTourLocationDetails(slug);
    if (!placeData?.status) {
        redirect("/");
    }
    return <TourLocationPage initialData={placeData} slug={slug} />;
}
