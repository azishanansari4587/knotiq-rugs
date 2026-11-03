"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  FileText,
  Trash2,
  Plus,
  Minus,
  ArrowRight,
  ShieldCheck,
  Send,
  Loader2,
  CheckCircle2,
  MessageCircle,
  Phone,
  Mail,
  User,
  Globe,
} from "lucide-react";
import { toast } from "sonner";
import { GuestStorage } from "@/lib/guest-storage";
import { submitContactForm } from "@/actions/contact";
import { removeFromCartAction } from "@/actions/cart";
import { getOptimizedImageUrl } from "@/lib/image-utils";
import { CouponInput } from "@/components/checkout/CouponInput";
import { useCurrencyStore } from "@/store/currency-store";

export interface QuoteDisplayItem {
  id: string;
  productId: string;
  name: string;
  slug: string;
  image?: string;
  price?: number;
  size: string;
  color: string;
  quantity: number;
  note?: string;
  isDbItem?: boolean;
}

interface QuoteListClientProps {
  initialDbItems: QuoteDisplayItem[];
  isLoggedIn: boolean;
  userEmail?: string;
  userName?: string;
  initialCoupon?: string | null;
}

const COMMON_SIZES = [
  "5×8 ft (150×240 cm)",
  "6×9 ft (180×270 cm)",
  "8×10 ft (240×300 cm)",
  "9×12 ft (270×360 cm)",
  "10×14 ft (300×420 cm)",
  "12×15 ft (360×450 cm)",
  "Custom Architectural Dimensions",
];

