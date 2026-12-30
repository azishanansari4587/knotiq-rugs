import type { Metadata } from "next";
import { cookies } from "next/headers";
import { getCartWithItems } from "@/actions/cart";
import { getCurrentSession } from "@/lib/auth-session";
import { COMPANY_FACTS } from "@/lib/company-facts";
import CartClient from "@/components/cart/CartClient";
import RecentlyViewedSection from "@/components/product/RecentlyViewedSection";
import { CartItemData } from "@/components/cart/CartItem";
import { getGlobalSettings } from "@/actions/global-settings";
import { getCartPricing, NormalizedPricingResponse } from "@/actions/cart-pricing";

export const metadata: Metadata = {
  title: "Shopping Bag | Knotiq Rugs",
  description:
    "Review your selected handmade artisan rugs, calculate international delivery, and proceed to secure checkout.",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function CartPage({
  searchParams,
}: {
  searchParams?: Promise<{ coupon?: string; ref?: string; currency?: string; country?: string }>;
}) {
  const resolvedParams = searchParams ? await searchParams : {};
  const isPriceVisible = (await getGlobalSettings())?.isPriceVisible ?? true;
  const cookieStore = await cookies();
  const cookieCoupon = cookieStore.get("user-coupon")?.value;
  const cookieRefCode = cookieStore.get("knotiq_ref_code")?.value;
  const cookieCurrency = cookieStore.get("user-currency")?.value?.toUpperCase();
  const cookieCountry = cookieStore.get("user-country")?.value;

  const initialCoupon = resolvedParams?.coupon
    ? String(resolvedParams.coupon).trim().toUpperCase()
    : resolvedParams?.ref
    ? String(resolvedParams.ref).trim().toUpperCase()
    : cookieCoupon
    ? String(cookieCoupon).trim().toUpperCase()
    : cookieRefCode
    ? String(cookieRefCode).trim().toUpperCase()
    : null;

  const initialCurrency = resolvedParams?.currency
    ? String(resolvedParams.currency).trim().toUpperCase()
    : cookieCurrency
    ? String(cookieCurrency).trim().toUpperCase()
    : "INR";

  const initialCountry = resolvedParams?.country
    ? String(resolvedParams.country).trim().toUpperCase()
    : cookieCountry
    ? String(cookieCountry).trim().toUpperCase()
    : "IN";

  const session = await getCurrentSession();
  const isLoggedIn = Boolean(session?.userId);

  let initialDbItems: CartItemData[] = [];
  let initialPricing: NormalizedPricingResponse | null = null;

  if (isLoggedIn && session?.userId) {
    try {
      const cart = await getCartWithItems();
      if (cart?.items && Array.isArray(cart.items)) {
        initialDbItems = cart.items.map((item) => ({
          id: item.id,
          productId: item.product.id,
          variantId: item.variant?.id || null,
          name: item.product.name,
          slug: item.product.slug,
          image: item.product.images?.[0]?.url || null,
          price: item.variant
            ? Number(item.variant.price)
            : Number(item.product.basePrice),
          size: item.variant?.size || "Standard",
          color: item.variant?.color || "Studio Original",
          quantity: item.quantity,
          stock: item.variant?.stock ?? 10,
          fulfillmentType: item.variant?.fulfillmentType || item.product.fulfillmentType || "Ready to ship",
          isDbItem: true,
        }));
      }

      initialPricing = await getCartPricing({
        currency: initialCurrency,
        destinationCountry: initialCountry,
        couponCode: initialCoupon,
      });
    } catch (err) {
      console.warn("Could not load DB cart items or pricing:", err);
    }
  }

  return (
    <div className="min-h-screen bg-bg pt-24 sm:pt-28 md:pt-36 pb-20">
      <CartClient
        initialDbItems={initialDbItems}
        isLoggedIn={isLoggedIn}
        initialCoupon={initialCoupon}
        initialPricing={initialPricing}
        initialCurrency={initialCurrency}
        initialCountry={initialCountry}
        supportPhone={COMPANY_FACTS.identity.supportPhone}
        whatsappNumber={COMPANY_FACTS.identity.whatsappNumber}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12">
        <RecentlyViewedSection variant="cart" minItems={2} isPriceVisible={isPriceVisible} />
      </div>
    </div>
  );
}
