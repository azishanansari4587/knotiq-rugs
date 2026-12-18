"use client";

import React, { useState, useEffect, useMemo } from "react";
import { Link } from "@/lib/i18n/navigation";
import { ShoppingBag, ArrowRight, ArrowLeft, Loader2, Send, MessageCircle } from "lucide-react";
import { toast } from "sonner";
import CartItem, { CartItemData } from "./CartItem";
import OrderSummary from "@/components/order-summary/OrderSummary";
import CartCountrySelector from "./CartCountrySelector";
import { GuestStorage } from "@/lib/guest-storage";
import {
  removeFromCartAction,
  updateCartItemQuantity,
  revalidateCartItemsAction,
  mergeGuestCartAction,
  getUserCartItemsAction,
} from "@/actions/cart";
import { getCartPricing, NormalizedPricingResponse } from "@/actions/cart-pricing";
import { useCartStore } from "@/store/cart-store";
import { useCurrencyStore } from "@/store/currency-store";
import { useLocale, useTranslations } from "@/lib/i18n/context";
import { submitContactForm } from "@/actions/contact";

interface CartClientProps {
  initialDbItems: CartItemData[];
  isLoggedIn: boolean;
  initialCoupon?: string | null;
  initialPricing?: NormalizedPricingResponse | null;
  initialCurrency?: string;
  initialCountry?: string;
  supportPhone?: string;
  whatsappNumber?: string;
}

