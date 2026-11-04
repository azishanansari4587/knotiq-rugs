"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { Link } from "@/lib/i18n/navigation";
import dynamic from "next/dynamic";
import { Heart } from "lucide-react";
import { toggleWishlistAction } from "@/actions/wishlist";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { getOptimizedImageUrl } from "@/lib/image-utils";
import { ClientSafePrice } from "@/components/ui/SafePrice";
import { hasPrice } from "@/lib/pricing";
import { getProductCardSpec, getRepresentativeRoomSize } from "@/lib/rug-sizes";
import { GuestStorage } from "@/lib/guest-storage";
import { useLocale } from "@/lib/i18n/context";

const QuickViewModal = dynamic(
    () => import("@/components/shop/QuickViewModal").then((mod) => mod.QuickViewModal),
    { ssr: false }
);

interface ProductCardProps {
    data: {
        id: string;
        name: string;
        slug: string;
        basePrice: number | string | null | unknown;
        images: { url: string; color?: string | null }[];
        variants?: { color?: string | null; size?: string | null; price?: number | string | null | unknown }[];
        specs?: { name: string; value: string }[];
        category?: { name: string };
        shortDesc?: string | null;
        salePrice?: number | null;
        originalPrice?: number | null;
        offerBadge?: string | null;
    };
    isPriceVisible: boolean;
}

