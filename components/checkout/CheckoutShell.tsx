"use client";

import React, { useState, useEffect, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ArrowLeft, Check, ChevronRight, ShieldCheck, Globe } from "lucide-react";
import { useCurrencyStore } from "@/store/currency-store";

import InformationStep, { AddressFormData } from "@/components/checkout/steps/InformationStep";
import ShippingStep from "@/components/checkout/steps/ShippingStep";
import PaymentStep, { PaymentMethodType } from "@/components/checkout/steps/PaymentStep";
import ReviewStep from "@/components/checkout/steps/ReviewStep";
import CheckoutSummary, {
  CheckoutSummaryItem,
  CheckoutTaxLine,
  formatMoney,
} from "@/components/checkout/summary/CheckoutSummary";
import StripePaymentAdapter from "@/components/checkout/providers/StripePaymentAdapter";
import RazorpayPaymentAdapter from "@/components/checkout/providers/RazorpayPaymentAdapter";
import WireTransferModal, { WireBankDetails } from "@/components/checkout/providers/WireTransferModal";

import {
  createCheckoutOrder,
  verifyPayment,
  verifyStripePayment,
  getAvailableShippingRates,
  recalculateCheckoutPricing,
  AvailableShippingRateOption,
} from "@/actions/checkout";
import { resolveCountryCode, getDestinationIncotermAdvisory } from "@/lib/incoterms";
import { useTranslations } from "@/lib/i18n/context";

export interface PaymentMethodOption {
  provider: "stripe" | "razorpay" | "cod" | "wire";
  isTestMode: boolean;
}

export interface AppliedCouponInfo {
  code: string;
  couponId: string;
  type: string;
  discountAmount: number;
  freeShipping: boolean;
  savingsFormatted: string;
}

export interface CheckoutShellProps {
  cartItems: CheckoutSummaryItem[];
  savedAddresses: Array<{
    id: string;
    type: string;
    street: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
    phone: string;
    isDefault: boolean;
  }>;
  enabledPaymentMethods: PaymentMethodOption[];
  subtotal: number;
  shipping: number;
  initialShippingRateId?: string | null;
  initialShippingRates?: AvailableShippingRateOption[];
  total: number;
  initialCoupon?: string | null;
  initialDiscount?: number;
  initialAppliedCoupon?: AppliedCouponInfo | null;
  initialTaxLines?: CheckoutTaxLine[];
  initialDutiesNotice?: string;
  enabledCurrencies?: string[];
  isGuest?: boolean;
  userEmail?: string | null;
  initialCurrency?: string;
  initialFxRate?: number;
}

export type CheckoutStep = "information" | "shipping" | "payment" | "review";

