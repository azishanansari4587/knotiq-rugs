"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BookOpen, ScrollText, Building2 } from "lucide-react";
import { getOptimizedImageUrl } from "@/lib/image-utils";

const exploreItems = [
    {
        title: "Request a Catalog",
        description: "Bring the showroom home. Browse our latest collections in print.",
        image: "https://res.cloudinary.com/ibqqiajv/image/upload/v1792486516/KnotiqRugs/general/Catalog_Image_d5pvbh.png",
        link: "https://canva.link/tn8lubbsqlsczp3",
        cta: "Order Yours",
        icon: BookOpen
    },
    {
        title: "Company Profile",
        description: "Explore our manufacturing legacy, 5 crafts, and global export reach.",
        image: "https://res.cloudinary.com/ibqqiajv/image/upload/v1792486506/KnotiqRugs/general/Knotiq_Rugs_ugn0v9.png",
        link: "/company-profile",
        cta: "View Profile",
        icon: Building2
    },
    {
        title: "Journey of Knotiq",
        description: "From the looms of Bhadohi to your home. Discover our heritage.",
        image: "https://res.cloudinary.com/ibqqiajv/image/upload/v1792486507/KnotiqRugs/general/Journey_z2bbjm.png",
        link: "/journey",
        cta: "Read Our Story",
        icon: ScrollText
    },
];

export default function MoreWaysToExplore() {
    return (
        <section className="py-24 bg-white border-t border-stone-100">
            <div className="max-w-[1400px] mx-auto px-6 lg:px-12">

                {/* --- HEADER --- */}
                <div className="mb-16 max-w-7xl mx-auto">
                    <span className="text-amber-700 text-xs font-bold tracking-[0.25em] uppercase block mb-3">
                        Beyond the Rug
                    </span>
                    <h2 className="font-serif text-4xl md:text-5xl text-stone-900 leading-tight mb-4">
                        More Ways to Explore
                    </h2>
                    <p className="text-stone-600 font-light text-lg">
                        Dive deeper into the world of artistry, heritage, and tactile luxury.
                    </p>
                </div>

                {/* --- 3 CARD GRID (Full Box Cover) --- */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {exploreItems.map((item, i) => (
                        <Link
                            key={i}
                            href={item.link}
                            target={item.link.startsWith("http") ? "_blank" : undefined}
                            className="group relative block w-full h-[500px] sm:h-[540px] rounded-2xl overflow-hidden shadow-sm hover:shadow-2xl transition-all duration-500 hover:-translate-y-1.5"
                        >
                            {/* Complete Box Cover Image */}
                            <Image
                                src={getOptimizedImageUrl(item.image, { width: 1000, quality: "auto:good" })}
                                alt={item.title}
                                fill
                                loading="lazy"
                                sizes="(max-width: 768px) 100vw, 33vw"
                                className="object-cover object-top transition-transform duration-700 group-hover:scale-105"
                            />

                            {/* Luxury Gradient Overlay for complete visual depth & readability */}
                            <div className="absolute inset-0 bg-gradient-to-t from-stone-950/95 via-stone-950/45 to-stone-950/10 group-hover:from-stone-950 group-hover:via-stone-950/50 transition-colors duration-500" />

                            {/* Top Right Floating Badge */}
                            <div className="absolute top-6 right-6 z-10 w-11 h-11 rounded-full bg-black/35 backdrop-blur-md border border-white/20 flex items-center justify-center text-white shadow-lg group-hover:bg-white group-hover:text-stone-950 group-hover:border-white transition-all duration-300">
                                <item.icon className="w-5 h-5" />
                            </div>

                            {/* Content Overlay */}
                            <div className="absolute inset-0 p-7 sm:p-8 flex flex-col justify-end text-white z-10">
                                <div className="transform transition-transform duration-300">
                                    <h3 className="font-serif text-2xl sm:text-3xl font-bold mb-2.5 leading-tight drop-shadow-sm text-white">
                                        {item.title}
                                    </h3>
                                    <p className="text-stone-300 text-sm font-light leading-relaxed mb-6 line-clamp-2 max-w-[95%] drop-shadow-sm">
                                        {item.description}
                                    </p>

                                    {/* Action CTA */}
                                    <div className="flex items-center gap-3">
                                        <span className="text-xs font-bold uppercase tracking-[0.2em] text-amber-300 group-hover:text-white transition-colors">
                                            {item.cta}
                                        </span>
                                        <div className="w-9 h-9 rounded-full bg-white/15 backdrop-blur-sm border border-white/30 flex items-center justify-center text-white group-hover:bg-white group-hover:text-stone-950 group-hover:border-white transition-all duration-300">
                                            <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5" />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Subtle Inner Border Frame */}
                            <div className="absolute inset-0 rounded-2xl border border-white/10 pointer-events-none group-hover:border-white/25 transition-colors duration-500" />
                        </Link>
                    ))}
                </div>
            </div>
        </section>
    );
}