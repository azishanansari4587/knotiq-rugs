"use client";

import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Check,
  Loader2,
  Sparkles,
  Truck,
  ShieldCheck,
  ArrowRight,
  ArrowLeft,
  CreditCard,
  CheckCircle2,
} from "lucide-react";
import { loadStripe } from "@stripe/stripe-js";
import { Elements, PaymentElement, useStripe, useElements } from "@stripe/react-stripe-js";
import { toast } from "sonner";
import { useLocale } from "@/lib/i18n/context";
import { useCurrencyStore } from "@/store/currency-store";
import { convertUsdToCurrency, formatMoney } from "@/lib/currency/fx";

export const SWATCH_PRICE_USD = 45.0;

interface OrderSwatchModalProps {
  isOpen: boolean;
  onClose: () => void;
  product: {
    id: string;
    name: string;
    category?: { name: string };
    specs?: { name: string; value: string }[];
  };
  selectedColor?: string | null;
}

interface StripeData {
  clientSecret: string;
  publishableKey: string;
  inquiryId: string;
  amount: number;
  currency: string;
  formattedAmount: string;
}

/**
 * Embedded Stripe Payment Component for $45 Swatch Order
 */
function StripeSwatchPaymentForm({
  inquiryId,
  amount,
  currency,
  formattedAmount,
  onSuccess,
  onBack,
  isAr,
}: {
  inquiryId: string;
  amount: number;
  currency: string;
  formattedAmount: string;
  onSuccess: () => void;
  onBack: () => void;
  isAr: boolean;
}) {
  const stripe = useStripe();
  const elements = useElements();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stripe || !elements) return;

    setIsSubmitting(true);

    try {
      const { error, paymentIntent } = await stripe.confirmPayment({
        elements,
        confirmParams: {
          return_url: `${window.location.origin}/contact?swatchPaid=${inquiryId}`,
        },
        redirect: "if_required",
      });

      if (error) {
        toast.error(error.message || "Payment failed");
        setIsSubmitting(false);
      } else if (paymentIntent && paymentIntent.status === "succeeded") {
        // Confirm with server to update inquiry status to PAID
        try {
          await fetch("/api/swatch/confirm", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              inquiryId,
              paymentIntentId: paymentIntent.id,
            }),
          });
        } catch (confirmErr) {
          console.warn("Could not reach confirm endpoint immediately, webhook will handle:", confirmErr);
        }

        toast.success(isAr ? "تم استلام دفعة 45$ بنجاح!" : "Payment of $45.00 USD confirmed!");
        onSuccess();
      }
    } catch (err: unknown) {
      console.error("Stripe confirmPayment error:", err);
      toast.error((err as Error).message || "Payment failed");
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="p-3.5 bg-surface border border-line rounded-xs flex items-center justify-between text-xs">
        <span className="flex items-center gap-1.5 font-medium text-ink">
          <CreditCard className="w-4 h-4 text-accent-navy" />
          {isAr ? "دفع آمن ومشفر عبر Stripe" : "Encrypted Checkout via Stripe"}
        </span>
        <span className="font-mono font-bold text-sm text-ink">
          {formattedAmount || `${amount.toFixed(2)} ${currency}`}
        </span>
      </div>

      <div className="p-3 bg-surface border border-line rounded-xs">
        <PaymentElement />
      </div>

      <div className="flex items-center justify-between gap-3 pt-2">
        <button
          type="button"
          onClick={onBack}
          disabled={isSubmitting}
          className="px-4 py-2.5 rounded-xs border border-line text-xs font-medium text-ink hover:bg-surface transition-colors cursor-pointer disabled:opacity-50 inline-flex items-center gap-1.5"
        >
          <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-180" />
          <span>{isAr ? "تعديل البيانات" : "Back to Details"}</span>
        </button>

        <button
          type="submit"
          disabled={!stripe || isSubmitting}
          className="flex-1 py-3 px-6 bg-accent-navy hover:bg-accent-navy-hover text-surface-raised font-sans text-xs uppercase tracking-wider font-medium rounded-xs flex items-center justify-center gap-2 shadow-xs cursor-pointer disabled:opacity-60 transition-colors"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>{isAr ? "جاري معالجة الدفع..." : `Processing ${formattedAmount} Payment...`}</span>
            </>
          ) : (
            <>
              <span>{isAr ? `إتمام الدفع (${formattedAmount}) عبر Stripe` : `Complete ${formattedAmount} Payment`}</span>
              <CheckCircle2 className="w-4 h-4" />
            </>
          )}
        </button>
      </div>
    </form>
  );
}