export default function QuoteListClient({
  initialDbItems,
  isLoggedIn,
  userEmail = "",
  userName = "",
  initialCoupon = null,
}: QuoteListClientProps) {
  const [items, setItems] = useState<QuoteDisplayItem[]>(initialDbItems);
  // Subscribe to currency + rates so every price on this page re-renders on top-bar currency change
  const activeCurrency = useCurrencyStore((s) => s.currency);
  useCurrencyStore((s) => s.rates);
  const formatConvertedPrice = useCurrencyStore((s) => s.formatConvertedPrice);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  // Coupon state
  const [appliedCoupon, setAppliedCoupon] = useState<{
    code: string;
    couponId: string;
    type: string;
    discountAmount: number;
    freeShipping: boolean;
    savingsFormatted: string;
  } | null>(null);

  // Form states
  const [fullName, setFullName] = useState(userName);
  const [email, setEmail] = useState(userEmail);
  const [phone, setPhone] = useState("");
  const [country, setCountry] = useState("");
  const [projectTimeline, setProjectTimeline] = useState("Standard (4–8 Weeks)");
  const [generalNotes, setGeneralNotes] = useState("");

  // Sync guest items and DB items
  useEffect(() => {
    const loadItems = () => {
      const guestItems = GuestStorage.getQuoteList();
      const combinedMap = new Map<string, QuoteDisplayItem>();

      // Add DB items
      initialDbItems.forEach((item) => {
        combinedMap.set(item.id, item);
      });

      // Merge guest items
      guestItems.forEach((gItem) => {
        if (!combinedMap.has(gItem.id)) {
          combinedMap.set(gItem.id, {
            id: gItem.id,
            productId: gItem.productId,
            name: gItem.name,
            slug: gItem.slug,
            image: gItem.image,
            price: gItem.price,
            size: gItem.size || "8×10 ft (240×300 cm)",
            color: gItem.color || "Studio Standard",
            quantity: gItem.quantity || 1,
            note: gItem.note || "",
            isDbItem: false,
          });
        }
      });

      setItems(Array.from(combinedMap.values()));
    };

    loadItems();
    window.addEventListener("knotiq_quote_updated", loadItems);
    return () => window.removeEventListener("knotiq_quote_updated", loadItems);
  }, [initialDbItems]);

  const handleUpdateQuantity = (item: QuoteDisplayItem, newQty: number) => {
    if (newQty < 1) return;
    setItems((prev) =>
      prev.map((i) => (i.id === item.id ? { ...i, quantity: newQty } : i))
    );
    GuestStorage.updateQuoteItem(item.id, { quantity: newQty });
  };

  const handleUpdateSize = (item: QuoteDisplayItem, newSize: string) => {
    setItems((prev) =>
      prev.map((i) => (i.id === item.id ? { ...i, size: newSize } : i))
    );
    GuestStorage.updateQuoteItem(item.id, { size: newSize });
  };

  const handleUpdateNote = (item: QuoteDisplayItem, newNote: string) => {
    setItems((prev) =>
      prev.map((i) => (i.id === item.id ? { ...i, note: newNote } : i))
    );
    GuestStorage.updateQuoteItem(item.id, { note: newNote });
  };

  const handleRemove = async (item: QuoteDisplayItem) => {
    setItems((prev) => prev.filter((i) => i.id !== item.id));
    GuestStorage.removeFromQuoteList(item.id);

    if (item.isDbItem && isLoggedIn) {
      try {
        await removeFromCartAction(item.id);
      } catch (err) {
        console.warn("Could not remove DB cart item:", err);
      }
    }
    toast.success(`Removed "${item.name}" from Quote List`);
  };

  const handleSubmitQuoteInquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) {
      toast.error("Your quote list is empty");
      return;
    }

    if (!fullName.trim() || !email.trim()) {
      toast.error("Please enter your name and email address");
      return;
    }

    setIsSubmitting(true);
    const refCode = `QN-${Math.floor(100000 + Math.random() * 900000)}`;

    const itemsSummary = items
      .map(
        (i, idx) =>
          `${idx + 1}. ${i.name} (Qty: ${i.quantity}, Size: ${i.size}, Color: ${i.color}${
            i.note ? `, Note: ${i.note}` : ""
          })`
      )
      .join("\n");

    const consolidatedMessage = `
[CONSOLIDATED BESPOKE QUOTE REQUEST - ${refCode}]
Client Name: ${fullName}
Email: ${email}
Phone: ${phone || "Not specified"}
Country: ${country || "Not specified"}
Project Timeline: ${projectTimeline}

SPECIFIED ITEMS (${items.length}):
${itemsSummary}

ADDITIONAL PROJECT NOTES:
${generalNotes || "None"}
    `.trim();

    const nameParts = fullName.trim().split(" ");
    const firstName = nameParts[0] || "Client";
    const lastName = nameParts.slice(1).join(" ") || "Inquiry";

    try {
      const res = await submitContactForm({
        firstName,
        lastName,
        email: email,
        phone: phone || "Not provided",
        inquiryType: "Consolidated Quote Request",
        city: country || "Dubai / International",
        state: "Commercial Desk",
        country: country || "International",
        message: consolidatedMessage,
      });

      if (res.success) {
        GuestStorage.clearQuoteList();
        setSubmittedRef(refCode);
        toast.success("Quote request submitted successfully!");
      } else {
        toast.error(res.message || "Failed to submit quote inquiry");
      }
    } catch {
      toast.error("Something went wrong. Please reach out to our WhatsApp concierge.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Success Confirmation Screen
  if (submittedRef) {
    return (
      <div className="max-w-3xl mx-auto py-12 px-5 sm:px-8">
        <div className="bg-white border border-stone-200 rounded-2xl p-8 md:p-12 shadow-sm text-center space-y-6">
          <div className="w-16 h-16 mx-auto rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700">
            <CheckCircle2 className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <span className="text-xs font-mono font-bold tracking-widest text-emerald-800 uppercase">
              Inquiry Reference: {submittedRef}
            </span>
            <h2 className="font-serif text-3xl md:text-4xl text-stone-900">
              Consolidated Quote Request Received
            </h2>
            <p className="text-stone-600 text-sm md:text-base max-w-lg mx-auto leading-relaxed">
              Thank you, <strong className="text-stone-900">{fullName}</strong>. Our senior weaving director and Dubai concierge team have received your {items.length} specified rug requirements.
            </p>
          </div>

          {/* What happens next 3-point timeline */}
          <div className="p-6 bg-stone-50 border border-stone-200 rounded-xl text-left space-y-4 max-w-lg mx-auto text-xs sm:text-sm text-stone-700">
            <h3 className="font-semibold text-stone-900 uppercase tracking-wider text-[11px]">
              What Happens Next:
            </h3>
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <span className="w-5 h-5 rounded-full bg-[#11142A] text-white flex items-center justify-center text-[10px] shrink-0 mt-0.5">
                  1
                </span>
                <span>
                  <strong>Atelier Review (Within 24 Hours):</strong> We analyze your sizes, yarn blends, and knot density specifications.
                </span>
              </div>
              <div className="flex items-start gap-3">
                <span className="w-5 h-5 rounded-full bg-[#11142A] text-white flex items-center justify-center text-[10px] shrink-0 mt-0.5">
                  2
                </span>
                <span>
                  <strong>Formal Proposal Delivery:</strong> You receive an itemized commercial quotation including shipping options for your destination (transit insurance quoted on request).
                </span>
              </div>
              <div className="flex items-start gap-3">
                <span className="w-5 h-5 rounded-full bg-[#11142A] text-white flex items-center justify-center text-[10px] shrink-0 mt-0.5">
                  3
                </span>
                <span>
                  <strong>CAD &amp; Strike Swatches:</strong> We generate digital 2D blueprints and send physical pompom swatches before loom warping begins.
                </span>
              </div>
            </div>
          </div>

          <div className="pt-4 flex flex-wrap items-center justify-center gap-4">
            <a
              href={`https://wa.me/971544829117?text=Hi%2C%20I%20just%20submitted%20Quote%20Request%20${submittedRef}%20for%20${items.length}%20rugs`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3.5 bg-[#25D366] text-white text-xs font-semibold rounded-sm hover:bg-[#1ebc59] transition shadow-xs"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Connect on WhatsApp with Reference</span>
            </a>

            <Link
              href="/rugs"
              className="inline-flex items-center gap-2 px-6 py-3.5 border border-stone-300 text-stone-800 text-xs font-semibold rounded-sm hover:bg-stone-50 transition"
            >
              <span>Explore More Designs</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Empty State
  if (items.length === 0) {
    return (
      <div className="max-w-4xl mx-auto py-12 px-5 sm:px-8 space-y-12">
        <div className="text-center bg-white border border-stone-200 rounded-2xl p-10 md:p-14 shadow-2xs space-y-6">
          <div className="w-20 h-20 mx-auto rounded-full bg-stone-100 flex items-center justify-center text-stone-400">
            <FileText className="w-10 h-10 stroke-[1.5]" />
          </div>

          <div className="space-y-2 max-w-md mx-auto">
            <h2 className="font-serif text-2xl md:text-3xl text-stone-900">
              Your Quote List is Empty
            </h2>
            <p className="text-sm text-stone-600 leading-relaxed">
              Knotiq Rugs operates on a Price on Request basis. Add rugs to your quote list as you browse, specify custom sizes, and submit a single consolidated inquiry.
            </p>
          </div>

          <div>
            <Link
              href="/rugs"
              className="inline-flex items-center gap-2 px-8 py-3.5 bg-[#11142A] text-white text-xs font-semibold tracking-wider uppercase rounded-sm hover:bg-neutral-800 transition"
            >
              <span>Browse Rug Collection</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 py-8 md:py-12 space-y-8">
      {/* Page Heading */}
      <div className="border-b border-stone-200 pb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-bold tracking-widest uppercase text-stone-400 block mb-1">
            Bespoke Procurement
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl text-stone-900">
            Your Quote List
          </h1>
          <p className="text-stone-500 text-sm mt-1">
            {items.length} {items.length === 1 ? "design" : "designs"} ready for consolidated artisan pricing
          </p>
        </div>

        <Link
          href="/rugs"
          className="text-xs font-semibold text-stone-700 hover:text-stone-900 underline flex items-center gap-1 self-start sm:self-auto"
        >
          <span>Continue Browsing Catalog</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Guest non-blocking banner */}
      {!isLoggedIn && (
        <div className="p-4 bg-amber-50 border border-amber-200/80 rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-amber-900">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-4 h-4 text-amber-700 shrink-0" />
            <span>
              Items are currently stored in this browser session. You can submit without an account, or sign in to save across devices.
            </span>
          </div>
          <Link
            href="/login?redirect=/cart"
            className="font-semibold underline underline-offset-2 hover:text-amber-950 shrink-0"
          >
            Sign in to sync &rarr;
          </Link>
        </div>
      )}

      {/* 2-Column Layout: Left items list, Right inquiry form */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Left Column: Items (7 cols) */}
        <div className="lg:col-span-7 space-y-5">
          {items.map((item) => {
            const imgUrl = item.image
              ? getOptimizedImageUrl(item.image, { width: 300, height: 375, crop: "fill" })
              : "/coming-soon.jpg";

            return (
              <div
                key={item.id}
                className="bg-white border border-stone-200 rounded-sm p-4 sm:p-5 flex flex-col sm:flex-row gap-5 shadow-2xs"
              >
                {/* Thumbnail */}
                <div className="relative aspect-4/5 w-24 sm:w-28 bg-stone-100 rounded-xs overflow-hidden shrink-0">
                  <Image
                    src={imgUrl}
                    alt={item.name}
                    fill
                    sizes="120px"
                    className="object-cover"
                  />
                </div>

                {/* Item Details & Customizers */}
                <div className="flex-1 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <Link
                        href={`/product/${item.slug}`}
                        className="font-serif text-lg text-stone-900 hover:underline block leading-tight"
                      >
                        {item.name}
                      </Link>
                      <span className="text-xs text-amber-800 font-medium mt-0.5 block">
                        {item.price && item.price > 0
                          ? `${formatConvertedPrice(Number(item.price))} each · Direct Checkout Ready`
                          : "Price on Request · Handmade"}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleRemove(item)}
                      className="p-1 text-stone-400 hover:text-red-600 transition"
                      title="Remove from quote list"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Size Selector */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div>
                      <label className="text-[10px] font-mono uppercase text-stone-400 block mb-1">
                        Dimensions
                      </label>
                      <select
                        value={item.size}
                        onChange={(e) => handleUpdateSize(item, e.target.value)}
                        className="w-full p-2 bg-stone-50 border border-stone-200 rounded-xs text-stone-800 text-xs focus:ring-1 focus:ring-stone-900"
                      >
                        {COMMON_SIZES.map((sz) => (
                          <option key={sz} value={sz}>
                            {sz}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Quantity Selector */}
                    <div>
                      <label className="text-[10px] font-mono uppercase text-stone-400 block mb-1">
                        Quantity
                      </label>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleUpdateQuantity(item, item.quantity - 1)}
                          disabled={item.quantity <= 1}
                          className="w-8 h-8 rounded-xs border border-stone-200 bg-stone-50 flex items-center justify-center text-stone-600 hover:bg-stone-100 disabled:opacity-40"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-8 text-center font-mono font-medium text-xs text-stone-900">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleUpdateQuantity(item, item.quantity + 1)}
                          className="w-8 h-8 rounded-xs border border-stone-200 bg-stone-50 flex items-center justify-center text-stone-600 hover:bg-stone-100"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Item Specific Note */}
                  <div>
                    <label className="text-[10px] font-mono uppercase text-stone-400 block mb-1">
                      Custom Note / Colorway Request
                    </label>
                    <input
                      type="text"
                      value={item.note || ""}
                      onChange={(e) => handleUpdateNote(item, e.target.value)}
                      placeholder="e.g. Inquire with silk blend, match Pantone 19-3911, or request runner proportion"
                      className="w-full px-2.5 py-1.5 bg-stone-50 border border-stone-200 rounded-xs text-xs text-stone-800 placeholder-stone-400 focus:outline-hidden focus:ring-1 focus:ring-stone-900"
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Right Column: Consolidated Inquiry Form (5 cols) */}
        <div className="lg:col-span-5 space-y-6 sticky top-28">
          {/* Instant Checkout Order Summary (for ready priced items) */}
          {(() => {
            const pricedItems = items.filter((i) => (i.price ?? 0) > 0);
            const pricedSubtotal = pricedItems.reduce((acc, curr) => acc + (curr.price || 0) * (curr.quantity || 1), 0);
            const effectiveDiscount = appliedCoupon ? appliedCoupon.discountAmount : 0;
            const effectivePricedTotal = Math.max(0, pricedSubtotal - effectiveDiscount);

            if (pricedItems.length === 0) return null;

            return (
              <div className="bg-white border border-stone-200 rounded-xl p-6 space-y-4 shadow-sm">
                <div className="flex items-center justify-between pb-2 border-b border-stone-100">
                  <div>
                    <span className="text-[10px] font-mono uppercase tracking-widest text-amber-700 block mb-0.5">
                      Direct Purchase Ready
                    </span>
                    <h3 className="font-serif text-xl text-stone-900">Instant Checkout</h3>
                  </div>
                  <span className="text-xs bg-stone-100 text-stone-700 px-2.5 py-1 rounded-full font-mono font-medium">
                    {pricedItems.length} {pricedItems.length === 1 ? "Rug" : "Rugs"}
                  </span>
                </div>

                {/* Coupon Field with Inline Success/Failure and Removable Chip */}
                <div className="pt-1">
                  <CouponInput
                    lines={pricedItems.map((item) => ({
                      id: item.id,
                      productId: item.productId,
                      title: item.name,
                      quantity: item.quantity,
                      unitPrice: item.price || 0,
                    }))}
                    currency="INR"
                    destinationCountry="IN"
                    initialCode={initialCoupon}
                    appliedCode={appliedCoupon?.code}
                    appliedDiscountFormatted={appliedCoupon ? formatConvertedPrice(appliedCoupon.discountAmount) : null}
                    onApplyCoupon={(appliedCode, info) => {
                      setAppliedCoupon({
                        code: appliedCode,
                        couponId: info.couponId,
                        type: info.type,
                        discountAmount: info.discountAmount,
                        freeShipping: info.freeShipping,
                        savingsFormatted: info.savingsFormatted,
                      });
                    }}
                    onRemoveCoupon={() => {
                      setAppliedCoupon(null);
                    }}
                  />
                </div>

                <div className="space-y-1.5 pt-2 border-t border-stone-100 text-xs">
                  <div className="flex justify-between text-stone-600">
                    <span>Subtotal</span>
                    <span>{formatConvertedPrice(pricedSubtotal)}</span>
                  </div>
                  {effectiveDiscount > 0 && (
                    <div className="flex justify-between text-emerald-700 font-medium">
                      <span>Coupon Discount ({appliedCoupon?.code})</span>
                      <span>-{formatConvertedPrice(effectiveDiscount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-stone-600">
                    <span>Shipping</span>
                    <span>Calculated at checkout</span>
                  </div>
                  <p className="text-[11px] text-stone-500 leading-snug">
                    Import duties and taxes are payable by the recipient on delivery (DAP) unless otherwise agreed.
                    Final amount is confirmed at checkout in {activeCurrency}.
                  </p>
                  <div className="flex justify-between text-base font-semibold text-stone-900 pt-2 border-t border-stone-100">
                    <span>Total</span>
                    <span>{formatConvertedPrice(effectivePricedTotal)}</span>
                  </div>
                </div>

                <Link
                  href={`/checkout${appliedCoupon ? `?coupon=${encodeURIComponent(appliedCoupon.code)}` : initialCoupon ? `?coupon=${encodeURIComponent(initialCoupon)}` : ""}`}
                  className="w-full py-3.5 bg-stone-900 hover:bg-stone-800 text-white font-medium text-xs tracking-wider uppercase rounded-lg transition flex items-center justify-center gap-2"
                >
                  <span>Proceed to Checkout</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            );
          })()}

          <div className="bg-white border border-stone-200 rounded-xl p-6 sm:p-8 space-y-6 shadow-sm">
            <div>
              <span className="text-[10px] font-mono uppercase tracking-widest text-amber-700 block mb-1">
                Direct Atelier Submission
              </span>
              <h2 className="font-serif text-2xl text-stone-900">
                Request Consolidated Quote
              </h2>
              <p className="text-xs text-stone-500 mt-1 leading-relaxed">
                Submit your details to receive an itemized commercial proposal, thread counts, and freight timelines for all {items.length} items.
              </p>
            </div>

          <form onSubmit={handleSubmitQuoteInquiry} className="space-y-4">
            <div>
              <label className="text-xs font-medium text-stone-700 block mb-1">
                Your Full Name <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Sarah Jenkins"
                  className="w-full pl-9 pr-3 py-2.5 bg-stone-50 border border-stone-200 rounded-xs text-xs text-stone-900 focus:outline-hidden focus:ring-1 focus:ring-stone-900"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-medium text-stone-700 block mb-1">
                Email Address <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g. sarah@studio.com"
                  className="w-full pl-9 pr-3 py-2.5 bg-stone-50 border border-stone-200 rounded-xs text-xs text-stone-900 focus:outline-hidden focus:ring-1 focus:ring-stone-900"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-stone-700 block mb-1">
                  Phone / WhatsApp
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+971 50 123 4567"
                    className="w-full pl-9 pr-3 py-2.5 bg-stone-50 border border-stone-200 rounded-xs text-xs text-stone-900 focus:outline-hidden focus:ring-1 focus:ring-stone-900"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-medium text-stone-700 block mb-1">
                  Destination Country
                </label>
                <div className="relative">
                  <Globe className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    placeholder="e.g. UAE, USA, UK"
                    className="w-full pl-9 pr-3 py-2.5 bg-stone-50 border border-stone-200 rounded-xs text-xs text-stone-900 focus:outline-hidden focus:ring-1 focus:ring-stone-900"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="text-xs font-medium text-stone-700 block mb-1">
                Target Project Timeline
              </label>
              <select
                value={projectTimeline}
                onChange={(e) => setProjectTimeline(e.target.value)}
                className="w-full p-2.5 bg-stone-50 border border-stone-200 rounded-xs text-xs text-stone-900 focus:outline-hidden focus:ring-1 focus:ring-stone-900"
              >
                <option value="Standard (4–8 Weeks)">Standard Artisan Timeline (4–8 Weeks)</option>
                <option value="Expedited Commercial (3–4 Weeks)">Expedited Commercial (3–4 Weeks)</option>
                <option value="Planning / Future Project (8+ Weeks)">Planning / Future Project (8+ Weeks)</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-medium text-stone-700 block mb-1">
                Overall Project Brief &amp; Notes
              </label>
              <textarea
                rows={3}
                value={generalNotes}
                onChange={(e) => setGeneralNotes(e.target.value)}
                placeholder="Include room usage, client type (residential or hospitality), or questions..."
                className="w-full p-2.5 bg-stone-50 border border-stone-200 rounded-xs text-xs text-stone-900 placeholder-stone-400 focus:outline-hidden focus:ring-1 focus:ring-stone-900 resize-none"
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3.5 bg-[#11142A] text-white font-medium text-xs tracking-wider uppercase rounded-xs hover:bg-neutral-800 transition flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer shadow-sm"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Submitting Inquiry...</span>
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  <span>Submit Quote Request ({items.length} Rugs)</span>
                </>
              )}
            </button>
          </form>

          <div className="pt-2 border-t border-stone-100 flex items-center justify-between text-[11px] text-stone-400">
            <span>Direct from Bhadohi Atelier</span>
            <span>No Obligation Proposal</span>
          </div>
        </div>
      </div>
    </div>
  </div>
  );
}
