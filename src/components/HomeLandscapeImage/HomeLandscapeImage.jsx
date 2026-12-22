'use client'
import React, { useRef } from 'react';
import Link from 'next/link';
import {
    Carousel,
    CarouselContent,
    CarouselItem,
    CarouselNext,
    CarouselPrevious,
} from "@/components/ui/carousel"
import Autoplay from "embla-carousel-autoplay"
import { Heading } from '../Heading/Heading';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import SmartImage from '../Media/SmartImage';
import { useLightbox, VIEWER_OPTIONS } from '../Media/useLightbox';
export const HomeLandscapeImage = ({ initialData, sectionInfo }) => {
    const carouselRef = useRef(null);
    const sectionRef = useRef(null);
    useLightbox(sectionRef, VIEWER_OPTIONS);

    const isLoading = !initialData;

    const landscapeImages = initialData && Array.isArray(initialData) && initialData.length > 0
        ? initialData.map(item => ({
            id: item.id || Math.random().toString(),
            image: item.image_url,
            title: item.title,
            external_url: item.external_url
        }))
        : [];

    if (isLoading) {
        return (
            <section className="relative layout-pt-xl layout-pb-xl bg-gradient-to-b from-gray-50 to-white home-landscape-img-se">
                <div className="container relative">
                    <div className="row justify-center pt-20 md:pt-20">
                        <div className="col-xl-12 col-lg-12">
                            <div className="relative">
                                <div className="flex -ml-2 md:-ml-4 overflow-hidden">
                                    {[...Array(4)].map((_, index) => (
                                        <div
                                            key={index}
                                            className="pl-8 md:pl-4 basis-1/2 md:basis-1/4 flex-shrink-0"
                                        >
                                            <div className="group relative overflow-hidden rounded-2xl shadow-lg box-sd">
                                                <div className="relative h-80 overflow-hidden bg-gray-300 animate-pulse"></div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                                <div className="absolute left-4 top-1/2 -translate-y-1/2 h-12 w-12 rounded-full bg-gray-300 animate-pulse"></div>
                                <div className="absolute right-4 top-1/2 -translate-y-1/2 h-12 w-12 rounded-full bg-gray-300 animate-pulse"></div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        );
    }

    if (landscapeImages.length > 0) {
        return (
            <section ref={sectionRef} className="relative layout-pt-xl layout-pb-x home-landscape-img-se h-landscape-image-section">
                <div className="container relative">
                    <div className="row justify-center text-center">
                        <div className="col-auto">
                            <Heading
                                level={2}
                                text={sectionInfo.heading}
                                className="text-30 md:text-24"
                            />
                            {sectionInfo?.sub_heading && sectionInfo.sub_heading.trim() !== '' && (
                                <p className="text-gray-600 text-lg max-w-2xl mx-auto leading-relaxed">
                                    {sectionInfo.sub_heading}
                                </p>
                            )}
                        </div>
                    </div>
                    <div className="row justify-center pt-20 md:pt-20">
                        <div className="col-xl-12 col-lg-12">
                            <Carousel
                                ref={carouselRef}
                                className="w-full"
                                plugins={[
                                    Autoplay({
                                        delay: 4000,
                                        stopOnInteraction: false,
                                    }),
                                ]}
                                opts={{
                                    align: "start",
                                    loop: true,
                                    slidesToScroll: 1,
                                }}
                            >
                                <CarouselContent className="-ml-2 md:-ml-4">
                                    {landscapeImages.map((item) => (
                                        <CarouselItem
                                            key={item.id}
                                            className="pl-3 lg:pl-4 basis-1/2 md:basis-1/4"
                                        >
                                            <div className="group relative overflow-hidden rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-500 mb-3">
                                                <div className="relative lg:h-80 md:h-60 h-60 overflow-hidden">
                                                    {item.external_url && item.external_url.trim() && item.external_url !== " " ? (
                                                        <a
                                                            href={item.external_url}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="block w-full h-full relative"
                                                        >
                                                            <SmartImage
                                                                src={item.image}
                                                                alt={item.title || `Image ${item.id}`}
                                                                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                                                            width={700} height={525}
                                                            sizes="(max-width: 767px) 46vw, 270px"
                                                            />
                                                            <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                                                        </a>
                                                    ) : (
                                                        <a
                                                            href={item.image}
                                                            data-fancybox="gallery"
                                                            data-caption={item.title || `Image ${item.id}`}
                                                            className="block w-full h-full relative"
                                                        >
                                                            <SmartImage
                                                                src={item.image}
                                                                alt={item.title || `Image ${item.id}`}
                                                                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                                                            width={700} height={525}
                                                            sizes="(max-width: 767px) 46vw, 270px"
                                                            />
                                                        </a>
                                                    )}
                                                </div>
                                            </div>
                                            <div className="text-center px-2">
                                                {item.title && item.title.trim() && (
                                                    <div className="text-[#eb6605] font-semibold text-center mb-1 md:truncate text-18 land-img-title md:text-16">
                                                    {item.title}
                                                    </div>
                                                )}
                                            </div>
                                        </CarouselItem>
                                    ))}
                                </CarouselContent>
                                <CarouselPrevious
                                    className="absolute left-4 top-1/2 -translate-y-1/2 bg-white hover:bg-white text-black border-none h-12 w-12 rounded-full shadow-lg z-10"
                                    size="icon"
                                >
                                    <ChevronLeft className="h-6 w-6" />
                                </CarouselPrevious>
                                <CarouselNext
                                    className="absolute right-4 top-1/2 -translate-y-1/2 bg-white hover:bg-white text-black border-none h-12 w-12 rounded-full shadow-lg z-10"
                                    size="icon"
                                >
                                    <ChevronRight className="h-6 w-6" />
                                </CarouselNext>
                            </Carousel>
                        </div>
                    </div>
                    {sectionInfo?.slug && (
                        <div className="row">
                            <div className="col-lg-12">
                                <div className="btn-wrap text-center mt-30">
                                    <Link
                                        href={`/gallery/${sectionInfo.slug}`}
                                        className="py-2! px-5! inline-block tracking-wide align-middle duration-500 text-base text-center bg-logo-color1 text-white rounded-md hover:!text-white"                            >
                                        View all Gallery
                                    </Link>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </section>
        );
    }
}