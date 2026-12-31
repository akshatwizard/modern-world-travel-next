'use client';
import React, { useEffect, useState } from 'react';
import { FaMapMarkerAlt, FaWhatsapp, FaPhoneAlt, FaEnvelope } from 'react-icons/fa';
import HoverLink from '../ui/HoverLink';
import SocialLinks from '../SocialLinks/SocialLinks';
export function Footer({ initialData, guests = false }) {
    const destinations = Array.isArray(initialData)
    ? initialData.slice(0, 6)
    : [];
    return (
        <footer className="footer -type-1 -dark text-white">
            <div className="footer__main bg-dark-1">
                {/* <div className="footer__bg">
                    <img src="/assets/img/footer/1/bg.svg" alt="image" />
                </div> */}
                <div className="container">
                    <div className="footer__info">
                        <div className="row y-gap-20 justify-between">
                            <div className="col-auto">
                                <div className="row items-center">
                                    <div className="col-auto">
                                        <i className="icon-headphone text-50 md:text-22" />
                                    </div>
                                    <div className="col-auto speak-area">
                                        <div className="text-20 md:text-18 fw-500">
                                            Speak to our expert at
                                            <span className="">
                                                <a href="tel:+91-9839901531">
                                                    +91 98399 01531
                                                </a>
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="col-auto">
                                <div className="footerSocials">
                                    <div className="footerSocials__title">Follow Us</div>
                                    <div className="footerSocials__icons">
                                        <SocialLinks />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="footer__content footer-logo-section">
                        <div className="row y-gap-40 justify-between">
                            <div className="col-lg-4 col-md-6">
                                <div className="y-gap-10 mt-20 footer-mt">
                                    <div className="footer-logo">
                                        <a>
                                            <img src="/assets/modern-img/logo-mwt.webp" className="w-1/4" alt="Modern World Travel" width={124} height={124} loading="lazy" />
                                        </a>
                                    </div>
                                    <p>
                                        Our major focused areas are Holiday Packages (Domestic & International). We will endeavour to be the most preferred travel company for the national and international travellers, by achieving excellence in customer satisfaction.
                                    </p>
                                </div>
                            </div>
                            <div className="col-lg-auto col-6">
                                <h4 className="text-20 md:text-18 fw-500">Modern World Travel</h4>
                                <div className="y-gap-10 mt-20">
                                    <HoverLink className="d-block fw-500" href="/about-us">
                                        About Us
                                    </HoverLink>
                                    
                                    <HoverLink className="d-block fw-500" href="/international-tour-package">
                                        International Tour Packages
                                    </HoverLink>
                                    {/* <HoverLink className="d-block fw-500" href="#">
                                        Tour Packages in Varanasi
                                    </HoverLink> */}
                                    <HoverLink className="d-block fw-500" href="/blog">
                                        Blog
                                    </HoverLink>
                                    {guests && (
                                        <HoverLink className="d-block fw-500" href="/guest-moments">
                                            Guest Moments
                                        </HoverLink>
                                    )}
                                    <HoverLink className="d-block fw-500" href="/for-travel-agents">
                                        For Travel Agents
                                    </HoverLink>
                                    <HoverLink className="d-block fw-500" href="/contact-us">
                                        Contact Us
                                    </HoverLink>
                                </div>
                            </div>
                            <div className="col-lg-auto col-6">
                                <h4 className="text-20 fw-500 md:text-18">Top Destination</h4>
                                <div className="y-gap-10 mt-20">
                                    {destinations.map((item) => (
                                        <HoverLink
                                            key={item.nid}
                                            href={`/city/${item.url}`}
                                            className="d-block fw-500"                                        >
                                            {item.name}
                                        </HoverLink>
                                    ))}
                                </div>
                            </div>
                            <div className="col-lg-3 col-md-6">
                                <h4 className="text-20 fw-500 mb-4 md:text-18">Get in Touch</h4>

                                <ul className="space-y-3">
                                    <li className="flex items-start mb-4">
                                        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-[#eb6605] flex items-center justify-center mr-3">
                                            <FaMapMarkerAlt className="text-white text-sm" />
                                        </div>
                                        <span className="text-white text-16 md:text-16">
                                            Varanasi (Head Office)<br />
                                            Mumukshu Bhawan,<br />
                                            Assi, Varanasi - 221005
                                        </span>
                                    </li>

                                    <li className="flex items-start mb-4">
                                        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-[#eb6605] flex items-center justify-center mr-3">
                                            <FaPhoneAlt className="text-white text-sm" />
                                        </div>
                                        <span className="text-white">
                                            <p>
                                                <a href="tel:+919839901531" className="text-white">+91 -9839901531</a>
                                            </p>
                                            <p>
                                                <a href="tel:+919451311551" className="text-white">+91 -9451311551</a>
                                            </p>
                                        </span>
                                    </li>

                                    <li className="flex items-start mb-4">
                                        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-[#eb6605] flex items-center justify-center mr-3">
                                            <FaWhatsapp className="text-white text-sm" />
                                        </div>
                                        <span className="text-white">
                                            <a
                                                href="https://api.whatsapp.com/send?phone=919839901531&text=Hello%20Modern%20World%20Travel"
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="text-white"
                                            >
                                                WhatsApp<br />+91 98399 01531
                                            </a>
                                        </span>
                                    </li>

                                    <li className="flex items-start">
                                        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-[#eb6605] flex items-center justify-center mr-3">
                                            <FaEnvelope className="text-white text-sm" />
                                        </div>
                                        <span className="text-white">
                                            <p>
                                                <a href="mailto:mwt@modernworldtravel.com" className="transition-colors">
                                                    mwt@modernworldtravel.com,
                                                </a>
                                            </p>
                                            <p>
                                                <a href="mailto:mwt@modernworldtravel.in" className="transition-colors">
                                                    mwt@modernworldtravel.in 
                                                </a>
                                            </p>                                            
                                        </span>
                                    </li>
                                </ul>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <div className="bg-dark-1 border-top">
                <div className="border-b border-gray-300 w-full h-px w-0.5"></div>
                <div className="container">
                    <div className="footer__bottom">
                        {/* <div className="row justify-center items-center">                           
                            <div className="col-auto">
                                <div className="footer__links d-flex items-center gap-1 lg:gap-4 md:gap-1">
                                    <a href="#" className="text-gray-400! text-14 transition-colors">
                                        Privacy Policy
                                    </a>
                                    <span className="text-white">|</span>
                                    <a href="#" className="text-gray-400!  hover:text-white text-14 transition-colors">
                                        Terms & Conditions
                                    </a>
                                    <span className="text-white">|</span>
                                    <a href="#" className="text-gray-400! text-14 transition-colors">
                                        Return / Refund
                                    </a>
                                </div>
                            </div>
                        </div> */}
                        <div className="row justify-center mt-3">
                            <div className="col-12 text-center">
                                <p className="text-gray-500 text-xs">
                                    © {new Date().getFullYear()}
                                    <a href="https://www.modernworldtravel.com/" className="text-gray-400 hover:text-white mx-1 transition-colors">
                                        www.modernworldtravel.com
                                    </a>
                                    , All Rights Reserved. | <HoverLink href="/privacy-policy" className="text-gray-400 hover:text-white transition-colors">Privacy Policy</HoverLink> | Website Designed & Maintained by{' '}
                                    <a
                                        href="https://wizards.co.in/"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-gray-400 hover:text-white transition-colors"
                                    >
                                        Wizards Next LLP.
                                    </a>
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </footer>

    )
}
