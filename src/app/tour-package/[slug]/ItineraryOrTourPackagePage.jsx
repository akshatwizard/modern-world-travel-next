"use client";
import React, { useEffect, useState } from 'react';
import BreadcrumbHeader from '@/components/BreadcrumbHeader/BreadcrumbHeader';
import { Heading } from '@/components/Heading/Heading';
import {
    Clock,
    CalendarDays,
    MapPin,
    Map,
    ArrowRight ,
    Sparkles,
    CheckCircle2,
    XCircle,
} from "lucide-react";
import EnquiryModal from '@/components/EnquiryModal/EnquiryModal';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import HeroImage from '@/components/HeroImage/HeroImage';
import ImageGallery from '@/components/ImageGallery/ImageGallery';

// Plain-text preview of a day's HTML description.
const preview = (html, max = 150) => {
    const text = String(html || '').replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
    return text.length > max ? text.slice(0, max).replace(/\s+\S*$/, '') + '…' : text;
};
export default function ItineraryOrTourPackagePage({ initialData }) {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedTour, setSelectedTour] = useState(null);
    const pathname = usePathname();

    const { title, tour_package_slug, itinerary_description, duration, desktop_banner_image, mobile_banner_image, desktop_banner_alt, highlights, inclusions, exclusions, for_daywise = [], cover_city = [], route_map_image, gallery_images = [] } = initialData;
    const daysWithImages = for_daywise.some((d) => d?.day_image?.url);
    return (
        <>
            {/* <BreadcrumbHeader
                desktopImage={desktop_banner_image || "/assets/img/hero/1.png"}
                mobileImage={mobile_banner_image || "/assets/img/hero/1.png"}
                shapeImage="/assets/img/hero/1/shape.svg"
                title={title}
                subtitle={duration}
            /> */}
            {/* ===== Hero: Image + Content ===== */}
            <section className="bg-gradient-to-br from-orange-50 via-white to-blue-50">
                <div className="container mx-auto tw:px-2 tw:py-20 md:tw:py-20">
                    <div className="grid items-center gap-3 lg:grid-cols-2 lg:gap-14">
                        <div className="order-1">
                            <span className="mb-3 inline-flex items-center gap-2 rounded-full bg-[#eb6605]/10 px-4 py-1 text-xs font-semibold uppercase tracking-wider text-[#eb6605]">
                                <Map className="h-3.5 w-3.5" />
                                Tour Package
                            </span> 
                            <h1 className="tw:mb-2 md:tw-mb-6 font-bold leading-tight text-[#004d91] text-25 md:text-18">
                                {title}
                            </h1>
                            <div className="tw:mb-3 flex flex-wrap gap-3 md:tw:mb-8">
                                {duration && (
                                    <span className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white tw:px-2 tw:py-1 tw:text-xs md:tw:text-sm tw:font-medium text-gray-700 shadow-sm">
                                        <CalendarDays className="h-4 w-4 text-[#eb6605]" />
                                        {duration}
                                    </span>
                                )}

                                {Array.isArray(cover_city) && cover_city.length > 0 && (
                                    <span className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white tw:px-2 tw:py-1 tw:text-xs md:tw:text-sm tw:font-medium text-gray-700 shadow-sm">
                                        <MapPin className="h-4 w-4 text-[#eb6605]" />
                                        {cover_city.length} Cities Covered
                                    </span>
                                )}
                            </div>
                            <div className="mb-6 text-xs leading-relaxed text-gray-600 md:text-base">
                                <div className="flex flex-wrap gap-2">
                                    {cover_city.map((city, index) => (
                                        <Link
                                            key={city.nid || index}
                                            href={`/city/${city.city_url}`}
                                            className="group inline-flex items-center gap-1.5 rounded-full border border-orange-200 bg-white tw:px-2 tw:py-1 tw:text-xs md:tw:text-sm font-semibold text-[#004d91] shadow-sm transition-all hover:border-[#eb6605] hover:bg-[#eb6605] hover:text-white"
                                        >
                                            <MapPin className="h-3.5 w-3.5 text-[#eb6605] transition-colors group-hover:text-[#eb6605]" />
                                            {city.title}
                                        </Link>
                                    ))}
                                </div>
                            </div>
                        </div>
                        <div className="relative order-2">
                            <div className="absolute -right-3 -top-3 hidden h-full w-full rounded-3xl border-2 border-[#eb6605]/40 lg:block" />
                            <div className="relative overflow-hidden rounded-3xl shadow-2xl">
                                <div className="relative h-64 w-full md:h-[420px]">
                                    <HeroImage
                                        label={title}
                                        desktop={desktop_banner_image}
                                        mobile={mobile_banner_image}
                                        alt={desktop_banner_alt || title || "Tour package"}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
            <section className="tour_package_section">
                <div className="single-tour-section">
                    <div className="container">
                        <div className="row justify-content-md-center">
                            <div className="col-lg-8">
                                <div className="single-tour-inner space-y-8">
                                    {highlights && (
                                        <div className="package-head-text rounded-2xl border border-gray-100 bg-[#f5f4f4] p-3 shadow-sm md:p-4">
                                            <div
                                                className="text-sm leading-relaxed text-gray-600 md:text-base"
                                                dangerouslySetInnerHTML={{ __html: highlights }}
                                            />
                                        </div>
                                    )}

                                    {/* ─── Itinerary Description ───────────────────── */}
                                    {itinerary_description && (
                                        <div className="itinerary_description rounded-2xl border border-gray-100 bg-[#f5f4f4] p-3 shadow-sm md:p-4">
                                            <div
                                                className="text-sm leading-relaxed text-gray-600 md:text-base"
                                                dangerouslySetInnerHTML={{ __html: itinerary_description }}
                                            />
                                        </div>
                                    )}

                                    {/* ─── Route map ───────────────────────────────── */}
                                    {route_map_image?.url && (
                                        <figure className="route-map mt-8 mb-0 mx-0 overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
                                            <h2 className="px-3 pt-3 text-2xl font-semibold text-[#004d91] md:px-4 md:pt-4">Your route</h2>
                                            <a
                                                href={route_map_image.url}
                                                target="_blank"
                                                rel="noopener"
                                                className="relative mt-3 block aspect-[3/2] w-full"
                                                title="Open the route map full size"
                                            >
                                                <Image
                                                    src={route_map_image.url}
                                                    alt={route_map_image.alt || `Route map for ${title}`}
                                                    fill
                                                    sizes="(min-width: 1024px) 66vw, 100vw"
                                                    className="object-contain"
                                                />
                                            </a>
                                        </figure>
                                    )}

                                    {/* ─── Day by day, with pictures ───────────────── */}
                                    {daysWithImages && (
                                        <div className="day-cards mt-8">
                                            <h2 className="mb-4 text-2xl font-semibold text-[#004d91]">Day by day</h2>
                                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                                {for_daywise.map((day, index) => (
                                                    <Link
                                                        key={day.nid || index}
                                                        href={`/tour-package/${tour_package_slug}/day-${index + 1}`}
                                                        className="group block overflow-hidden rounded-2xl bg-white shadow-md ring-1 ring-black/5 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
                                                    >
                                                        <div className="relative aspect-[3/2] w-full overflow-hidden bg-gray-100">
                                                            {day.day_image?.url ? (
                                                                <Image
                                                                    src={day.day_image.url}
                                                                    alt={day.day_image.alt || day.day_title || `Day ${index + 1}`}
                                                                    fill
                                                                    sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                                                                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                                                                />
                                                            ) : (
                                                                <div className="flex h-full w-full items-center justify-center text-3xl font-bold text-[#eb6605]">
                                                                    Day {index + 1}
                                                                </div>
                                                            )}
                                                        </div>
                                                        <div className="px-4 py-3">
                                                            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#eb6605]">Day {index + 1}</div>
                                                            <div className="text-base font-semibold leading-6 text-[#004d91] group-hover:text-[#0a6cc4]">{day.day_title}</div>
                                                            {day.day_description && (
                                                                <p className="mt-1 mb-0 text-sm leading-relaxed text-gray-600">{preview(day.day_description)}</p>
                                                            )}
                                                        </div>
                                                    </Link>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    <ImageGallery images={gallery_images} title="Photo gallery" className="mt-8 mb-6" />


                                    {/* ─── Inclusions ──────────────────────────────── */}
                                    {inclusions && (
                                        <div className="inclusions rounded-2xl border border-gray-100 bg-[#f5f4f4] p-3 shadow-sm md:p-4">
                                            <h5 className="mb-5 flex items-center gap-2 text-2xl font-semibold text-[#eb6605]!">
                                                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-green-100 text-green-600">
                                                    ✓
                                                </span>
                                                Inclusions
                                            </h5>
                                            <div
                                                className="list-disc list-inside space-y-2 text-sm leading-relaxed text-gray-600 md:text-base"
                                                dangerouslySetInnerHTML={{ __html: inclusions }}
                                            />
                                        </div>
                                    )}

                                    {/* ─── Exclusions ──────────────────────────────── */}
                                    {exclusions && (
                                        <div className="exclusions rounded-2xl border border-gray-100 bg-[#f5f4f4] p-3 shadow-sm md:p-4">
                                            <h6 className="mb-5 flex items-center gap-2 text-2xl font-semibold text-[#eb6605]!">
                                                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-red-100 text-red-500">
                                                    ✕
                                                </span>
                                                Exclusions
                                            </h6>
                                            <div
                                                className="list-disc list-inside space-y-2 text-sm leading-relaxed text-gray-600 md:text-base"
                                                dangerouslySetInnerHTML={{ __html: exclusions }}
                                            />
                                        </div>
                                    )}

                                </div>
                            </div>
                            <div className="col-lg-4 relative">                                
                                <div className="sticky top-20">
                                    {for_daywise.length > 0 && (
                                    <div id="itinerary" className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-lg mb-3">
                                        <div className="flex items-center gap-3 bg-gradient-to-r from-[#004d91] to-[#0a6cc4] px-3 py-3">                                        
                                            <div>
                                               <h2
                                                    className="text-24 text-white"
                                                    style={{
                                                        color: "#fff",
                                                        backgroundImage: "unset",
                                                        WebkitTextFillColor: "unset",
                                                    }}
                                                    >
                                                    Day Wise Itinerary
                                                </h2>
                                                <p className="text-xs text-white">Your journey, day by day</p>
                                            </div>                                            
                                        </div>
                                        <ul className="divide-y divide-gray-100">
                                        {for_daywise.map((day, index) => (
                                            <li key={day.nid || index}>
                                            <Link
                                                href={`/tour-package/${tour_package_slug}/day-${index + 1}`}
                                                className="group flex items-center gap-4 px-3 py-3 transition-colors hover:bg-orange-50/60"
                                            >
                                                {/* Day number badge */}
                                                <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-orange-50 text-sm font-bold text-[#eb6605] ring-1 ring-orange-200 transition-all duration-300 group-hover:bg-[#eb6605] group-hover:text-white group-hover:ring-orange-100">
                                                {String(index + 1).padStart(2, "0")}
                                                </span>

                                                {/* Title */}
                                                <div className="min-w-0 flex-1">
                                                    <div className="text-[11px] font-semibold uppercase tracking-wider text-[#eb6605]">
                                                        Day {index + 1}
                                                    </div>
                                                    <div className="line-clamp-2 text-sm font-semibold leading-5 text-[#004d91] group-hover:text-[#0a6cc4] md:text-base md:leading-6">
                                                        {day.day_title}
                                                    </div>
                                                </div>

                                                {/* Arrow */}
                                                <ArrowRight className="h-5 w-5 flex-shrink-0 text-gray-300 transition-all duration-300 group-hover:translate-x-1 group-hover:text-[#eb6605]" />
                                            </Link>
                                            </li>
                                        ))}
                                        </ul>
                                    </div>
                                    )}

                                    {Array.isArray(cover_city) && cover_city.length > 0 && (
                                        <div className="sidebar -type-2">
                                            <div className="sidebar__item">
                                                <h3 className="text-24 fw-600 mb-20">Covered Cities</h3>
                                                <div className="d-flex y-gap-20 flex-column">
                                                    {cover_city.map((city, index) => (
                                                        <Link href={`/city/${city.city_url}`} className="d-flex align-center tour-cover-a" key={city.nid || index}>
                                                            <div className="relative size-70 shrink-0 overflow-hidden rounded-12">
                                                                <Image
                                                                    src={city.city_img_path || "/assets/modern-img/Vrindavan.jpg"}
                                                                    alt={city.title || "city"}
                                                                    fill
                                                                    sizes="70px"
                                                                    className="object-cover"
                                                                />
                                                            </div>
                                                            <div className="ml-20">
                                                                <h5 className="text-[#eb6605]! text-18 lh-14 fw-500">
                                                                    {city.title}
                                                                </h5>
                                                                <p className="text-xs md:text-sm">{preview(city.city_details, 40)}</p>
                                                            </div>
                                                        </Link>
                                                    ))}
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                    <div className="book-this-tour bg-white rounded-xl shadow-lg border border-gray-100 p-2 md:p-2">
                                        <div className="book_form_section">
                                            <div className="contactForm">
                                                <div className="row y-gap-15">
                                                    <div className="col-12">
                                                        <button
                                                            onClick={() => {
                                                                setSelectedTour({
                                                                    title: title,
                                                                    duration: duration,
                                                                });
                                                                setIsModalOpen(true);
                                                            }}
                                                            className="button -md -dark-1 bg-accent-1 text-white col-12">
                                                            Book This Tour
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>

                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
            <EnquiryModal
                isOpen={isModalOpen}
                title={selectedTour?.title}
                duration={selectedTour?.duration}
                currentUrl={typeof window !== "undefined" ? window.location.href : ""}
                onClose={() => setIsModalOpen(false)}
            />
        </>
    )
}