export default function ProductCard({ data, isPriceVisible }: ProductCardProps) {
    const locale = useLocale();
    const isAr = locale === "ar";
    const [isQuickViewOpen, setIsQuickViewOpen] = useState(false);
    const [isWishlisted, setIsWishlisted] = useState(false);
    const [isWishlistLoading, setIsWishlistLoading] = useState(false);

    const mainImage = getOptimizedImageUrl(data.images?.[0]?.url, { width: 700 });
    const hoverImage = data.images?.[1]?.url
        ? getOptimizedImageUrl(data.images[1].url, { width: 700 })
        : null;

    const cardSpec = getProductCardSpec(data);
    const roomSizeText = getRepresentativeRoomSize(data.variants);

    const handleQuickView = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsQuickViewOpen(true);
    };

    useEffect(() => {
        if (typeof window !== "undefined" && GuestStorage.isInWishlist(data.id)) {
            setIsWishlisted(true);
        }
        const handler = () => {
            setIsWishlisted(GuestStorage.isInWishlist(data.id));
        };
        window.addEventListener("knotiq_wishlist_updated", handler);
        return () => window.removeEventListener("knotiq_wishlist_updated", handler);
    }, [data.id]);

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
                const isNowAdded = GuestStorage.toggleWishlist({
                    productId: data.id,
                    name: data.name,
                    slug: data.slug,
                    image: data.images?.[0]?.url,
                    price: Number(data.basePrice),
                });
                setIsWishlisted(isNowAdded);
                toast.success(isNowAdded ? "Added to your Wishlist" : "Removed from your Wishlist");
            } else {
                toast.error(res.error || "Could not update wishlist");
            }
        } catch {
            const isNowAdded = GuestStorage.toggleWishlist({
                productId: data.id,
                name: data.name,
                slug: data.slug,
                image: data.images?.[0]?.url,
                price: Number(data.basePrice),
            });
            setIsWishlisted(isNowAdded);
            toast.success(isNowAdded ? "Added to your Wishlist" : "Removed from your Wishlist");
        } finally {
            setIsWishlistLoading(false);
        }
    };

    return (
        <div className="group relative flex flex-col h-full bg-surface rounded-xs overflow-hidden border border-line transition-all duration-300 hover:border-ink/40">
            {/* Promotional Offer Badge */}
            {data.offerBadge && (
                <div className="absolute top-2.5 left-2.5 z-20 pointer-events-none">
                    <span className="bg-stone-900/90 text-amber-300 border border-amber-400/30 text-[10px] tracking-wider uppercase font-semibold px-2 py-0.5 rounded-xs shadow-xs backdrop-blur-xs">
                        {data.offerBadge}
                    </span>
                </div>
            )}

            {/* Wishlist Floating Button */}
            <button
                onClick={handleWishlistToggle}
                disabled={isWishlistLoading}
                className="absolute top-2.5 right-2.5 z-20 w-9 h-9 flex items-center justify-center rounded-xs bg-white/85 backdrop-blur-xs text-ink-muted hover:text-red-500 hover:bg-white transition-all shadow-xs cursor-pointer"
                title={isWishlisted ? "Remove from Wishlist" : "Add to Wishlist"}
                aria-label={isWishlisted ? `Remove ${data.name} from Wishlist` : `Add ${data.name} to Wishlist`}
            >
                <Heart className={cn("w-3.5 h-3.5 transition-colors", isWishlisted ? "fill-red-500 text-red-500" : "text-stone-600 hover:text-red-500")} />
            </button>

            {/* Image Container with Uniform 4:5 Aspect Ratio */}
            <Link
                href={`/product/${data.slug}`}
                aria-hidden="true"
                tabIndex={-1}
                className="block relative overflow-hidden bg-stone-100"
            >
                <div className="relative aspect-[4/5] overflow-hidden">
                    <Image
                        src={mainImage}
                        alt=""
                        fill
                        sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                        loading="lazy"
                        className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.025] motion-reduce:transition-none"
                    />

                    {hoverImage && (
                        <Image
                            src={hoverImage}
                            alt=""
                            fill
                            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                            loading="lazy"
                            className="object-cover absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-hover:scale-[1.025] motion-reduce:transition-none"
                        />
                    )}

                    {/* Quick View Overlay (Desktop) */}
                    <div
                        onClick={handleQuickView}
                        className="hidden md:flex min-h-10 items-center justify-center absolute bottom-0 left-0 right-0 bg-ink/90 backdrop-blur-xs text-white text-center py-2 translate-y-full group-hover:translate-y-0 transition-transform duration-300 cursor-pointer hover:bg-black z-10"
                    >
                        <span className="text-[10px] font-medium uppercase tracking-[0.15em]">
                            {isAr ? "معاينة سريعة" : "Quick view"}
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

            {/* Product Details */}
            <div className="flex flex-col flex-1 p-3.5 sm:p-4 text-center justify-between">
                <div>
                    <Link
                        href={`/product/${data.slug}`}
                        className="block"
                    >
                        <h3 className="font-serif text-sm sm:text-base font-medium tracking-wide text-ink hover:text-ink-muted transition-colors line-clamp-1 leading-snug mb-1">
                            {data.name}
                        </h3>
                    </Link>

                    {/* 1-Line Concrete Spec */}
                    <p className="text-[11px] sm:text-xs text-ink-muted font-normal line-clamp-1 tracking-normal mb-1">
                        {cardSpec}
                    </p>

                    {/* Real Room Size Availability (No Swatch 18x18) */}
                    <p className="text-[10px] sm:text-[11px] text-stone-500 font-light line-clamp-1">
                        {roomSizeText}
                    </p>
                </div>

                <div className="mt-2.5 pt-2 border-t border-line/60">
                    {/* Price Display */}
                    <div>
                        {hasPrice(data.basePrice, isPriceVisible) ? (
                            data.salePrice && data.originalPrice && data.salePrice < data.originalPrice ? (
                                <div className="flex items-center justify-center gap-2">
                                    <ClientSafePrice
                                        amount={Number(data.salePrice)}
                                        isPriceVisible={true}
                                        className="text-xs sm:text-sm font-semibold text-emerald-700"
                                    />
                                    <ClientSafePrice
                                        amount={Number(data.originalPrice)}
                                        isPriceVisible={true}
                                        className="text-[11px] sm:text-xs text-stone-400 line-through"
                                    />
                                </div>
                            ) : (
                                <ClientSafePrice
                                    amount={Number(data.basePrice)}
                                    isPriceVisible={true}
                                    className="text-xs sm:text-sm font-semibold text-ink"
                                />
                            )
                        ) : (
                            <span className="text-xs text-ink-muted font-medium">
                                {isAr ? "السعر عند الطلب" : "Price on Request"}
                            </span>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}