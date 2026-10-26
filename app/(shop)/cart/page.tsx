import type { Metadata } from "next";
import { cookies } from "next/headers";
import { db } from "@/lib/db";
import { getCartWithItems } from "@/actions/cart";
import { getCurrentSession } from "@/lib/auth-session";
import QuoteListClient, { QuoteDisplayItem } from "@/components/cart/QuoteListClient";

export const metadata: Metadata = {
  title: "Your Quote List | Knotiq Rugs",
  description: "Review your selected handmade rug specifications and request a consolidated bespoke quotation.",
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
  const initialCoupon = resolvedParams?.coupon ? String(resolvedParams.coupon).trim().toUpperCase() : null;

  const session = await getCurrentSession();
  const isLoggedIn = Boolean(session?.userId);

  let initialDbItems: QuoteDisplayItem[] = [];
  let userEmail = "";
  let userName = "";

  if (isLoggedIn && session?.userId) {
    try {
      const user = await db.user.findUnique({
        where: { id: session.userId },
        select: { email: true, firstName: true, lastName: true },
      });
      if (user) {
        userEmail = user.email || "";
        userName = `${user.firstName || ""} ${user.lastName || ""}`.trim();
      }

      const cart = await getCartWithItems();
      if (cart?.items && Array.isArray(cart.items)) {
        initialDbItems = cart.items.map((item) => ({
          id: item.id,
          productId: item.product.id,
          name: item.product.name,
          slug: item.product.slug,
          image: item.product.images?.[0]?.url,
          price: item.variant
            ? Number(item.variant.price)
            : Number(item.product.basePrice),
          size: item.variant?.size || "8×10 ft (Standard)",
          color: item.variant?.color || "Original Colorway",
          quantity: item.quantity,
          isDbItem: true,
        }));
      }
    } catch (err) {
      console.warn("Could not load DB cart items:", err);
    }
  }

  return (
    <div className="min-h-screen bg-stone-50 pt-28 md:pt-36 pb-20">
      <QuoteListClient
        initialDbItems={initialDbItems}
        isLoggedIn={isLoggedIn}
        userEmail={userEmail}
        userName={userName}
        initialCoupon={initialCoupon}
      />
    </div>
  );
}
