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
import BlogDetailsPage from './BlogDetailsPage';
import { pageMetadata } from '@/components/TravelPage/Article';
const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || '';

async function getBlogDetails(slug) {
    try {
        const response = await drupalGet(`api/blog/${slug}`);
        return response;
    } catch (error) {
        rethrowIfDrupalDown(error);
        console.error("Error fetching blog details:", error);
        return null;
    }
}

export async function generateMetadata({ params }) {
    const { slug } = await params;
    try {
        const response = await getBlogDetails(slug);
        if (!response?.status || !response?.data) {
            return {
                title: 'Blog not found - Modern World Travel',
                description: 'Blog details not found',
                alternates: {
                    canonical: `${baseUrl}/blog/${slug}`,
                },
            };
        }
        const blog = response.data;
        return pageMetadata({
            title: blog.meta_title || blog.title || 'Modern World Travel Blog',
            description: blog.meta_description || 'Travel guides, timings and tips from Modern World Travel.',
            path: `/blog/${slug}`,
            image: blog.main_image || blog.desktop_banner_image,
            type: "article",
            created: blog.created,
        });

    } catch (error) {
        rethrowIfDrupalDown(error);
        return {
            title: 'Modern World Travel',
            description: 'Modern World Travel Blog',
            alternates: {
                canonical: `${baseUrl}/blog/${slug}`,
            },
        };
    }
}

export default async function Page({ params }) {
    const { slug } = await params;
    const response = await getBlogDetails(slug);
    if (!response?.status || !response?.data) {
        redirect("/");
    }
    return (
        <BlogDetailsPage
            initialData={response.data}
            slug={slug}
        />
    );
}
