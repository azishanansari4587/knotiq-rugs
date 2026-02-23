/* eslint-disable @typescript-eslint/no-explicit-any */
"use strict";
"use client";

import Link from "next/link";
import { Facebook, Instagram, Twitter, Youtube, Linkedin, Loader2 } from "lucide-react";
import toast from "react-hot-toast";
import { subscribeToNewsletter } from "@/actions/newsletter";
import { useState } from "react";

export default function Footer({ settings }: { settings?: any }) {
    const [loading, setLoading] = useState(false);
    const socialLinks = settings?.socialLinks || {};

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

    const getSocialIcon = (platform: string) => {
        switch (platform.toLowerCase()) {
            case 'facebook': return <Facebook className="w-5 h-5" />;
            case 'instagram': return <Instagram className="w-5 h-5" />;
            case 'twitter': return <Twitter className="w-5 h-5" />;
            case 'youtube': return <Youtube className="w-5 h-5" />;
            case 'linkedin': return <Linkedin className="w-5 h-5" />;
            // Add other icons as needed
            default: return null;
        }
    };

    return (
        <footer className="bg-[#1a1a1a] text-white pt-20 pb-10">
            <div className="container mx-auto px-4 sm:px-8">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">

                    {/* 1. Brand & Social */}
                    <div className="space-y-6">
                        <h2 className="font-serif text-3xl font-bold tracking-widest uppercase">Splendid Rugs</h2>
                        <p className="text-gray-400 text-sm leading-relaxed max-w-xs">
                            Handcrafted luxury rugs for the modern home. Woven with passion in Bhadohi, India.
                        </p>
                        <div className="flex items-center gap-6 text-gray-400">
                            {Object.entries(socialLinks).map(([platform, config]: [string, any]) => {
                                if (config?.enabled && config?.url) {
                                    const Icon = getSocialIcon(platform);
                                    if (!Icon) return null;
                                    return (
                                        <Link
                                            key={platform}
                                            href={config.url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="hover:text-white transition-colors"
                                        >
                                            {Icon}
                                        </Link>
                                    );
                                }
                                return null;
                            })}
                        </div>
                    </div>

                    {/* 2. Shop Links */}
                    <div>
                        <h4 className="font-sans text-xs font-bold uppercase tracking-widest mb-6 text-gray-500">Shop</h4>
                        <ul className="space-y-4 text-sm font-medium tracking-wide">
                            <li><Link href="/rugs" className="hover:text-gray-300 transition-colors">All Rugs</Link></li>
                            <li><Link href="/new-arrivals" className="hover:text-gray-300 transition-colors">New Arrivals</Link></li>
                            <li><Link href="/collections" className="hover:text-gray-300 transition-colors">Collections</Link></li>
                            <li><Link href="/sale" className="text-red-400 hover:text-red-300 transition-colors">Sale</Link></li>
                        </ul>
                    </div>

                    {/* 3. Support Links */}
                    <div>
                        <h4 className="font-sans text-xs font-bold uppercase tracking-widest mb-6 text-gray-500">Support</h4>
                        <ul className="space-y-4 text-sm font-medium tracking-wide">
                            <li><Link href="/contact" className="hover:text-gray-300 transition-colors">Contact Us</Link></li>
                            <li><Link href="/shipping" className="hover:text-gray-300 transition-colors">Shipping & Returns</Link></li>
                            <li><Link href="/faq" className="hover:text-gray-300 transition-colors">FAQs</Link></li>
                            <li><Link href="/care-guide" className="hover:text-gray-300 transition-colors">Rug Care Guide</Link></li>
                        </ul>
                    </div>

                    {/* 4. Newsletter */}
                    <div>
                        <h4 className="font-sans text-xs font-bold uppercase tracking-widest mb-6 text-gray-500">Join the Family</h4>
                        <p className="text-gray-400 text-sm mb-4">Subscribe to receive updates, access to exclusive deals, and more.</p>
                        <form onSubmit={handleSubmit}>
                            <div className="flex flex-col space-y-3">
                                <input
                                    type="email"
                                    name="email"
                                    required
                                    placeholder="ENTER YOUR EMAIL"
                                    className="bg-transparent border-b border-gray-700 text-white text-sm py-2 px-0 focus:outline-none focus:border-white transition-colors placeholder:text-gray-600"
                                />
                                <button
                                    disabled={loading}
                                    className="text-left text-xs font-bold uppercase tracking-widest hover:text-gray-300 transition-colors">
                                    {loading ? <Loader2 className="animate-spin" /> : "Subscribe"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>

                {/* Bottom Bar */}
                <div className="border-t border-gray-800 pt-8 flex flex-col md:flex-row items-center justify-between text-xs text-gray-500 tracking-wide">
                    <p>&copy; {new Date().getFullYear()} Splendid Carpet Emporium. All rights reserved.</p>
                    <div className="flex items-center gap-4 mt-4 md:mt-0 font-medium opacity-60">
                        <Link href="/terms" className="hover:text-white transition-colors">Term & Condition</Link>
                        <Link href="/privacy" className="hover:text-white transition-colors">Privacy Policies</Link>
                        <Link
                            href="https://zishan-dev.vercel.app"
                            target="_blank"
                            className="group relative inline-flex items-center justify-center rounded-full p-px focus:outline-none"
                        >
                            {/* 1. The Gradient Border (Hidden by default, visible on Hover) */}
                            <span className="absolute inset-0 rounded-full bg-linear-to-r from-pink-500 via-purple-500 to-cyan-500 opacity-0 transition-opacity duration-500 group-hover:opacity-100" />

                            {/* 2. The Inner Content (Masking the center) */}
                            {/* NOTE: 'bg-stone-950' ko apne footer ke background color se match kar lena */}
                            <span className="relative flex items-center rounded-full bg-stone-950 px-4 py-1 text-xs font-medium text-stone-400 transition-colors duration-200 group-hover:text-white">
                                Designed ❤️ with Zishan Dev
                            </span>
                        </Link>
                    </div>
                </div>
            </div>
        </footer>
    );
}
