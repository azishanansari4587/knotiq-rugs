"use client";

import { useState } from "react";
import Image from "next/image";
import { Link } from "@/lib/i18n/navigation";
import { ArrowRight, BookOpen, ScrollText, Building2 } from "lucide-react";
import { getOptimizedImageUrl } from "@/lib/image-utils";
import CatalogRequestModal from "@/components/modals/CatalogRequestModal";
import { useTranslations } from "@/lib/i18n/context";

interface ExploreItem {
    id: string;
    title: string;
    description: string;
    image: string;
    link?: string;
    cta: string;
    icon: typeof BookOpen;
    isModal?: boolean;
}

const exploreItems: ExploreItem[] = [
    {
        id: "catalog",
        title: "Request a Catalog",
        description: "Bring the showroom to your desk. Explore our complete handcrafted collection in print & digital.",
        image: "https://res.cloudinary.com/ibqqiajv/image/upload/v1792486516/KnotiqRugs/general/Catalog_Image_d5pvbh.png",
        cta: "Request lookbook",
        icon: BookOpen,
        isModal: true,
    },
    {
        id: "trade",
        title: "Architect & Designer Trade",
        description: "Exclusive trade tiers, custom studio strike-offs, and dedicated concierge for interior design practices.",
        image: "https://res.cloudinary.com/ibqqiajv/image/upload/v1792486506/KnotiqRugs/general/Knotiq_Rugs_ugn0v9.png",
        link: "/trade",
        cta: "Join trade program",
        icon: Building2,
    },
    {
        id: "journey",
        title: "Atelier Journey & Heritage",
        description: "From the generational looms of Bhadohi to global architectural residences. Explore our two-century story.",
        image: "https://res.cloudinary.com/ibqqiajv/image/upload/v1792486507/KnotiqRugs/general/Journey_z2bbjm.png",
        link: "/journey",
        cta: "Read our story",
        icon: ScrollText,
    },
];

export default function MoreWaysToExplore() {
    const tHome = useTranslations("home");
    const [isCatalogModalOpen, setIsCatalogModalOpen] = useState(false);

    const exploreItems: ExploreItem[] = [
        {
            id: "catalog",
            title: tHome("moreWays.catalogTitle"),
            description: tHome("moreWays.catalogDesc"),
            image: "https://res.cloudinary.com/ibqqiajv/image/upload/v1792486516/KnotiqRugs/general/Catalog_Image_d5pvbh.png",
            cta: tHome("moreWays.catalogCta"),
            icon: BookOpen,
            isModal: true,
        },
        {
            id: "trade",
            title: tHome("moreWays.tradeTitle"),
            description: tHome("moreWays.tradeDesc"),
            image: "https://res.cloudinary.com/ibqqiajv/image/upload/v1792486506/KnotiqRugs/general/Knotiq_Rugs_ugn0v9.png",
            link: "/trade",
            cta: tHome("moreWays.tradeCta"),
            icon: Building2,
        },
        {
            id: "journey",
            title: tHome("moreWays.journeyTitle"),
            description: tHome("moreWays.journeyDesc"),
            image: "https://res.cloudinary.com/ibqqiajv/image/upload/v1792486507/KnotiqRugs/general/Journey_z2bbjm.png",
            link: "/journey",
            cta: tHome("moreWays.journeyCta"),
            icon: ScrollText,
        },
    ];

    return (
        <section className="py-20 lg:py-28 bg-bg border-t border-line">
            <div className="max-w-[1280px] mx-auto px-4 sm:px-8 lg:px-12">

                {/* --- HEADER --- */}
                <div className="mb-14 text-center max-w-2xl mx-auto">
                    <span className="text-eyebrow text-ink-muted block mb-2.5">
                        {tHome("moreWays.eyebrow")}
                    </span>
                    <h2 className="text-display-2 text-ink font-serif font-medium leading-tight mb-3">
                        {tHome("moreWays.title")}
                    </h2>
                    <p className="text-body text-ink-muted mx-auto">
                        {tHome("moreWays.subtitle")}
                    </p>
                </div>

                {/* --- 3 CARD GRID (Full Box Cover) --- */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
                    {exploreItems.map((item) => {
                        const cardInner = (
                            <>
                                {/* Complete Box Cover Image */}
                                <Image
                                    src={getOptimizedImageUrl(item.image, { width: 1000, quality: "auto:good" })}
                                    alt={item.title}
                                    fill
                                    loading="lazy"
                                    sizes="(max-width: 768px) 100vw, 33vw"
                                    className="object-cover object-top transition-transform duration-700 group-hover:scale-103"
                                />

                                {/* Luxury Gradient Overlay for complete visual depth & readability */}
                                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-black/10 group-hover:from-black/95 transition-colors duration-500" />

                                {/* Top Right Floating Badge */}
                                <div className="absolute top-5 right-5 z-10 w-10 h-10 rounded-xs bg-black/40 backdrop-blur-md border border-white/20 flex items-center justify-center text-white shadow-sm group-hover:bg-white group-hover:text-ink group-hover:border-white transition-all duration-300">
                                    <item.icon className="w-4 h-4" />
                                </div>

                                {/* Content Overlay */}
                                <div className="absolute inset-0 p-6 sm:p-7 flex flex-col justify-end text-white z-10">
                                    <div>
                                        <h3 className="font-serif text-2xl font-medium mb-2 leading-tight text-white">
                                            {item.title}
                                        </h3>
                                        <p className="text-stone-300 text-sm font-normal leading-relaxed mb-5 line-clamp-2">
                                            {item.description}
                                        </p>

                                        {/* Action CTA */}
                                        <div className="flex items-center gap-2.5">
                                            <span className="text-xs font-semibold uppercase tracking-[0.14em] text-white/90 group-hover:text-white transition-colors">
                                                {item.cta}
                                            </span>
                                            <div className="w-8 h-8 rounded-xs bg-white/15 backdrop-blur-sm border border-white/30 flex items-center justify-center text-white group-hover:bg-white group-hover:text-ink group-hover:border-white transition-all duration-300">
                                                <ArrowRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-0.5" />
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Subtle Inner Border Frame */}
                                <div className="absolute inset-0 rounded-xs border border-white/10 pointer-events-none group-hover:border-white/25 transition-colors duration-500" />
                            </>
                        );

                        if (item.isModal) {
                            return (
                                <button
                                    key={item.id}
                                    type="button"
                                    onClick={() => setIsCatalogModalOpen(true)}
                                    className="group relative block w-full h-[460px] sm:h-[500px] rounded-xs overflow-hidden border border-line text-left cursor-pointer transition-all duration-300 hover:shadow-lg"
                                >
                                    {cardInner}
                                </button>
                            );
                        }

                        return (
                            <Link
                                key={item.id}
                                href={item.link || "#"}
                                className="group relative block w-full h-[460px] sm:h-[500px] rounded-xs overflow-hidden border border-line transition-all duration-300 hover:shadow-lg"
                            >
                                {cardInner}
                            </Link>
                        );
                    })}
                </div>
            </div>

            <CatalogRequestModal
                isOpen={isCatalogModalOpen}
                onClose={() => setIsCatalogModalOpen(false)}
            />
        </section>
    );
}