export default function CheckoutShell({
  cartItems,
  savedAddresses,
  enabledPaymentMethods,
  subtotal: initialSubtotal,
  shipping: initialShipping,
  initialShippingRateId = null,
  initialShippingRates = [],
  total: initialTotal,
  initialCoupon = null,
  initialDiscount = 0,
  initialAppliedCoupon = null,
  initialTaxLines = [],
  initialDutiesNotice = "",
  enabledCurrencies = ["INR", "USD", "EUR", "GBP", "AED"],
  isGuest = false,
  userEmail = null,
  initialCurrency = "INR",
  initialFxRate = 1,
}: CheckoutShellProps) {
  const router = useRouter();
  const t = useTranslations("checkout");

  // Step state
  const [step, setStep] = useState<CheckoutStep>("information");

  // Customer contact state
  const [email, setEmail] = useState<string>(userEmail || "");
  const [newsletterOptIn, setNewsletterOptIn] = useState<boolean>(false);

  // Address state
  const defaultSavedAddress = savedAddresses.find((a) => a.isDefault) || savedAddresses[0];
  const [useNewAddress, setUseNewAddress] = useState<boolean>(savedAddresses.length === 0);
  const [selectedAddressId, setSelectedAddressId] = useState<string>(
    defaultSavedAddress?.id || ""
  );

  const [shippingAddress, setShippingAddress] = useState<AddressFormData>({
    firstName: defaultSavedAddress?.type ? "" : "",
    lastName: "",
    company: "",
    taxId: "",
    phone: defaultSavedAddress?.phone || "",
    street: defaultSavedAddress?.street || "",
    city: defaultSavedAddress?.city || "",
    state: defaultSavedAddress?.state || "",
    zipCode: defaultSavedAddress?.zipCode || "",
    country: defaultSavedAddress?.country || "India",
    deliveryInstructions: "",
  });

  const [isBillingSameAsShipping, setIsBillingSameAsShipping] = useState<boolean>(true);
  const [billingAddress, setBillingAddress] = useState<AddressFormData>({
    firstName: "",
    lastName: "",
    company: "",
    taxId: "",
    phone: "",
    street: "",
    city: "",
    state: "",
    zipCode: "",
    country: defaultSavedAddress?.country || "India",
  });

  // Currency & Pricing state
  const [currency, setCurrency] = useState<string>(initialCurrency || "INR");
  const [fxRate, setFxRate] = useState<number>(initialFxRate || 1);
  const [currentSubtotal, setCurrentSubtotal] = useState<number>(initialSubtotal);
  const [currentShippingPrice, setCurrentShippingPrice] = useState<number>(initialShipping);
  const [currentDiscount, setCurrentDiscount] = useState<number>(
    initialDiscount || (initialAppliedCoupon ? initialAppliedCoupon.discountAmount : 0)
  );
  const [currentTotal, setCurrentTotal] = useState<number>(initialTotal);
  const [isRecalculating, setIsRecalculating] = useState<boolean>(false);

  // Shipping Rates state
  const [availableShippingRates, setAvailableShippingRates] = useState<AvailableShippingRateOption[]>(
    initialShippingRates.length > 0
      ? initialShippingRates
      : [
          {
            id: "default_standard",
            name: "Standard Insured Courier",
            price: initialSubtotal >= 50000 ? 0 : 2500,
            currency: "INR",
            isFree: initialSubtotal >= 50000,
            freeOver: 50000,
            etaMinDays: 4,
            etaMaxDays: 7,
            insuranceText: "Optional transit insurance available prior to dispatch upon request",
            description: "Direct atelier dispatch with end-to-end milestone tracking",
            requiresQuote: false,
          },
        ]
  );
  const [selectedShippingRateId, setSelectedShippingRateId] = useState<string>(
    initialShippingRateId || initialShippingRates[0]?.id || "default_standard"
  );
  const [dutiesNotice, setDutiesNotice] = useState<string>(
    initialDutiesNotice || getDestinationIncotermAdvisory("IN").dutiesNotice
  );
  const [taxLines, setTaxLines] = useState<CheckoutTaxLine[]>(initialTaxLines);

  // Payment Selection state
  const enabledProviders = enabledPaymentMethods.map((m) => m.provider);
  const [selectedPayment, setSelectedPayment] = useState<PaymentMethodType>(
    enabledPaymentMethods[0]?.provider || "stripe"
  );
  const [paymentPlanType, setPaymentPlanType] = useState<"FULL" | "MILESTONE_50_40_10">("FULL");
  const [agreedToMilestoneTerms, setAgreedToMilestoneTerms] = useState<boolean>(false);
  const [agreedToTerms, setAgreedToTerms] = useState<boolean>(false);

  // Coupon state
  const [appliedCoupon, setAppliedCoupon] = useState<AppliedCouponInfo | null>(
    initialAppliedCoupon || null
  );

  // Active Gateway session state
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [activeOrderId, setActiveOrderId] = useState<string | null>(null);
  const [activeOrderNumber, setActiveOrderNumber] = useState<string | number>("");
  const [stripeSecret, setStripeSecret] = useState<{ clientSecret: string; publishableKey: string } | null>(null);
  const [razorpayOrder, setRazorpayOrder] = useState<{ orderId: string; keyId: string } | null>(null);
  const [wireConfirmation, setWireConfirmation] = useState<{
    orderId: string;
    orderNumber: string | number;
    amount: number;
    currency: string;
    bankDetails: WireBankDetails;
  } | null>(null);

  // Country resolution
  const activeCountry = useNewAddress
    ? shippingAddress.country
    : savedAddresses.find((a) => a.id === selectedAddressId)?.country || shippingAddress.country;
  const activeCountryCode = resolveCountryCode(activeCountry);

  const selectedRate =
    availableShippingRates.find((r) => r.id === selectedShippingRateId) ||
    availableShippingRates[0];

  // Currency Switch Handler
  const handleCurrencySwitch = async (newCurr: string) => {
    if (newCurr === currency || isRecalculating) return;
    setIsRecalculating(true);
    try {
      const res = await recalculateCheckoutPricing({
        currency: newCurr,
        destinationCountry: activeCountryCode,
        couponCode: appliedCoupon?.code || null,
        shippingRateId: selectedShippingRateId || null,
        fallbackLines: cartItems.map((ci) => ({
          id: ci.id,
          productId: ci.productId,
          quantity: ci.quantity,
        })),
      });

      if (res.success && res.pricing) {
        setCurrency(res.pricing.currency);
        setFxRate(res.pricing.fxRate || 1);
        setCurrentSubtotal(res.pricing.subtotal);
        setCurrentDiscount(res.pricing.discountTotal);
        setCurrentShippingPrice(res.pricing.shipping);
        setCurrentTotal(res.pricing.total);

        // Keep global currency-store in sync if it differs
        try {
          if (useCurrencyStore.getState().currency !== res.pricing.currency) {
            useCurrencyStore.getState().setCurrency(res.pricing.currency);
          }
        } catch {
          // ignore in non-browser contexts
        }

        if (res.pricing.breakdown?.taxLines) {
          setTaxLines(
            res.pricing.breakdown.taxLines.map((tl: any) => ({
              name: tl.name,
              rateFormatted: `${tl.rate}%`,
              amountFormatted: formatMoney(tl.amount, res.pricing.currency),
              inclusive: tl.inclusive,
              note: tl.note,
            }))
          );
        }

        if (res.shippingRates && res.shippingRates.length > 0) {
          setAvailableShippingRates(res.shippingRates);
        }

        if (appliedCoupon && res.pricing.coupon) {
          setAppliedCoupon({
            code: res.pricing.coupon.code || appliedCoupon.code,
            couponId: res.pricing.coupon.couponId || appliedCoupon.couponId,
            type: res.pricing.coupon.type || appliedCoupon.type,
            discountAmount: res.pricing.discountTotal,
            freeShipping: res.pricing.coupon.freeShipping,
            savingsFormatted:
              res.pricing.breakdown?.discountTotalFormatted || appliedCoupon.savingsFormatted,
          });
        }

        toast.success(`Displaying checkout pricing in ${newCurr}`);
      } else {
        toast.error(res.error || "Failed to switch currency");
      }
    } catch (e: any) {
      console.error("Currency switch error:", e);
      toast.error("Error updating currency");
    } finally {
      setIsRecalculating(false);
    }
  };

  // Sync on mount with global store if different from SSR initialCurrency
  useEffect(() => {
    const storeCurrency = useCurrencyStore.getState().currency;
    if (
      storeCurrency &&
      storeCurrency !== currency &&
      enabledCurrencies.includes(storeCurrency)
    ) {
      void handleCurrencySwitch(storeCurrency);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Listen for instant currency changes from Header/AnnouncementBar CurrencySwitcher
  useEffect(() => {
    const onCurrencyChange = (e: Event) => {
      const customEvent = e as CustomEvent<{ currency: string }>;
      const nextCurr = customEvent.detail?.currency;
      if (
        nextCurr &&
        nextCurr !== currency &&
        enabledCurrencies.includes(nextCurr)
      ) {
        void handleCurrencySwitch(nextCurr);
      }
    };

    window.addEventListener("currency-change", onCurrencyChange);
    return () => window.removeEventListener("currency-change", onCurrencyChange);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currency, enabledCurrencies, activeCountryCode, selectedShippingRateId, appliedCoupon]);

  // Step 1 -> Step 2
  const handleInformationContinue = async () => {
    if (!email || !email.includes("@")) {
      toast.error("Please enter a valid email address");
      return;
    }

    if (useNewAddress || savedAddresses.length === 0) {
      if (
        !shippingAddress.firstName.trim() ||
        !shippingAddress.lastName.trim() ||
        !shippingAddress.street.trim() ||
        !shippingAddress.city.trim() ||
        !shippingAddress.state.trim() ||
        !shippingAddress.zipCode.trim() ||
        !shippingAddress.phone.trim()
      ) {
        toast.error("Please fill in all required shipping address fields");
        return;
      }
    }

    // Recalculate shipping rates for the active country
    setIsRecalculating(true);
    try {
      const shippingRes = await getAvailableShippingRates(activeCountryCode, currentSubtotal);
      if (shippingRes.success && shippingRes.rates.length > 0) {
        setAvailableShippingRates(shippingRes.rates);
        if (!shippingRes.rates.some((r) => r.id === selectedShippingRateId)) {
          setSelectedShippingRateId(shippingRes.rates[0].id);
        }
      }
      const advisory = getDestinationIncotermAdvisory(activeCountryCode);
      setDutiesNotice(advisory.dutiesNotice);
    } catch (err) {
      console.error("Error refreshing shipping rates:", err);
    } finally {
      setIsRecalculating(false);
    }

    setStep("shipping");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Step 2 -> Step 3
  const handleShippingContinue = () => {
    setStep("payment");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Step 3 -> Step 4
  const handlePaymentContinue = () => {
    if (paymentPlanType === "MILESTONE_50_40_10" && !agreedToMilestoneTerms) {
      toast.error("Please confirm your agreement to the milestone schedule terms");
      return;
    }
    setStep("review");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Step 4: Final Order Placement & Gateway Initiation
  const handlePlaceOrder = async () => {
    if (!agreedToTerms) {
      toast.error("Please accept the Terms and 14-Day Return Policy to continue");
      return;
    }

    setIsProcessing(true);

    try {
      const activeName = useNewAddress
        ? `${shippingAddress.firstName} ${shippingAddress.lastName}`.trim()
        : savedAddresses.find((a) => a.id === selectedAddressId)?.type || "Valued Patron";

      const effectiveShippingAddr = useNewAddress
        ? {
            name: activeName,
            phone: shippingAddress.phone,
            street: shippingAddress.street,
            city: shippingAddress.city,
            state: shippingAddress.state,
            zipCode: shippingAddress.zipCode,
            country: shippingAddress.country,
            company: shippingAddress.company || undefined,
            taxId: shippingAddress.taxId || undefined,
          }
        : {
            name: activeName,
            phone: defaultSavedAddress?.phone || shippingAddress.phone,
            street: defaultSavedAddress?.street || shippingAddress.street,
            city: defaultSavedAddress?.city || shippingAddress.city,
            state: defaultSavedAddress?.state || shippingAddress.state,
            zipCode: defaultSavedAddress?.zipCode || shippingAddress.zipCode,
            country: defaultSavedAddress?.country || shippingAddress.country,
          };

      const effectiveBillingAddr = isBillingSameAsShipping
        ? effectiveShippingAddr
        : {
            name: `${billingAddress.firstName} ${billingAddress.lastName}`.trim() || activeName,
            phone: billingAddress.phone || effectiveShippingAddr.phone,
            street: billingAddress.street,
            city: billingAddress.city,
            state: billingAddress.state,
            zipCode: billingAddress.zipCode,
            country: billingAddress.country,
            company: billingAddress.company || undefined,
            taxId: billingAddress.taxId || undefined,
          };

      const result = await createCheckoutOrder({
        shippingAddress: effectiveShippingAddr,
        billingAddress: effectiveBillingAddr,
        isBillingSameAsShipping,
        email,
        paymentMethod: selectedPayment,
        couponCode: appliedCoupon?.code || null,
        shippingRateId: selectedShippingRateId,
        currency,
        notes: shippingAddress.deliveryInstructions || null,
        paymentPlanType,
        milestoneConsent: agreedToMilestoneTerms,
      });

      if (!result.success) {
        toast.error(result.error || "Failed to create order. Please check item availability.");
        setIsProcessing(false);
        return;
      }

      setActiveOrderId(result.orderId);
      setActiveOrderNumber(result.orderNumber);

      if (typeof document !== "undefined") {
        document.cookie = "user-coupon=; path=/; max-age=0; SameSite=Lax";
      }

      // Handle based on payment method
      if (result.paymentMethod === "cod") {
        toast.success(result.message || "Order placed successfully! Cash on delivery.");
        router.push(`/orders/${result.orderId}?status=confirmed&cod=true`);
      } else if (result.paymentMethod === "wire") {
        setWireConfirmation({
          orderId: result.orderId,
          orderNumber: result.orderNumber,
          amount: result.amount,
          currency: result.currency,
          bankDetails: {
            beneficiary: result.bankDetails?.accountName || "Knotiq Rugs",
            bank: result.bankDetails?.bankName || "HDFC Bank Limited",
            branch: result.bankDetails?.branch || "Bhadohi Main Branch, UP, India",
            accountNumber: result.bankDetails?.accountNumber || "50200088924102",
            ifsc: result.bankDetails?.ifsc || "HDFC0001942",
            swift: result.bankDetails?.swift || "HDFCINBB",
            reference: `Order #${result.orderNumber}`,
          },
        });
        setIsProcessing(false);
      } else if (result.paymentMethod === "stripe") {
        if (!result.clientSecret || !result.publishableKey) {
          toast.error("Stripe payment keys are not configured properly.");
          setIsProcessing(false);
          return;
        }
        setStripeSecret({
          clientSecret: result.clientSecret,
          publishableKey: result.publishableKey,
        });
        setIsProcessing(false);
      } else if (result.paymentMethod === "razorpay") {
        if (!result.razorpayOrderId || !result.razorpayKeyId) {
          toast.error("Razorpay order credentials could not be initialized.");
          setIsProcessing(false);
          return;
        }
        setRazorpayOrder({
          orderId: result.razorpayOrderId,
          keyId: result.razorpayKeyId,
        });
        setIsProcessing(false);
      }
    } catch (err: any) {
      console.error("Order creation uncaught error:", err);
      toast.error(err.message || "An error occurred during order submission.");
      setIsProcessing(false);
    }
  };

  // Stripe Verification Callback
  const handleStripeSuccess = async (paymentIntentId: string) => {
    if (!activeOrderId) return;
    toast.success("Payment authorized successfully! Finalizing order...");
    try {
      await verifyStripePayment({
        paymentIntentId,
        orderId: activeOrderId,
      });
    } catch (err) {
      console.warn("Client verification ping complete:", err);
    }
    router.push(`/orders/${activeOrderId}?status=paid`);
  };

  // Razorpay Verification Callback
  const handleRazorpaySuccess = async (response: {
    paymentId: string;
    razorpayOrderId: string;
    signature: string;
  }) => {
    if (!activeOrderId) return;
    toast.success("Razorpay payment captured! Finalizing order...");
    try {
      const verifyRes = await verifyPayment({
        orderId: activeOrderId,
        paymentMethod: "razorpay",
        paymentId: response.paymentId,
        razorpaySignature: response.signature,
      });
      if (verifyRes.success) {
        router.push(`/orders/${activeOrderId}?status=paid`);
      } else {
        toast.error(verifyRes.error || "Payment verification failed. Please contact concierge.");
      }
    } catch (err: any) {
      console.error("Razorpay verify error:", err);
      router.push(`/orders/${activeOrderId}?status=processing`);
    }
  };

  // If wire order is completed, show the dedicated Wire Confirmation view
  if (wireConfirmation) {
    return (
      <div className="min-h-screen bg-surface py-12 px-4 sm:px-6 lg:px-8">
        <WireTransferModal
          orderId={wireConfirmation.orderId}
          orderNumber={wireConfirmation.orderNumber}
          amount={wireConfirmation.amount}
          currency={wireConfirmation.currency}
          bankDetails={wireConfirmation.bankDetails}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-surface">
      {/* Checkout Atelier Header */}
      <header className="border-b border-line bg-surface-raised sticky top-0 z-30 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link
              href="/cart"
              className="text-xs text-ink-muted hover:text-ink flex items-center gap-1.5 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{t("header.backToCart")}</span>
            </Link>
            <div className="h-4 w-px bg-line/80" />
            <span className="font-serif text-sm sm:text-base font-semibold text-ink tracking-tight">
              {t("header.title")}
            </span>
          </div>

          {/* Multi-Currency Selector */}
          <div className="flex items-center gap-2">
            <Globe className="w-3.5 h-3.5 text-accent-gold" />
            <select
              value={currency}
              onChange={(e) => handleCurrencySwitch(e.target.value)}
              disabled={isRecalculating}
              className="h-8 px-2 rounded bg-surface border border-line text-xs font-mono font-medium text-ink focus:outline-none focus:border-accent-navy cursor-pointer"
            >
              {enabledCurrencies.map((curr) => (
                <option key={curr} value={curr}>
                  {curr}
                </option>
              ))}
            </select>
          </div>
        </div>
      </header>

      {/* Main Checkout Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        {/* Step Progress Breadcrumb */}
        <nav className="mb-8 max-w-xl mx-auto sm:mx-0">
          <ol className="flex items-center text-xs font-medium">
            {[
              { id: "information", label: t("steps.information"), num: 1 },
              { id: "shipping", label: t("steps.shipping"), num: 2 },
              { id: "payment", label: t("steps.payment"), num: 3 },
              { id: "review", label: t("steps.review"), num: 4 },
            ].map((s, index, arr) => {
              const isCurrent = step === s.id;
              const isPast =
                (s.id === "information" && step !== "information") ||
                (s.id === "shipping" && (step === "payment" || step === "review")) ||
                (s.id === "payment" && step === "review");

              return (
                <li key={s.id} className="flex items-center">
                  <button
                    type="button"
                    disabled={!isPast}
                    onClick={() => setStep(s.id as CheckoutStep)}
                    className={`flex items-center gap-1.5 focus:outline-none transition-colors ${
                      isCurrent
                        ? "text-ink font-semibold"
                        : isPast
                        ? "text-accent-navy hover:underline cursor-pointer"
                        : "text-ink-subtle cursor-default"
                    }`}
                  >
                    <span
                      className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-mono ${
                        isCurrent
                          ? "bg-ink text-surface"
                          : isPast
                          ? "bg-accent-navy text-surface"
                          : "bg-line text-ink-subtle"
                      }`}
                    >
                      {isPast ? <Check className="w-3 h-3" /> : s.num}
                    </span>
                    <span>{s.label}</span>
                  </button>
                  {index < arr.length - 1 && (
                    <ChevronRight className="w-3.5 h-3.5 mx-2 text-line shrink-0" />
                  )}
                </li>
              );
            })}
          </ol>
        </nav>

        {/* 2-Column Responsive Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left Column: Active Step Flow or Gateway Adapters (7 cols) */}
          <div className="lg:col-span-7 space-y-6">
            {/* If Stripe Adapter is active */}
            {stripeSecret && activeOrderId ? (
              <StripePaymentAdapter
                clientSecret={stripeSecret.clientSecret}
                publishableKey={stripeSecret.publishableKey}
                orderId={activeOrderId}
                orderNumber={activeOrderNumber}
                amountFormatted={formatMoney(currentTotal, currency)}
                onSuccess={handleStripeSuccess}
                onCancel={() => {
                  setStripeSecret(null);
                  setIsProcessing(false);
                }}
              />
            ) : razorpayOrder && activeOrderId ? (
              /* If Razorpay Adapter is active */
              <RazorpayPaymentAdapter
                orderId={activeOrderId}
                orderNumber={activeOrderNumber}
                razorpayOrderId={razorpayOrder.orderId}
                razorpayKeyId={razorpayOrder.keyId}
                amount={currentTotal}
                amountFormatted={formatMoney(currentTotal, currency)}
                customerName={
                  useNewAddress
                    ? `${shippingAddress.firstName} ${shippingAddress.lastName}`
                    : "Patron"
                }
                customerEmail={email}
                customerPhone={shippingAddress.phone}
                onSuccess={handleRazorpaySuccess}
                onCancel={() => {
                  setRazorpayOrder(null);
                  setIsProcessing(false);
                }}
              />
            ) : (
              /* Standard 4-Step Flow */
              <>
                {step === "information" && (
                  <InformationStep
                    email={email}
                    setEmail={setEmail}
                    newsletterOptIn={newsletterOptIn}
                    setNewsletterOptIn={setNewsletterOptIn}
                    isGuest={isGuest}
                    savedAddresses={savedAddresses}
                    useNewAddress={useNewAddress}
                    setUseNewAddress={setUseNewAddress}
                    selectedAddressId={selectedAddressId}
                    setSelectedAddressId={setSelectedAddressId}
                    shippingAddress={shippingAddress}
                    setShippingAddress={setShippingAddress}
                    isBillingSameAsShipping={isBillingSameAsShipping}
                    setIsBillingSameAsShipping={setIsBillingSameAsShipping}
                    billingAddress={billingAddress}
                    setBillingAddress={setBillingAddress}
                    onContinue={handleInformationContinue}
                    isLoading={isRecalculating}
                  />
                )}

                {step === "shipping" && (
                  <ShippingStep
                    destinationCountry={activeCountry}
                    shippingRates={availableShippingRates}
                    selectedRateId={selectedShippingRateId}
                    onSelectRate={setSelectedShippingRateId}
                    currency={currency}
                    subtotal={currentSubtotal}
                    onBack={() => setStep("information")}
                    onContinue={handleShippingContinue}
                    isLoading={isRecalculating}
                  />
                )}

                {step === "payment" && (
                  <PaymentStep
                    currency={currency}
                    destinationCountry={activeCountry}
                    orderTotal={currentTotal}
                    selectedPayment={selectedPayment}
                    onSelectPayment={setSelectedPayment}
                    enabledProviders={enabledProviders}
                    paymentPlanType={paymentPlanType}
                    setPaymentPlanType={setPaymentPlanType}
                    agreedToMilestoneTerms={agreedToMilestoneTerms}
                    setAgreedToMilestoneTerms={setAgreedToMilestoneTerms}
                    isGuest={isGuest}
                    onBack={() => setStep("shipping")}
                    onContinue={handlePaymentContinue}
                    isLoading={isRecalculating}
                  />
                )}

                {step === "review" && (
                  <ReviewStep
                    customerEmail={email}
                    shippingAddress={shippingAddress}
                    billingAddress={billingAddress}
                    isBillingSameAsShipping={isBillingSameAsShipping}
                    selectedRate={selectedRate}
                    paymentMethod={selectedPayment}
                    paymentPlanType={paymentPlanType}
                    currency={currency}
                    total={currentTotal}
                    agreedToTerms={agreedToTerms}
                    setAgreedToTerms={setAgreedToTerms}
                    onBack={() => setStep("payment")}
                    onPlaceOrder={handlePlaceOrder}
                    isProcessing={isProcessing}
                  />
                )}
              </>
            )}
          </div>

          {/* Right Column: Order Summary & Trust Assurance (5 cols) */}
          <div className="lg:col-span-5 lg:sticky lg:top-24">
            <CheckoutSummary
              items={cartItems}
              currency={currency}
              fxRate={fxRate}
              subtotal={currentSubtotal}
              shippingPrice={currentShippingPrice}
              isShippingFree={selectedRate?.isFree}
              discountAmount={currentDiscount}
              total={currentTotal}
              taxLines={taxLines}
              dutiesNotice={dutiesNotice}
              appliedCoupon={appliedCoupon}
              onApplyCoupon={async (code, info) => {
                setAppliedCoupon(info);
                setCurrentDiscount(info.discountAmount);
                if (typeof document !== "undefined") {
                  document.cookie = `user-coupon=${encodeURIComponent(code)}; path=/; max-age=86400; SameSite=Lax`;
                }
                setIsRecalculating(true);
                try {
                  const res = await recalculateCheckoutPricing({
                    currency,
                    destinationCountry: activeCountryCode,
                    couponCode: code,
                    shippingRateId: selectedShippingRateId || null,
                    fallbackLines: cartItems.map((ci) => ({
                      id: ci.id,
                      productId: ci.productId,
                      quantity: ci.quantity,
                    })),
                  });
                  if (res.success && res.pricing) {
                    setCurrentSubtotal(res.pricing.subtotal);
                    setCurrentDiscount(res.pricing.discountTotal);
                    setCurrentShippingPrice(res.pricing.shipping);
                    setCurrentTotal(res.pricing.total);
                    if (res.pricing.breakdown?.taxLines) {
                      setTaxLines(
                        res.pricing.breakdown.taxLines.map((tl: any) => ({
                          name: tl.name,
                          rateFormatted: `${tl.rate}%`,
                          amountFormatted: formatMoney(tl.amount, res.pricing.currency),
                          inclusive: tl.inclusive,
                          note: tl.note,
                        }))
                      );
                    }
                    if (res.pricing.coupon) {
                      setAppliedCoupon({
                        code,
                        couponId: res.pricing.coupon.couponId || info.couponId,
                        type: res.pricing.coupon.type || info.type,
                        discountAmount: res.pricing.discountTotal,
                        freeShipping: res.pricing.coupon.freeShipping,
                        savingsFormatted:
                          res.pricing.breakdown?.discountTotalFormatted || info.savingsFormatted,
                      });
                    }
                  }
                } catch (e) {
                  console.error("Checkout coupon recalc error:", e);
                } finally {
                  setIsRecalculating(false);
                }
              }}
              onRemoveCoupon={async () => {
                setAppliedCoupon(null);
                setCurrentDiscount(0);
                if (typeof document !== "undefined") {
                  document.cookie = "user-coupon=; path=/; max-age=0; SameSite=Lax";
                }
                setIsRecalculating(true);
                try {
                  const res = await recalculateCheckoutPricing({
                    currency,
                    destinationCountry: activeCountryCode,
                    couponCode: null,
                    shippingRateId: selectedShippingRateId || null,
                    fallbackLines: cartItems.map((ci) => ({
                      id: ci.id,
                      productId: ci.productId,
                      quantity: ci.quantity,
                    })),
                  });
                  if (res.success && res.pricing) {
                    setCurrentSubtotal(res.pricing.subtotal);
                    setCurrentDiscount(0);
                    setCurrentShippingPrice(res.pricing.shipping);
                    setCurrentTotal(res.pricing.total);
                    if (res.pricing.breakdown?.taxLines) {
                      setTaxLines(
                        res.pricing.breakdown.taxLines.map((tl: any) => ({
                          name: tl.name,
                          rateFormatted: `${tl.rate}%`,
                          amountFormatted: formatMoney(tl.amount, res.pricing.currency),
                          inclusive: tl.inclusive,
                          note: tl.note,
                        }))
                      );
                    }
                  }
                } catch (e) {
                  console.error("Checkout coupon remove error:", e);
                } finally {
                  setIsRecalculating(false);
                }
              }}
              destinationCountry={activeCountry}
              paymentPlanType={paymentPlanType}
            />
          </div>
        </div>
      </main>
    </div>
  );
}

