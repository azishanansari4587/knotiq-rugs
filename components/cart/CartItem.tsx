"use client";

import React from "react";
import Image from "next/image";
import { Link } from "@/lib/i18n/navigation";
import { Minus, Plus, Trash2, Loader2, Sparkles, Clock, AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";
import { SafePrice } from "@/components/ui/SafePrice";
import { getOptimizedImageUrl } from "@/lib/image-utils";
import { useTranslations } from "@/lib/i18n/context";

export interface CartItemData {
  id: string;
  productId: string;
  variantId?: string | null;
  name: string;
  slug: string;
  image?: string | null;
  price: number;
  size: string;
  color: string;
  quantity: number;
  stock?: number;
  fulfillmentType?: string;
  isDbItem?: boolean;
}

interface CartItemProps {
  item: CartItemData;
  isPriceVisible?: boolean;
  /** offer line total / original line total (0-1) from the pricing engine; <1 shows the original struck through. */
  offerFactor?: number;
  onUpdateQuantity: (id: string, newQty: number) => Promise<void> | void;
  onRemove: (id: string) => Promise<void> | void;
  isUpdating?: boolean;
  isRemoving?: boolean;
}

export default function CartItem({
  item,
  isPriceVisible = true,
  offerFactor,
  onUpdateQuantity,
  onRemove,
  isUpdating = false,
  isRemoving = false,
}: CartItemProps) {
  const t = useTranslations("cart");

  const itemTotal = (item.price || 0) * (item.quantity || 1);
  const hasOffer = offerFactor !== undefined && offerFactor < 1 && itemTotal > 0;
  const offerTotal = hasOffer ? itemTotal * offerFactor! : itemTotal;
  const offerPct = hasOffer ? Math.round((1 - offerFactor!) * 100) : 0;
  const productImage = getOptimizedImageUrl(item.image, {
    width: 240,
    height: 240,
    crop: "fill",
  });

  const isLowStock = typeof item.stock === "number" && item.stock > 0 && item.stock <= 3;
  const isOutOfStock = typeof item.stock === "number" && item.stock === 0;
  const isMadeToOrder = item.fulfillmentType?.toLowerCase().includes("made to order") || item.fulfillmentType?.toLowerCase().includes("bespoke");

  return (
    <div
      className={cn(
        "relative flex flex-col sm:flex-row gap-4 sm:gap-5 p-4 sm:p-5 bg-surface-raised border border-line rounded-lg transition-all duration-200",
        (isRemoving || isUpdating) && "opacity-60 pointer-events-none"
      )}
    >
      {/* Product Image Thumbnail */}
      <Link
        href={`/product/${item.slug}`}
        className="relative w-24 h-24 sm:w-28 sm:h-28 shrink-0 bg-surface rounded-md overflow-hidden border border-line group self-start"
      >
        <Image
          src={productImage}
          alt={item.name}
          fill
          sizes="(max-width: 640px) 96px, 112px"
          loading="lazy"
          className="object-cover transition-transform duration-500 ease-out group-hover:scale-105 motion-reduce:transition-none"
        />
      </Link>

      {/* Item Details */}
      <div className="flex-1 flex flex-col justify-between min-w-0">
        <div className="space-y-1.5">
          <div className="flex items-start justify-between gap-2">
            <Link
              href={`/product/${item.slug}`}
              className="font-serif text-lg sm:text-xl font-medium text-ink hover:text-accent-navy transition-colors line-clamp-2 leading-snug"
            >
              {item.name}
            </Link>

            {/* Desktop Remove Button */}
            <button
              type="button"
              onClick={() => onRemove(item.id)}
              disabled={isRemoving || isUpdating}
              aria-label={t("item.remove")}
              className="hidden sm:flex items-center justify-center w-8 h-8 rounded-md text-ink-muted hover:text-error hover:bg-surface transition-colors cursor-pointer disabled:opacity-50"
            >
              {isRemoving ? (
                <Loader2 className="w-4 h-4 animate-spin text-ink-muted" />
              ) : (
                <Trash2 className="w-4 h-4" />
              )}
            </button>
          </div>

          {/* Specifications Chips */}
          <div className="flex flex-wrap items-center gap-1.5 text-xs text-ink-muted pt-0.5">
            <span className="inline-flex items-center px-2 py-0.5 rounded-sm bg-surface text-ink font-medium border border-line/70">
              {t("item.size")}: {item.size}
            </span>
            <span className="inline-flex items-center px-2 py-0.5 rounded-sm bg-surface text-ink font-medium border border-line/70">
              {t("item.color")}: {item.color}
            </span>
          </div>

          {/* Lead Time & Stock Notices */}
          <div className="flex flex-wrap items-center gap-3 pt-1 text-xs">
            <div className="flex items-center gap-1.5 text-ink-muted">
              <Clock className="w-3.5 h-3.5 text-accent-gold" />
              <span>{isMadeToOrder ? t("item.madeToOrder") : t("item.readyToShip")}</span>
            </div>

            {isLowStock && (
              <div className="flex items-center gap-1 text-accent-terracotta font-medium">
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>{t("item.stockWarning", { count: item.stock! })}</span>
              </div>
            )}

            {isOutOfStock && (
              <span className="text-error font-medium">Out of stock</span>
            )}
          </div>
        </div>

        {/* Quantity Controls & Price Row */}
        <div className="flex items-center justify-between gap-4 mt-4 pt-3 border-t border-line/60">
          {/* Quantity Stepper */}
          <div className="flex items-center border border-line rounded-md bg-surface-raised overflow-hidden shadow-xs">
            <button
              type="button"
              onClick={() => onUpdateQuantity(item.id, item.quantity - 1)}
              disabled={isUpdating || item.quantity <= 1}
              aria-label="Decrease quantity"
              className="w-8 h-8 sm:w-9 sm:h-9 flex items-center justify-center hover:bg-surface transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer text-ink"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>

            <div className="w-9 sm:w-11 text-center text-xs sm:text-sm font-medium font-mono text-ink select-none">
              {isUpdating ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin mx-auto text-ink-muted" />
              ) : (
                item.quantity
              )}
            </div>

            <button
              type="button"
              onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
              disabled={isUpdating || (typeof item.stock === "number" && item.quantity >= item.stock)}
              aria-label="Increase quantity"
              className="w-8 h-8 sm:w-9 sm:h-9 flex items-center justify-center hover:bg-surface transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer text-ink"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Pricing & Mobile Remove Button */}
          <div className="flex items-center gap-3">
            <div className="text-right">
              {hasOffer && (
                <div className="flex items-center justify-end gap-2 text-sm text-ink-muted">
                  <span className="line-through decoration-ink-muted/70">
                    <SafePrice amount={itemTotal} isPriceVisible={isPriceVisible} />
                  </span>
                  {offerPct > 0 && (
                    <span className="text-[10px] font-medium tracking-wide uppercase text-accent-terracotta">
                      {offerPct}% off
                    </span>
                  )}
                </div>
              )}
              <div className="font-serif text-lg sm:text-xl font-semibold text-ink">
                <SafePrice
                  amount={offerTotal}
                  isPriceVisible={isPriceVisible}
                />
              </div>
              {item.quantity > 1 && (
                <div className="text-[11px] text-ink-muted">
                  <SafePrice
                    amount={item.price}
                    isPriceVisible={isPriceVisible}
                  />{" "}
                  each
                </div>
              )}
            </div>

            {/* Mobile Remove Button */}
            <button
              type="button"
              onClick={() => onRemove(item.id)}
              disabled={isRemoving || isUpdating}
              aria-label={t("item.remove")}
              className="sm:hidden flex items-center justify-center w-8 h-8 rounded-md text-ink-muted hover:text-error hover:bg-surface transition-colors cursor-pointer disabled:opacity-50"
            >
              {isRemoving ? (
                <Loader2 className="w-4 h-4 animate-spin text-ink-muted" />
              ) : (
                <Trash2 className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