export default function CartClient({
  initialDbItems,
  isLoggedIn,
  initialCoupon = null,
  initialPricing = null,
  initialCurrency = "INR",
  initialCountry = "IN",
  whatsappNumber = "+971544829117",
}: CartClientProps) {
  const locale = useLocale();
  const isAr = locale === "ar";
  const t = useTranslations("cart");

  const [items, setItems] = useState<CartItemData[]>(initialDbItems);
  const [isInitializing, setIsInitializing] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [isSubmittingQuote, setIsSubmittingQuote] = useState(false);
  const [quoteSubmittedRef, setQuoteSubmittedRef] = useState<string | null>(null);

  // Dynamic pricing & currency state
  const [currency, setCurrency] = useState<string>(initialCurrency || "INR");
  const [destinationCountry, setDestinationCountry] = useState<string>(initialCountry || "IN");
  const [pricing, setPricing] = useState<NormalizedPricingResponse | null>(initialPricing);
  const [isRecalculating, setIsRecalculating] = useState<boolean>(false);

  // Applied Coupon state
  const [appliedCoupon, setAppliedCoupon] = useState<{
    code: string;
    savingsFormatted: string;
    discountAmount: number;
  } | null>(
    initialPricing?.coupon?.isValid
      ? {
          code: initialPricing.coupon.code,
          savingsFormatted: initialPricing.coupon.savingsFormatted,
          discountAmount: initialPricing.coupon.discountAmount,
        }
      : initialCoupon
      ? {
          code: initialCoupon,
          savingsFormatted: "",
          discountAmount: 0,
        }
      : null
  );

  // Segregate priced retail items vs unpriced custom quote inquiries
  const pricedItems = useMemo(() => items.filter((i) => (i.price || 0) > 0), [items]);
  const unpricedItems = useMemo(() => items.filter((i) => !i.price || i.price <= 0), [items]);

  // Recalculate authoritative server pricing
  const recalculatePricing = async (
    linesToPrice: CartItemData[],
    targetCurrency: string,
    targetCountry: string,
    couponCodeToUse: string | null
  ) => {
    const priced = linesToPrice.filter((i) => (i.price || 0) > 0);
    if (priced.length === 0) {
      setPricing({
        success: true,
        currency: targetCurrency,
        baseCurrency: "INR",
        fxRate: 1,
        lines: [],
        subtotal: 0,
        discountTotal: 0,
        autoOffers: [],
        coupon: null,
        shipping: {
          rateId: "default",
          name: "Standard Delivery",
          price: 0,
          isFree: true,
          freeOver: null,
          etaMinDays: null,
          etaMaxDays: null,
          insuranceText: "Optional transit insurance available prior to dispatch upon request",
          requiresQuote: false,
          description: "Delivered under DAP incoterms",
        },
        availableShippingRates: [],
        taxLines: [],
        taxTotal: 0,
        dutiesNotice: targetCountry === "IN"
          ? "Goods and Services Tax (GST) is itemized at checkout per Indian statutory tax rules. No additional customs duties apply."
          : "Delivered under DAP terms: All international freight and door transit insurance are covered by Knotiq. Destination import tariffs, local customs clearance, and import VAT (if assessed by your local customs authority) are payable by the recipient upon delivery directly to the courier.",
        total: 0,
        estimated: true,
        issues: [],
      });
      return;
    }

    setIsRecalculating(true);
    try {
      const res = await getCartPricing({
        lines: priced.map((i) => ({
          id: i.id,
          productId: i.productId,
          variantId: i.variantId || null,
          unitPriceBase: i.price,
          quantity: i.quantity,
        })),
        currency: targetCurrency,
        destinationCountry: targetCountry,
        couponCode: couponCodeToUse,
      });

      if (res.success) {
        setPricing(res);
        if (res.coupon?.isValid) {
          setAppliedCoupon({
            code: res.coupon.code,
            savingsFormatted: res.coupon.savingsFormatted,
            discountAmount: res.coupon.discountAmount,
          });
        } else if (couponCodeToUse && !res.coupon?.isValid) {
          setAppliedCoupon(null);
        }
      }
    } catch (err) {
      console.error("Cart recalculate pricing error:", err);
    } finally {
      setIsRecalculating(false);
    }
  };

  // Immediate sync of guest items on mount to prevent any empty-bag flash
  useEffect(() => {
    if (!isLoggedIn && typeof window !== "undefined") {
      const guestList = GuestStorage.getQuoteList();
      if (guestList.length > 0) {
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
  }, [isLoggedIn]);

  // Sync guest items and DB items on mount
  useEffect(() => {
    let isMounted = true;

    async function initializeCart() {
      if (typeof window === "undefined") return;

      const guestList = GuestStorage.getQuoteList();
      let finalItems: CartItemData[] = initialDbItems;

      if (isLoggedIn) {
        let currentDbItems = initialDbItems;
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
              const freshDbItems = await getUserCartItemsAction();
              if (freshDbItems && freshDbItems.length > 0) {
                currentDbItems = freshDbItems;
              }
            }
          } catch (err) {
            console.warn("Could not merge guest cart:", err);
          }
        } else if (currentDbItems.length === 0) {
          try {
            const freshDbItems = await getUserCartItemsAction();
            if (freshDbItems && freshDbItems.length > 0) {
              currentDbItems = freshDbItems;
            }
          } catch {}
        }
        if (isMounted) {
          setItems(currentDbItems);
          finalItems = currentDbItems;
        }
      } else {
        // Guest user: validate items against live database products and prices
        if (guestList.length > 0) {
          try {
            const revalidated = await revalidateCartItemsAction(
              guestList.map((g) => ({
                id: g.id,
                productId: g.productId,
                name: g.name,
                slug: g.slug,
                image: g.image,
                price: g.price,
                size: g.size,
                color: g.color,
                quantity: g.quantity,
              }))
            );

            if (isMounted && revalidated.success && revalidated.items.length > 0) {
              const revalidatedMap = new Map(revalidated.items.map((rev) => [rev.id, rev]));
              finalItems = guestList.map((g) => {
                const rev = revalidatedMap.get(g.id);
                if (rev) {
                  return {
                    id: rev.id,
                    productId: rev.productId,
                    variantId: rev.variantId,
                    name: rev.name || g.name,
                    slug: rev.slug || g.slug,
                    image: rev.image || g.image,
                    price: rev.price || g.price || 0,
                    size: rev.size || g.size,
                    color: rev.color || g.color,
                    quantity: rev.quantity || g.quantity,
                    stock: rev.stock ?? 10,
                    fulfillmentType: rev.fulfillmentType || "Ready to ship",
                    isDbItem: false,
                  };
                }
                return {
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
                };
              });
              setItems(finalItems);
            } else if (isMounted) {
              finalItems = guestList.map((g) => ({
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
              }));
              setItems(finalItems);
            }
          } catch (err) {
            console.warn("Error revalidating guest items:", err);
            if (isMounted) {
              finalItems = guestList.map((g) => ({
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
              }));
              setItems(finalItems);
            }
          }
        } else {
          if (isMounted) {
            finalItems = [];
            setItems([]);
          }
        }
      }

      if (isMounted) {
        setIsInitializing(false);
        useCartStore.getState().syncCartCount();

        // Fetch or refresh authoritative pricing if needed
        const storeCurr = useCurrencyStore.getState().currency || currency;
        if (!initialPricing || !isLoggedIn || storeCurr !== currency) {
          void recalculatePricing(finalItems, storeCurr, destinationCountry, appliedCoupon?.code || initialCoupon);
        }
      }
    }

    initializeCart();

    const handleStorageUpdate = () => {
      if (!isLoggedIn) {
        const currentGuest = GuestStorage.getQuoteList();
        const updated = currentGuest.map((g) => ({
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
        }));
        setItems(updated);
        void recalculatePricing(updated, currency, destinationCountry, appliedCoupon?.code || null);
      }
    };

    window.addEventListener("knotiq_quote_updated", handleStorageUpdate);
    return () => {
      isMounted = false;
      window.removeEventListener("knotiq_quote_updated", handleStorageUpdate);
    };
  }, [initialDbItems, isLoggedIn]);

  // Listen for instant currency changes from Header/AnnouncementBar CurrencySwitcher
  useEffect(() => {
    const onCurrencyChange = (e: Event) => {
      const customEvent = e as CustomEvent<{ currency: string }>;
      const nextCurr = customEvent.detail?.currency;
      if (nextCurr && nextCurr !== currency) {
        setCurrency(nextCurr);
        void recalculatePricing(items, nextCurr, destinationCountry, appliedCoupon?.code || null);
      }
    };

    window.addEventListener("currency-change", onCurrencyChange);
    return () => window.removeEventListener("currency-change", onCurrencyChange);
  }, [items, currency, destinationCountry, appliedCoupon]);

  // Handle quantity changes
  const handleUpdateQuantity = async (id: string, newQty: number) => {
    if (newQty < 1) return;
    const targetItem = items.find((i) => i.id === id);
    if (!targetItem) return;

    // Optimistic UI update
    const updated = items.map((item) => (item.id === id ? { ...item, quantity: newQty } : item));
    setItems(updated);
    setUpdatingId(id);

    try {
      if (targetItem.isDbItem && isLoggedIn) {
        const res = await updateCartItemQuantity(id, newQty);
        if (!res.success) {
          toast.error(res.error || "Failed to update quantity");
          setItems(items);
          return;
        }
        useCartStore.getState().syncCartCount();
      } else {
        GuestStorage.updateQuoteItem(id, { quantity: newQty });
        useCartStore.getState().syncCartCount();
      }

      await recalculatePricing(updated, currency, destinationCountry, appliedCoupon?.code || null);
    } catch {
      toast.error("Failed to update quantity");
      setItems(items);
    } finally {
      setUpdatingId(null);
    }
  };

  // Handle item removal
  const handleRemove = async (id: string) => {
    const targetItem = items.find((i) => i.id === id);
    if (!targetItem) return;

    setRemovingId(id);
    const updated = items.filter((item) => item.id !== id);

    try {
      if (targetItem.isDbItem && isLoggedIn) {
        const res = await removeFromCartAction(id);
        if (res.success) {
          setItems(updated);
          toast.success(`Removed "${targetItem.name}"`);
          useCartStore.getState().syncCartCount();
          await recalculatePricing(updated, currency, destinationCountry, appliedCoupon?.code || null);
        } else {
          toast.error(res.error || "Failed to remove item");
        }
      } else {
        GuestStorage.removeFromQuoteList(id);
        setItems(updated);
        toast.success(`Removed "${targetItem.name}"`);
        useCartStore.getState().syncCartCount();
        await recalculatePricing(updated, currency, destinationCountry, appliedCoupon?.code || null);
      }
    } catch {
      toast.error("Failed to remove item");
    } finally {
      setRemovingId(null);
    }
  };

  // Coupon Handlers
  const handleApplyCoupon = async (code: string) => {
    const cleanCode = code.trim().toUpperCase();
    if (!cleanCode) return;

    setIsRecalculating(true);
    try {
      const res = await getCartPricing({
        lines: pricedItems.map((i) => ({
          id: i.id,
          productId: i.productId,
          variantId: i.variantId || null,
          unitPriceBase: i.price,
          quantity: i.quantity,
        })),
        currency,
        destinationCountry,
        couponCode: cleanCode,
      });

      if (res.coupon?.isValid) {
        setAppliedCoupon({
          code: res.coupon.code,
          savingsFormatted: res.coupon.savingsFormatted,
          discountAmount: res.coupon.discountAmount,
        });
        setPricing(res);
        if (typeof document !== "undefined") {
          document.cookie = `user-coupon=${encodeURIComponent(cleanCode)}; path=/; max-age=86400; SameSite=Lax`;
        }
        toast.success(`Promo code ${cleanCode} applied!`);
      } else {
        toast.error(res.coupon?.rejectionReason || "Invalid promo code");
      }
    } catch {
      toast.error("Failed to apply promo code");
    } finally {
      setIsRecalculating(false);
    }
  };

  const handleRemoveCoupon = async () => {
    setAppliedCoupon(null);
    if (typeof document !== "undefined") {
      document.cookie = "user-coupon=; path=/; max-age=0; SameSite=Lax";
    }
    await recalculatePricing(items, currency, destinationCountry, null);
    toast.success("Promo code removed");
  };

  // Destination Country Handler
  const handleCountryChange = async (newCountry: string) => {
    setDestinationCountry(newCountry);
    if (typeof document !== "undefined") {
      document.cookie = `user-country=${encodeURIComponent(newCountry)}; path=/; max-age=604800; SameSite=Lax`;
    }
    await recalculatePricing(items, currency, newCountry, appliedCoupon?.code || null);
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
        country: destinationCountry || "International",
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
              <ArrowRight className="w-4 h-4 rtl:rotate-180" />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Checkout Link with all bridge parameters
  const checkoutParams = new URLSearchParams();
  if (appliedCoupon?.code) checkoutParams.set("coupon", appliedCoupon.code);
  if (currency) checkoutParams.set("currency", currency);
  if (destinationCountry) checkoutParams.set("country", destinationCountry);
  const checkoutQuery = checkoutParams.toString() ? `?${checkoutParams.toString()}` : "";
  const checkoutHref = isLoggedIn
    ? `/checkout${checkoutQuery}`
    : `/login?redirect=${encodeURIComponent(`/checkout${checkoutQuery}`)}`;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-3 pb-6 border-b border-line mb-8">
        <div>
          <span className="text-[11px] font-mono uppercase tracking-widest text-accent-gold block mb-1">
            {isAr ? "ورشة نوتيك راجز" : "Knotiq Atelier"}
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl text-ink font-medium">
            {t("title")}
          </h1>
        </div>

        <Link
          href="/collections"
          className="inline-flex items-center gap-1.5 text-xs text-ink-muted hover:text-ink transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-180" />
          <span>{isAr ? "متابعة التسوق" : "Continue Shopping"}</span>
        </Link>
      </div>

      {/* Main Grid: Left Column Items, Right Column Shared OrderSummary */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Line Items (7 cols on lg) */}
        <div className="lg:col-span-7 space-y-4">
          {pricedItems.map((item) => (
            <CartItem
              key={item.id}
              item={item}
              offerFactor={(() => {
                const l = pricing?.lines.find((x) => x.id === item.id);
                return l?.originalLineTotal && l.offerLineTotal !== undefined
                  ? l.offerLineTotal / l.originalLineTotal
                  : undefined;
              })()}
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
                      <span>{isAr ? "خدمة العملاء عبر واتساب" : "WhatsApp Concierge"}</span>
                    </a>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Shared Order Summary (5 cols on lg, sticky) */}
        <div className="lg:col-span-5 sticky top-28">
          {pricing ? (
            <OrderSummary
              mode="cart"
              pricing={pricing}
              isLoading={isRecalculating}
              appliedCoupon={appliedCoupon}
              onApplyCoupon={handleApplyCoupon}
              onRemoveCoupon={handleRemoveCoupon}
              countrySelector={
                <CartCountrySelector
                  selectedCountry={destinationCountry}
                  onSelectCountry={handleCountryChange}
                  disabled={isRecalculating}
                />
              }
              ctaSlot={
                <Link
                  href={checkoutHref}
                  className="w-full py-3.5 px-6 bg-accent-navy hover:bg-accent-navy-hover text-surface-raised font-sans font-medium text-xs tracking-wider uppercase rounded-md transition-all flex items-center justify-center gap-2 cursor-pointer shadow-xs active:scale-[0.99]"
                >
                  <span>{t("checkout.proceed")}</span>
                  <ArrowRight className="w-4 h-4 rtl:rotate-180" />
                </Link>
              }
              showItemsList={false}
              whatsappNumber={whatsappNumber}
            />
          ) : (
            <div className="p-8 text-center text-ink-muted bg-surface-raised border border-line rounded-lg">
              <Loader2 className="w-5 h-5 animate-spin mx-auto mb-2 text-accent-gold" />
              <span className="text-xs">{isAr ? "جاري احتساب الأسعار..." : "Calculating atelier pricing..."}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
