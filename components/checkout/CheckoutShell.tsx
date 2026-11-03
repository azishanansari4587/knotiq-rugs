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
import OrderSummary from "@/components/order-summary/OrderSummary";
import CheckoutSummary, {
  CheckoutSummaryItem,
  CheckoutTaxLine,
  formatMoney,
} from "@/components/checkout/summary/CheckoutSummary";
import StripePaymentAdapter from "@/components/checkout/providers/StripePaymentAdapter";
import RazorpayPaymentAdapter from "@/components/checkout/providers/RazorpayPaymentAdapter";
import WireTransferModal, { WireBankDetails } from "@/components/checkout/providers/WireTransferModal";
import { getCartPricing, NormalizedPricingResponse } from "@/actions/cart-pricing";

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
  initialPricing?: NormalizedPricingResponse | null;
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
  initialPricing = null,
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

  // Authoritative Normalized Pricing state
  const [pricing, setPricing] = useState<NormalizedPricingResponse>(
    initialPricing || {
      success: true,
      currency: initialCurrency || "INR",
      baseCurrency: "INR",
      fxRate: initialFxRate || 1,
      lines: cartItems.map((ci) => ({
        id: ci.id,
        productId: ci.productId,
        title: ci.productName,
        quantity: ci.quantity,
        unitPrice: ci.price * (initialFxRate || 1),
        unitPriceBase: ci.price,
        lineTotal: ci.price * ci.quantity * (initialFxRate || 1),
        image: ci.image,
        size: ci.size,
        color: ci.color,
      })),
      subtotal: initialSubtotal,
      discountTotal: initialDiscount || (initialAppliedCoupon ? initialAppliedCoupon.discountAmount : 0),
      autoOffers: [],
      coupon: initialAppliedCoupon
        ? {
            code: initialAppliedCoupon.code,
            isValid: true,
            couponId: initialAppliedCoupon.couponId,
            type: initialAppliedCoupon.type,
            discountAmount: initialAppliedCoupon.discountAmount,
            savingsFormatted: initialAppliedCoupon.savingsFormatted,
            freeShipping: initialAppliedCoupon.freeShipping,
          }
        : null,
      shipping: {
        rateId: initialShippingRateId || "default_standard",
        name: "Standard Delivery",
        price: initialShipping,
        isFree: initialShipping === 0,
        freeOver: 50000,
        etaMinDays: 4,
        etaMaxDays: 7,
        insuranceText: "Optional transit insurance available prior to dispatch upon request",
        requiresQuote: false,
        description: "Delivered under DAP incoterms",
      },
      availableShippingRates: initialShippingRates,
      taxLines: (initialTaxLines || []).map((tl) => ({
        name: tl.name,
        rateFormatted: tl.rateFormatted,
        amount: 0,
        inclusive: tl.inclusive,
        note: tl.note,
      })),
      taxTotal: 0,
      dutiesNotice: initialDutiesNotice || getDestinationIncotermAdvisory("IN").dutiesNotice,
      total: initialTotal,
      estimated: false,
      issues: [],
    }
  );

  const [currency, setCurrency] = useState<string>(pricing.currency || initialCurrency || "INR");
  const [fxRate, setFxRate] = useState<number>(pricing.fxRate || initialFxRate || 1);
  const [currentSubtotal, setCurrentSubtotal] = useState<number>(pricing.subtotal);
  const [currentShippingPrice, setCurrentShippingPrice] = useState<number>(pricing.shipping.price);
  const [currentDiscount, setCurrentDiscount] = useState<number>(pricing.discountTotal);
  const [currentTotal, setCurrentTotal] = useState<number>(pricing.total);
  const [isRecalculating, setIsRecalculating] = useState<boolean>(false);

  // Shipping Rates state
  const [availableShippingRates, setAvailableShippingRates] = useState<AvailableShippingRateOption[]>(
    pricing.availableShippingRates && pricing.availableShippingRates.length > 0
      ? pricing.availableShippingRates
      : initialShippingRates.length > 0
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
    initialShippingRateId || pricing.shipping?.rateId || initialShippingRates[0]?.id || "default_standard"
  );
  const [dutiesNotice, setDutiesNotice] = useState<string>(
    pricing.dutiesNotice || initialDutiesNotice || getDestinationIncotermAdvisory("IN").dutiesNotice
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

  // Authoritative Pricing Recalculation Engine
  const recalculatePricing = async (opts: {
    currency?: string;
    country?: string;
    state?: string;
    shippingRateId?: string | null;
    couponCode?: string | null;
  }) => {
    setIsRecalculating(true);
    try {
      const targetCurrency = opts.currency || currency;
      const targetCountry = opts.country || activeCountryCode;
      const targetState = opts.state !== undefined ? opts.state : (shippingAddress.state || undefined);
      const targetRateId = opts.shippingRateId !== undefined ? opts.shippingRateId : selectedShippingRateId;
      const targetCoupon = opts.couponCode !== undefined ? opts.couponCode : (appliedCoupon?.code || null);

      const res = await getCartPricing({
        lines: cartItems.map((ci) => ({
          id: ci.id,
          productId: ci.productId,
          quantity: ci.quantity,
        })),
        currency: targetCurrency,
        destinationCountry: targetCountry,
        destinationState: targetState,
        shippingRateId: targetRateId,
        couponCode: targetCoupon,
      });

      if (res.success) {
        setPricing(res);
        setCurrency(res.currency);
        setFxRate(res.fxRate);
        setCurrentSubtotal(res.subtotal);
        setCurrentDiscount(res.discountTotal);
        setCurrentShippingPrice(res.shipping.price);
        setCurrentTotal(res.total);
        setDutiesNotice(res.dutiesNotice);

        if (res.availableShippingRates && res.availableShippingRates.length > 0) {
          setAvailableShippingRates(res.availableShippingRates);
          if (!res.availableShippingRates.some((r) => r.id === selectedShippingRateId)) {
            setSelectedShippingRateId(res.availableShippingRates[0].id);
          }
        }

        if (res.coupon?.isValid) {
          setAppliedCoupon({
            code: res.coupon.code,
            couponId: res.coupon.couponId || "",
            type: res.coupon.type || "PERCENT",
            discountAmount: res.coupon.discountAmount,
            freeShipping: res.coupon.freeShipping,
            savingsFormatted: res.coupon.savingsFormatted,
          });
        } else if (targetCoupon && !res.coupon?.isValid) {
          setAppliedCoupon(null);
        }
      }
    } catch (err) {
      console.error("Checkout recalc pricing error:", err);
    } finally {
      setIsRecalculating(false);
    }
  };

  // Currency Switch Handler
  const handleCurrencySwitch = async (newCurr: string) => {
    if (newCurr === currency || isRecalculating) return;
    await recalculatePricing({ currency: newCurr });
    try {
      if (useCurrencyStore.getState().currency !== newCurr) {
        useCurrencyStore.getState().setCurrency(newCurr);
      }
    } catch {}
    toast.success(`Displaying checkout pricing in ${newCurr}`);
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

    // Recalculate shipping rates and pricing for the active country
    await recalculatePricing({
      country: activeCountryCode,
      state: shippingAddress.state || undefined,
    });

    setStep("shipping");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Step 2 -> Step 3
  const handleShippingContinue = async () => {
    await recalculatePricing({
      shippingRateId: selectedShippingRateId,
    });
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
        expectedTotal: pricing.total,
      });

      if (!result.success) {
        if ((result as any).priceMismatch) {
          toast.error(result.error || "Prices have updated. Please review your updated total before proceeding.");
          await recalculatePricing({});
        } else {
          toast.error(result.error || "Failed to create order. Please check item availability.");
        }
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

          {/* Right Column: Shared Order Summary (5 cols) */}
          <div className="lg:col-span-5 lg:sticky lg:top-24">
            <OrderSummary
              mode="checkout"
              pricing={pricing}
              isLoading={isRecalculating}
              appliedCoupon={appliedCoupon}
              onApplyCoupon={async (code) => {
                const cleanCode = code.trim().toUpperCase();
                if (typeof document !== "undefined") {
                  document.cookie = `user-coupon=${encodeURIComponent(cleanCode)}; path=/; max-age=86400; SameSite=Lax`;
                }
                await recalculatePricing({ couponCode: cleanCode });
                toast.success(`Promo code ${cleanCode} applied!`);
              }}
              onRemoveCoupon={async () => {
                if (typeof document !== "undefined") {
                  document.cookie = "user-coupon=; path=/; max-age=0; SameSite=Lax";
                }
                setAppliedCoupon(null);
                await recalculatePricing({ couponCode: null });
                toast.success("Promo code removed");
              }}
              selectedShippingRateId={selectedShippingRateId}
              onSelectShippingRate={(rateId) => {
                setSelectedShippingRateId(rateId);
                void recalculatePricing({ shippingRateId: rateId });
              }}
              paymentPlanType={paymentPlanType}
              showItemsList={true}
            />
          </div>
        </div>
      </main>
    </div>
  );
}

