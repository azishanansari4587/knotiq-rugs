"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Heart,
  ArrowRight,
  Share2,
  Trash2,
  FileText,
  Sparkles,
  Check,
  ShieldCheck,
  Compass,
} from "lucide-react";
import { toast } from "sonner";
import { GuestStorage, GuestWishlistItem } from "@/lib/guest-storage";
import { removeFromWishlistAction } from "@/actions/wishlist";
import { getOptimizedImageUrl } from "@/lib/image-utils";

export interface WishlistProductItem {
  id: string; // wishlist item id or productId
  productId: string;
  name: string;
  slug: string;
  image?: string;
  price?: number;
  isDbItem?: boolean;
}

interface WishlistClientProps {
  initialDbItems: WishlistProductItem[];
  isLoggedIn: boolean;
}

export default function WishlistClient({
  initialDbItems,
  isLoggedIn,
}: WishlistClientProps) {
  const [items, setItems] = useState<WishlistProductItem[]>(initialDbItems);
  const [copiedLink, setCopiedLink] = useState(false);

  // Sync guest items from localStorage and merge with server DB items
  useEffect(() => {
    const loadAndMergeItems = () => {
      const guestItems = GuestStorage.getWishlist();
      const combinedMap = new Map<string, WishlistProductItem>();

      // First add DB items
      initialDbItems.forEach((dbItem) => {
        combinedMap.set(dbItem.productId, dbItem);
      });

      // Then merge guest items (without overwriting DB items)
      guestItems.forEach((gItem) => {
        if (!combinedMap.has(gItem.productId)) {
          combinedMap.set(gItem.productId, {
            id: gItem.productId,
            productId: gItem.productId,
            name: gItem.name,
            slug: gItem.slug,
            image: gItem.image,
            price: gItem.price,
            isDbItem: false,
          });
        }
      });

      setItems(Array.from(combinedMap.values()));
    };

    loadAndMergeItems();
    window.addEventListener("knotiq_wishlist_updated", loadAndMergeItems);
    return () =>
      window.removeEventListener("knotiq_wishlist_updated", loadAndMergeItems);
  }, [initialDbItems]);

  const handleRemove = async (item: WishlistProductItem) => {
    // Optimistic removal
    setItems((prev) => prev.filter((i) => i.productId !== item.productId));
    GuestStorage.removeFromWishlist(item.productId);

    if (item.isDbItem && isLoggedIn) {
      try {
        await removeFromWishlistAction(item.productId);
      } catch (err) {
        console.warn("Could not remove from DB wishlist:", err);
      }
    }
    toast.success("Removed from your wishlist");
  };

  const handleMoveToQuote = (item: WishlistProductItem) => {
    GuestStorage.addToQuoteList({
      productId: item.productId,
      name: item.name,
      slug: item.slug,
      image: item.image,
      price: item.price,
      size: "8×10 ft (Standard)",
      color: "Original Studio Colorway",
      quantity: 1,
      note: "Moved from saved wishlist items",
    });

    handleRemove(item);
    toast.success(`"${item.name}" moved to your Quote List!`, {
      action: {
        label: "View Quote List",
        onClick: () => (window.location.href = "/cart"),
      },
    });
  };

  const handleShareWishlist = () => {
    if (items.length === 0) {
      toast.error("Your wishlist is empty to share");
      return;
    }

    const shareUrl = `${window.location.origin}/wishlist?items=${encodeURIComponent(
      items.map((i) => i.slug).join(",")
    )}`;

    navigator.clipboard.writeText(shareUrl).then(() => {
      setCopiedLink(true);
      toast.success("Shareable wishlist link copied to clipboard!");
      setTimeout(() => setCopiedLink(false), 3000);
    });
  };

  if (items.length === 0) {
    return (
      <div className="max-w-4xl mx-auto py-12 px-5 sm:px-8 space-y-12">
        {/* Empty State */}
        <div className="text-center bg-white border border-stone-200 rounded-2xl p-10 md:p-14 shadow-2xs space-y-6">
          <div className="w-20 h-20 mx-auto rounded-full bg-stone-100 flex items-center justify-center text-stone-400">
            <Heart className="w-10 h-10 stroke-[1.5]" />
          </div>

          <div className="space-y-2 max-w-md mx-auto">
            <h2 className="font-serif text-2xl md:text-3xl text-stone-900">
              Your Wishlist is Empty
            </h2>
            <p className="text-sm text-stone-600 leading-relaxed">
              Explore our artisan floorcoverings and tap the heart icon on any rug card to save pieces for client presentations or room planning.
            </p>
          </div>

          <div>
            <Link
              href="/rugs"
              className="inline-flex items-center gap-2 px-8 py-3.5 bg-[#11142A] text-white text-xs font-semibold tracking-wider uppercase rounded-sm hover:bg-neutral-800 transition"
            >
              <span>Explore All Rugs</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {/* Curated Collection Suggestions */}
        <div className="space-y-6 pt-4">
          <div className="text-center space-y-1">
            <span className="text-[11px] font-bold tracking-widest uppercase text-stone-400 block">
              Curated Directions
            </span>
            <h3 className="font-serif text-2xl text-stone-900">
              Popular Weaving Categories
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <Link
              href="/category/hand-knotted"
              className="group p-6 bg-white border border-stone-200 rounded-xl hover:border-stone-900 transition flex flex-col justify-between space-y-4"
            >
              <div className="space-y-2">
                <span className="text-xs font-mono text-amber-700 font-medium">[TODO_CONFIRM: KPSI range]</span>
                <h4 className="font-serif text-lg text-stone-900 group-hover:underline">
                  Hand-Knotted Heirlooms
                </h4>
                <p className="text-xs text-stone-500 leading-relaxed">
                  Generational investment pieces tied knot-by-knot on vertical looms.
                </p>
              </div>
              <div className="text-xs font-medium text-stone-900 flex items-center gap-1 group-hover:gap-2 transition-all">
                <span>View Heirlooms</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </div>
            </Link>

            <Link
              href="/category/hand-tufted"
              className="group p-6 bg-white border border-stone-200 rounded-xl hover:border-stone-900 transition flex flex-col justify-between space-y-4"
            >
              <div className="space-y-2">
                <span className="text-xs font-mono text-amber-700 font-medium">Sculpted Relief</span>
                <h4 className="font-serif text-lg text-stone-900 group-hover:underline">
                  Architectural Hand-Tufted
                </h4>
                <p className="text-xs text-stone-500 leading-relaxed">
                  Dense 4500 GSM wool piles with carved dimensionality and custom contours.
                </p>
              </div>
              <div className="text-xs font-medium text-stone-900 flex items-center gap-1 group-hover:gap-2 transition-all">
                <span>View Tufted</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </div>
            </Link>

            <Link
              href="/category/flat-weave"
              className="group p-6 bg-white border border-stone-200 rounded-xl hover:border-stone-900 transition flex flex-col justify-between space-y-4"
            >
              <div className="space-y-2">
                <span className="text-xs font-mono text-amber-700 font-medium">Reversible Dhurries</span>
                <h4 className="font-serif text-lg text-stone-900 group-hover:underline">
                  Minimalist Flat-Weaves
                </h4>
                <p className="text-xs text-stone-500 leading-relaxed">
                  Zero-pile contract-grade weaves tailored for high-traffic corridors and dining areas.
                </p>
              </div>
              <div className="text-xs font-medium text-stone-900 flex items-center gap-1 group-hover:gap-2 transition-all">
                <span>View Flat-Weaves</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </div>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 py-8 md:py-12 space-y-8">
      {/* Header with Share action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-200 pb-6">
        <div>
          <h1 className="font-serif text-3xl sm:text-4xl text-stone-900">
            Saved Atelier Pieces
          </h1>
          <p className="text-stone-500 text-sm mt-1">
            {items.length} {items.length === 1 ? "rug" : "rugs"} saved in your curated list
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleShareWishlist}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-white border border-stone-300 text-stone-700 text-xs font-medium rounded-sm hover:bg-stone-50 transition shadow-2xs"
          >
            {copiedLink ? (
              <>
                <Check className="w-4 h-4 text-emerald-600" />
                <span>Link Copied</span>
              </>
            ) : (
              <>
                <Share2 className="w-4 h-4 text-stone-600" />
                <span>Share Wishlist</span>
              </>
            )}
          </button>

          <Link
            href="/cart"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#11142A] text-white text-xs font-medium rounded-sm hover:bg-neutral-800 transition shadow-2xs"
          >
            <FileText className="w-4 h-4" />
            <span>Go to Quote List</span>
          </Link>
        </div>
      </div>

      {/* Guest notice banner (helpful, non-blocking) */}
      {!isLoggedIn && (
        <div className="p-4 bg-amber-50 border border-amber-200/80 rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-amber-900">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-4 h-4 text-amber-700 shrink-0" />
            <span>
              You are currently viewing as a guest. These selections are saved locally on this browser.
            </span>
          </div>
          <Link
            href="/login?redirect=/wishlist"
            className="font-semibold underline underline-offset-2 hover:text-amber-950 shrink-0"
          >
            Sign in to sync across devices &rarr;
          </Link>
        </div>
      )}

      {/* Rug Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {items.map((item) => {
          const imgUrl = item.image
            ? getOptimizedImageUrl(item.image, { width: 600, height: 750, crop: "fill" })
            : "/coming-soon.jpg";

          return (
            <div
              key={item.productId}
              className="group bg-white border border-stone-200 rounded-sm overflow-hidden flex flex-col justify-between shadow-2xs hover:border-stone-400 transition"
            >
              <div>
                <div className="relative aspect-4/5 w-full bg-stone-100 overflow-hidden">
                  <Link href={`/product/${item.slug}`}>
                    <Image
                      src={imgUrl}
                      alt={item.name}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      className="object-cover group-hover:scale-[1.02] transition duration-500"
                    />
                  </Link>

                  <button
                    type="button"
                    onClick={() => handleRemove(item)}
                    title="Remove from wishlist"
                    className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-white/90 backdrop-blur-xs flex items-center justify-center text-stone-500 hover:text-red-600 transition shadow-2xs"
                    aria-label={`Remove ${item.name} from wishlist`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="p-4 space-y-1">
                  <span className="text-[10px] font-mono tracking-widest uppercase text-stone-400 block">
                    Handmade Atelier
                  </span>
                  <Link
                    href={`/product/${item.slug}`}
                    className="font-serif text-base text-stone-900 group-hover:underline block font-normal leading-snug line-clamp-1"
                  >
                    {item.name}
                  </Link>
                  <p className="text-xs text-stone-500">
                    Bespoke Sizing &middot; Price on Request
                  </p>
                </div>
              </div>

              <div className="p-4 pt-0">
                <button
                  type="button"
                  onClick={() => handleMoveToQuote(item)}
                  className="w-full py-2.5 px-3 bg-stone-100 hover:bg-[#11142A] hover:text-white text-stone-800 text-xs font-medium rounded-xs transition flex items-center justify-center gap-1.5"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>Move to Quote List</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
