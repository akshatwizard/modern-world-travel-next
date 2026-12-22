// Cached for 5 minutes (see src/lib/drupal.js); refreshed in the background.
export const revalidate = 300;
import { drupalGet, rethrowIfDrupalDown } from "@/lib/drupal";
// Build no pages up front: each one is rendered on its first visit, then
// cached and refreshed like the rest of the site.
export async function generateStaticParams() {
    return [];
}
import React from 'react';
import GallerySlugPage from './GallerySlugPage';
const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || '';
async function getGalleryDetails(slug) {
    try {
        const response = await drupalGet(`api/gallery/${slug}`);
        return response;
    } catch (error) {
        rethrowIfDrupalDown(error);
        console.error("Error fetching gallery details:", error);
        return null;
    }
}
export async function generateMetadata({ params }) {
    const { slug } = await params;
    const response = await getGalleryDetails(slug);
    if (!response?.status || !response?.section_info) {
        return {
            title: 'Gallery - Modern World Travel',
            description: 'Gallery not found',
            alternates: {
                canonical: `${baseUrl}/gallery/${slug}`,
            },
        };
    }
    const section = response.section_info;
    return {
        title: section.heading || 'Gallery - Modern World Travel',
        description:
            section.sub_heading ||
            section.heading ||
            'Modern World Travel Gallery',
        alternates: {
            canonical: `${baseUrl}/gallery/${slug}`,
        },
    };
}
export default async function Page({ params }) {
    const { slug } = await params;
    const response = await getGalleryDetails(slug);
    if (!response?.status) {
        return (
            <div className="section-blog-details padding-t-50 padding-b-100">
                <div className="container">
                    <div className="text-center py-5">
                        <h4>Gallery Not Found</h4>
                        <p>The requested gallery could not be found.</p>
                    </div>
                </div>
            </div>
        );
    }
    return (
        <GallerySlugPage
            initialData={response}
            slug={slug}
        />
    );
}
