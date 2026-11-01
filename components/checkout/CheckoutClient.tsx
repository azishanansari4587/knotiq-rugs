"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
    Loader2,
    MapPin,
    ChevronRight,
    ShieldCheck,
    Truck,
    Clock,
    Info,
    CheckCircle2,
    ArrowLeft,
    Building2,
    Copy,
    Check,
    Globe,
    CreditCard,
    Banknote,
    Mail,
    Lock,
    ExternalLink,
    Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import { loadStripe } from "@stripe/stripe-js";
import { Elements, PaymentElement, useStripe, useElements } from "@stripe/react-stripe-js";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import {
    createCheckoutOrder,
    verifyPayment,
    getAvailableShippingRates,
    recalculateCheckoutPricing,
    AvailableShippingRateOption,
} from "@/actions/checkout";
import { CouponInput } from "@/components/checkout/CouponInput";
import { MilestonePlanExplainerDialog } from "@/components/checkout/MilestonePlanExplainerDialog";
import {
    resolveCountryCode,
    COMMON_DESTINATION_COUNTRIES,
    getDestinationIncotermAdvisory,
} from "@/lib/incoterms";

interface CartItem {
    id: string;
    productId: string;
    productName: string;
    image: string;
    size: string | null;
    color: string | null;
    quantity: number;
    price: number;
}

interface SavedAddress {
    id: string;
    type: string;
    street: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
    phone: string;
    isDefault: boolean;
}

export interface PaymentMethod {
    provider: "stripe" | "razorpay" | "cod" | "wire";
    isTestMode: boolean;
}

export interface TaxLineDisplay {
    name: string;
    rateFormatted: string;
    amountFormatted: string;
    inclusive: boolean;
    note?: string;
}

export interface CheckoutClientProps {
    cartItems: CartItem[];
    savedAddresses: SavedAddress[];
    enabledPaymentMethods: PaymentMethod[];
    subtotal: number;
    shipping: number;
    initialShippingRateId?: string | null;
    initialShippingRates?: AvailableShippingRateOption[];
    total: number;
    initialCoupon?: string | null;
    initialTaxLines?: TaxLineDisplay[];
    initialDutiesNotice?: string;
    enabledCurrencies?: string[];
    isGuest?: boolean;
    userEmail?: string | null;
}

function formatMoney(amount: number, currency: string) {
    try {
        const isZeroDecimal = ["JPY", "KRW"].includes(currency.toUpperCase());
        return new Intl.NumberFormat(currency === "INR" ? "en-IN" : "en-US", {
            style: "currency",
            currency: currency.toUpperCase(),
            maximumFractionDigits: isZeroDecimal ? 0 : 2,
            minimumFractionDigits: isZeroDecimal ? 0 : 2,
        }).format(amount);
    } catch {
        return `${currency.toUpperCase()} ${amount.toFixed(2)}`;
    }
}

