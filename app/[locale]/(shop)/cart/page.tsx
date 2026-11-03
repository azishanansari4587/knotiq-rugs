import type { Metadata } from "next";
import { cookies } from "next/headers";
import { getCartWithItems } from "@/actions/cart";
import { getCurrentSession } from "@/lib/auth-session";
import { COMPANY_FACTS } from "@/lib/company-facts";
import CartClient from "@/components/cart/CartClient";
import { CartItemData } from "@/components/cart/CartItem";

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
  searchParams?: Promise<{ coupon?: string }>;
}) {
  const resolvedParams = searchParams ? await searchParams : {};
  const cookieStore = await cookies();
  const cookieCoupon = cookieStore.get("user-coupon")?.value;
  const initialCoupon = resolvedParams?.coupon
    ? String(resolvedParams.coupon).trim().toUpperCase()
    : cookieCoupon
    ? String(cookieCoupon).trim().toUpperCase()
    : null;

  const session = await getCurrentSession();
  const isLoggedIn = Boolean(session?.userId);

  let initialDbItems: CartItemData[] = [];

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
    } catch (err) {
      console.warn("Could not load DB cart items:", err);
    }
  }

  return (
    <div className="min-h-screen bg-bg pt-24 sm:pt-28 md:pt-36 pb-20">
      <CartClient
        initialDbItems={initialDbItems}
        isLoggedIn={isLoggedIn}
        initialCoupon={initialCoupon}
        supportPhone={COMPANY_FACTS.identity.supportPhone}
        whatsappNumber={COMPANY_FACTS.identity.whatsappNumber}
      />
    </div>
  );
}
