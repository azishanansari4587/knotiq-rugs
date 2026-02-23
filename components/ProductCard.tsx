/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ClientSafePrice } from "@/components/ui/SafePrice";
import { QuickViewModal } from "@/components/shop/QuickViewModal";

// 👇 Ye Interface ab Prisma ke structure se match karega
interface ProductCardProps {
    data: {
        id: string;
        name: string;
        slug: string;
        basePrice: any; // Prisma Decimal return karta hai
        images: { url: string; color?: string | null }[]; // Images ab array hain
        variants?: { color?: string | null }[]; // Colors variants ke andar ho sakte hain
        specs?: { name: string; value: string }[];
    };
    isPriceVisible: boolean; // Required prop for price visibility
}

export default function ProductCard({ data, isPriceVisible }: ProductCardProps) {
    const [isQuickViewOpen, setIsQuickViewOpen] = useState(false);

    // 🧠 LOGIC: Database data ko UI ke liye tayar karna

    // 1. Price Fix: Decimal ko Number mein convert karo
    const price = Number(data.basePrice);

    // 2. Image Logic:
    // Pehli image = Main Image
    // Dusri image = Hover Image (Agar exist karti hai)
    const mainImage = data.images?.[0]?.url || "/placeholder.jpg";
    const hoverImage = data.images?.[1]?.url || null;

    // 3. Colors Logic (Optional):
    // Agar variants mein colors hain to unhe nikal lo, duplicate hata ke
    const colors = data.variants
        ? Array.from(new Set(data.variants.map(v => v.color).filter(Boolean)))
        : [];

    const handleQuickView = (e: React.MouseEvent) => {
        e.preventDefault(); // Prevent Link navigation
        e.stopPropagation(); // Stop bubbling
        setIsQuickViewOpen(true);
    };

    return (
        <div className="group">
            {/* Image Container */}
            <Link href={`/product/${data.slug}`} className="block relative">
                <div className="relative aspect-3/4 bg-stone-100 overflow-hidden mb-6 rounded-lg">
                    {/* Default Image */}
                    <Image
                        src={mainImage}
                        alt={data.name}
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        className="object-cover transition-opacity duration-500 group-hover:opacity-0"
                    />

                    {/* Hover Image (Sirf tab dikhao agar database me 2nd image ho) */}
                    {hoverImage && (
                        <Image
                            src={hoverImage}
                            alt={`${data.name} closeup`}
                            fill
                            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                            className="object-cover absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                        />
                    )}

                    {/* Quick View Button */}
                    <div
                        onClick={handleQuickView}
                        className="absolute bottom-0 left-0 right-0 bg-white/90 backdrop-blur-sm text-center py-3 translate-y-full group-hover:translate-y-0 transition-transform duration-300 cursor-pointer hover:bg-stone-900 hover:text-white z-10"
                    >
                        <span className="text-[10px] font-bold uppercase tracking-widest">
                            Quick View
                        </span>
                    </div>
                </div>
            </Link>

            {/* Quick View Modal */}
            <QuickViewModal
                isOpen={isQuickViewOpen}
                onClose={() => setIsQuickViewOpen(false)}
                product={data}
                isPriceVisible={isPriceVisible}
            />

            {/* Details */}
            <div className="text-center space-y-2 px-2">
                <Link href={`/product/${data.slug}`} className="block">
                    <h3 className="font-serif text-lg font-medium tracking-wide text-stone-900 hover:text-stone-600 transition-colors line-clamp-1">
                        {data.name}
                    </h3>
                </Link>

                {/* Price Display with Global Visibility Control */}
                <ClientSafePrice
                    amount={price}
                    isPriceVisible={isPriceVisible}
                    className="text-sm font-medium text-stone-900"
                    contactText="Price on Request"
                />

                {/* Color Swatches (Sirf tab dikhenge agar variants me colors hain) */}
                {colors.length > 0 && (
                    <div className="flex justify-center gap-2 pt-1">
                        {colors.map((color: any, i) => (
                            <div
                                key={i}
                                className="w-3 h-3 rounded-full border border-stone-300 shadow-sm"
                                style={{ backgroundColor: color || "#ccc" }}
                            />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}