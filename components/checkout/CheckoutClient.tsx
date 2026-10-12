"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2, MapPin, CreditCard, Package, ChevronRight, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { loadStripe } from "@stripe/stripe-js";
import { Elements, PaymentElement, useStripe, useElements } from "@stripe/react-stripe-js";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { createCheckoutOrder, verifyPayment } from "@/actions/checkout";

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

interface PaymentMethod {
    provider: "stripe" | "razorpay" | "cod";
    isTestMode: boolean;
}

interface CheckoutClientProps {
    cartItems: CartItem[];
    savedAddresses: SavedAddress[];
    enabledPaymentMethods: PaymentMethod[];
    subtotal: number;
    shipping: number;
    total: number;
}

export default function CheckoutClient({
    cartItems,
    savedAddresses,
    enabledPaymentMethods,
    subtotal,
    shipping,
    total,
}: CheckoutClientProps) {
    const router = useRouter();
    const [step, setStep] = useState<"address" | "payment">("address");
    const [selectedPayment, setSelectedPayment] = useState<"stripe" | "razorpay" | "cod">(
        enabledPaymentMethods[0]?.provider || "cod"
    );
    const [useNewAddress, setUseNewAddress] = useState(savedAddresses.length === 0);
    const [selectedAddressId, setSelectedAddressId] = useState(
        savedAddresses.find((a) => a.isDefault)?.id || savedAddresses[0]?.id || ""
    );

    // Address form state
    const [addressForm, setAddressForm] = useState({
        name: "",
        phone: "",
        street: "",
        city: "",
        state: "",
        zipCode: "",
        country: "India",
    });

    const [isProcessing, setIsProcessing] = useState(false);
    const [agreedToTerms, setAgreedToTerms] = useState(false);
    const [stripeClientSecret, setStripeClientSecret] = useState<string | null>(null);
    const [stripePublishableKey, setStripePublishableKey] = useState<string | null>(null);
    const [razorpayOrderId, setRazorpayOrderId] = useState<string | null>(null);
    const [razorpayKeyId, setRazorpayKeyId] = useState<string | null>(null);
    const [currentOrderId, setCurrentOrderId] = useState<string | null>(null);

    const handleAddressSubmit = () => {
        // Validate address
        if (useNewAddress) {
            if (
                !addressForm.name ||
                !addressForm.phone ||
                !addressForm.street ||
                !addressForm.city ||
                !addressForm.state ||
                !addressForm.zipCode
            ) {
                toast.error("Please fill all address fields");
                return;
            }
        } else {
            if (!selectedAddressId) {
                toast.error("Please select an address");
                return;
            }
        }

        setStep("payment");
    };

    const handlePlaceOrder = async () => {
        if (!agreedToTerms) {
            toast.error("Please confirm you are at least 18 years old and agree to the Terms of Service, Privacy Policy, and Refund Policy.");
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
                    name: "Customer", // You might want to add name to Address model
                    phone: selected.phone,
                    street: selected.street,
                    city: selected.city,
                    state: selected.state,
                    zipCode: selected.zipCode,
                    country: selected.country,
                };
            }

            // Create order
            const result = await createCheckoutOrder({
                shippingAddress,
                paymentMethod: selectedPayment,
            });

            if (!result.success) {
                toast.error(result.error || "Failed to create order");
                setIsProcessing(false);
                return;
            }

            setCurrentOrderId(result.orderId || null);

            // Handle based on payment method
            if (selectedPayment === "cod") {
                // COD - Redirect to success page
                toast.success(result.message || "Order placed successfully!");
                router.push(`/order/success?orderId=${result.orderId}`);
            } else if (selectedPayment === "stripe") {
                // Stripe - Show payment element
                setStripeClientSecret(result.clientSecret!);
                setStripePublishableKey(result.publishableKey!);
                setIsProcessing(false);
            } else if (selectedPayment === "razorpay") {
                // Razorpay - Open payment modal
                setRazorpayOrderId(result.razorpayOrderId!);
                setRazorpayKeyId(result.razorpayKeyId!);
                setIsProcessing(false);
                openRazorpay(result.razorpayOrderId!, result.razorpayKeyId!, result.orderId!);
            }
        } catch (error) {
            console.error("Error placing order:", error);
            toast.error("Something went wrong");
            setIsProcessing(false);
        }
    };

    const openRazorpay = (orderId: string, keyId: string, dbOrderId: string) => {
        const options = {
            key: keyId,
            amount: total * 100,
            currency: "INR",
            name: "Knotiq Rugs",
            description: "Order Payment",
            order_id: orderId,
            handler: async function (response: any) {
                // Verify payment
                const verifyResult = await verifyPayment({
                    orderId: dbOrderId,
                    paymentMethod: "razorpay",
                    paymentId: response.razorpay_payment_id,
                    razorpaySignature: response.razorpay_signature,
                });

                if (verifyResult.success) {
                    toast.success("Payment successful!");
                    router.push(`/order/success?orderId=${dbOrderId}`);
                } else {
                    toast.error("Payment verification failed");
                }
            },
            prefill: {
                name: addressForm.name,
                contact: addressForm.phone,
            },
            theme: {
                color: "#1c1917",
            },
        };

        const rzp = new (window as any).Razorpay(options);
        rzp.open();
    };

    return (
        <div className="min-h-screen bg-stone-50 py-12">
            <div className="container mx-auto px-4 max-w-7xl">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-serif font-bold text-stone-900 mb-2">Checkout</h1>
                    <p className="text-stone-600">Complete your order</p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Left Column - Checkout Form */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Step 1: Shipping Address */}
                        <div className="bg-white rounded-lg border border-stone-200 p-6">
                            <div className="flex items-center gap-3 mb-6">
                                <div
                                    className={`w-8 h-8 rounded-full flex items-center justify-center ${step === "address" ? "bg-stone-900 text-white" : "bg-stone-200 text-stone-600"
                                        }`}
                                >
                                    1
                                </div>
                                <h2 className="text-xl font-semibold text-stone-900">Shipping Address</h2>
                            </div>

                            {step === "address" && (
                                <>
                                    {savedAddresses.length > 0 && (
                                        <div className="mb-6">
                                            <RadioGroup
                                                value={useNewAddress ? "new" : "saved"}
                                                onValueChange={(value) => setUseNewAddress(value === "new")}
                                            >
                                                <div className="flex items-center space-x-2 mb-4">
                                                    <RadioGroupItem value="saved" id="saved" />
                                                    <Label htmlFor="saved" className="cursor-pointer">
                                                        Use saved address
                                                    </Label>
                                                </div>
                                                <div className="flex items-center space-x-2">
                                                    <RadioGroupItem value="new" id="new" />
                                                    <Label htmlFor="new" className="cursor-pointer">
                                                        Enter new address
                                                    </Label>
                                                </div>
                                            </RadioGroup>
                                        </div>
                                    )}

                                    {!useNewAddress && savedAddresses.length > 0 ? (
                                        <div className="space-y-3">
                                            {savedAddresses.map((address) => (
                                                <div
                                                    key={address.id}
                                                    onClick={() => setSelectedAddressId(address.id)}
                                                    className={`p-4 border-2 rounded-lg cursor-pointer transition-colors ${selectedAddressId === address.id
                                                        ? "border-stone-900 bg-stone-50"
                                                        : "border-stone-200 hover:border-stone-300"
                                                        }`}
                                                >
                                                    <div className="flex items-start justify-between">
                                                        <div className="flex items-start gap-3">
                                                            <MapPin className="w-5 h-5 text-stone-600 mt-1" />
                                                            <div>
                                                                <p className="font-medium text-stone-900">{address.type} Address</p>
                                                                <p className="text-sm text-stone-600 mt-1">{address.street}</p>
                                                                <p className="text-sm text-stone-600">
                                                                    {address.city}, {address.state} {address.zipCode}
                                                                </p>
                                                                <p className="text-sm text-stone-600">{address.phone}</p>
                                                            </div>
                                                        </div>
                                                        {address.isDefault && (
                                                            <span className="text-xs bg-stone-900 text-white px-2 py-1 rounded">
                                                                Default
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <div className="md:col-span-2">
                                                <Label htmlFor="name">Full Name</Label>
                                                <Input
                                                    id="name"
                                                    value={addressForm.name}
                                                    onChange={(e) => setAddressForm({ ...addressForm, name: e.target.value })}
                                                    placeholder="John Doe"
                                                    className="mt-1"
                                                />
                                            </div>
                                            <div className="md:col-span-2">
                                                <Label htmlFor="phone">Phone Number</Label>
                                                <Input
                                                    id="phone"
                                                    value={addressForm.phone}
                                                    onChange={(e) => setAddressForm({ ...addressForm, phone: e.target.value })}
                                                    placeholder="+91 98765 43210"
                                                    className="mt-1"
                                                />
                                            </div>
                                            <div className="md:col-span-2">
                                                <Label htmlFor="street">Street Address</Label>
                                                <Input
                                                    id="street"
                                                    value={addressForm.street}
                                                    onChange={(e) => setAddressForm({ ...addressForm, street: e.target.value })}
                                                    placeholder="123 Main Street, Apartment 4B"
                                                    className="mt-1"
                                                />
                                            </div>
                                            <div>
                                                <Label htmlFor="city">City</Label>
                                                <Input
                                                    id="city"
                                                    value={addressForm.city}
                                                    onChange={(e) => setAddressForm({ ...addressForm, city: e.target.value })}
                                                    placeholder="Mumbai"
                                                    className="mt-1"
                                                />
                                            </div>
                                            <div>
                                                <Label htmlFor="state">State</Label>
                                                <Input
                                                    id="state"
                                                    value={addressForm.state}
                                                    onChange={(e) => setAddressForm({ ...addressForm, state: e.target.value })}
                                                    placeholder="Maharashtra"
                                                    className="mt-1"
                                                />
                                            </div>
                                            <div>
                                                <Label htmlFor="zipCode">ZIP Code</Label>
                                                <Input
                                                    id="zipCode"
                                                    value={addressForm.zipCode}
                                                    onChange={(e) => setAddressForm({ ...addressForm, zipCode: e.target.value })}
                                                    placeholder="400001"
                                                    className="mt-1"
                                                />
                                            </div>
                                            <div>
                                                <Label htmlFor="country">Country</Label>
                                                <Input
                                                    id="country"
                                                    value={addressForm.country}
                                                    onChange={(e) => setAddressForm({ ...addressForm, country: e.target.value })}
                                                    placeholder="India"
                                                    className="mt-1"
                                                />
                                            </div>
                                        </div>
                                    )}

                                    <Button onClick={handleAddressSubmit} className="w-full mt-6 bg-stone-900 hover:bg-stone-800">
                                        Continue to Payment
                                        <ChevronRight className="ml-2 w-4 h-4" />
                                    </Button>
                                </>
                            )}

                            {step === "payment" && (
                                <div className="text-sm text-stone-600">
                                    <p className="flex items-center gap-2">
                                        <MapPin className="w-4 h-4" />
                                        {useNewAddress ? addressForm.street : savedAddresses.find((a) => a.id === selectedAddressId)?.street}
                                    </p>
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => setStep("address")}
                                        className="mt-2 text-stone-600 hover:text-stone-900"
                                    >
                                        Change Address
                                    </Button>
                                </div>
                            )}
                        </div>

                        {/* Step 2: Payment Method */}
                        {step === "payment" && (
                            <div className="bg-white rounded-lg border border-stone-200 p-6">
                                <div className="flex items-center gap-3 mb-6">
                                    <div className="w-8 h-8 rounded-full flex items-center justify-center bg-stone-900 text-white">
                                        2
                                    </div>
                                    <h2 className="text-xl font-semibold text-stone-900">Payment Method</h2>
                                </div>

                                {!stripeClientSecret && !razorpayOrderId && (
                                    <div className="space-y-3">
                                        {enabledPaymentMethods.map((method) => (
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
                                                        className="w-4 h-4"
                                                    />
                                                    <div className="flex-1">
                                                        <p className="font-medium text-stone-900">
                                                            {method.provider === "stripe" && "💳 Credit/Debit Card (Stripe)"}
                                                            {method.provider === "razorpay" && "🇮🇳 Razorpay (UPI, Cards, Net Banking)"}
                                                            {method.provider === "cod" && "💵 Cash on Delivery"}
                                                        </p>
                                                        <p className="text-sm text-stone-600 mt-1">
                                                            {method.provider === "stripe" && "Secure payment with Stripe"}
                                                            {method.provider === "razorpay" && "Pay with UPI, cards, or net banking"}
                                                            {method.provider === "cod" && "Pay when you receive your order"}
                                                        </p>
                                                        {method.isTestMode && method.provider !== "cod" && (
                                                            <span className="inline-block mt-2 text-xs bg-amber-100 text-amber-700 px-2 py-1 rounded">
                                                                Test Mode
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        ))}

                                        {/* Mandatory Legal & Age Consent */}
                                        <div className="mt-6 p-4 bg-stone-50 rounded-lg border border-stone-200">
                                            <label className="flex items-start gap-3 cursor-pointer select-none">
                                                <input
                                                    type="checkbox"
                                                    id="checkout-consent-checkbox"
                                                    checked={agreedToTerms}
                                                    onChange={(e) => setAgreedToTerms(e.target.checked)}
                                                    className="mt-1 h-4 w-4 rounded border-stone-300 text-stone-900 focus:ring-stone-900 cursor-pointer"
                                                />
                                                <span className="text-xs text-stone-600 leading-relaxed">
                                                    I confirm that I am at least 18 years old and I agree to Knotiq Rugs&apos;{" "}
                                                    <Link href="/terms" target="_blank" className="text-stone-900 underline font-medium hover:text-stone-700">Terms of Service</Link>,{" "}
                                                    <Link href="/privacy" target="_blank" className="text-stone-900 underline font-medium hover:text-stone-700">Privacy Policy</Link>, and{" "}
                                                    <Link href="/refund-policy" target="_blank" className="text-stone-900 underline font-medium hover:text-stone-700">Refund Policy</Link>. 
                                                    I understand that all pricing is 100% transparent with zero hidden fees.
                                                </span>
                                            </label>
                                        </div>

                                        <Button
                                            onClick={handlePlaceOrder}
                                            disabled={isProcessing}
                                            className="w-full mt-4 bg-stone-900 hover:bg-stone-800"
                                        >
                                            {isProcessing ? (
                                                <>
                                                    <Loader2 className="mr-2 w-4 h-4 animate-spin" />
                                                    Processing...
                                                </>
                                            ) : (
                                                <>Place Order - ₹{total.toLocaleString("en-IN")}</>
                                            )}
                                        </Button>
                                    </div>
                                )}

                                {/* Stripe Payment Element */}
                                {stripeClientSecret && stripePublishableKey && (
                                    <StripeCheckoutForm
                                        clientSecret={stripeClientSecret}
                                        publishableKey={stripePublishableKey}
                                        orderId={currentOrderId!}
                                        total={total}
                                    />
                                )}
                            </div>
                        )}
                    </div>

                    {/* Right Column - Order Summary */}
                    <div className="lg:col-span-1">
                        <div className="bg-white rounded-lg border border-stone-200 p-6 sticky top-24">
                            <h3 className="text-lg font-semibold text-stone-900 mb-4">Order Summary</h3>
                            <Separator className="mb-4" />

                            {/* Cart Items */}
                            <div className="space-y-3 mb-4">
                                {cartItems.map((item) => (
                                    <div key={item.id} className="flex gap-3">
                                        <div className="w-16 h-16 bg-stone-100 rounded-lg overflow-hidden flex-shrink-0">
                                            {item.image && (
                                                <img src={item.image} alt={item.productName} className="w-full h-full object-cover" />
                                            )}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="text-sm font-medium text-stone-900 truncate">{item.productName}</p>
                                            {(item.size || item.color) && (
                                                <p className="text-xs text-stone-600">
                                                    {item.size} {item.size && item.color && "•"} {item.color}
                                                </p>
                                            )}
                                            <p className="text-xs text-stone-600">Qty: {item.quantity}</p>
                                        </div>
                                        <div className="text-sm font-medium text-stone-900">
                                            ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <Separator className="my-4" />

                            {/* Totals */}
                            <div className="space-y-2">
                                <div className="flex justify-between text-sm">
                                    <span className="text-stone-600">Subtotal</span>
                                    <span className="text-stone-900">₹{subtotal.toLocaleString("en-IN")}</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-stone-600">Shipping</span>
                                    <span className="text-stone-900">
                                        {shipping === 0 ? "FREE" : `₹${shipping.toLocaleString("en-IN")}`}
                                    </span>
                                </div>
                                <Separator className="my-2" />
                                <div className="flex justify-between text-base font-semibold">
                                    <span className="text-stone-900">Total</span>
                                    <span className="text-stone-900">₹{total.toLocaleString("en-IN")}</span>
                                </div>
                            </div>

                            {/* Trust Guarantees */}
                            <div className="mt-6 pt-4 border-t border-stone-200 space-y-2 text-xs text-stone-600">
                                <div className="flex items-center gap-2">
                                    <ShieldCheck className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                                    <span>Zero Hidden Fees: Free worldwide insured shipping</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <ShieldCheck className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                                    <span>7-Day Hassle-Free Inspection & Return Guarantee</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <ShieldCheck className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                                    <span>Direct Artisan Loom Certificate of Authenticity</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Load Razorpay Script */}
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
}: {
    clientSecret: string;
    publishableKey: string;
    orderId: string;
    total: number;
}) {
    const stripePromise = loadStripe(publishableKey);

    return (
        <Elements stripe={stripePromise} options={{ clientSecret }}>
            <StripePaymentForm orderId={orderId} total={total} />
        </Elements>
    );
}

function StripePaymentForm({ orderId, total }: { orderId: string; total: number }) {
    const stripe = useStripe();
    const elements = useElements();
    const router = useRouter();
    const [isProcessing, setIsProcessing] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!stripe || !elements) {
            return;
        }

        setIsProcessing(true);

        const { error } = await stripe.confirmPayment({
            elements,
            confirmParams: {
                return_url: `${window.location.origin}/order/success?orderId=${orderId}`,
            },
        });

        if (error) {
            toast.error(error.message || "Payment failed");
            setIsProcessing(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <PaymentElement />
            <Button
                type="submit"
                disabled={!stripe || isProcessing}
                className="w-full bg-stone-900 hover:bg-stone-800"
            >
                {isProcessing ? (
                    <>
                        <Loader2 className="mr-2 w-4 h-4 animate-spin" />
                        Processing Payment...
                    </>
                ) : (
                    <>Pay ₹{total.toLocaleString("en-IN")}</>
                )}
            </Button>
        </form>
    );
}
