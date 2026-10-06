"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BookOpen, ScrollText, Building2 } from "lucide-react"; // Icons for extra visual cue
import { getOptimizedImageUrl } from "@/lib/image-utils";

const exploreItems = [
    {
        title: "Request a Catalog",
        description: "Bring the showroom home. Browse our latest collections in print.",
        image: "https://res.cloudinary.com/dp5e3rgbl/image/upload/v1790774187/Catalog_Image_d5pvbh.png?q=80&w=800&auto=format&fit=crop", // Book/Catalog vibe
        link: "https://canva.link/tn8lubbsqlsczp3",
        cta: "Order Yours",
        icon: BookOpen
    },
    {
        title: "Company Profile",
        description: "Explore our manufacturing legacy, 5 crafts, and global export reach.",
        image: "https://res.cloudinary.com/dp5e3rgbl/image/upload/v1791113418/Knotiq_Rugs_ugn0v9.png?q=80&w=800&auto=format&fit=crop", // Profile vibe
        link: "/company-profile",
        cta: "View Profile",
        icon: Building2
    },
    {
        title: "Journey of Knotiq",
        description: "From the looms of Bhadohi to your home. Discover our heritage.",
        image: "https://res.cloudinary.com/dp5e3rgbl/image/upload/v1791094584/Journey_z2bbjm.png?q=80&w=800&auto=format&fit=crop", // Artisan/Weaving vibe
        link: "/journey",
        cta: "Read Our Story",
        icon: ScrollText
    },
];

export default function MoreWaysToExplore() {
    return (
        <section className="py-24 bg-white border-t border-stone-100">
            <div className="max-w-350 mx-auto px-6 lg:px-12">

                {/* --- HEADER --- */}
                <div className="mb-16 max-w-7xl mx-auto">
                    <span className="text-amber-600 text-xs font-bold tracking-[0.25em] uppercase block mb-3 animate-in fade-in slide-in-from-bottom-3">
                        Beyond the Rug
                    </span>
                    <h2 className="font-serif text-4xl md:text-5xl text-stone-900 leading-tight mb-4">
                        More Ways to Explore
                    </h2>
                    <p className="text-stone-500 font-light text-lg">
                        Dive deeper into the world of artistry, heritage, and tactile luxury.
                    </p>
                </div>

                {/* --- 3 CARD GRID --- */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {exploreItems.map((item, i) => (
                        <Link
                            key={i}
                            href={item.link}
                            target={item.link.startsWith("http") ? "_blank" : undefined}
                            className="group relative block w-full h-125 overflow-hidden rounded-xl shadow-sm hover:shadow-2xl transition-all duration-500"
                        >
                            {/* Background Image */}
                            <Image
                                src={getOptimizedImageUrl(item.image, { width: 800 })}
                                alt={item.title}
                                fill
                                loading="lazy"
                                sizes="(max-width: 768px) 100vw, 33vw"
                                className="object-cover transition-transform duration-1000 group-hover:scale-110"
                            />

                            {/* Dark Gradient Overlay (Visibility increase on hover) */}
                            <div className="absolute inset-0 bg-linear-to-t from-black/90 via-black/40 to-transparent opacity-70 group-hover:opacity-90 transition-opacity duration-500" />

                            {/* Content Wrapper */}
                            <div className="absolute inset-0 p-8 flex flex-col justify-end text-white">

                                {/* Top Icon (Fades in on hover) */}
                                <div className="absolute top-8 right-8 bg-white/10 backdrop-blur-md p-3 rounded-full opacity-0 -translate-y-4 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-500 delay-100">
                                    <item.icon className="w-5 h-5 text-white" />
                                </div>

                                {/* Text Content */}
                                <div className="transform translate-y-4 group-hover:translate-y-0 transition-transform duration-500">
                                    <h3 className="font-serif text-3xl mb-2 leading-tight">
                                        {item.title}
                                    </h3>
                                    <p className="text-stone-300 text-sm font-light mb-6 opacity-0 group-hover:opacity-100 transition-opacity duration-500 delay-100 max-w-[90%]">
                                        {item.description}
                                    </p>

                                    {/* CTA Button */}
                                    <div className="flex items-center gap-2">
                                        <span className="text-xs font-bold uppercase tracking-[0.2em] text-amber-200 group-hover:text-white transition-colors">
                                            {item.cta}
                                        </span>
                                        <div className="w-8 h-8 rounded-full border border-white/30 flex items-center justify-center group-hover:bg-white group-hover:border-white transition-all duration-300">
                                            <ArrowRight className="w-4 h-4 text-white group-hover:text-black" />
                                        </div>
                                    </div>
                                </div>

                                {/* Border Animation (Frame effect) */}
                                <div className="absolute inset-4 border border-white/20 rounded-lg opacity-0 scale-95 group-hover:opacity-100 group-hover:scale-100 transition-all duration-700 pointer-events-none" />
                            </div>
                        </Link>
                    ))}
                </div>
            </div>
        </section>
    );
}