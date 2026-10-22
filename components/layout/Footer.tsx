/* eslint-disable @typescript-eslint/no-explicit-any */
"use strict";
"use client";

import Link from "next/link";
import { Facebook, Instagram, Linkedin, Loader2, ChevronDown } from "lucide-react";
import {
    IconBrandWhatsapp as WhatsApp,
    IconBrandTiktok as Tiktok,
    IconBrandSnapchat as Snapchat,
    IconBrandEtsy as Etsy,
    IconBrandPinterest as Pinterest
} from "@tabler/icons-react";
import toast from "react-hot-toast";
import { subscribeToNewsletter } from "@/actions/newsletter";
import { useState } from "react";
import { getSocialUrl } from "@/lib/social-helpers";

import { SITE_LINKS } from "@/lib/site-links";
import { siteConfig } from "@/lib/siteConfig";
import { openCookieSettings } from "@/lib/consent-config";

export default function Footer({ settings }: { settings?: any }) {
    const [loading, setLoading] = useState(false);
    const [openSection, setOpenSection] = useState<string | null>(null);

    const rawSocial = settings?.socialLinks;

    const ALL_FOOTER_SOCIALS = [
        { key: "instagram", label: "Instagram", icon: Instagram, defaultUrl: SITE_LINKS.instagram?.url || "https://instagram.com/knotiqrugs" },
        { key: "facebook", label: "Facebook", icon: Facebook, defaultUrl: SITE_LINKS.facebook?.url || "https://facebook.com/knotiqrugs" },
        { key: "whatsapp", label: "WhatsApp", icon: WhatsApp, defaultUrl: SITE_LINKS.whatsapp?.url || "https://wa.me/971582549695" },
        { key: "linkedin", label: "LinkedIn", icon: Linkedin, defaultUrl: SITE_LINKS.linkedin?.url || "https://linkedin.com/company/knotiqrugs" },
        { key: "pinterest", label: "Pinterest", icon: Pinterest, defaultUrl: SITE_LINKS.pinterest?.url || "https://pinterest.com/knotiqrugs" },
        { key: "tiktok", label: "TikTok", icon: Tiktok, defaultUrl: SITE_LINKS.tiktok?.url || "" },
        { key: "etsy", label: "Etsy", icon: Etsy, defaultUrl: SITE_LINKS.etsy?.url || "" },
        { key: "snapchat", label: "Snapchat", icon: Snapchat, defaultUrl: SITE_LINKS.snapchat?.url || "" },
    ];

    const displaySocials = ALL_FOOTER_SOCIALS.map(item => {
        const configuredUrl = getSocialUrl(rawSocial, item.key);
        // If configured, use it (or if explicitly disabled, configuredUrl is null)
        const isExplicitlyDisabled = rawSocial && typeof rawSocial === 'object' && rawSocial[item.key]?.enabled === false;
        if (isExplicitlyDisabled) return null;
        const finalUrl = configuredUrl || item.defaultUrl;
        return finalUrl ? { ...item, url: finalUrl } : null;
    }).filter(Boolean) as { key: string; label: string; icon: any; url: string }[];

    const toggleSection = (section: string) => {
        setOpenSection(openSection === section ? null : section);
    };

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setLoading(true);
        const formData = new FormData(e.currentTarget);

        const res = await subscribeToNewsletter(formData);
        setLoading(false);

        if (res.success) {
            toast.success("Welcome aboard! Check your email.");
            (e.target as HTMLFormElement).reset();
        } else {
            toast.error(res.message);
        }
    };

    return (
        <footer className="bg-[#1a1a1a] text-white pt-12 md:pt-16 lg:pt-20 pb-28 lg:pb-12 border-t border-[#2a2a2a]">
            <div className="container mx-auto px-4 sm:px-8">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 md:gap-10 lg:gap-12 mb-12 lg:mb-16">

                    {/* 1. Brand & Social */}
                    <div className="space-y-4 lg:space-y-6">
                        <h2 className="font-serif text-2xl lg:text-3xl font-bold tracking-widest uppercase">Knotiq Rugs</h2>
                        <p className="text-stone-300 text-xs lg:text-sm leading-relaxed max-w-sm">
                            Handcrafted luxury rugs for the modern home. Woven with generational passion in Bhadohi, India.
                        </p>
                        <div className="text-[11px] text-stone-400 space-y-1 font-sans">
                            <p><strong>Atelier:</strong> Bhadohi, Uttar Pradesh 221401, India</p>
                            <p><strong>Concierge:</strong> Dubai, UAE • {settings?.supportEmail || siteConfig.contact.email} • {settings?.supportPhone || siteConfig.contact.phone}</p>
                        </div>
                        <div className="flex flex-wrap gap-2.5 sm:gap-3 w-fit pt-2">
                            {displaySocials.map((item) => (
                                <FooterSocialLink
                                    key={item.key}
                                    href={item.url}
                                    icon={item.icon}
                                    label={item.label}
                                />
                            ))}
                        </div>
                    </div>

                    {/* 2. Shop Links (Mobile Accordion / Tablet & Desktop Column) */}
                    <div className="border-b md:border-b-0 border-stone-800 pb-4 md:pb-0">
                        <button
                            type="button"
                            onClick={() => toggleSection("shop")}
                            className="w-full flex items-center justify-between font-sans text-xs font-bold uppercase tracking-widest text-stone-300 mb-2 md:mb-6 md:pointer-events-none cursor-pointer md:cursor-default"
                        >
                            <span>Shop</span>
                            <ChevronDown className={`w-4 h-4 md:hidden transition-transform duration-200 ${openSection === "shop" ? "rotate-180" : ""}`} />
                        </button>
                        <ul className={`space-y-3 md:space-y-4 text-sm font-medium tracking-wide ${openSection === "shop" ? "block" : "hidden md:block"}`}>
                            <li><Link href="/rugs" className="text-stone-300 hover:text-white transition-colors">All Rugs</Link></li>
                            <li><Link href="/rugs" className="text-stone-300 hover:text-white transition-colors">New Arrivals</Link></li>
                            <li><Link href="/collections" className="text-stone-300 hover:text-white transition-colors">Collections</Link></li>
                            <li><Link href="/rugs" className="text-red-400 hover:text-red-300 transition-colors">Sale</Link></li>
                        </ul>
                    </div>

                    {/* 3. Support Links (Mobile Accordion / Tablet & Desktop Column) */}
                    <div className="border-b md:border-b-0 border-stone-800 pb-4 md:pb-0">
                        <button
                            type="button"
                            onClick={() => toggleSection("support")}
                            className="w-full flex items-center justify-between font-sans text-xs font-bold uppercase tracking-widest text-stone-300 mb-2 md:mb-6 md:pointer-events-none cursor-pointer md:cursor-default"
                        >
                            <span>Support &amp; Policies</span>
                            <ChevronDown className={`w-4 h-4 md:hidden transition-transform duration-200 ${openSection === "support" ? "rotate-180" : ""}`} />
                        </button>
                        <ul className={`space-y-3 md:space-y-4 text-sm font-medium tracking-wide ${openSection === "support" ? "block" : "hidden md:block"}`}>
                            <li><Link href="/trade" className="text-amber-300 hover:text-amber-200 transition-colors font-medium">Trade Program (B2B)</Link></li>
                            <li><Link href="/trade/portal" className="text-stone-300 hover:text-white transition-colors">B2B Trade Portal</Link></li>
                            <li><Link href="/contact" className="text-stone-300 hover:text-white transition-colors">Contact Us</Link></li>
                            <li><Link href="/shipping" className="text-stone-300 hover:text-white transition-colors">Shipping Information</Link></li>
                            <li><Link href="/refund-policy" className="text-stone-300 hover:text-white transition-colors">Refund &amp; Return Policy</Link></li>
                            <li><Link href="/cookies" className="text-stone-300 hover:text-white transition-colors">Cookie Policy</Link></li>
                            <li>
                                <button
                                    type="button"
                                    onClick={openCookieSettings}
                                    className="text-stone-300 hover:text-white transition-colors cursor-pointer text-left"
                                >
                                    Cookie Settings
                                </button>
                            </li>
                            <li><Link href="/faq" className="text-stone-300 hover:text-white transition-colors">FAQs</Link></li>
                            <li><Link href="/care-guide" className="text-stone-300 hover:text-white transition-colors">Rug Care Guide</Link></li>
                            <li><Link href="/data-deletion" className="text-stone-300 hover:text-white transition-colors">Data Deletion Request</Link></li>
                        </ul>
                    </div>

                    {/* 4. Newsletter */}
                    <div>
                        <h3 className="font-sans text-xs font-bold uppercase tracking-widest mb-3 md:mb-6 text-stone-300">Join the Family</h3>
                        <p className="text-stone-300 text-xs lg:text-sm mb-4">Subscribe to receive updates, access to exclusive deals, and more.</p>
                        <form onSubmit={handleSubmit}>
                            <div className="flex flex-col space-y-3 max-w-sm">
                                <input
                                    type="email"
                                    name="email"
                                    required
                                    placeholder="ENTER YOUR EMAIL"
                                    className="bg-transparent border-b border-gray-700 text-white text-sm py-2 px-0 focus:outline-none focus:border-white transition-colors placeholder:text-stone-400"
                                />
                                <button
                                    disabled={loading}
                                    className="text-left text-xs font-bold uppercase tracking-widest text-stone-300 hover:text-white transition-colors cursor-pointer min-h-11 flex items-center">
                                    {loading ? <Loader2 className="w-4 h-4 animate-spin motion-reduce:animate-none" /> : "Subscribe"}
                                </button>
                                <p className="text-[11px] text-stone-400 leading-relaxed pt-1">
                                    By subscribing, you agree to our{" "}
                                    <Link href="/privacy" className="underline text-stone-300 hover:text-white">
                                        Privacy Policy
                                    </Link>{" "}
                                    and consent to receive email updates. Unsubscribe anytime.
                                </p>
                            </div>
                        </form>
                    </div>
                </div>

                {/* Bottom Bar */}
                <div className="border-t border-gray-800 pt-8 flex flex-col md:flex-row items-center justify-between text-xs text-stone-300 tracking-wide gap-4 text-center md:text-left">
                    <p suppressHydrationWarning>&copy; {new Date().getFullYear()} Knotiq Rugs. All rights reserved.</p>
                    <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 font-medium">
                        <Link href="/terms" className="text-stone-300 hover:text-white transition-colors">Terms of Service</Link>
                        <Link href="/privacy" className="text-stone-300 hover:text-white transition-colors">Privacy Policy</Link>
                        <Link href="/refund-policy" className="text-stone-300 hover:text-white transition-colors">Refund Policy</Link>
                        <Link href="/cookies" className="text-stone-300 hover:text-white transition-colors">Cookie Policy</Link>
                        <button
                            type="button"
                            onClick={openCookieSettings}
                            className="text-stone-300 hover:text-white transition-colors cursor-pointer"
                        >
                            Cookie Settings
                        </button>
                        <Link href="/data-deletion" className="text-stone-300 hover:text-white transition-colors">Data Deletion</Link>
                        <Link href="/sitemap" className="text-stone-300 hover:text-white transition-colors">HTML Sitemap</Link>
                    </div>
                </div>
            </div>
        </footer>
    );
}

function FooterSocialLink({ href, icon: Icon, label }: { href: string; icon: any; label?: string }) {
    return (
        <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={label || "Social link"}
            className="w-10 h-10 flex items-center justify-center rounded-full border border-stone-800 text-stone-400 hover:text-white hover:bg-stone-800 hover:border-stone-700 transition-all duration-300"
        >
            <Icon className="w-4 h-4" />
        </a>
    );
}
