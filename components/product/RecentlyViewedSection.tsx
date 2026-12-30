"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import { Link } from "@/lib/i18n/navigation";
import { Heart, X, MessageSquareQuote, ShoppingBag } from "lucide-react";
import { useRecentlyViewed } from "@/lib/recently-viewed/useRecentlyViewed";
import { HydratedRecentlyViewedCard } from "@/lib/recently-viewed/types";
import { getOptimizedImageUrl } from "@/lib/image-utils";
import { toggleWishlistAction } from "@/actions/wishlist";
import { GuestStorage } from "@/lib/guest-storage";
import { toast } from "sonner";
import { useLocale } from "@/lib/i18n/context";
import { track } from "@/lib/tracking/client";
import { hasPrice } from "@/lib/pricing";
import { ClientSafePrice } from "@/components/ui/SafePrice";

interface RecentlyViewedSectionProps {
  currentProductId?: string;
  currentProductSlug?: string;
  minItems?: number;
  title?: string;
  variant?: "pdp" | "cart" | "home";
  /** Global admin setting. When false no price and no Add to Cart is shown, only Request Quote. */
  isPriceVisible: boolean;
}

export default function RecentlyViewedSection({
  currentProductId,
  currentProductSlug,
  minItems = 2,
  title,
  variant = "pdp",
  isPriceVisible,
}: RecentlyViewedSectionProps) {
  const locale = useLocale();
  const isAr = locale === "ar";

  const { cards, isLoading, isMounted, isVisible, remove, clearAll } =
    useRecentlyViewed({
      currentProductId,
      currentProductSlug,
      minItems,
    });

  const [wishlistSet, setWishlistSet] = useState<Set<string>>(new Set());

  // Sync wishlist status
  useEffect(() => {
    if (typeof window === "undefined") return;
    const updateWishlistState = () => {
      const guestWishlist = GuestStorage.getWishlist();
      setWishlistSet(new Set(guestWishlist.map((item) => item.productId)));
    };
    updateWishlistState();
    window.addEventListener("knotiq_wishlist_updated", updateWishlistState);
    return () => {
      window.removeEventListener("knotiq_wishlist_updated", updateWishlistState);
    };
  }, []);

  const handleWishlistToggle = async (e: React.MouseEvent, card: HydratedRecentlyViewedCard) => {
    e.preventDefault();
    e.stopPropagation();

    try {
      const res = await toggleWishlistAction(card.id);
      if (res.success) {
        setWishlistSet((prev) => {
          const next = new Set(prev);
          if (res.isAdded) next.add(card.id);
          else next.delete(card.id);
          return next;
        });
        toast.success(res.message);
        track(res.isAdded ? "wishlist_add" : "wishlist_remove", {
          productId: card.id,
          source: "recently_viewed",
        });
      } else if (res.requiresAuth) {
        const isAdded = GuestStorage.toggleWishlist({
          productId: card.id,
          name: card.name,
          slug: card.slug,
          image: card.image || undefined,
          price: card.numericPrice || undefined,
        });
        setWishlistSet((prev) => {
          const next = new Set(prev);
          if (isAdded) next.add(card.id);
          else next.delete(card.id);
          return next;
        });
        toast.success(isAdded ? "Added to Wishlist" : "Removed from Wishlist");
        track(isAdded ? "wishlist_add" : "wishlist_remove", {
          productId: card.id,
          source: "recently_viewed",
        });
      }
    } catch {
      const isAdded = GuestStorage.toggleWishlist({
        productId: card.id,
        name: card.name,
        slug: card.slug,
        image: card.image || undefined,
        price: card.numericPrice || undefined,
      });
      setWishlistSet((prev) => {
        const next = new Set(prev);
        if (isAdded) next.add(card.id);
        else next.delete(card.id);
        return next;
      });
      toast.success(isAdded ? "Added to Wishlist" : "Removed from Wishlist");
    }
  };

  const handleCardClick = (card: HydratedRecentlyViewedCard) => {
    track("recently_viewed_card_click", {
      productId: card.id,
      slug: card.slug,
      placement: variant,
    });
  };

  // Prevent SSR mismatch - render skeleton during first client mount if loading
  if (!isMounted) {
    return null;
  }

  // Hide section completely if fewer than threshold items
  if (!isLoading && !isVisible) {
    return null;
  }

  const defaultTitle =
    variant === "home"
      ? isAr
        ? "تابع من حيث توقفت"
        : "Pick Up Where You Left Off"
      : isAr
      ? "شاهدته مؤخراً"
      : "Recently Viewed";

  const displayTitle = title || defaultTitle;

  return (
    <section
      aria-labelledby="recently-viewed-heading"
      className={`w-full ${
        variant === "home"
          ? "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 border-b border-stone-200"
          : variant === "cart"
          ? "mt-12 pt-8 border-t border-stone-200"
          : "py-12 border-t border-stone-200"
      }`}
    >
      {/* Section Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <span className="text-[11px] uppercase tracking-wider text-accent-terracotta font-sans font-medium block mb-1">
            {isAr ? "سجل التصفح" : "Browsing History"}
          </span>
          <h2
            id="recently-viewed-heading"
            className="text-xl sm:text-2xl font-serif text-ink tracking-tight font-medium"
          >
            {displayTitle}
          </h2>
        </div>

        {cards.length > 0 && (
          <button
            type="button"
            onClick={clearAll}
            className="text-xs text-ink-muted hover:text-ink underline underline-offset-4 transition-colors font-light focus:outline-none focus:ring-1 focus:ring-accent-terracotta rounded-xs px-1"
            aria-label={isAr ? "مسح جميع المنتجات المشاهدة مؤخراً" : "Clear all recently viewed products"}
          >
            {isAr ? "مسح السجل" : "Clear all"}
          </button>
        )}
      </div>

      {/* Loading Skeleton */}
      {isLoading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 sm:gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="animate-pulse space-y-2">
              <div className="aspect-[3/4] bg-stone-200 rounded-xs w-full" />
              <div className="h-3 bg-stone-200 rounded-xs w-3/4" />
              <div className="h-2.5 bg-stone-200 rounded-xs w-1/2" />
            </div>
          ))}
        </div>
      ) : (
        /* Mobile horizontal scroll-snap, Desktop grid of up to 6 */
        <div className="flex sm:grid sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 sm:gap-4 overflow-x-auto sm:overflow-x-visible pb-4 sm:pb-0 snap-x snap-mandatory scrollbar-thin">
          {cards.map((card) => {
            const isWishlisted = wishlistSet.has(card.id);
            const mainImg = card.image
              ? getOptimizedImageUrl(card.image, { width: 450 })
              : null;

            return (
              <div
                key={card.id}
                className="group relative bg-surface border border-line rounded-xs overflow-hidden flex flex-col justify-between min-w-[160px] sm:min-w-0 snap-start transition-all duration-300 hover:shadow-sm hover:border-ink/20"
              >
                {/* Per-Item Remove Button */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    remove(card.id);
                  }}
                  aria-label={isAr ? `إزالة ${card.name} من السجل` : `Remove ${card.name} from recently viewed`}
                  className="absolute top-2 end-2 z-20 w-6 h-6 rounded-full bg-bg/85 backdrop-blur-xs border border-line/60 flex items-center justify-center text-ink-muted hover:text-ink hover:bg-bg transition-colors opacity-80 sm:opacity-0 group-hover:opacity-100 focus:opacity-100"
                >
                  <X className="w-3.5 h-3.5" />
                </button>

                {/* Wishlist Button */}
                <button
                  type="button"
                  onClick={(e) => handleWishlistToggle(e, card)}
                  aria-label={
                    isWishlisted
                      ? isAr
                        ? `إزالة ${card.name} من قائمة الرغبات`
                        : `Remove ${card.name} from wishlist`
                      : isAr
                      ? `إضافة ${card.name} إلى قائمة الرغبات`
                      : `Add ${card.name} to wishlist`
                  }
                  className={`absolute top-2 start-2 z-20 w-6 h-6 rounded-full bg-bg/85 backdrop-blur-xs border border-line/60 flex items-center justify-center transition-colors ${
                    isWishlisted
                      ? "text-rose-600 bg-rose-50/80"
                      : "text-ink-muted hover:text-rose-600 hover:bg-bg"
                  }`}
                >
                  <Heart
                    className={`w-3.5 h-3.5 ${
                      isWishlisted ? "fill-rose-600 text-rose-600" : ""
                    }`}
                  />
                </button>

                {/* Product Link & Image Container */}
                <Link
                  href={`/product/${card.slug}`}
                  onClick={() => handleCardClick(card)}
                  className="block focus:outline-none focus:ring-2 focus:ring-accent-terracotta rounded-xs"
                >
                  <div className="relative aspect-[3/4] w-full overflow-hidden bg-surface-raised">
                    {mainImg ? (
                      <Image
                        src={mainImg}
                        alt={card.name}
                        fill
                        loading="lazy"
                        className="object-cover object-center transition-transform duration-500 ease-out group-hover:scale-105"
                        sizes="(max-width: 640px) 160px, (max-width: 1024px) 25vw, 16vw"
                      />
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center text-ink-muted text-[11px] font-light">
                        {isAr ? "لا توجد صورة" : "No image"}
                      </div>
                    )}
                  </div>

                  {/* Card Metadata */}
                  <div className="p-2.5">
                    <h3 className="font-serif text-xs font-medium text-ink line-clamp-1 group-hover:text-accent-terracotta transition-colors leading-snug">
                      {card.name}
                    </h3>

                    {(card.construction || card.shape) && (
                      <p className="text-[10px] text-ink-muted line-clamp-1 mt-0.5 font-light">
                        {[card.construction, card.shape].filter(Boolean).join(" • ")}
                      </p>
                    )}

                    {/* Price only when the admin shows prices and this rug has one */}
                    {hasPrice(card.numericPrice, isPriceVisible) && (
                      <div className="mt-1.5 flex items-baseline justify-between">
                        <span className="text-[11px] font-sans font-medium text-ink">
                          {isAr ? "من" : "From"} <ClientSafePrice amount={card.numericPrice as number} isPriceVisible />
                        </span>
                      </div>
                    )}
                  </div>
                </Link>

                {/* Quick Action: Add to Cart when priced, otherwise Request Quote */}
                <div className="px-2.5 pb-2.5 pt-0">
                  {hasPrice(card.numericPrice, isPriceVisible) ? (
                    // size and colour are chosen on the product page, so the cart add happens there
                    <Link
                      href={`/product/${card.slug}`}
                      onClick={() => {
                        track("recently_viewed_card_click", { productId: card.id, slug: card.slug, placement: variant });
                      }}
                      className="w-full flex items-center justify-center gap-1 py-1.5 px-2 bg-stone-900 hover:bg-stone-700 text-white rounded-xs text-[10px] uppercase tracking-wider font-medium transition-colors"
                    >
                      <ShoppingBag className="w-3 h-3" />
                      <span>{isAr ? "أضف إلى السلة" : "Add to Cart"}</span>
                    </Link>
                  ) : (
                    <Link
                      href={`/customize-inquiry?productId=${card.id}&productName=${encodeURIComponent(card.name)}`}
                      onClick={() => {
                        track("quote_request_submitted", {
                          productId: card.id,
                          source: "recently_viewed_card_quick_quote",
                        });
                      }}
                      className="w-full flex items-center justify-center gap-1 py-1.5 px-2 bg-stone-100 hover:bg-stone-200 text-stone-800 rounded-xs text-[10px] uppercase tracking-wider font-medium transition-colors"
                    >
                      <MessageSquareQuote className="w-3 h-3 text-accent-terracotta" />
                      <span>{isAr ? "طلب تسعير" : "Request quote"}</span>
                    </Link>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
