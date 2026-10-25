import type { Metadata } from "next";
import { cookies } from "next/headers";
import { getWishlistItems } from "@/actions/wishlist";
import WishlistClient, { WishlistProductItem } from "@/components/wishlist/WishlistClient";

export const metadata: Metadata = {
  title: "My Wishlist | Knotiq Rugs",
  description: "View and manage your curated bespoke rug favorites.",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function WishlistPage() {
  const cookieStore = await cookies();
  const userId = cookieStore.get("userId")?.value;
  const isLoggedIn = Boolean(userId);

  let initialDbItems: WishlistProductItem[] = [];

  if (isLoggedIn) {
    try {
      const dbItems = await getWishlistItems();
      if (dbItems && Array.isArray(dbItems)) {
        initialDbItems = dbItems.map((item) => ({
          id: item.id,
          productId: item.product.id,
          name: item.product.name,
          slug: item.product.slug,
          image: item.product.images?.[0]?.url,
          price: Number(item.product.basePrice),
          isDbItem: true,
        }));
      }
    } catch (err) {
      console.warn("Could not fetch DB wishlist items:", err);
    }
  }

  return (
    <div className="min-h-screen bg-stone-50 pt-28 md:pt-36 pb-20">
      <WishlistClient
        initialDbItems={initialDbItems}
        isLoggedIn={isLoggedIn}
      />
    </div>
  );
}
