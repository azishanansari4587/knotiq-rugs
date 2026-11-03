"use client";

import React, { useState, useEffect, useMemo, useTransition } from "react";
import Link from "next/link";
import { ShoppingBag, ArrowRight, ArrowLeft, Loader2, Send, MessageCircle } from "lucide-react";
import { toast } from "sonner";
import CartItem, { CartItemData } from "./CartItem";
import CartSummary from "./CartSummary";
import { GuestStorage, GuestQuoteItem } from "@/lib/guest-storage";
import {
  removeFromCartAction,
  updateCartItemQuantity,
  revalidateCartItemsAction,
  mergeGuestCartAction,
} from "@/actions/cart";
import { useCartStore } from "@/store/cart-store";
import { useTranslations } from "@/lib/i18n/context";
import { submitContactForm } from "@/actions/contact";

interface CartClientProps {
  initialDbItems: CartItemData[];
  isLoggedIn: boolean;
  initialCoupon?: string | null;
  supportPhone?: string;
  whatsappNumber?: string;
}

export default function CartClient({
  initialDbItems,
  isLoggedIn,
  initialCoupon = null,
  whatsappNumber = "+971544829117",
}: CartClientProps) {
  const t = useTranslations("cart");

  const [items, setItems] = useState<CartItemData[]>(initialDbItems);
  const [isInitializing, setIsInitializing] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [isSubmittingQuote, setIsSubmittingQuote] = useState(false);
  const [quoteSubmittedRef, setQuoteSubmittedRef] = useState<string | null>(null);

  // Coupon state
  const [appliedCoupon, setAppliedCoupon] = useState<{
    code: string;
    couponId: string;
    type: string;
    discountAmount: number;
    freeShipping: boolean;
    savingsFormatted: string;
  } | null>(null);

  // Sync guest items and DB items on mount
  useEffect(() => {
    let isMounted = true;

    async function initializeCart() {
      if (typeof window === "undefined") return;

      const guestList = GuestStorage.getQuoteList();

      if (isLoggedIn) {
        // If logged in and has guest items in localStorage, merge them into the DB cart
        if (guestList.length > 0) {
          try {
            const mergeResult = await mergeGuestCartAction(
              guestList.map((g) => ({
                productId: g.productId,
                size: g.size,
                color: g.color,
                quantity: g.quantity,
              }))
            );
            if (mergeResult.success && mergeResult.count > 0) {
              GuestStorage.clearQuoteList();
              toast.success(`Merged ${mergeResult.count} guest item(s) into your account bag`);
            }
          } catch (err) {
            console.warn("Could not merge guest cart:", err);
          }
        }
        if (isMounted) {
          setItems(initialDbItems);
          setIsInitializing(false);
        }
      } else {
        // Guest user: validate items against live database products and prices
        if (guestList.length > 0) {
          try {
            const revalidated = await revalidateCartItemsAction(
              guestList.map((g) => ({
                id: g.id,
                productId: g.productId,
                size: g.size,
                color: g.color,
                quantity: g.quantity,
              }))
            );

            if (isMounted && revalidated.success) {
              const liveItems: CartItemData[] = revalidated.items.map((rev) => ({
                id: rev.id,
                productId: rev.productId,
                variantId: rev.variantId,
                name: rev.name,
                slug: rev.slug,
                image: rev.image,
                price: rev.price,
                size: rev.size,
                color: rev.color,
                quantity: rev.quantity,
                stock: rev.stock,
                fulfillmentType: rev.fulfillmentType,
                isDbItem: false,
              }));
              setItems(liveItems);
            }
          } catch (err) {
            console.warn("Error revalidating guest items:", err);
            if (isMounted) {
              setItems(
                guestList.map((g) => ({
                  id: g.id,
                  productId: g.productId,
                  name: g.name,
                  slug: g.slug,
                  image: g.image,
                  price: g.price || 0,
                  size: g.size,
                  color: g.color,
                  quantity: g.quantity,
                  isDbItem: false,
                }))
              );
            }
          }
        } else {
          if (isMounted) setItems([]);
        }
        if (isMounted) setIsInitializing(false);
      }
    }

    initializeCart();

    const handleStorageUpdate = () => {
      if (!isLoggedIn) {
        const currentGuest = GuestStorage.getQuoteList();
        setItems(
          currentGuest.map((g) => ({
            id: g.id,
            productId: g.productId,
            name: g.name,
            slug: g.slug,
            image: g.image,
            price: g.price || 0,
            size: g.size,
            color: g.color,
            quantity: g.quantity,
            isDbItem: false,
          }))
        );
      }
    };

    window.addEventListener("knotiq_quote_updated", handleStorageUpdate);
    return () => {
      isMounted = false;
      window.removeEventListener("knotiq_quote_updated", handleStorageUpdate);
    };
  }, [initialDbItems, isLoggedIn]);

  // Segregate priced retail items vs unpriced custom quote inquiries
  const pricedItems = useMemo(() => items.filter((i) => (i.price || 0) > 0), [items]);
  const unpricedItems = useMemo(() => items.filter((i) => !i.price || i.price <= 0), [items]);

  const subtotal = useMemo(() => {
    return pricedItems.reduce((acc, curr) => acc + (curr.price || 0) * (curr.quantity || 1), 0);
  }, [pricedItems]);

  // Handle quantity changes
  const handleUpdateQuantity = async (id: string, newQty: number) => {
    if (newQty < 1) return;
    const targetItem = items.find((i) => i.id === id);
    if (!targetItem) return;

    // Optimistic UI update
    setItems((prev) => prev.map((item) => (item.id === id ? { ...item, quantity: newQty } : item)));
    setUpdatingId(id);

    try {
      if (targetItem.isDbItem && isLoggedIn) {
        const res = await updateCartItemQuantity(id, newQty);
        if (!res.success) {
          toast.error(res.error || "Failed to update quantity");
          // Revert on failure
          setItems((prev) =>
            prev.map((item) => (item.id === id ? { ...item, quantity: targetItem.quantity } : item))
          );
        } else {
          useCartStore.getState().syncCartCount();
        }
      } else {
        GuestStorage.updateQuoteItem(id, { quantity: newQty });
        useCartStore.getState().syncCartCount();
      }
    } catch {
      toast.error("Failed to update quantity");
      setItems((prev) =>
        prev.map((item) => (item.id === id ? { ...item, quantity: targetItem.quantity } : item))
      );
    } finally {
      setUpdatingId(null);
    }
  };

  // Handle item removal
  const handleRemove = async (id: string) => {
    const targetItem = items.find((i) => i.id === id);
    if (!targetItem) return;

    setRemovingId(id);

    try {
      if (targetItem.isDbItem && isLoggedIn) {
        const res = await removeFromCartAction(id);
        if (res.success) {
          setItems((prev) => prev.filter((item) => item.id !== id));
          toast.success(`Removed "${targetItem.name}"`);
          useCartStore.getState().syncCartCount();
        } else {
          toast.error(res.error || "Failed to remove item");
        }
      } else {
        GuestStorage.removeFromQuoteList(id);
        setItems((prev) => prev.filter((item) => item.id !== id));
        toast.success(`Removed "${targetItem.name}"`);
        useCartStore.getState().syncCartCount();
      }
    } catch {
      toast.error("Failed to remove item");
    } finally {
      setRemovingId(null);
    }
  };

  // Handle quote submission for bespoke/unpriced items
  const handleBespokeQuoteSubmit = async () => {
    if (unpricedItems.length === 0) return;
    setIsSubmittingQuote(true);

    const refCode = `QN-${Math.floor(100000 + Math.random() * 900000)}`;
    const itemsSummary = unpricedItems
      .map((i, idx) => `${idx + 1}. ${i.name} (Qty: ${i.quantity}, Size: ${i.size}, Color: ${i.color})`)
      .join("\n");

    const message = `[BESPOKE CUSTOM QUOTE REQUEST - ${refCode}]\n${itemsSummary}`;

    try {
      const res = await submitContactForm({
        firstName: "Atelier",
        lastName: "Client",
        email: "client@quote.knotiqrugs.com",
        phone: "Direct Request",
        inquiryType: "Consolidated Quote Request",
        city: "International",
        state: "Client",
        country: "International",
        message,
      });

      if (res.success) {
        setQuoteSubmittedRef(refCode);
        toast.success("Bespoke quote request submitted!");
      } else {
        toast.error("Failed to submit request. Please reach out via WhatsApp.");
      }
    } catch {
      toast.error("Something went wrong. Please reach out via WhatsApp.");
    } finally {
      setIsSubmittingQuote(false);
    }
  };

  // Empty Bag State
  if (!isInitializing && items.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 md:py-16 text-center">
        <div className="bg-surface-raised border border-line rounded-lg p-8 sm:p-14 shadow-xs max-w-lg mx-auto space-y-5">
          <div className="w-16 h-16 mx-auto rounded-full bg-surface border border-line flex items-center justify-center text-ink-muted">
            <ShoppingBag className="w-7 h-7" />
          </div>

          <div className="space-y-2">
            <h1 className="font-serif text-2xl sm:text-3xl text-ink font-medium">
              {t("emptyTitle")}
            </h1>
            <p className="text-sm text-ink-muted leading-relaxed">
              {t("emptyDesc")}
            </p>
          </div>

          <div className="pt-3">
            <Link
              href="/collections"
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-accent-navy hover:bg-accent-navy-hover text-surface-raised font-sans text-xs tracking-wider uppercase rounded-md transition-colors shadow-xs"
            >
              <span>{t("exploreCta")}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-3 pb-6 border-b border-line mb-8">
        <div>
          <span className="text-[11px] font-mono uppercase tracking-widest text-accent-gold block mb-1">
            Knotiq Atelier
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl text-ink font-medium">
            {t("title")}
          </h1>
        </div>

        <Link
          href="/collections"
          className="inline-flex items-center gap-1.5 text-xs text-ink-muted hover:text-ink transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Continue Shopping</span>
        </Link>
      </div>

      {/* Main Grid: Left Column Items, Right Column Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Line Items (7 cols on lg) */}
        <div className="lg:col-span-7 space-y-4">
          {pricedItems.map((item) => (
            <CartItem
              key={item.id}
              item={item}
              onUpdateQuantity={handleUpdateQuantity}
              onRemove={handleRemove}
              isUpdating={updatingId === item.id}
              isRemoving={removingId === item.id}
            />
          ))}

          {/* Bespoke Quote Items Section (If any unpriced custom rugs in bag) */}
          {unpricedItems.length > 0 && (
            <div className="mt-8 pt-6 border-t border-line space-y-4">
              <div className="p-5 rounded-lg bg-surface border border-line space-y-3">
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-widest text-accent-terracotta block mb-1">
                    Atelier Custom Commissions
                  </span>
                  <h3 className="font-serif text-xl font-medium text-ink">
                    {t("quoteSection.title")}
                  </h3>
                  <p className="text-xs text-ink-muted mt-1 leading-relaxed">
                    {t("quoteSection.description")}
                  </p>
                </div>

                <div className="space-y-3">
                  {unpricedItems.map((item) => (
                    <CartItem
                      key={item.id}
                      item={item}
                      onUpdateQuantity={handleUpdateQuantity}
                      onRemove={handleRemove}
                      isUpdating={updatingId === item.id}
                      isRemoving={removingId === item.id}
                    />
                  ))}
                </div>

                {quoteSubmittedRef ? (
                  <div className="p-3.5 bg-status-success-bg border border-status-success/30 rounded-md text-xs text-status-success">
                    <p className="font-medium">{t("quoteSection.successTitle")}</p>
                    <p className="mt-0.5 text-[11px]">{t("quoteSection.successDesc")}</p>
                    <p className="mt-1 font-mono text-[10px]">Reference: {quoteSubmittedRef}</p>
                  </div>
                ) : (
                  <div className="pt-2 flex flex-col sm:flex-row gap-3">
                    <button
                      type="button"
                      onClick={handleBespokeQuoteSubmit}
                      disabled={isSubmittingQuote}
                      className="px-5 py-2.5 bg-ink text-surface-raised font-sans text-xs uppercase tracking-wider rounded-md hover:bg-neutral-800 transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                    >
                      {isSubmittingQuote ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          <span>Submitting...</span>
                        </>
                      ) : (
                        <>
                          <Send className="w-3.5 h-3.5" />
                          <span>{t("quoteSection.submitCta")}</span>
                        </>
                      )}
                    </button>

                    <a
                      href={`https://wa.me/${whatsappNumber.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(
                        `Hello Knotiq Rugs, I would like to request an itemized quotation for ${unpricedItems.length} custom rug specification(s).`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-5 py-2.5 bg-surface-raised border border-line text-ink font-sans text-xs uppercase tracking-wider rounded-md hover:bg-surface transition flex items-center justify-center gap-2"
                    >
                      <MessageCircle className="w-3.5 h-3.5 text-whatsapp" />
                      <span>WhatsApp Concierge</span>
                    </a>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Order Summary (5 cols on lg, sticky) */}
        <div className="lg:col-span-5 sticky top-28">
          <CartSummary
            items={pricedItems}
            subtotal={subtotal}
            initialCoupon={initialCoupon}
            appliedCoupon={appliedCoupon}
            onApplyCoupon={(coupon) => {
              setAppliedCoupon(coupon);
              if (typeof document !== "undefined") {
                document.cookie = `user-coupon=${encodeURIComponent(coupon.code)}; path=/; max-age=86400; SameSite=Lax`;
              }
            }}
            onRemoveCoupon={() => {
              setAppliedCoupon(null);
              if (typeof document !== "undefined") {
                document.cookie = `user-coupon=; path=/; max-age=0; SameSite=Lax`;
              }
            }}
            isLoggedIn={isLoggedIn}
            whatsappNumber={whatsappNumber}
          />
        </div>
      </div>
    </div>
  );
}

