"use client";

import React, { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Eye,
  ShieldCheck,
  CreditCard,
  Loader2,
  CheckCircle2,
  ArrowRight,
  ChevronDown,
  Info,
  ExternalLink,
  Copy,
} from "lucide-react";
import { useCurrencyStore } from "@/store/currency-store";
import { convertUsdToCurrency, formatMoney } from "@/lib/currency/fx";
import { toast } from "sonner";
import { loadStripe } from "@stripe/stripe-js";
import { Elements, PaymentElement, useStripe, useElements } from "@stripe/react-stripe-js";
import { ROOM_PREVIEW_CONSENT_TEXT, getVirtualServiceBillingDetails } from "@/lib/room-preview/constants";

interface SeeInRoomModalProps {
  isOpen: boolean;
  onClose: () => void;
  productId?: string;
  productSlug?: string;
  productName: string;
  productImage?: string;
  selectedSize?: string;
  availableSizes?: string[];
  phone?: string;
}

export default function SeeInRoomModal({
  isOpen,
  onClose,
  productId,
  productSlug,
  productName,
  productImage,
  selectedSize: initialSize,
  availableSizes = ["5 x 8 ft (150 x 240 cm)", "6 x 9 ft (180 x 270 cm)", "8 x 10 ft (240 x 300 cm)", "9 x 12 ft (270 x 360 cm)", "Custom Size"],
}: SeeInRoomModalProps) {
  const router = useRouter();
  const currency = useCurrencyStore((state) => state.currency);
  const rates = useCurrencyStore((state) => state.rates);
  const previewPrice = convertUsdToCurrency(2.0, currency, rates);
  const formattedPreviewPrice = formatMoney(previewPrice, currency);

  // Form State
  const [size, setSize] = useState<string>(initialSize || availableSizes[0] || "Standard Size");
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [note, setNote] = useState("");
  const [consent, setConsent] = useState(false);
  const [paymentProvider, setPaymentProvider] = useState<"stripe" | "razorpay">("stripe");
  const [showHowItWorks, setShowHowItWorks] = useState(false);

  // Payment Phase State
  const [isCreating, setIsCreating] = useState(false);
  const [stripeData, setStripeData] = useState<{
    clientSecret: string;
    publishableKey: string;
    publicId: string;
    accessToken: string;
    paymentLinkUrl?: string | null;
    amount?: number;
    currency?: string;
    formattedAmount?: string;
  } | null>(null);

  const resetForm = () => {
    setIsCreating(false);
    setStripeData(null);
  };

  const handleModalClose = () => {
    resetForm();
    onClose();
  };

  const handleStartPayment = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email || !email.includes("@")) {
      toast.error("Please enter a valid email address");
      return;
    }
    if (!consent) {
      toast.error("Please agree to send your room photo on WhatsApp to proceed");
      return;
    }

    setIsCreating(true);

    try {
      const res = await fetch("/api/room-preview/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId,
          productSlug,
          productName,
          productImage,
          selectedSize: size,
          customerEmail: email,
          customerName: name,
          customerNote: note,
          consentAccepted: true,
          paymentProvider,
          currency: paymentProvider === "razorpay" ? "INR" : currency,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to initialize payment");
      }

      if (paymentProvider === "stripe") {
        if (!data.clientSecret || !data.publishableKey) {
          throw new Error("Stripe checkout could not be initialized");
        }
        setStripeData({
          clientSecret: data.clientSecret,
          publishableKey: data.publishableKey,
          publicId: data.publicId,
          accessToken: data.accessToken,
          paymentLinkUrl: data.paymentLinkUrl || null,
          amount: data.amount,
          currency: data.currency || currency,
          formattedAmount: data.formattedAmount || formattedPreviewPrice,
        });
      } else if (paymentProvider === "razorpay") {
        // Handle Razorpay checkout
        const options = {
          key: data.publishableKey,
          amount: data.amount * 100,
          currency: "INR",
          name: "Knotiq Rugs",
          description: `Room Preview ($2) - ${data.publicId}`,
          order_id: data.razorpayOrderId,
          handler: function () {
            toast.success("Payment received! Redirecting to WhatsApp instructions...");
            router.push(`/room-preview/${data.publicId}?token=${data.accessToken}`);
            handleModalClose();
          },
          prefill: {
            name: name || undefined,
            email: email,
          },
          theme: {
            color: "#1B2A41",
          },
          modal: {
            ondismiss: function () {
              setIsCreating(false);
              toast.info("Payment cancelled");
            },
          },
        };

        const RazorpayWindow = (window as unknown as { Razorpay?: new (opts: typeof options) => { open: () => void } }).Razorpay;
        if (!RazorpayWindow) {
          const script = document.createElement("script");
          script.src = "https://checkout.razorpay.com/v1/checkout.js";
          script.onload = () => {
            const rzp = new (window as unknown as { Razorpay: new (opts: typeof options) => { open: () => void } }).Razorpay(options);
            rzp.open();
          };
          document.body.appendChild(script);
        } else {
          const rzp = new RazorpayWindow(options);
          rzp.open();
        }
      }
    } catch (err: unknown) {
      const error = err as Error;
      console.error("Room Preview Checkout Error:", error);
      toast.error(error.message || "Failed to start checkout. Please try again.");
      setIsCreating(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleModalClose}>
      <DialogContent className="max-w-lg bg-bg sm:bg-surface-raised text-ink border border-line p-5 sm:p-7 rounded-lg shadow-xl max-h-[92vh] overflow-y-auto">
        <DialogHeader className="text-left space-y-1.5">
          <div className="flex items-center gap-1.5 text-[11px] font-sans font-medium uppercase tracking-wider text-ink-muted">
            <Eye className="w-3.5 h-3.5 text-accent-gold stroke-[1.5]" aria-hidden="true" />
            <span>Room Preview Service</span>
          </div>

          <DialogTitle className="text-xl sm:text-2xl font-serif font-normal sm:font-medium text-ink tracking-tight">
            See This Rug in Your Room
          </DialogTitle>

          <DialogDescription className="text-xs text-ink-muted leading-relaxed">
            Pay {formattedPreviewPrice}, then send your room photo on WhatsApp. Our interior team visualises this rug in your space and sends back your preview within 1 hour (9 AM–12 AM GST).
          </DialogDescription>
        </DialogHeader>

        {/* Selected Rug Snippet */}
        <div className="flex items-center justify-between p-3 bg-surface border border-line rounded-xs my-2">
          <div className="flex items-center gap-3 min-w-0">
            {productImage && (
              <div className="relative w-12 h-12 rounded-xs overflow-hidden shrink-0 border border-line bg-surface-raised">
                <Image src={productImage} alt={productName} fill className="object-cover" sizes="48px" />
              </div>
            )}
            <div className="min-w-0">
              <h4 className="text-xs font-semibold text-ink truncate">{productName}</h4>
              <p className="text-[11px] text-ink-muted mt-0.5">
                Selected Size: <span className="font-medium text-ink">{size}</span>
              </p>
            </div>
          </div>
          <span className="text-xs font-mono font-medium text-ink shrink-0 ms-2">
            {formattedPreviewPrice}
          </span>
        </div>

        {/* Expandable "How it Works" & Photo Tips Accordion */}
        <div className="border border-line rounded-xs bg-surface/50 overflow-hidden my-2">
          <button
            type="button"
            onClick={() => setShowHowItWorks(!showHowItWorks)}
            className="w-full px-3.5 py-2.5 flex items-center justify-between text-xs font-sans font-medium text-ink hover:bg-surface transition-colors"
          >
            <span className="flex items-center gap-1.5">
              <Info className="w-3.5 h-3.5 text-accent-gold" />
              How it works &amp; photo tips
            </span>
            <ChevronDown
              className={`w-3.5 h-3.5 text-ink-muted transition-transform duration-200 ${
                showHowItWorks ? "rotate-180" : ""
              }`}
            />
          </button>

          {showHowItWorks && (
            <div className="px-3.5 pb-3.5 pt-1 space-y-3 text-xs text-ink-muted border-t border-line/60">
              {/* 3 Steps */}
              <div className="space-y-1.5">
                <p className="font-medium text-ink text-[11px] uppercase tracking-wider">3 Simple Steps:</p>
                <div className="grid grid-cols-1 gap-1 text-[11px]">
                  <p><span className="font-semibold text-ink">1.</span> Pay {formattedPreviewPrice} securely below to reserve your preview request.</p>
                  <p><span className="font-semibold text-ink">2.</span> Tap the WhatsApp link to open a chat with Request ID prefilled.</p>
                  <p><span className="font-semibold text-ink">3.</span> Send your room photo in WhatsApp. Our team sends your preview within 1 hour.</p>
                </div>
              </div>

              {/* Photo Tips */}
              <div className="space-y-1 bg-surface-raised p-2.5 rounded-xs border border-line text-[11px]">
                <p className="font-medium text-ink">Tips for a Great Room Preview:</p>
                <ul className="list-disc list-inside space-y-0.5 text-ink-muted">
                  <li>Wide angle capture showing the floor and existing furniture</li>
                  <li>Good daylight or clear ambient room lighting</li>
                  <li>Clear floor space where the rug will lay</li>
                </ul>
              </div>

              {/* FAQ */}
              <div className="space-y-1 text-[11px]">
                <p><strong className="text-ink">Is my photo uploaded to the website?</strong> No. Photos are sent only via WhatsApp.</p>
                <p><strong className="text-ink">What if I send the photo later?</strong> Your Request ID remains valid for 7 days.</p>
                <p><strong className="text-ink">Refund Policy:</strong> If our interior team cannot create a preview from your room photo, your {formattedPreviewPrice} is refunded.</p>
              </div>
            </div>
          )}
        </div>

        {/* Stripe Checkout & Direct Payment Link when initiated */}
        {stripeData ? (
          <div className="space-y-4 my-2">
            {stripeData.paymentLinkUrl && (
              <div className="p-4 bg-surface-raised border border-accent-gold/50 rounded-xs space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-ink flex items-center gap-1.5">
                    <ExternalLink className="w-3.5 h-3.5 text-accent-gold" />
                    Instant Payment Link (All Currencies)
                  </span>
                  <span className="text-xs font-mono font-bold text-accent-navy">
                    {stripeData.formattedAmount || formattedPreviewPrice}
                  </span>
                </div>
                <p className="text-[11px] text-ink-muted leading-relaxed">
                  Pay in your local currency ({stripeData.currency || currency}) using Apple Pay, Google Pay, or Card via Stripe&apos;s hosted payment page:
                </p>
                <div className="flex gap-2">
                  <a
                    href={stripeData.paymentLinkUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 h-10 bg-accent-navy hover:bg-accent-navy-hover text-white text-xs font-medium uppercase tracking-wider rounded-xs flex items-center justify-center gap-1.5 transition-colors shadow-xs"
                  >
                    <span>Open Payment Link</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      if (stripeData.paymentLinkUrl) {
                        navigator.clipboard.writeText(stripeData.paymentLinkUrl);
                        toast.success("Payment link copied to clipboard!");
                      }
                    }}
                    className="px-3.5 h-10 border border-line bg-surface hover:bg-surface-raised text-ink text-xs font-medium rounded-xs flex items-center justify-center transition-colors cursor-pointer"
                    title="Copy Payment Link"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}

            <div className="relative flex py-1 items-center">
              <div className="flex-grow border-t border-line"></div>
              <span className="flex-shrink mx-3 text-[11px] text-ink-muted uppercase tracking-wider">
                or pay directly with card below
              </span>
              <div className="flex-grow border-t border-line"></div>
            </div>

            <Elements
              stripe={loadStripe(stripeData.publishableKey)}
              options={{
                clientSecret: stripeData.clientSecret,
                appearance: {
                  theme: "stripe",
                  variables: {
                    colorPrimary: "#1B2A41",
                    colorBackground: "#FAF7F2",
                    colorText: "#1F1B16",
                    colorDanger: "#9E2A2B",
                    fontFamily: "Inter, sans-serif",
                    borderRadius: "4px",
                  },
                },
              }}
            >
              <StripeRoomPreviewForm
                publicId={stripeData.publicId}
                accessToken={stripeData.accessToken}
                formattedAmount={stripeData.formattedAmount || formattedPreviewPrice}
                currency={stripeData.currency || currency}
                customerName={name}
                customerEmail={email}
                onSuccess={() => {
                  toast.success("Payment received! Redirecting to WhatsApp instructions...");
                  router.push(`/room-preview/${stripeData.publicId}?token=${stripeData.accessToken}`);
                  handleModalClose();
                }}
              />
            </Elements>
          </div>
        ) : (
          /* Initial Details & Consent Form */
          <form onSubmit={handleStartPayment} className="space-y-3.5 my-2">
            {/* Size Dropdown */}
            <div className="space-y-1">
              <label htmlFor="preview-size-select" className="text-xs font-sans font-medium text-ink">
                Rug Dimensions
              </label>
              <Select value={size} onValueChange={setSize}>
                <SelectTrigger id="preview-size-select" className="w-full bg-surface border-line text-ink rounded-xs h-10 text-xs focus:ring-1 focus:ring-accent-navy">
                  <SelectValue placeholder="Choose size" />
                </SelectTrigger>
                <SelectContent className="bg-surface-raised border-line text-ink text-xs">
                  {availableSizes.map((s) => (
                    <SelectItem key={s} value={s}>
                      {s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Email (Required) */}
            <div className="space-y-1">
              <label htmlFor="preview-email" className="text-xs font-sans font-medium text-ink">
                Email Address <span className="text-accent-terracotta">*</span>
              </label>
              <Input
                id="preview-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your.email@example.com"
                className="bg-surface border-line text-ink rounded-xs h-10 text-xs placeholder:text-ink-muted focus:ring-1 focus:ring-accent-navy"
              />
              <p className="text-[11px] text-ink-muted">
                Your payment receipt and preview backup link will be delivered here.
              </p>
            </div>

            {/* Name (Optional) */}
            <div className="space-y-1">
              <label htmlFor="preview-name" className="text-xs font-sans font-medium text-ink">
                Your Name <span className="text-ink-muted font-normal">(Optional)</span>
              </label>
              <Input
                id="preview-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Sarah Jenkins"
                className="bg-surface border-line text-ink rounded-xs h-10 text-xs placeholder:text-ink-muted focus:ring-1 focus:ring-accent-navy"
              />
            </div>

            {/* Special Notes (Optional) */}
            <div className="space-y-1">
              <label htmlFor="preview-notes" className="text-xs font-sans font-medium text-ink">
                Room or Placement Notes <span className="text-ink-muted font-normal">(Optional)</span>
              </label>
              <Textarea
                id="preview-notes"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="e.g. Under dining table, natural oak flooring, morning sunlight..."
                className="bg-surface border-line text-ink rounded-xs text-xs min-h-[56px] placeholder:text-ink-muted focus:ring-1 focus:ring-accent-navy"
              />
            </div>

            {/* Payment Method Selector */}
            <div className="space-y-1.5 pt-0.5">
              <label className="text-xs font-sans font-medium text-ink">Payment Method</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setPaymentProvider("stripe")}
                  className={`p-2.5 rounded-xs border text-left flex flex-col justify-between transition-colors cursor-pointer ${
                    paymentProvider === "stripe"
                      ? "border-accent-navy bg-surface-raised ring-1 ring-accent-navy text-ink"
                      : "border-line bg-surface text-ink-muted hover:border-line-strong hover:text-ink"
                  }`}
                >
                  <span className="text-xs font-semibold flex items-center gap-1.5 text-ink">
                    <CreditCard className="w-3.5 h-3.5 text-accent-navy" /> Cards / Apple Pay
                  </span>
                  <span className="text-[11px] font-mono text-ink-muted mt-1">{formattedPreviewPrice}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentProvider("razorpay")}
                  className={`p-2.5 rounded-xs border text-left flex flex-col justify-between transition-colors cursor-pointer ${
                    paymentProvider === "razorpay"
                      ? "border-accent-navy bg-surface-raised ring-1 ring-accent-navy text-ink"
                      : "border-line bg-surface text-ink-muted hover:border-line-strong hover:text-ink"
                  }`}
                >
                  <span className="text-xs font-semibold flex items-center gap-1.5 text-ink">
                    UPI / NetBanking
                  </span>
                  <span className="text-[11px] font-mono text-ink-muted mt-1">₹175.00 INR</span>
                </button>
              </div>
            </div>

            {/* Consent Checkbox */}
            <div className="flex items-start gap-2.5 pt-1.5">
              <Checkbox
                id="preview-consent"
                checked={consent}
                onCheckedChange={(checked) => setConsent(Boolean(checked))}
                className="mt-0.5 border-line-strong data-[state=checked]:bg-accent-navy data-[state=checked]:border-accent-navy"
              />
              <label htmlFor="preview-consent" className="text-[11px] text-ink-muted leading-snug cursor-pointer select-none">
                {ROOM_PREVIEW_CONSENT_TEXT}{" "}
                <Link href="/privacy" target="_blank" className="underline text-ink hover:text-accent-terracotta">
                  Privacy Policy
                </Link>
                .
              </label>
            </div>

            {/* Price Summary Row */}
            <div className="flex items-center justify-between text-xs text-ink-muted pt-2 border-t border-line">
              <span>Room Preview Service</span>
              <span className="font-mono font-semibold text-ink">
                {paymentProvider === "razorpay" ? "₹175.00 INR" : formattedPreviewPrice}
              </span>
            </div>

            {/* Submit Button (Sticky Bottom on Mobile) */}
            <button
              type="submit"
              disabled={isCreating}
              className="w-full h-11 bg-accent-navy hover:bg-accent-navy-hover text-white font-sans text-xs uppercase tracking-wider font-medium rounded-xs flex items-center justify-center gap-2 transition-colors shadow-xs active:scale-[0.99] cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-navy focus-visible:ring-offset-2"
            >
              {isCreating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Redirecting to secure payment…</span>
                </>
              ) : (
                <>
                  <span>Pay $2 &amp; Unlock WhatsApp Link</span>
                  <ArrowRight className="w-3.5 h-3.5 stroke-[2]" />
                </>
              )}
            </button>

            {/* Security Assurance */}
            <div className="flex items-center justify-center gap-1.5 text-[11px] text-ink-muted pt-0.5">
              <ShieldCheck className="w-3.5 h-3.5 text-success" />
              <span>No website photo upload required · Direct WhatsApp concierge</span>
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}

/**
 * Embedded Stripe Payment Element Component
 */
function StripeRoomPreviewForm({
  publicId,
  accessToken,
  formattedAmount,
  currency = "USD",
  customerName,
  customerEmail,
  onSuccess,
}: {
  publicId: string;
  accessToken: string;
  formattedAmount?: string;
  currency?: string;
  customerName?: string;
  customerEmail?: string;
  onSuccess: () => void;
}) {
  const stripe = useStripe();
  const elements = useElements();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stripe || !elements) return;

    setIsSubmitting(true);

    const virtualBilling = getVirtualServiceBillingDetails(currency, customerName, customerEmail);

    const { error, paymentIntent } = await stripe.confirmPayment({
      elements,
      confirmParams: {
        return_url: `${window.location.origin}/room-preview/${publicId}?token=${accessToken}`,
        payment_method_data: {
          billing_details: virtualBilling,
        },
      },
      redirect: "if_required",
    });

    if (error) {
      toast.error(error.message || "Payment failed");
      setIsSubmitting(false);
    } else if (paymentIntent && paymentIntent.status === "succeeded") {
      try {
        await fetch("/api/room-preview/confirm", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            publicId,
            accessToken,
            paymentIntentId: paymentIntent.id,
          }),
        });
      } catch (confirmErr) {
        console.warn("Room preview direct confirm error:", confirmErr);
      }
      setIsSubmitting(false);
      onSuccess();
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <PaymentElement
        options={{
          layout: "tabs",
          fields: {
            billingDetails: {
              address: "never",
            },
          },
        }}
      />
      <button
        type="submit"
        disabled={!stripe || isSubmitting}
        className="w-full h-11 bg-accent-navy hover:bg-accent-navy-hover text-white font-sans text-xs uppercase tracking-wider font-medium rounded-xs flex items-center justify-center gap-2 shadow-xs cursor-pointer disabled:opacity-60 transition-colors"
      >
        {isSubmitting ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Processing {formattedAmount || "$2.00"} Payment...</span>
          </>
        ) : (
          <>
            <span>Complete {formattedAmount || "$2.00"} Payment</span>
            <CheckCircle2 className="w-4 h-4" />
          </>
        )}
      </button>
    </form>
  );
}
