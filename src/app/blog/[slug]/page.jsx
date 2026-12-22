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
        return {
            title:
                blog.meta_title ||
                blog.title ||
                'Blog - Modern World Travel | Latest Travel Insights and Stories',

            description:
                blog.meta_description ||
                'Explore the Modern World Travel Blog for the latest travel insights, tips, and stories. Stay updated on domestic and international travel trends, destination guides, and expert advice.',
            alternates: {
                canonical: `${baseUrl}/blog/${slug}`,
            },
        };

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
