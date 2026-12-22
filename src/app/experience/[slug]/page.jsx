// Cached for 5 minutes (see src/lib/drupal.js); refreshed in the background.
export const revalidate = 300;
import { drupalGet, rethrowIfDrupalDown } from "@/lib/drupal";
// Build no pages up front: each one is rendered on its first visit, then
// cached and refreshed like the rest of the site.
export async function generateStaticParams() {
    return [];
}
import { redirect } from 'next/navigation';
import React from 'react';
import ExperienceDetailsPage from './ExperienceDetailsPage';
import { pageMetadata } from '@/components/TravelPage/Article';
const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || '';
async function getExperienceDetails(slug) {
    try {
        const response = await drupalGet(`api/experience/${slug}`);
        return response.data;
    } catch (error) {
        rethrowIfDrupalDown(error);
        console.error("Error fetching Experience details:", error);
        return null;
    }
}

export async function generateMetadata({ params }) {
    const { slug } = await params;
    try {
        const data = await getExperienceDetails(slug);
        if (!data?.status) {
            return {
                title: 'Experience not found - Modern World Travel',
                description: 'Experience details not found',
                alternates: {
                    canonical: `${baseUrl}/experience/${slug}`,
                },
            };
        }
        return pageMetadata({
            title: data.meta_title || `${data.title} | Modern World Travel`,
            description: data.meta_description || `Explore ${data.title || "this Experience"} with Modern World Travel`,
            path: `/experience/${slug}`,
            image: data.desktop_banner_image,
            type: "article",
            created: data.created,
        });
    } catch (error) {
        rethrowIfDrupalDown(error);
        return {
            title: 'Modern World Travel',
            description: 'Explore experiences',
            alternates: {
                canonical: `${baseUrl}/experience/${slug}`,
            },
        };
    }
}

export default async function Page({ params }) {
    const { slug } = await params;
    const placeData = await getExperienceDetails(slug);
    if (!placeData?.status) {
        redirect("/");
    }
    return (
        <ExperienceDetailsPage
            initialData={placeData}
            slug={slug}
        />
    );
}
