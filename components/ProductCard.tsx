"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import dynamic from "next/dynamic";
import { Heart } from "lucide-react";
import { toggleWishlistAction } from "@/actions/wishlist";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { getOptimizedImageUrl } from "@/lib/image-utils";
import { ClientSafePrice } from "@/components/ui/SafePrice";
import { hasPrice } from "@/lib/pricing";

const QuickViewModal = dynamic(
    () => import("@/components/shop/QuickViewModal").then((mod) => mod.QuickViewModal),
    { ssr: false }
);

interface ProductCardProps {
    data: {
        id: string;
        name: string;
        slug: string;
        basePrice: any;
        images: { url: string; color?: string | null }[];
        variants?: { color?: string | null }[];
        specs?: { name: string; value: string }[];
    };
    isPriceVisible: boolean;
}

export default function ProductCard({ data, isPriceVisible }: ProductCardProps) {
    const [isQuickViewOpen, setIsQuickViewOpen] = useState(false);
    const [isWishlisted, setIsWishlisted] = useState(false);
    const [isWishlistLoading, setIsWishlistLoading] = useState(false);

    const mainImage = getOptimizedImageUrl(data.images?.[0]?.url, { width: 600 });
    const hoverImage = data.images?.[1]?.url
        ? getOptimizedImageUrl(data.images[1].url, { width: 600 })
        : null;

    const handleQuickView = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsQuickViewOpen(true);
    };

    const handleWishlistToggle = async (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsWishlistLoading(true);
        try {
            const res = await toggleWishlistAction(data.id);
            if (res.success) {
                setIsWishlisted(res.isAdded ?? false);
                toast.success(res.message);
            } else if (res.requiresAuth) {
                toast.error(res.error || "Please sign in to save items to wishlist");
            } else {
                toast.error(res.error || "Could not update wishlist");
            }
        } catch {
            toast.error("Something went wrong");
        } finally {
            setIsWishlistLoading(false);
        }
    };

    return (
        <div className="group relative flex flex-col h-full bg-white rounded-xl overflow-hidden border border-stone-100 shadow-2xs hover:shadow-md transition-all duration-300">
            {/* Wishlist Floating Button */}
            <button
                onClick={handleWishlistToggle}
                disabled={isWishlistLoading}
                className="absolute top-2.5 right-2.5 z-20 min-w-11 min-h-11 flex items-center justify-center p-2 rounded-full bg-white/85 backdrop-blur-xs text-stone-700 hover:text-red-500 hover:bg-white transition-all shadow-xs group-hover:scale-105 active:scale-95 cursor-pointer"
                title={isWishlisted ? "Remove from Wishlist" : "Add to Wishlist"}
                aria-label={isWishlisted ? `Remove ${data.name} from Wishlist` : `Add ${data.name} to Wishlist`}
            >
                <Heart className={cn("w-4 h-4 transition-colors", isWishlisted ? "fill-red-500 text-red-500" : "text-stone-600 hover:text-red-500")} />
            </button>

            {/* Image Container (Aria hidden to avoid duplicate link announced to assistive tech) */}
            <Link
                href={`/product/${data.slug}`}
                aria-hidden="true"
                tabIndex={-1}
                className="block relative overflow-hidden"
            >
                <div className="relative aspect-3/4 bg-stone-100 overflow-hidden">
                    <Image
                        src={mainImage}
                        alt=""
                        fill
                        sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                        loading="lazy"
                        className="object-cover transition-all duration-500 group-hover:scale-105"
                    />

                    {hoverImage && (
                        <Image
                            src={hoverImage}
                            alt=""
                            fill
                            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                            loading="lazy"
                            className="object-cover absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100 group-hover:scale-105"
                        />
                    )}

                    {/* Quick View Overlay (Desktop & Mobile) */}
                    <div
                        onClick={handleQuickView}
                        className="hidden md:flex min-h-11 items-center justify-center absolute bottom-0 left-0 right-0 bg-stone-900/90 backdrop-blur-xs text-white text-center py-2.5 translate-y-full group-hover:translate-y-0 transition-transform duration-300 cursor-pointer hover:bg-black z-10"
                    >
                        <span className="text-[10px] font-bold uppercase tracking-widest">
                            Quick View
                        </span>
                    </div>
                </div>
            </Link>

            {/* Quick View Modal */}
            {isQuickViewOpen && (
                <QuickViewModal
                    isOpen={isQuickViewOpen}
                    onClose={() => setIsQuickViewOpen(false)}
                    product={data}
                    isPriceVisible={isPriceVisible}
                />
            )}

            {/* Details */}
            <div className="flex flex-col flex-1 p-3 sm:p-4 text-center justify-between">
                <div>
                    <Link
                        href={`/product/${data.slug}`}
                        className="block py-1"
                    >
                        <h3 className="font-serif text-xs sm:text-sm md:text-base font-medium tracking-wide text-stone-900 hover:text-stone-600 transition-colors line-clamp-2 md:line-clamp-1 leading-snug">
                            {data.name}
                        </h3>
                    </Link>
                    {(data as any).shortDesc && (
                        <p className="text-[11px] sm:text-xs text-stone-500 font-light line-clamp-1 mt-1 tracking-normal">
                            {(data as any).shortDesc}
                        </p>
                    )}
                    <p className="text-[11px] text-stone-500 font-normal tracking-wide mt-1">
                        Available in custom sizes
                    </p>
                </div>

                <div className="mt-2 space-y-1">
                    {/* Price Display */}
                    <div>
                        {hasPrice(data.basePrice, isPriceVisible) ? (
                            <ClientSafePrice
                                amount={Number(data.basePrice)}
                                isPriceVisible={true}
                                className="text-xs sm:text-sm font-semibold text-stone-900"
                            />
                        ) : (
                            <span className="text-xs text-stone-600 font-medium">
                                Price on Request
                            </span>
                        )}
                    </div>

                    {/* Color Swatches */}

                    {/* {colors.length > 0 && (
                        <div className="flex justify-center gap-1.5 pt-1">
                            {colors.slice(0, 5).map((color: any, i) => (
                                <div
                                    key={i}
                                    className="w-2.5 h-2.5 rounded-full border border-stone-300 shadow-2xs shrink-0"
                                    style={{ backgroundColor: color || "#ccc" }}
                                />
                            ))}
                            {colors.length > 5 && (
                                <span className="text-[10px] text-stone-400 font-mono">+{colors.length - 5}</span>
                            )}
                        </div>
                    )} */}
                </div>
            </div>
        </div>
    );
}