export default function OrderSwatchModal({
  isOpen,
  onClose,
  product,
  selectedColor,
}: OrderSwatchModalProps) {
  const locale = useLocale();
  const isAr = locale === "ar";
  const currency = useCurrencyStore((state) => state.currency);
  const rates = useCurrencyStore((state) => state.rates);
  const convertedPrice = convertUsdToCurrency(SWATCH_PRICE_USD, currency, rates);
  const formattedPrice = formatMoney(convertedPrice, currency);

  // Form State
  const [clientName, setClientName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [country, setCountry] = useState("United States");
  const [notes, setNotes] = useState("");

  // Flow State
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [stripeData, setStripeData] = useState<StripeData | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);

  const colorway = selectedColor || "As Pictured / Natural";

  const handleStartPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMessage("");

    try {
      const res = await fetch("/api/swatch/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: product.id,
          productName: product.name,
          color: colorway,
          clientName,
          email,
          phone,
          address,
          city,
          state,
          postalCode,
          country,
          notes,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to start swatch checkout");
      }

      setStripeData({
        clientSecret: data.clientSecret,
        publishableKey: data.publishableKey,
        inquiryId: data.inquiryId,
        amount: data.amount || SWATCH_PRICE_USD,
        currency: data.currency || "USD",
        formattedAmount: data.formattedAmount || "$45.00",
      });
    } catch (err: unknown) {
      console.error("Swatch Checkout Error:", err);
      setErrorMessage((err as Error).message || "Failed to initiate payment. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setIsSuccess(false);
    setStripeData(null);
    setErrorMessage("");
    setClientName("");
    setEmail("");
    setPhone("");
    setAddress("");
    setCity("");
    setState("");
    setPostalCode("");
    setNotes("");
    onClose();
  };

  const whatsAppConfirmationUrl = `https://wa.me/971544829117?text=${encodeURIComponent(
    `Hello Knotiq Rugs, I have completed the $45 USD swatch order for "${product.name}" in ${colorway}. Please verify courier dispatch to ${city}, ${country}.`
  )}`;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && handleReset()}>
      <DialogContent className="max-w-xl p-0 bg-bg border border-line rounded-xs overflow-hidden shadow-2xl max-h-[92vh] flex flex-col">
        <div className="p-6 sm:p-8 overflow-y-auto">
          <DialogHeader className="text-left space-y-2 mb-6">
            <span className="text-eyebrow text-ink-muted">
              {isAr ? "ورشة نوتيك راجز · عينات الصوف الطبيعي" : "Knotiq Rugs Atelier · Physical Swatch Strike-Off"}
            </span>
            <DialogTitle className="font-serif text-2xl sm:text-3xl font-medium text-ink tracking-tight">
              {isSuccess
                ? (isAr ? "تم تأكيد طلب العينة ودفع الرسوم" : "Swatch Order Confirmed & Paid")
                : stripeData
                ? (isAr ? `الدفع الآمن لعينة السجاد (${stripeData.formattedAmount || formattedPrice})` : `Secure Payment for Sample Swatch (${stripeData.formattedAmount || formattedPrice})`)
                : (isAr ? "طلب عينة صوف طبيعية (18″ × 18″)" : "Order A Physical Sample Swatch")}
            </DialogTitle>
            <DialogDescription className="text-xs sm:text-sm text-ink-muted leading-relaxed font-sans">
              {isSuccess
                ? (isAr
                    ? "تم تسجيل طلب العينة بقياس 18″ × 18″ لدى ورشتنا في بهادوهي، ورقم التتبع سيُرسل لبريدك الإلكتروني."
                    : "Your 18″ × 18″ yarn sample strike-off has been registered with our Bhadohi master weaving atelier. Tracking will be dispatched to your email.")
                : (isAr
                    ? "عاين ملمس الصوف النيوزيلندي الفاخر وكثافة العقد اليدوية تحت إضاءة منزلك قبل بدء حياكة سجادتك."
                    : "Experience the true New Zealand wool luster, knot density, and pile depth in your room lighting before commissioning your full-size rug.")}
            </DialogDescription>
          </DialogHeader>

          {/* Swatch Credit Policy Callout */}
          <div className="mb-6 p-4 rounded-xs bg-surface border border-line flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-full bg-ink text-bg flex items-center justify-center shrink-0 mt-0.5">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-semibold text-ink">
                  {isAr ? `رسوم شحن ${formattedPrice} · تُخصم بالكامل 100% من طلب السجادة` : `${formattedPrice} Courier Fee · 100% Credited Toward Your Order`}
                </p>
                <p className="text-[11px] text-ink-muted mt-0.5">
                  {isAr
                    ? `تُخصم رسوم العينة (${formattedPrice}) بالكامل كرصيد عند طلب سجادتك ذات المقاس الكامل.`
                    : `The ${formattedPrice} swatch fee is fully credited toward your full-size bespoke rug purchase.`}
                </p>
              </div>
            </div>
            <span className="inline-flex items-center text-[11px] font-medium text-ink bg-bg border border-line px-2.5 py-1 rounded-xs self-start sm:self-auto shrink-0">
              18″ × 18″ (45 × 45 cm)
            </span>
          </div>

          {isSuccess ? (
            /* STEP 3: SUCCESS CONFIRMATION */
            <div className="space-y-6 pt-2">
              <div className="p-5 bg-surface border border-line rounded-xs space-y-3">
                <div className="flex items-center gap-2 text-ink text-sm font-semibold">
                  <Check className="w-4 h-4 text-emerald-700" />
                  <span>{isAr ? `تم سداد ${stripeData?.formattedAmount || formattedPrice} بنجاح عبر Stripe وتم إرسال الطلb للورشة` : `Order Dispatched To Weaving Team · ${stripeData?.formattedAmount || formattedPrice} Paid via Stripe`}</span>
                </div>
                <div className="text-xs text-ink-muted space-y-1.5 pt-1">
                  <p><strong>{isAr ? "التصميم:" : "Design:"}</strong> {product.name}</p>
                  <p><strong>{isAr ? "اللون:" : "Colorway:"}</strong> {colorway}</p>
                  <p><strong>{isAr ? "المستلم:" : "Recipient:"}</strong> {clientName} ({email})</p>
                  <p><strong>{isAr ? "عنوان التوصيل:" : "Delivery Destination:"}</strong> {address}, {city}, {country}</p>
                </div>
              </div>

              <div className="p-4 bg-bg border border-line rounded-xs text-xs text-ink-muted leading-relaxed space-y-2">
                <p className="font-semibold text-ink">{isAr ? "الخطوات التالية:" : "What happens next?"}</p>
                <p>• {isAr ? "تجهيز عينة الصوف المحاكة من نفس حوض الصباغة وأنوال الورشة." : "Our atelier pulls the authentic sample strike-off woven from the exact yarn batch and dye vat."}</p>
                <p>• {isAr ? "شحن دولي سريع عبر DHL أو FedEx مع تتبع مباشر (3-5 أيام عمل)." : "Express international dispatch via DHL / FedEx (approx. 3–5 business days transit)."}</p>
                <p>• {isAr ? `سيتم تزويدك بكوبون خصم بقيمة ${stripeData?.formattedAmount || formattedPrice} يُخصم عند طلب السجادة الكاملة.` : `A personal concierge credit voucher code (${stripeData?.formattedAmount || formattedPrice}) will be provided for your full rug commission.`}</p>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <a
                  href={whatsAppConfirmationUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xs bg-[#25D366] hover:bg-[#20ba59] text-white text-xs font-medium uppercase tracking-wider transition-colors shadow-xs"
                >
                  {isAr ? "تأكيد الطلب عبر واتساب الورشة" : "Notify Atelier via WhatsApp"}
                </a>
                <button
                  type="button"
                  onClick={handleReset}
                  className="px-6 py-3 rounded-xs border border-line text-ink text-xs font-medium uppercase tracking-wider hover:bg-surface transition-colors cursor-pointer"
                >
                  {isAr ? "إغلاق" : "Close"}
                </button>
              </div>
            </div>
          ) : stripeData ? (
            /* STEP 2: STRIPE EMBEDDED CHECKOUT */
            <div className="space-y-4">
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
                <StripeSwatchPaymentForm
                  inquiryId={stripeData.inquiryId}
                  amount={stripeData.amount}
                  currency={stripeData.currency}
                  formattedAmount={stripeData.formattedAmount}
                  isAr={isAr}
                  onBack={() => setStripeData(null)}
                  onSuccess={() => setIsSuccess(true)}
                />
              </Elements>
            </div>
          ) : (
            /* STEP 1: SHIPPING & CONTACT DETAILS FORM */
            <form onSubmit={handleStartPayment} className="space-y-4">
              {errorMessage && (
                <div role="alert" aria-live="assertive" className="p-3 bg-red-50 border border-red-200 rounded-xs text-xs text-red-800">
                  {errorMessage}
                </div>
              )}

              {/* Selected Rug Details Strip */}
              <div className="p-3 bg-surface/60 border border-line/80 rounded-xs flex items-center justify-between text-xs">
                <span className="font-medium text-ink truncate mr-2">
                  {isAr ? "القطعة المطلوبة:" : "Sample:"} <span className="font-semibold">{product.name}</span>
                </span>
                <span className="text-ink-muted shrink-0 text-[11px]">
                  {isAr ? "اللون:" : "Color:"} {colorway}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label htmlFor="swatch-client-name" className="block text-xs font-medium text-ink mb-1">
                    {isAr ? "الاسم الكامل" : "Your Name"} <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="swatch-client-name"
                    type="text"
                    required
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    placeholder={isAr ? "مثال: سارة بن فهد" : "e.g. Lady Sarah Bennett"}
                    className="w-full px-3.5 py-2.5 bg-surface border border-line rounded-xs text-xs text-ink placeholder:text-ink-muted/50 focus:outline-none focus:border-ink transition-colors"
                  />
                </div>

                <div>
                  <label htmlFor="swatch-email" className="block text-xs font-medium text-ink mb-1">
                    {isAr ? "البريد الإلكتروني" : "Email Address"} <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="swatch-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="sarah@example.com"
                    className="w-full px-3.5 py-2.5 bg-surface border border-line rounded-xs text-xs text-ink placeholder:text-ink-muted/50 focus:outline-none focus:border-ink transition-colors"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label htmlFor="swatch-phone" className="block text-xs font-medium text-ink mb-1">
                    {isAr ? "رقم الهاتف / واتساب (لمندوب التوصيل)" : "Phone / WhatsApp (for courier delivery)"}
                  </label>
                  <input
                    id="swatch-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+971 50 000 0000"
                    className="w-full px-3.5 py-2.5 bg-surface border border-line rounded-xs text-xs text-ink placeholder:text-ink-muted/50 focus:outline-none focus:border-ink transition-colors"
                  />
                </div>

                <div>
                  <label htmlFor="swatch-country" className="block text-xs font-medium text-ink mb-1">
                    {isAr ? "الدولة" : "Country"} <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="swatch-country"
                    type="text"
                    required
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    placeholder={isAr ? "مثال: الإمارات، السعودية، أمريكا" : "e.g. United States, UAE, United Kingdom"}
                    className="w-full px-3.5 py-2.5 bg-surface border border-line rounded-xs text-xs text-ink placeholder:text-ink-muted/50 focus:outline-none focus:border-ink transition-colors"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="swatch-address" className="block text-xs font-medium text-ink mb-1">
                  {isAr ? "عنوان الشارع ورقم المبنى / الفيلا" : "Street Address"} <span className="text-red-500">*</span>
                </label>
                <input
                  id="swatch-address"
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder={isAr ? "الشارع، رقم المبنى، الشقة أو الفيلا" : "Street, apartment or suite"}
                  className="w-full px-3.5 py-2.5 bg-surface border border-line rounded-xs text-xs text-ink placeholder:text-ink-muted/50 focus:outline-none focus:border-ink transition-colors"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label htmlFor="swatch-city" className="block text-xs font-medium text-ink mb-1">
                    {isAr ? "المدينة" : "City"} <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="swatch-city"
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder={isAr ? "دبي" : "City"}
                    className="w-full px-3.5 py-2.5 bg-surface border border-line rounded-xs text-xs text-ink placeholder:text-ink-muted/50 focus:outline-none focus:border-ink transition-colors"
                  />
                </div>
                <div>
                  <label htmlFor="swatch-state" className="block text-xs font-medium text-ink mb-1">
                    {isAr ? "الإمارة / المنطقة" : "State / Region"}
                  </label>
                  <input
                    id="swatch-state"
                    type="text"
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    placeholder={isAr ? "دبي" : "State"}
                    className="w-full px-3.5 py-2.5 bg-surface border border-line rounded-xs text-xs text-ink placeholder:text-ink-muted/50 focus:outline-none focus:border-ink transition-colors"
                  />
                </div>
                <div>
                  <label htmlFor="swatch-postal-code" className="block text-xs font-medium text-ink mb-1">
                    {isAr ? "الرمز البريدي" : "Postal Code"} <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="swatch-postal-code"
                    type="text"
                    required
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                    placeholder="00000"
                    className="w-full px-3.5 py-2.5 bg-surface border border-line rounded-xs text-xs text-ink placeholder:text-ink-muted/50 focus:outline-none focus:border-ink transition-colors"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="swatch-notes" className="block text-xs font-medium text-ink mb-1">
                  {isAr ? "ملاحظات إضافية أو تفضيل ألوان معين (اختياري)" : "Design Notes or Specific Color Preferences (Optional)"}
                </label>
                <textarea
                  id="swatch-notes"
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder={isAr ? "ملاحظات حول درجات الإضاءة أو ألوان الأرضيات الخشبية..." : "e.g. Checking contrast with oak floorboards in living room"}
                  className="w-full px-3.5 py-2 bg-surface border border-line rounded-xs text-xs text-ink placeholder:text-ink-muted/50 focus:outline-none focus:border-ink transition-colors resize-none"
                />
              </div>

              {/* Trust Strip */}
              <div className="pt-2 flex flex-wrap items-center justify-between text-[11px] text-ink-muted border-t border-line/60">
                <span className="flex items-center gap-1.5">
                  <Truck className="w-3.5 h-3.5 text-accent-navy" />
                  {isAr ? "شحن دولي سريع عبر DHL/FedEx" : "Express DHL/FedEx Dispatch"}
                </span>
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-accent-navy" />
                  {isAr ? `رسوم ${formattedPrice} تُخصم كرصيد شراء 100%` : `${formattedPrice} 100% Credited Toward Your Order`}
                </span>
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-5 py-3 rounded-xs border border-line text-xs font-medium text-ink hover:bg-surface transition-colors cursor-pointer"
                >
                  {isAr ? "إلغاء" : "Cancel"}
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center justify-center gap-2 px-7 py-3 rounded-xs bg-ink hover:bg-ink/90 text-bg text-xs font-medium uppercase tracking-wider transition-all disabled:opacity-50 cursor-pointer shadow-xs"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>{isAr ? "جاري الإعداد..." : "Setting up checkout..."}</span>
                    </>
                  ) : (
                    <>
                      <span>{isAr ? `المتابعة للدفع · ${formattedPrice}` : `Proceed to Payment · ${formattedPrice}`}</span>
                      <ArrowRight className="w-4 h-4 rtl:rotate-180" />
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
