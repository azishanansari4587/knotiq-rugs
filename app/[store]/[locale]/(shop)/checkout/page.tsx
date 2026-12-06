import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { getCurrentSession } from "@/lib/auth-session";
import { getCartWithItems } from "@/actions/cart";
import { getEnabledPaymentMethods, getAvailableShippingRates } from "@/actions/checkout";
import { calculatePricing } from "@/lib/checkout/pricing-engine";
import { resolveCountryCode } from "@/lib/incoterms";
import { db } from "@/lib/db";
import CheckoutClient from "@/components/checkout/CheckoutClient";
import { getCartPricing } from "@/actions/cart-pricing";
import { verifyAndLoadSnapshot } from "@/lib/checkout/cart-snapshot";

export const metadata: Metadata = {
  title: "Secure Checkout | Knotiq Rugs",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function CheckoutPage({
    searchParams,
}: {
    searchParams?: Promise<{ coupon?: string; currency?: string; snapshot?: string }>;
}) {
    // Check cryptographically signed authentication or guest checkout permission
    const session = await getCurrentSession();
    const settings = await db.settings.findUnique({ where: { id: "settings" } });
    const guestEnabled = (settings as any)?.guestCheckoutEnabled ?? false;

    if (!session?.userId && !guestEnabled) {
        redirect("/login?redirect=/checkout");
    }

    const resolvedParams = searchParams ? await searchParams : {};

    const userId = session?.userId || null;
    let userEmail: string | null = null;

    if (userId) {
        const userRec = await db.user.findUnique({
            where: { id: userId },
            select: { email: true },
        });
        userEmail = userRec?.email || null;
    }

    const enabledCurrencies = Array.isArray((settings as any)?.enabledCurrencies)
        ? ((settings as any).enabledCurrencies as string[])
        : ["INR", "USD", "EUR", "GBP", "AED", "CAD", "AUD"];

    const cookieStore = await cookies();
    const cookieCurrency = cookieStore.get("user-currency")?.value?.toUpperCase();
    const cookieCoupon = cookieStore.get("user-coupon")?.value;
    const queryCurrency = resolvedParams?.currency
        ? String(resolvedParams.currency).trim().toUpperCase()
        : null;
    const queryCoupon = resolvedParams?.coupon
        ? String(resolvedParams.coupon).trim().toUpperCase()
        : null;
    const initialCoupon = queryCoupon || (cookieCoupon ? String(cookieCoupon).trim().toUpperCase() : null);

    let effectiveCurrency = "INR";
    if (queryCurrency && enabledCurrencies.includes(queryCurrency)) {
        effectiveCurrency = queryCurrency;
    } else if (cookieCurrency && enabledCurrencies.includes(cookieCurrency)) {
        effectiveCurrency = cookieCurrency;
    }

    // Get cart
    const cart = await getCartWithItems();

    if (!cart || cart.items.length === 0) {
        redirect("/cart");
    }

    // Get enabled payment methods
    const paymentMethodsResult = await getEnabledPaymentMethods();
    const enabledPaymentMethods = paymentMethodsResult.data || [];

    if (enabledPaymentMethods.length === 0) {
        // No payment methods enabled - show error
        return (
            <div className="min-h-screen bg-stone-50 flex items-center justify-center px-4">
                <div className="text-center max-w-md">
                    <div className="w-20 h-20 mx-auto mb-6 bg-red-100 rounded-full flex items-center justify-center">
                        <svg
                            className="w-10 h-10 text-red-600"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                            />
                        </svg>
                    </div>
                    <h1 className="text-2xl font-serif font-bold text-stone-900 mb-3">
                        Checkout Unavailable
                    </h1>
                    <p className="text-stone-600 mb-6">
                        No payment methods are currently available. Please contact support or try again later.
                    </p>
                    <a
                        href="/contact"
                        className="inline-block px-6 py-3 bg-stone-900 text-white rounded-lg hover:bg-stone-800 transition-colors"
                    >
                        Contact Support
                    </a>
                </div>
            </div>
        );
    }

    // Get user's saved addresses
    const addresses = userId
        ? await db.address.findMany({
            where: { userId },
            orderBy: { isDefault: "desc" },
        })
        : [];

    // Calculate initial dynamic pricing via Single Source of Truth Pricing Engine
    const pricingLines = cart.items.map((item) => {
        const rawPrice = item.variant ? item.variant.price : item.product.basePrice;
        const unitPrice = item.variant
            ? Number(item.variant.price)
            : Number(item.product.basePrice);
        return {
            id: item.id,
            productId: item.productId,
            variantId: item.variantId,
            title: item.product.name,
            collectionId: item.product.collectionId,
            categoryId: item.product.categoryId,
            quantity: item.quantity,
            unitPrice,
        };
    });

    const cookieSnapshot = cookieStore.get("cart-pricing-snapshot")?.value;
    const querySnapshot = resolvedParams?.snapshot ? String(resolvedParams.snapshot).trim() : null;
    const snapshotToken = querySnapshot || cookieSnapshot || null;

    let lockedSnapshot = null;
    if (snapshotToken) {
        const snapRes = verifyAndLoadSnapshot(snapshotToken, pricingLines);
        if (snapRes.valid && snapRes.snapshot) {
            lockedSnapshot = snapRes.snapshot;
        }
    }

    const defaultAddress = addresses.find((a) => a.isDefault) || addresses[0];
    const initialCountry = resolveCountryCode(
        lockedSnapshot?.destinationCountry || defaultAddress?.country || cookieStore.get("user-country")?.value || "IN"
    );

    if (lockedSnapshot && lockedSnapshot.currency) {
        effectiveCurrency = lockedSnapshot.currency;
    }

    const initialPricing = await getCartPricing({
        lines: pricingLines.map((l) => ({
            id: l.id,
            productId: l.productId,
            variantId: l.variantId || null,
            quantity: l.quantity,
            unitPriceBase: l.unitPrice,
        })),
        currency: effectiveCurrency,
        destinationCountry: initialCountry,
        destinationState: defaultAddress?.state,
        couponCode: lockedSnapshot?.coupon?.code || initialCoupon,
        shippingRateId: lockedSnapshot?.shipping.rateId,
    });

    const pricing = await calculatePricing({
        lines: pricingLines,
        destinationCountry: initialCountry,
        destinationState: defaultAddress?.state,
        currency: effectiveCurrency,
        couponCode: lockedSnapshot?.coupon?.code || initialCoupon,
        shippingRateId: initialPricing.shipping.rateId,
        customer: userId ? { id: userId, email: userEmail || undefined } : undefined,
    });

    const initialAppliedCoupon = pricing.coupon?.isValid
        ? {
            code: pricing.coupon.code,
            couponId: pricing.coupon.couponId || "",
            type: pricing.coupon.type || "PERCENT",
            discountAmount: pricing.discountTotal.toNumber(),
            freeShipping: pricing.coupon.freeShipping,
            savingsFormatted: pricing.breakdown.discountTotalFormatted,
        }
        : null;

    const shippingRatesRes = await getAvailableShippingRates(
        initialCountry,
        pricing.subtotal.toNumber()
    );

    return (
        <CheckoutClient
            cartItems={cart.items.map((item) => ({
                id: item.id,
                productId: item.product.id,
                variantId: item.variantId || item.variant?.id || null,
                unitPriceBase: item.variant
                    ? Number(item.variant.price)
                    : Number(item.product.basePrice),
                productName: item.product.name,
                image: item.product.images[0]?.url || "",
                size: item.variant?.size || null,
                color: item.variant?.color || null,
                quantity: item.quantity,
                price: item.variant
                    ? Number(item.variant.price)
                    : Number(item.product.basePrice),
            }))}
            savedAddresses={addresses.map((addr) => ({
                id: addr.id,
                type: addr.type,
                street: addr.street,
                city: addr.city,
                state: addr.state,
                zipCode: addr.zipCode,
                country: addr.country,
                phone: addr.phone,
                isDefault: addr.isDefault,
            }))}
            enabledPaymentMethods={enabledPaymentMethods.map((method) => ({
                provider: method.provider as "stripe" | "razorpay" | "cod" | "wire",
                isTestMode: method.isTestMode,
            }))}
            subtotal={pricing.subtotal.toNumber()}
            shipping={pricing.shipping.price.toNumber()}
            initialShippingRateId={pricing.shipping.rateId}
            initialShippingRates={shippingRatesRes.rates}
            total={pricing.total.toNumber()}
            initialCoupon={initialCoupon}
            initialDiscount={pricing.discountTotal.toNumber()}
            initialAppliedCoupon={initialAppliedCoupon}
            initialTaxLines={pricing.breakdown.taxLines}
            initialDutiesNotice={pricing.breakdown.dutiesNotice}
            enabledCurrencies={enabledCurrencies}
            isGuest={!userId}
            userEmail={userEmail || ""}
            initialCurrency={effectiveCurrency}
            initialFxRate={pricing.fxRate}
            initialPricing={initialPricing}
        />
    );
}
