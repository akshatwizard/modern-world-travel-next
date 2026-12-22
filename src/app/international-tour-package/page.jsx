// Cached for 5 minutes (see src/lib/drupal.js); refreshed in the background.
export const revalidate = 300;
import { drupalGet, rethrowIfDrupalDown } from "@/lib/drupal";
import React from 'react';
const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || '';
import { summary } from '@/lib/content';
import { InternationalTourPackageList } from './InternationalTourPackageList';
async function getInternationalPackages() {
    try {
        const response = await drupalGet('api/international-tour-package');
        return response;
    } catch (error) {
        rethrowIfDrupalDown(error);
        console.error("Error fetching international packages:", error);
        return null;
    }
}

export async function generateMetadata() {
    try {
        const apiData = await getInternationalPackages();

        if (!apiData?.status) {
            return {
                title: 'International Tour Packages - Modern World Travel',
                description: 'Explore international tour packages',
                alternates: {
                    canonical: `${baseUrl}/international-tour-package`,
                },
            };
        }

        return {
            title:
                apiData.meta_title ||
                'International Tour Packages - Modern World Travel',

            description:
                apiData.meta_description ||
                'Explore international tour packages with Modern World Travel',
            alternates: {
                canonical: `${baseUrl}/international-tour-package`,
            },
        };

    } catch (e) {
        rethrowIfDrupalDown(e);
        return {
            title: 'International Tour Packages - Modern World Travel',
            description: 'Explore international tour packages',
        };
    }
}

export default async function Page() {

    const apiData = await getInternationalPackages();

    if (!apiData?.status) {
        return (
            <div className="section-blog-details padding-t-50 padding-b-100">
                <div className="container">
                    <div className="text-center py-5">
                        <h4>Data not found</h4>
                        <p>International tour packages not found.</p>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <InternationalTourPackageList
            initialData={(apiData.data || []).map(({ description, ...tour }) => ({ ...tour, text: summary(description, 260) }))}
        />
    );
}