export default function CheckoutClient({
    cartItems,
    savedAddresses,
    enabledPaymentMethods,
    subtotal: initialSubtotal,
    shipping: initialShipping,
    initialShippingRateId = null,
    initialShippingRates = [],
    initialCoupon = null,
    initialTaxLines = [],
    initialDutiesNotice = "",
    enabledCurrencies = ["INR", "USD", "EUR", "GBP", "AED"],
    isGuest = false,
    userEmail = null,
}: CheckoutClientProps) {
    const router = useRouter();
    const [step, setStep] = useState<"address" | "shipping" | "payment">("address");

    // Currency & Pricing state
    const [currency, setCurrency] = useState<string>("INR");
    const [currentSubtotal, setCurrentSubtotal] = useState<number>(initialSubtotal);
    const [currentShippingPrice, setCurrentShippingPrice] = useState<number>(initialShipping);
    const [currentDiscount, setCurrentDiscount] = useState<number>(0);
    const [currentTotal, setCurrentTotal] = useState<number>(
        Math.max(0, initialSubtotal + initialShipping)
    );
    const [isRecalculating, setIsRecalculating] = useState(false);

    // Guest details
    const [guestEmail, setGuestEmail] = useState<string>(userEmail || "");

    // Payment plan selection (Full vs 3-Stage Milestone)
    const [paymentPlanType, setPaymentPlanType] = useState<"FULL" | "MILESTONE_50_40_10">("FULL");
    const [agreedToMilestoneTerms, setAgreedToMilestoneTerms] = useState(false);
    const [isMilestoneExplainerOpen, setIsMilestoneExplainerOpen] = useState(false);

    // Selected payment method
    const [selectedPayment, setSelectedPayment] = useState<"stripe" | "razorpay" | "cod" | "wire">(
        enabledPaymentMethods[0]?.provider || "stripe"
    );
    const [useNewAddress, setUseNewAddress] = useState(savedAddresses.length === 0);
    const [selectedAddressId, setSelectedAddressId] = useState(
        savedAddresses.find((a) => a.isDefault)?.id || savedAddresses[0]?.id || ""
    );

    // Shipping address form state
    const [addressForm, setAddressForm] = useState({
        name: "",
        phone: "",
        street: "",
        city: "",
        state: "",
        zipCode: "",
        country: "India",
    });

    // Billing address form state
    const [isBillingSameAsShipping, setIsBillingSameAsShipping] = useState(true);
    const [billingAddressForm, setBillingAddressForm] = useState({
        name: "",
        phone: "",
        street: "",
        city: "",
        state: "",
        zipCode: "",
        country: "India",
    });

    // Shipping state (data-driven per destination)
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
                    insuranceText: "Complimentary all-risk door-to-door transit insurance included",
                    description: "Insured surface/air courier with tracking and delivery confirmation",
                    requiresQuote: false,
                },
            ]
    );

    const [selectedShippingRateId, setSelectedShippingRateId] = useState<string>(
        initialShippingRateId || initialShippingRates[0]?.id || "default_standard"
    );
    const [isLoadingShipping, setIsLoadingShipping] = useState(false);

    // Destination duties & Incoterm advisory
    const [dutiesNotice, setDutiesNotice] = useState<string>(
        initialDutiesNotice || getDestinationIncotermAdvisory("IN").dutiesNotice
    );
    const [incotermCode, setIncotermCode] = useState<string>("DOMESTIC");

    // Tax lines
    const [taxLines, setTaxLines] = useState<TaxLineDisplay[]>(initialTaxLines);

    // Order placement & gateway state
    const [isProcessing, setIsProcessing] = useState(false);
    const [agreedToTerms, setAgreedToTerms] = useState(false);
    const [stripeClientSecret, setStripeClientSecret] = useState<string | null>(null);
    const [stripePublishableKey, setStripePublishableKey] = useState<string | null>(null);
    const [razorpayOrderId, setRazorpayOrderId] = useState<string | null>(null);
    const [razorpayKeyId, setRazorpayKeyId] = useState<string | null>(null);
    const [currentOrderId, setCurrentOrderId] = useState<string | null>(null);

    // Bank wire proforma confirmation state
    const [wireConfirmation, setWireConfirmation] = useState<{
        orderId: string;
        orderNumber: string;
        amount: number;
        currency: string;
        wireInstructions: {
            beneficiary: string;
            bank: string;
            branch: string;
            accountNumber: string;
            ifsc: string;
            swift: string;
            reference: string;
            notes: string;
        };
    } | null>(null);
    const [copiedField, setCopiedField] = useState<string | null>(null);

    // Coupon state
    const [appliedCoupon, setAppliedCoupon] = useState<{
        code: string;
        couponId: string;
        type: string;
        discountAmount: number;
        freeShipping: boolean;
        savingsFormatted: string;
    } | null>(null);

    // Helper: Active destination country code
    const getActiveCountryCode = () => {
        if (useNewAddress) {
            return resolveCountryCode(addressForm.country);
        }
        const saved = savedAddresses.find((a) => a.id === selectedAddressId);
        return resolveCountryCode(saved?.country || "IN");
    };

    // Selected shipping rate object
    const selectedRate =
        availableShippingRates.find((r) => r.id === selectedShippingRateId) ||
        availableShippingRates[0];

    const effectiveShippingPrice = appliedCoupon?.freeShipping
        ? 0
        : selectedRate?.isFree
            ? 0
            : selectedRate?.price ?? currentShippingPrice;

    const effectiveDiscount = appliedCoupon?.discountAmount || currentDiscount;
    const effectiveTotal = Math.max(0, currentSubtotal - effectiveDiscount + effectiveShippingPrice);

    // Copy to clipboard helper
    const handleCopy = (text: string, field: string) => {
        navigator.clipboard.writeText(text);
        setCopiedField(field);
        toast.success(`Copied ${field} to clipboard`);
        setTimeout(() => setCopiedField(null), 2500);
    };

    // Currency Switcher handler
    const handleCurrencySwitch = async (newCurr: string) => {
        if (newCurr === currency || isRecalculating) return;
        setIsRecalculating(true);
        try {
            const countryCode = getActiveCountryCode();
            const res = await recalculateCheckoutPricing({
                currency: newCurr,
                destinationCountry: countryCode,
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

                if (res.shippingRates && res.shippingRates.length > 0) {
                    setAvailableShippingRates(res.shippingRates);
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

    // Transition from Address -> Shipping options
    const handleAddressSubmit = async () => {
        if (isGuest && (!guestEmail || !guestEmail.includes("@"))) {
            toast.error("Please provide a valid email address for order confirmation");
            return;
        }

        if (useNewAddress) {
            if (
                !addressForm.name ||
                !addressForm.phone ||
                !addressForm.street ||
                !addressForm.city ||
                !addressForm.state ||
                !addressForm.zipCode
            ) {
                toast.error("Please fill all shipping address fields");
                return;
            }
        } else {
            if (!selectedAddressId) {
                toast.error("Please select a delivery address");
                return;
            }
        }

        if (!isBillingSameAsShipping) {
            if (
                !billingAddressForm.name ||
                !billingAddressForm.street ||
                !billingAddressForm.city ||
                !billingAddressForm.state ||
                !billingAddressForm.zipCode
            ) {
                toast.error("Please complete the billing address fields");
                return;
            }
        }

        const countryCode = getActiveCountryCode();
        setIsLoadingShipping(true);

        try {
            const ratesResult = await getAvailableShippingRates(countryCode, currentSubtotal);
            if (ratesResult.success && ratesResult.rates.length > 0) {
                setAvailableShippingRates(ratesResult.rates);
                setSelectedShippingRateId(ratesResult.rates[0].id);
            }

            const advisory = getDestinationIncotermAdvisory(countryCode);
            setDutiesNotice(advisory.dutiesNotice);
            setIncotermCode(advisory.code);

            setStep("shipping");
        } catch (err) {
            console.error("Error refreshing shipping rates:", err);
            setStep("shipping");
        } finally {
            setIsLoadingShipping(false);
        }
    };

    // Transition from Shipping options -> Payment
    const handleShippingSubmit = () => {
        if (!selectedShippingRateId) {
            toast.error("Please select a shipping option");
            return;
        }

        if (selectedRate?.requiresQuote) {
            toast.info(
                "Notice: Oversized bespoke rugs require crating coordination. Our concierge team will confirm shipment dimensions.",
                { duration: 5000 }
            );
        }

        setStep("payment");
    };

    // Order Placement (Stripe, Razorpay, Wire, COD)
    const handlePlaceOrder = async () => {
        if (!agreedToTerms) {
            toast.error(
                "Please confirm that you agree to the Terms of Service, Privacy Policy, and Atelier Return Policy."
            );
            return;
        }

        setIsProcessing(true);

        try {
            // Get shipping address
            let shippingAddress;
            if (useNewAddress) {
                shippingAddress = addressForm;
            } else {
                const selected = savedAddresses.find((a) => a.id === selectedAddressId);
                if (!selected) {
                    toast.error("Please select an address");
                    setIsProcessing(false);
                    return;
                }
                shippingAddress = {
                    name: "Customer",
                    phone: selected.phone,
                    street: selected.street,
                    city: selected.city,
                    state: selected.state,
                    zipCode: selected.zipCode,
                    country: selected.country,
                };
            }

            const billingAddress = isBillingSameAsShipping ? null : billingAddressForm;

            if (paymentPlanType === "MILESTONE_50_40_10" && !agreedToMilestoneTerms) {
                toast.error("Please confirm your agreement to the 3-stage Milestone Payment Plan terms.");
                setIsProcessing(false);
                return;
            }

            if (paymentPlanType === "MILESTONE_50_40_10" && isGuest) {
                toast.error("Please sign in or create an account to use the 3-stage milestone payment plan.");
                setIsProcessing(false);
                return;
            }

            // Call server action to create checkout order with full audit tracking & stock reservation
            const result = await createCheckoutOrder({
                shippingAddress,
                billingAddress,
                isBillingSameAsShipping,
                email: isGuest ? guestEmail : userEmail || null,
                paymentMethod: selectedPayment,
                couponCode: appliedCoupon?.code || null,
                shippingRateId: selectedShippingRateId || null,
                currency: currency,
                paymentPlanType,
                milestoneConsent: paymentPlanType === "MILESTONE_50_40_10" ? agreedToMilestoneTerms : undefined,
            });

            if (!result.success) {
                toast.error(result.error || "Failed to create order");
                setIsProcessing(false);
                return;
            }

            setCurrentOrderId(result.orderId!);

            // Handle Bank Wire Transfer
            if (selectedPayment === "wire") {
                setIsProcessing(false);
                setWireConfirmation({
                    orderId: result.orderId!,
                    orderNumber: result.orderNumber || "PENDING",
                    amount: result.amount || effectiveTotal,
                    currency: result.currency || currency,
                    wireInstructions: (result as any).wireInstructions || {
                        beneficiary: "Knotiq Rugs Private Limited",
                        bank: "HDFC Bank Limited",
                        branch: "Bhadohi Main Branch, Carpet City, UP, India",
                        accountNumber: "50200088924102",
                        ifsc: "HDFC0001942",
                        swift: "HDFCINBB",
                        reference: `Order #${result.orderNumber}`,
                        notes: "Please quote your Order # in wire transfer remarks.",
                    },
                });
                toast.success("Proforma invoice generated! Please complete wire transfer.");
                return;
            }

            // Handle Stripe PaymentIntent
            if (selectedPayment === "stripe") {
                if (result.clientSecret && result.publishableKey) {
                    setStripeClientSecret(result.clientSecret);
                    setStripePublishableKey(result.publishableKey);
                    setIsProcessing(false);
                    return;
                } else {
                    toast.error("Failed to initialize Stripe payment");
                    setIsProcessing(false);
                    return;
                }
            }

            // Handle Razorpay Order
            if (selectedPayment === "razorpay") {
                if (result.razorpayOrderId && result.razorpayKeyId) {
                    setRazorpayOrderId(result.razorpayOrderId);
                    setRazorpayKeyId(result.razorpayKeyId);

                    const options = {
                        key: result.razorpayKeyId,
                        amount: result.amount,
                        currency: (result as any).currency || "INR",
                        name: "Knotiq Rugs",
                        description: `Order #${result.orderNumber}`,
                        order_id: result.razorpayOrderId,
                        handler: async function (response: {
                            razorpay_payment_id: string;
                            razorpay_order_id: string;
                            razorpay_signature: string;
                        }) {
                            try {
                                const verifyResult = await verifyPayment({
                                    orderId: result.orderId!,
                                    paymentId: response.razorpay_payment_id,
                                    razorpaySignature: response.razorpay_signature,
                                    paymentMethod: "razorpay",
                                });

                                if (verifyResult.success) {
                                    toast.success("Payment verified successfully!");
                                    router.push(`/order/success?orderId=${result.orderId}`);
                                } else {
                                    toast.error(verifyResult.error || "Payment verification failed");
                                    setIsProcessing(false);
                                }
                            } catch {
                                toast.error("Error verifying payment");
                                setIsProcessing(false);
                            }
                        },
                        prefill: {
                            name: shippingAddress.name,
                            contact: shippingAddress.phone,
                            email: isGuest ? guestEmail : userEmail || "",
                        },
                        theme: {
                            color: "#1c1917",
                        },
                        modal: {
                            ondismiss: function () {
                                setIsProcessing(false);
                                toast.info("Payment cancelled. You can try again.");
                            },
                        },
                    };

                    const rzp = new (window as unknown as {
                        Razorpay: new (opts: typeof options) => { open: () => void };
                    }).Razorpay(options);
                    rzp.open();
                    return;
                } else {
                    toast.error("Failed to initialize Razorpay");
                    setIsProcessing(false);
                    return;
                }
            }

            // Handle Cash on Delivery (COD)
            if (selectedPayment === "cod") {
                toast.success("Order placed successfully with Cash on Delivery!");
                router.push(`/order/success?orderId=${result.orderId}`);
            }
        } catch (error) {
            console.error("Checkout error:", error);
            toast.error("An unexpected error occurred during checkout");
            setIsProcessing(false);
        }
    };

    return (
        <div className="min-h-screen bg-stone-50 py-12">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Checkout Header & Breadcrumbs */}
                <div className="mb-8">
                    <div className="flex items-center gap-2 text-sm text-stone-500 mb-2">
                        <Link href="/cart" className="hover:text-stone-900 transition-colors">
                            Cart
                        </Link>
                        <ChevronRight className="w-4 h-4" />
                        <span className={step === "address" ? "text-stone-900 font-medium" : ""}>
                            1. Address & Contact
                        </span>
                        <ChevronRight className="w-4 h-4" />
                        <span className={step === "shipping" ? "text-stone-900 font-medium" : ""}>
                            2. Delivery & Duties
                        </span>
                        <ChevronRight className="w-4 h-4" />
                        <span className={step === "payment" ? "text-stone-900 font-medium" : ""}>
                            3. Payment
                        </span>
                    </div>
                    <h1 className="text-3xl font-serif font-bold text-stone-900">
                        {step === "address" && "Shipping & Contact Details"}
                        {step === "shipping" && "Delivery Method & Duties"}
                        {step === "payment" && "Payment & Final Review"}
                    </h1>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                    {/* Left Column: Multi-step checkout form */}
                    <div className="lg:col-span-7 space-y-6">
                        {/* STEP 1: Address Card */}
                        <div className="bg-white rounded-lg border border-stone-200 p-6 shadow-sm">
                            <div className="flex items-center justify-between mb-4">
                                <div className="flex items-center gap-3">
                                    <div
                                        className={`w-8 h-8 rounded-full flex items-center justify-center font-medium ${step === "address"
                                            ? "bg-stone-900 text-white"
                                            : "bg-emerald-100 text-emerald-800"
                                            }`}
                                    >
                                        {step === "address" ? "1" : <CheckCircle2 className="w-5 h-5" />}
                                    </div>
                                    <h2 className="text-xl font-semibold text-stone-900">
                                        1. Contact & Shipping Destination
                                    </h2>
                                </div>
                                {step !== "address" && (
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => setStep("address")}
                                        className="text-stone-600 hover:text-stone-900"
                                    >
                                        Edit
                                    </Button>
                                )}
                            </div>

                            {step === "address" ? (
                                <div className="space-y-4">
                                    {/* Guest Checkout Email Field */}
                                    {isGuest && (
                                        <div className="mb-4 p-4 rounded-lg bg-stone-50 border border-stone-200">
                                            <div className="flex items-center gap-2 mb-1.5">
                                                <Mail className="w-4 h-4 text-stone-700" />
                                                <Label htmlFor="guestEmail" className="font-semibold text-stone-900 text-sm">
                                                    Email Address for Order & Tracking
                                                </Label>
                                            </div>
                                            <Input
                                                id="guestEmail"
                                                type="email"
                                                value={guestEmail}
                                                onChange={(e) => setGuestEmail(e.target.value)}
                                                placeholder="buyer@domain.com"
                                                className="bg-white"
                                                required
                                            />
                                            <p className="text-xs text-stone-500 mt-1">
                                                We'll dispatch your bespoke artisan certificate, invoice, and courier tracking here.
                                            </p>
                                        </div>
                                    )}

                                    {/* Saved Addresses for Authenticated Buyers */}
                                    {savedAddresses.length > 0 && (
                                        <div className="space-y-3 mb-6">
                                            <Label className="text-stone-700">Saved Addresses</Label>
                                            <div className="space-y-2">
                                                {savedAddresses.map((addr) => (
                                                    <div
                                                        key={addr.id}
                                                        onClick={() => {
                                                            setSelectedAddressId(addr.id);
                                                            setUseNewAddress(false);
                                                        }}
                                                        className={`p-4 border rounded-lg cursor-pointer transition-colors ${!useNewAddress && selectedAddressId === addr.id
                                                            ? "border-stone-900 bg-stone-50"
                                                            : "border-stone-200 hover:border-stone-300"
                                                            }`}
                                                    >
                                                        <div className="flex items-start justify-between">
                                                            <div>
                                                                <span className="inline-block px-2 py-0.5 bg-stone-100 text-stone-700 text-xs rounded mb-1 font-medium">
                                                                    {addr.type}
                                                                </span>
                                                                <p className="text-sm font-medium text-stone-900">
                                                                    {addr.street}
                                                                </p>
                                                                <p className="text-sm text-stone-600">
                                                                    {addr.city}, {addr.state} {addr.zipCode}
                                                                </p>
                                                                <p className="text-sm text-stone-600 font-medium">
                                                                    {addr.country}
                                                                </p>
                                                                <p className="text-xs text-stone-500 mt-1">
                                                                    📞 {addr.phone}
                                                                </p>
                                                            </div>
                                                            {addr.isDefault && (
                                                                <span className="text-xs text-stone-500 font-medium">
                                                                    Default
                                                                </span>
                                                            )}
                                                        </div>
                                                    </div>
                                                ))}

                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    onClick={() => setUseNewAddress(true)}
                                                    className="w-full text-stone-700"
                                                >
                                                    + Deliver to a Different Address
                                                </Button>
                                            </div>
                                        </div>
                                    )}

                                    {/* New Shipping Address Input Fields */}
                                    {useNewAddress && (
                                        <div className="space-y-4 pt-2">
                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                                <div>
                                                    <Label htmlFor="fullName">Full Name</Label>
                                                    <Input
                                                        id="fullName"
                                                        value={addressForm.name}
                                                        onChange={(e) =>
                                                            setAddressForm({ ...addressForm, name: e.target.value })
                                                        }
                                                        placeholder="Sarah Jenkins"
                                                        className="mt-1"
                                                    />
                                                </div>
                                                <div>
                                                    <Label htmlFor="phone">Phone (for Courier Tracking)</Label>
                                                    <Input
                                                        id="phone"
                                                        value={addressForm.phone}
                                                        onChange={(e) =>
                                                            setAddressForm({ ...addressForm, phone: e.target.value })
                                                        }
                                                        placeholder="+1 555-0199 or +91 9876543210"
                                                        className="mt-1"
                                                    />
                                                </div>
                                            </div>

                                            <div>
                                                <Label htmlFor="street">Street Address & Apartment/Suite</Label>
                                                <Input
                                                    id="street"
                                                    value={addressForm.street}
                                                    onChange={(e) =>
                                                        setAddressForm({ ...addressForm, street: e.target.value })
                                                    }
                                                    placeholder="742 Evergreen Terrace, Suite 4B"
                                                    className="mt-1"
                                                />
                                            </div>

                                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                                <div>
                                                    <Label htmlFor="city">City</Label>
                                                    <Input
                                                        id="city"
                                                        value={addressForm.city}
                                                        onChange={(e) =>
                                                            setAddressForm({ ...addressForm, city: e.target.value })
                                                        }
                                                        placeholder="New York"
                                                        className="mt-1"
                                                    />
                                                </div>
                                                <div>
                                                    <Label htmlFor="state">State / Province</Label>
                                                    <Input
                                                        id="state"
                                                        value={addressForm.state}
                                                        onChange={(e) =>
                                                            setAddressForm({ ...addressForm, state: e.target.value })
                                                        }
                                                        placeholder="NY or UP"
                                                        className="mt-1"
                                                    />
                                                </div>
                                                <div>
                                                    <Label htmlFor="zipCode">Postal / ZIP Code</Label>
                                                    <Input
                                                        id="zipCode"
                                                        value={addressForm.zipCode}
                                                        onChange={(e) =>
                                                            setAddressForm({ ...addressForm, zipCode: e.target.value })
                                                        }
                                                        placeholder="10001"
                                                        className="mt-1"
                                                    />
                                                </div>
                                            </div>

                                            <div>
                                                <Label htmlFor="country">Destination Country</Label>
                                                <select
                                                    id="country"
                                                    value={addressForm.country}
                                                    onChange={(e) =>
                                                        setAddressForm({ ...addressForm, country: e.target.value })
                                                    }
                                                    className="w-full mt-1 h-10 px-3 rounded-md border border-stone-200 bg-white text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-stone-900"
                                                >
                                                    {COMMON_DESTINATION_COUNTRIES.map((c) => (
                                                        <option key={c.code} value={c.name}>
                                                            {c.flag} {c.name} ({c.code})
                                                        </option>
                                                    ))}
                                                </select>
                                            </div>
                                        </div>
                                    )}

                                    {/* Billing Address Toggle */}
                                    <div className="mt-6 pt-4 border-t border-stone-200">
                                        <label className="flex items-center gap-2.5 cursor-pointer text-sm text-stone-800 font-medium">
                                            <input
                                                type="checkbox"
                                                checked={isBillingSameAsShipping}
                                                onChange={(e) => setIsBillingSameAsShipping(e.target.checked)}
                                                className="w-4 h-4 rounded text-stone-900 border-stone-300 focus:ring-stone-900"
                                            />
                                            <span>Billing address is the same as shipping destination</span>
                                        </label>

                                        {!isBillingSameAsShipping && (
                                            <div className="mt-4 p-4 rounded-lg bg-stone-50 border border-stone-200 space-y-4">
                                                <h3 className="text-sm font-semibold text-stone-900">
                                                    Structured Billing Address
                                                </h3>

                                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                                    <div>
                                                        <Label htmlFor="billingName">Billing Contact / Entity</Label>
                                                        <Input
                                                            id="billingName"
                                                            value={billingAddressForm.name}
                                                            onChange={(e) =>
                                                                setBillingAddressForm({
                                                                    ...billingAddressForm,
                                                                    name: e.target.value,
                                                                })
                                                            }
                                                            placeholder="Entity or Full Name"
                                                            className="mt-1 bg-white"
                                                        />
                                                    </div>
                                                    <div>
                                                        <Label htmlFor="billingPhone">Billing Phone</Label>
                                                        <Input
                                                            id="billingPhone"
                                                            value={billingAddressForm.phone}
                                                            onChange={(e) =>
                                                                setBillingAddressForm({
                                                                    ...billingAddressForm,
                                                                    phone: e.target.value,
                                                                })
                                                            }
                                                            placeholder="Contact phone"
                                                            className="mt-1 bg-white"
                                                        />
                                                    </div>
                                                </div>

                                                <div>
                                                    <Label htmlFor="billingStreet">Street Address</Label>
                                                    <Input
                                                        id="billingStreet"
                                                        value={billingAddressForm.street}
                                                        onChange={(e) =>
                                                            setBillingAddressForm({
                                                                ...billingAddressForm,
                                                                street: e.target.value,
                                                            })
                                                        }
                                                        placeholder="Street, suite, building"
                                                        className="mt-1 bg-white"
                                                    />
                                                </div>

                                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                                    <div>
                                                        <Label htmlFor="billingCity">City</Label>
                                                        <Input
                                                            id="billingCity"
                                                            value={billingAddressForm.city}
                                                            onChange={(e) =>
                                                                setBillingAddressForm({
                                                                    ...billingAddressForm,
                                                                    city: e.target.value,
                                                                })
                                                            }
                                                            className="mt-1 bg-white"
                                                        />
                                                    </div>
                                                    <div>
                                                        <Label htmlFor="billingState">State / Region</Label>
                                                        <Input
                                                            id="billingState"
                                                            value={billingAddressForm.state}
                                                            onChange={(e) =>
                                                                setBillingAddressForm({
                                                                    ...billingAddressForm,
                                                                    state: e.target.value,
                                                                })
                                                            }
                                                            className="mt-1 bg-white"
                                                        />
                                                    </div>
                                                    <div>
                                                        <Label htmlFor="billingZip">Postal Code</Label>
                                                        <Input
                                                            id="billingZip"
                                                            value={billingAddressForm.zipCode}
                                                            onChange={(e) =>
                                                                setBillingAddressForm({
                                                                    ...billingAddressForm,
                                                                    zipCode: e.target.value,
                                                                })
                                                            }
                                                            className="mt-1 bg-white"
                                                        />
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    <Button
                                        onClick={handleAddressSubmit}
                                        disabled={isLoadingShipping}
                                        className="w-full mt-6 bg-stone-900 hover:bg-stone-800 text-white py-6 text-base"
                                    >
                                        {isLoadingShipping ? (
                                            <>
                                                <Loader2 className="mr-2 w-4 h-4 animate-spin" />
                                                Matching Delivery Rates...
                                            </>
                                        ) : (
                                            <>
                                                Continue to Delivery Options
                                                <ChevronRight className="ml-2 w-4 h-4" />
                                            </>
                                        )}
                                    </Button>
                                </div>
                            ) : (
                                <div className="text-sm text-stone-600 bg-stone-50 p-3 rounded-md flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <MapPin className="w-4 h-4 text-stone-500 flex-shrink-0" />
                                        <span>
                                            {useNewAddress
                                                ? `${addressForm.street}, ${addressForm.city}, ${addressForm.state} (${addressForm.country})`
                                                : `${savedAddresses.find((a) => a.id === selectedAddressId)?.street}, ${savedAddresses.find((a) => a.id === selectedAddressId)?.city} (${savedAddresses.find((a) => a.id === selectedAddressId)?.country})`}
                                        </span>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* STEP 2: Delivery & Shipping Options Card */}
                        <div className="bg-white rounded-lg border border-stone-200 p-6 shadow-sm">
                            <div className="flex items-center justify-between mb-4">
                                <div className="flex items-center gap-3">
                                    <div
                                        className={`w-8 h-8 rounded-full flex items-center justify-center font-medium ${step === "shipping"
                                            ? "bg-stone-900 text-white"
                                            : step === "payment"
                                                ? "bg-emerald-100 text-emerald-800"
                                                : "bg-stone-200 text-stone-600"
                                            }`}
                                    >
                                        {step === "payment" ? <CheckCircle2 className="w-5 h-5" /> : "2"}
                                    </div>
                                    <h2 className="text-xl font-semibold text-stone-900">
                                        2. Delivery Options & Incoterms
                                    </h2>
                                </div>
                                {step === "payment" && (
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => setStep("shipping")}
                                        className="text-stone-600 hover:text-stone-900"
                                    >
                                        Edit
                                    </Button>
                                )}
                            </div>

                            {step === "shipping" && (
                                <div className="space-y-4">
                                    <p className="text-xs text-stone-500">
                                        Select your preferred delivery tier for{" "}
                                        <span className="font-semibold text-stone-800">
                                            {getActiveCountryCode()}
                                        </span>
                                        :
                                    </p>

                                    <div className="space-y-3">
                                        {availableShippingRates.map((rate) => {
                                            const isSelected = selectedShippingRateId === rate.id;
                                            const isRateFree =
                                                appliedCoupon?.freeShipping ||
                                                rate.isFree ||
                                                rate.price === 0;

                                            return (
                                                <div
                                                    key={rate.id}
                                                    onClick={() => setSelectedShippingRateId(rate.id)}
                                                    className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${isSelected
                                                        ? "border-stone-900 bg-stone-50/70 shadow-sm"
                                                        : "border-stone-200 hover:border-stone-300"
                                                        }`}
                                                >
                                                    <div className="flex items-start gap-3">
                                                        <input
                                                            type="radio"
                                                            id={rate.id}
                                                            name="shipping_rate"
                                                            checked={isSelected}
                                                            onChange={() => setSelectedShippingRateId(rate.id)}
                                                            className="w-4 h-4 mt-1 text-stone-900 focus:ring-stone-900"
                                                        />
                                                        <div className="flex-1">
                                                            <div className="flex items-center justify-between">
                                                                <span className="font-semibold text-stone-900 text-sm">
                                                                    {rate.name}
                                                                </span>
                                                                <span
                                                                    className={`font-mono text-sm font-bold ${isRateFree
                                                                        ? "text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded"
                                                                        : "text-stone-900"
                                                                        }`}
                                                                >
                                                                    {isRateFree
                                                                        ? "FREE"
                                                                        : formatMoney(rate.price, currency)}
                                                                </span>
                                                            </div>

                                                            {rate.description && (
                                                                <p className="text-xs text-stone-600 mt-1">
                                                                    {rate.description}
                                                                </p>
                                                            )}

                                                            <div className="mt-2.5 flex flex-wrap items-center gap-3 text-xs">
                                                                {rate.etaMinDays && (
                                                                    <span className="inline-flex items-center gap-1 text-stone-600 bg-stone-100 px-2 py-0.5 rounded">
                                                                        <Clock className="w-3.5 h-3.5 text-stone-500" />
                                                                        ETA: {rate.etaMinDays}–{rate.etaMaxDays || rate.etaMinDays + 3} business days
                                                                    </span>
                                                                )}

                                                                {rate.insuranceText && (
                                                                    <span className="inline-flex items-center gap-1 text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200/60 font-medium">
                                                                        <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                                                                        {rate.insuranceText}
                                                                    </span>
                                                                )}

                                                                {rate.requiresQuote && (
                                                                    <span className="inline-flex items-center gap-1 text-amber-800 bg-amber-50 px-2 py-0.5 rounded border border-amber-200 font-medium">
                                                                        ⚠️ Custom wooden crate freight quote
                                                                    </span>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>

                                    {/* Destination Duties & Incoterms Advisory Notice */}
                                    <div className="mt-4 p-4 rounded-lg bg-stone-100/80 border border-stone-200 text-xs text-stone-700 leading-relaxed">
                                        <div className="flex items-start gap-2.5">
                                            <Info className="w-4 h-4 text-stone-600 flex-shrink-0 mt-0.5" />
                                            <div>
                                                <p className="font-semibold text-stone-900 mb-0.5">
                                                    International Duties & Incoterms ({incotermCode}):
                                                </p>
                                                <p>{dutiesNotice}</p>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-3 mt-6">
                                        <Button
                                            type="button"
                                            variant="outline"
                                            onClick={() => setStep("address")}
                                            className="px-4 py-6"
                                        >
                                            <ArrowLeft className="w-4 h-4 mr-2" />
                                            Back
                                        </Button>
                                        <Button
                                            type="button"
                                            onClick={handleShippingSubmit}
                                            className="flex-1 bg-stone-900 hover:bg-stone-800 text-white py-6 text-base"
                                        >
                                            Continue to Payment
                                            <ChevronRight className="ml-2 w-4 h-4" />
                                        </Button>
                                    </div>
                                </div>
                            )}

                            {step === "payment" && selectedRate && (
                                <div className="text-sm text-stone-600 bg-stone-50 p-3 rounded-md flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <Truck className="w-4 h-4 text-stone-500" />
                                        <span className="font-medium text-stone-900">
                                            {selectedRate.name}
                                        </span>
                                        <span className="text-xs text-stone-500">
                                            ({effectiveShippingPrice === 0 ? "FREE" : formatMoney(effectiveShippingPrice, currency)})
                                        </span>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* STEP 3: Payment Method Card */}
                        {step === "payment" && (
                            <div className="bg-white rounded-lg border border-stone-200 p-6 shadow-sm">
                                <div className="flex items-center gap-3 mb-6">
                                    <div className="w-8 h-8 rounded-full flex items-center justify-center bg-stone-900 text-white font-medium">
                                        3
                                    </div>
                                    <h2 className="text-xl font-semibold text-stone-900">
                                        3. Payment Authorization
                                    </h2>
                                </div>

                                {/* Bank Wire Transfer Proforma Invoice Card (when wire order placed) */}
                                {wireConfirmation ? (
                                    <div className="p-6 rounded-xl border-2 border-stone-900 bg-stone-50/80 space-y-5">
                                        <div className="flex items-center gap-3 text-emerald-800 bg-emerald-100/60 p-3 rounded-lg">
                                            <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
                                            <span className="font-semibold text-sm">
                                                Order #{wireConfirmation.orderNumber} Created — Proforma Ready
                                            </span>
                                        </div>

                                        <p className="text-xs text-stone-600 leading-relaxed">
                                            Your inventory has been reserved. Please transfer{" "}
                                            <span className="font-bold text-stone-900">
                                                {formatMoney(wireConfirmation.amount, wireConfirmation.currency)}
                                            </span>{" "}
                                            to the Knotiq Rugs Atelier institutional account below. We dispatch upon credit receipt.
                                        </p>

                                        <div className="space-y-3 bg-white p-4 rounded-lg border border-stone-200 text-xs">
                                            <div className="flex justify-between items-center py-1 border-b border-stone-100">
                                                <span className="text-stone-500">Beneficiary</span>
                                                <div className="flex items-center gap-2">
                                                    <span className="font-semibold text-stone-900">
                                                        {wireConfirmation.wireInstructions.beneficiary}
                                                    </span>
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            handleCopy(
                                                                wireConfirmation.wireInstructions.beneficiary,
                                                                "Beneficiary Name"
                                                            )
                                                        }
                                                        className="text-stone-400 hover:text-stone-700"
                                                    >
                                                        {copiedField === "Beneficiary Name" ? (
                                                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                                                        ) : (
                                                            <Copy className="w-3.5 h-3.5" />
                                                        )}
                                                    </button>
                                                </div>
                                            </div>

                                            <div className="flex justify-between items-center py-1 border-b border-stone-100">
                                                <span className="text-stone-500">Bank & Branch</span>
                                                <span className="font-medium text-stone-900">
                                                    {wireConfirmation.wireInstructions.bank} —{" "}
                                                    {wireConfirmation.wireInstructions.branch}
                                                </span>
                                            </div>

                                            <div className="flex justify-between items-center py-1 border-b border-stone-100">
                                                <span className="text-stone-500">Account Number</span>
                                                <div className="flex items-center gap-2">
                                                    <span className="font-mono font-bold text-stone-900">
                                                        {wireConfirmation.wireInstructions.accountNumber}
                                                    </span>
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            handleCopy(
                                                                wireConfirmation.wireInstructions.accountNumber,
                                                                "Account Number"
                                                            )
                                                        }
                                                        className="text-stone-400 hover:text-stone-700"
                                                    >
                                                        {copiedField === "Account Number" ? (
                                                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                                                        ) : (
                                                            <Copy className="w-3.5 h-3.5" />
                                                        )}
                                                    </button>
                                                </div>
                                            </div>

                                            <div className="flex justify-between items-center py-1 border-b border-stone-100">
                                                <span className="text-stone-500">IFSC (Domestic India)</span>
                                                <div className="flex items-center gap-2">
                                                    <span className="font-mono font-semibold text-stone-900">
                                                        {wireConfirmation.wireInstructions.ifsc}
                                                    </span>
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            handleCopy(
                                                                wireConfirmation.wireInstructions.ifsc,
                                                                "IFSC"
                                                            )
                                                        }
                                                        className="text-stone-400 hover:text-stone-700"
                                                    >
                                                        {copiedField === "IFSC" ? (
                                                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                                                        ) : (
                                                            <Copy className="w-3.5 h-3.5" />
                                                        )}
                                                    </button>
                                                </div>
                                            </div>

                                            <div className="flex justify-between items-center py-1 border-b border-stone-100">
                                                <span className="text-stone-500">SWIFT / BIC (International)</span>
                                                <div className="flex items-center gap-2">
                                                    <span className="font-mono font-semibold text-stone-900">
                                                        {wireConfirmation.wireInstructions.swift}
                                                    </span>
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            handleCopy(
                                                                wireConfirmation.wireInstructions.swift,
                                                                "SWIFT"
                                                            )
                                                        }
                                                        className="text-stone-400 hover:text-stone-700"
                                                    >
                                                        {copiedField === "SWIFT" ? (
                                                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                                                        ) : (
                                                            <Copy className="w-3.5 h-3.5" />
                                                        )}
                                                    </button>
                                                </div>
                                            </div>

                                            <div className="flex justify-between items-center py-1">
                                                <span className="text-stone-500">Transfer Reference</span>
                                                <div className="flex items-center gap-2">
                                                    <span className="font-mono font-bold text-amber-900 bg-amber-100 px-2 py-0.5 rounded">
                                                        {wireConfirmation.wireInstructions.reference}
                                                    </span>
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            handleCopy(
                                                                wireConfirmation.wireInstructions.reference,
                                                                "Reference"
                                                            )
                                                        }
                                                        className="text-stone-400 hover:text-stone-700"
                                                    >
                                                        {copiedField === "Reference" ? (
                                                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                                                        ) : (
                                                            <Copy className="w-3.5 h-3.5" />
                                                        )}
                                                    </button>
                                                </div>
                                            </div>
                                        </div>

                                        <Button
                                            type="button"
                                            onClick={() => router.push(`/order/success?orderId=${wireConfirmation.orderId}`)}
                                            className="w-full bg-stone-900 hover:bg-stone-800 text-white py-6"
                                        >
                                            View Order & Proforma Receipt
                                            <ExternalLink className="ml-2 w-4 h-4" />
                                        </Button>
                                    </div>
                                ) : !stripeClientSecret && !razorpayOrderId ? (
                                    <div className="space-y-4">
                                        {/* Milestone vs Full Payment Plan Selector Card */}
                                        <div className="p-4 rounded-xl border border-stone-300 bg-stone-50/70 space-y-3">
                                            <div className="flex items-center justify-between">
                                                <span className="text-xs font-mono uppercase tracking-wider text-amber-900 font-semibold flex items-center gap-1.5">
                                                    <Sparkles className="w-3.5 h-3.5 text-amber-700" />
                                                    Payment Schedule
                                                </span>
                                                <button
                                                    type="button"
                                                    onClick={() => setIsMilestoneExplainerOpen(true)}
                                                    className="text-xs text-stone-600 hover:text-stone-900 underline font-medium"
                                                >
                                                    How 3-stage payment works
                                                </button>
                                            </div>

                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                                <div
                                                    onClick={() => {
                                                        setPaymentPlanType("FULL");
                                                    }}
                                                    className={`p-3.5 rounded-lg border-2 cursor-pointer transition-all ${
                                                        paymentPlanType === "FULL"
                                                            ? "border-stone-900 bg-white shadow-xs"
                                                            : "border-stone-200 bg-white/50 hover:border-stone-300"
                                                    }`}
                                                >
                                                    <div className="flex items-center gap-2.5">
                                                        <input
                                                            type="radio"
                                                            checked={paymentPlanType === "FULL"}
                                                            onChange={() => setPaymentPlanType("FULL")}
                                                            className="w-4 h-4 text-stone-900 focus:ring-stone-900"
                                                        />
                                                        <div>
                                                            <p className="text-xs font-semibold text-stone-900">
                                                                Pay in Full (100%)
                                                            </p>
                                                            <p className="text-[11px] text-stone-500">
                                                                Settle entire order today
                                                            </p>
                                                        </div>
                                                    </div>
                                                </div>

                                                <div
                                                    onClick={() => {
                                                        setPaymentPlanType("MILESTONE_50_40_10");
                                                        if (selectedPayment === "wire" || selectedPayment === "cod") {
                                                            setSelectedPayment("stripe");
                                                        }
                                                    }}
                                                    className={`p-3.5 rounded-lg border-2 cursor-pointer transition-all ${
                                                        paymentPlanType === "MILESTONE_50_40_10"
                                                            ? "border-stone-900 bg-white shadow-xs"
                                                            : "border-stone-200 bg-white/50 hover:border-stone-300"
                                                    }`}
                                                >
                                                    <div className="flex items-center gap-2.5">
                                                        <input
                                                            type="radio"
                                                            checked={paymentPlanType === "MILESTONE_50_40_10"}
                                                            onChange={() => {
                                                                setPaymentPlanType("MILESTONE_50_40_10");
                                                                if (selectedPayment === "wire" || selectedPayment === "cod") {
                                                                    setSelectedPayment("stripe");
                                                                }
                                                            }}
                                                            className="w-4 h-4 text-stone-900 focus:ring-stone-900"
                                                        />
                                                        <div>
                                                            <div className="flex items-center gap-1.5">
                                                                <p className="text-xs font-semibold text-stone-900">
                                                                    Pay in 3 Stages
                                                                </p>
                                                                <span className="text-[10px] font-mono bg-amber-100 text-amber-900 px-1.5 py-0.2 rounded font-medium">
                                                                    50/40/10
                                                                </span>
                                                            </div>
                                                            <p className="text-[11px] text-stone-500">
                                                                50% now · 40% dispatch · 10% delivery
                                                            </p>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Milestone 3-Stage Breakdown Breakdown */}
                                            {paymentPlanType === "MILESTONE_50_40_10" && (
                                                <div className="mt-3 p-3.5 rounded-lg bg-white border border-stone-200 space-y-2.5 text-xs">
                                                    <div className="flex justify-between items-center text-stone-900 font-medium pb-2 border-b border-stone-100">
                                                        <span>Stage 1: Deposit (50%) &bull; Due Today</span>
                                                        <span className="font-semibold text-stone-900">
                                                            {formatMoney(Math.floor(effectiveTotal * 0.5), currency)}
                                                        </span>
                                                    </div>
                                                    <div className="flex justify-between items-center text-stone-600">
                                                        <span>Stage 2: Pre-Dispatch (40%) &bull; Before Dispatch</span>
                                                        <span>{formatMoney(Math.floor(effectiveTotal * 0.4), currency)}</span>
                                                    </div>
                                                    <div className="flex justify-between items-center text-stone-600">
                                                        <span>Stage 3: Completion (10%) &bull; 7 Days Post-Delivery</span>
                                                        <span>{formatMoney(effectiveTotal - Math.floor(effectiveTotal * 0.5) - Math.floor(effectiveTotal * 0.4), currency)}</span>
                                                    </div>

                                                    {isGuest && (
                                                        <div className="mt-2 p-2.5 rounded bg-amber-50 border border-amber-200 text-[11px] text-amber-900">
                                                            Note: Staged payment requires a registered customer account so subsequent installment links can be managed securely.
                                                        </div>
                                                    )}

                                                    <label className="flex items-start gap-2.5 pt-2 border-t border-stone-100 cursor-pointer">
                                                        <input
                                                            type="checkbox"
                                                            checked={agreedToMilestoneTerms}
                                                            onChange={(e) => setAgreedToMilestoneTerms(e.target.checked)}
                                                            className="w-4 h-4 mt-0.5 text-stone-900 rounded border-stone-300 focus:ring-stone-900"
                                                        />
                                                        <span className="text-[11px] text-stone-600 leading-snug">
                                                            I agree to the Milestone Payment Plan terms (50% deposit now to initiate weaving, 40% prior to dispatch, and 10% within 7 days of home delivery).
                                                        </span>
                                                    </label>
                                                </div>
                                            )}
                                        </div>

                                        <MilestonePlanExplainerDialog
                                            isOpen={isMilestoneExplainerOpen}
                                            onClose={() => setIsMilestoneExplainerOpen(false)}
                                        />

                                        {enabledPaymentMethods
                                            .filter((m) => paymentPlanType === "FULL" || (m.provider === "stripe" || m.provider === "razorpay"))
                                            .map((method) => (
                                            <div
                                                key={method.provider}
                                                onClick={() => setSelectedPayment(method.provider)}
                                                className={`p-4 border-2 rounded-lg cursor-pointer transition-colors ${selectedPayment === method.provider
                                                    ? "border-stone-900 bg-stone-50"
                                                    : "border-stone-200 hover:border-stone-300"
                                                    }`}
                                            >
                                                <div className="flex items-center gap-3">
                                                    <input
                                                        type="radio"
                                                        checked={selectedPayment === method.provider}
                                                        onChange={() => setSelectedPayment(method.provider)}
                                                        className="w-4 h-4 text-stone-900 focus:ring-stone-900"
                                                    />
                                                    <div className="flex-1">
                                                        <p className="font-medium text-stone-900 flex items-center gap-2">
                                                            {method.provider === "stripe" && (
                                                                <>
                                                                    <CreditCard className="w-4 h-4 text-stone-700" />
                                                                    Credit / Debit Card (Stripe Global)
                                                                </>
                                                            )}
                                                            {method.provider === "razorpay" && (
                                                                <>
                                                                    <span>🇮🇳</span>
                                                                    Razorpay (UPI, NetBanking, Cards)
                                                                </>
                                                            )}
                                                            {method.provider === "wire" && (
                                                                <>
                                                                    <Building2 className="w-4 h-4 text-stone-700" />
                                                                    Direct Bank Wire / SWIFT / RTGS (Proforma)
                                                                </>
                                                            )}
                                                            {method.provider === "cod" && (
                                                                <>
                                                                    <Banknote className="w-4 h-4 text-stone-700" />
                                                                    Cash on Delivery (Domestic Only)
                                                                </>
                                                            )}
                                                        </p>
                                                        <p className="text-xs text-stone-600 mt-0.5">
                                                            {method.provider === "stripe" && "Secure 256-bit encrypted checkout with Apple Pay & Google Pay"}
                                                            {method.provider === "razorpay" && "Instant domestic payment via Google Pay, PhonePe, Paytm, or Cards"}
                                                            {method.provider === "wire" && "Recommended for bespoke atelier rugs; proforma invoice provided"}
                                                            {method.provider === "cod" && "Pay physical cash upon delivery at your door"}
                                                        </p>
                                                    </div>
                                                    {method.isTestMode && (
                                                        <span className="text-xs bg-amber-100 text-amber-800 px-2 py-0.5 rounded font-mono">
                                                            TEST
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        ))}

                                        {/* Mandatory Terms & Conditions Checkbox */}
                                        <div className="mt-6 pt-4 border-t border-stone-200">
                                            <label className="flex items-start gap-3 cursor-pointer">
                                                <input
                                                    type="checkbox"
                                                    checked={agreedToTerms}
                                                    onChange={(e) => setAgreedToTerms(e.target.checked)}
                                                    className="w-4 h-4 mt-0.5 text-stone-900 rounded border-stone-300 focus:ring-stone-900"
                                                />
                                                <span className="text-xs text-stone-600 leading-relaxed">
                                                    I confirm that I am at least 18 years old and agree to the{" "}
                                                    <Link href="/terms" className="text-stone-900 underline" target="_blank">
                                                        Terms of Service
                                                    </Link>
                                                    ,{" "}
                                                    <Link href="/privacy" className="text-stone-900 underline" target="_blank">
                                                        Privacy Policy
                                                    </Link>
                                                    , and{" "}
                                                    <Link href="/refunds" className="text-stone-900 underline" target="_blank">
                                                        Refund Policy
                                                    </Link>
                                                    . All international shipments are delivered under DAP terms.
                                                </span>
                                            </label>
                                        </div>

                                        <Button
                                            onClick={handlePlaceOrder}
                                            disabled={isProcessing}
                                            className="w-full mt-6 bg-stone-900 hover:bg-stone-800 text-white py-6 text-base font-medium"
                                        >
                                            {isProcessing ? (
                                                <>
                                                    <Loader2 className="mr-2 w-4 h-4 animate-spin" />
                                                    Authorizing Payment...
                                                </>
                                            ) : paymentPlanType === "MILESTONE_50_40_10" ? (
                                                `Place Order • Pay Deposit ${formatMoney(Math.floor(effectiveTotal * 0.5), currency)} (50%)`
                                            ) : (
                                                `Place Order • ${formatMoney(effectiveTotal, currency)}`
                                            )}
                                        </Button>
                                    </div>
                                ) : null}

                                {/* Stripe Payment Element Drawer */}
                                {stripeClientSecret && stripePublishableKey && (
                                    <div className="mt-4">
                                        <StripeCheckoutForm
                                            clientSecret={stripeClientSecret}
                                            publishableKey={stripePublishableKey}
                                            orderId={currentOrderId!}
                                            total={effectiveTotal}
                                            currency={currency}
                                        />
                                    </div>
                                )}
                            </div>
                        )}
                    </div>

                    {/* Right Column: Order Summary & Itemized Breakdown */}
                    <div className="lg:col-span-5">
                        <div className="bg-white rounded-lg border border-stone-200 p-6 sticky top-24 shadow-sm">
                            {/* Multi-Currency Selector Toolbar */}
                            {enabledCurrencies && enabledCurrencies.length > 1 && (
                                <div className="mb-4 p-3 bg-stone-100/90 rounded-lg border border-stone-200/60">
                                    <div className="flex items-center justify-between mb-2">
                                        <span className="text-xs font-semibold uppercase tracking-wider text-stone-700 flex items-center gap-1.5">
                                            <Globe className="w-3.5 h-3.5 text-stone-500" />
                                            Checkout Currency
                                        </span>
                                        <span className="text-[11px] text-stone-500 font-mono">
                                            {isRecalculating ? "Updating FX..." : "Live Rates"}
                                        </span>
                                    </div>
                                    <div className="flex flex-wrap gap-1.5">
                                        {enabledCurrencies.map((curr) => (
                                            <button
                                                key={curr}
                                                type="button"
                                                onClick={() => handleCurrencySwitch(curr)}
                                                disabled={isRecalculating}
                                                className={`px-2.5 py-1 text-xs font-mono font-medium rounded transition-all ${currency === curr
                                                    ? "bg-stone-900 text-white shadow-sm font-bold"
                                                    : "bg-white text-stone-700 hover:bg-stone-200 border border-stone-200"
                                                    }`}
                                            >
                                                {curr}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}

                            <h2 className="text-lg font-serif font-bold text-stone-900 mb-4 pb-2 border-b border-stone-100 flex items-center justify-between">
                                <span>Order Summary</span>
                                <span className="text-xs font-mono font-normal text-stone-500">
                                    {cartItems.length} {cartItems.length === 1 ? "rug" : "rugs"}
                                </span>
                            </h2>

                            {/* Item list */}
                            <div className="space-y-3 mb-4 max-h-72 overflow-y-auto pr-1 divide-y divide-stone-100">
                                {cartItems.map((item) => (
                                    <div key={item.id} className="pt-3 first:pt-0 flex gap-3">
                                        <img
                                            src={item.image || "/placeholder.jpg"}
                                            alt={item.productName}
                                            className="w-16 h-16 object-cover rounded border border-stone-200 flex-shrink-0"
                                        />
                                        <div className="flex-1 min-w-0">
                                            <p className="font-medium text-stone-900 text-sm truncate">
                                                {item.productName}
                                            </p>
                                            {(item.size || item.color) && (
                                                <p className="text-xs text-stone-500">
                                                    {item.size} {item.color && `• ${item.color}`}
                                                </p>
                                            )}
                                            <div className="flex justify-between items-center mt-1">
                                                <span className="text-xs text-stone-500">Qty: {item.quantity}</span>
                                                <span className="text-xs font-semibold text-stone-900">
                                                    {formatMoney(item.price * item.quantity, currency)}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {/* Coupon Code Input */}
                            <div className="py-2 mb-2">
                                <CouponInput
                                    lines={cartItems.map((item) => ({
                                        id: item.id,
                                        productId: item.productId,
                                        title: item.productName,
                                        quantity: item.quantity,
                                        unitPrice: item.price,
                                    }))}
                                    currency={currency}
                                    destinationCountry={getActiveCountryCode()}
                                    initialCode={initialCoupon}
                                    appliedCode={appliedCoupon?.code}
                                    appliedDiscountFormatted={appliedCoupon?.savingsFormatted}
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

                            <Separator className="my-4" />

                            {/* Itemized Totals Breakdown */}
                            <div className="space-y-2 text-sm">
                                <div className="flex justify-between">
                                    <span className="text-stone-600">Subtotal</span>
                                    <span className="text-stone-900 font-medium">
                                        {formatMoney(currentSubtotal, currency)}
                                    </span>
                                </div>

                                {effectiveDiscount > 0 && (
                                    <div className="flex justify-between text-emerald-700 font-medium">
                                        <span className="flex items-center gap-1.5">
                                            Promotional Discount
                                            <span className="font-mono text-xs px-1.5 py-0.5 bg-emerald-100 rounded text-emerald-900">
                                                {appliedCoupon?.code}
                                            </span>
                                        </span>
                                        <span>-{formatMoney(effectiveDiscount, currency)}</span>
                                    </div>
                                )}

                                <div className="flex justify-between items-center">
                                    <div className="text-stone-600 flex items-center gap-1">
                                        <span>Shipping</span>
                                        {selectedRate && (
                                            <span className="text-xs text-stone-400 font-normal">
                                                ({selectedRate.name})
                                            </span>
                                        )}
                                    </div>
                                    <span
                                        className={`font-medium ${effectiveShippingPrice === 0 ? "text-emerald-700 font-bold" : "text-stone-900"
                                            }`}
                                    >
                                        {effectiveShippingPrice === 0
                                            ? "FREE"
                                            : formatMoney(effectiveShippingPrice, currency)}
                                    </span>
                                </div>

                                {/* Statutory Tax Breakdown Lines */}
                                {taxLines.length > 0 ? (
                                    taxLines.map((line, idx) => (
                                        <div
                                            key={idx}
                                            className="flex justify-between text-xs text-stone-500 border-l-2 border-stone-200 pl-2 py-0.5"
                                        >
                                            <span>
                                                {line.name} {line.inclusive ? "(inclusive)" : ""}
                                            </span>
                                            <span>{line.amountFormatted}</span>
                                        </div>
                                    ))
                                ) : (
                                    <div className="flex justify-between text-xs text-stone-500 border-l-2 border-stone-200 pl-2 py-0.5">
                                        <span>Taxes</span>
                                        <span>Included in pricing</span>
                                    </div>
                                )}

                                <Separator className="my-3" />

                                <div className="flex justify-between text-base font-serif font-bold text-stone-900">
                                    <span>Total Due</span>
                                    <span>{formatMoney(effectiveTotal, currency)}</span>
                                </div>
                            </div>

                            {/* Trust & Artisan Authenticity Strip */}
                            <div className="mt-6 pt-4 border-t border-stone-200 space-y-2.5 text-xs text-stone-600">
                                <div className="flex items-start gap-2">
                                    <ShieldCheck className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                                    <span>
                                        {selectedRate?.insuranceText ||
                                            "100% full replacement value door-to-door transit insurance included."}
                                    </span>
                                </div>
                                <div className="flex items-start gap-2">
                                    <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                                    <span>7-Day Hassle-Free In-Home Placement & Inspection Guarantee</span>
                                </div>
                                <div className="flex items-start gap-2">
                                    <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                                    <span>Handcrafted in Bhadohi: Individual Certificate of Authenticity</span>
                                </div>
                                <div className="flex items-start gap-2 text-stone-400 text-[11px] pt-1">
                                    <Lock className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
                                    <span>Bank-grade 256-bit TLS encrypted transaction authorization</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Load Razorpay SDK Script */}
            {razorpayKeyId && (
                <script src="https://checkout.razorpay.com/v1/checkout.js" async></script>
            )}
        </div>
    );
}

// Stripe Checkout Form Component
function StripeCheckoutForm({
    clientSecret,
    publishableKey,
    orderId,
    total,
    currency,
}: {
    clientSecret: string;
    publishableKey: string;
    orderId: string;
    total: number;
    currency: string;
}) {
    const stripePromise = loadStripe(publishableKey);

    return (
        <Elements
            stripe={stripePromise}
            options={{
                clientSecret,
                appearance: {
                    theme: "stripe",
                    variables: {
                        colorPrimary: "#1c1917",
                    },
                },
            }}
        >
            <StripePaymentForm orderId={orderId} total={total} currency={currency} />
        </Elements>
    );
}

function StripePaymentForm({
    orderId,
    total,
    currency,
}: {
    orderId: string;
    total: number;
    currency: string;
}) {
    const stripe = useStripe();
    const elements = useElements();
    const router = useRouter();
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!stripe || !elements) {
            return;
        }

        setIsSubmitting(true);

        const { error, paymentIntent } = await stripe.confirmPayment({
            elements,
            confirmParams: {
                return_url: `${window.location.origin}/order/success?orderId=${orderId}`,
            },
            redirect: "if_required",
        });

        if (error) {
            toast.error(error.message || "Payment failed");
            setIsSubmitting(false);
        } else if (paymentIntent && paymentIntent.status === "succeeded") {
            toast.success("Payment succeeded!");
            router.push(`/order/success?orderId=${orderId}`);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <PaymentElement />
            <Button
                type="submit"
                disabled={!stripe || isSubmitting}
                className="w-full bg-stone-900 hover:bg-stone-800 text-white py-6 font-medium"
            >
                {isSubmitting ? (
                    <>
                        <Loader2 className="mr-2 w-4 h-4 animate-spin" />
                        Processing Card Payment...
                    </>
                ) : (
                    `Authorize Card Payment • ${formatMoney(total, currency)}`
                )}
            </Button>
        </form>
    );
}
