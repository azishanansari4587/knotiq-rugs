import { redirect } from "next/navigation";
import Link from "next/link";
import { Heart, ArrowRight } from "lucide-react";
import { getWishlistItems } from "@/actions/wishlist";
import { cookies } from "next/headers";
import { getGlobalSettings } from "@/actions/global-settings";
import WishlistCard from "@/components/wishlist/WishlistCard";
import { Button } from "@/components/ui/button";

export default async function WishlistPage() {
    // Check authentication
    const cookieStore = await cookies();
    const userId = cookieStore.get("userId")?.value;

    if (!userId) {
        redirect("/login?redirect=/wishlist");
    }

    // Fetch wishlist items and global settings
    const wishlistItems = await getWishlistItems();
    const settings = await getGlobalSettings();
    const isPriceVisible = settings.isPriceVisible;

    // Empty wishlist state
    if (!wishlistItems || wishlistItems.length === 0) {
        return (
            <div className="min-h-screen bg-stone-50 pt-42 pb-16">
                <div className="container mx-auto px-4">
                    <div className="max-w-2xl mx-auto text-center">
                        {/* Empty Wishlist Icon */}
                        <div className="w-32 h-32 mx-auto mb-6 bg-stone-100 rounded-full flex items-center justify-center">
                            <Heart className="w-16 h-16 text-stone-400" />
                        </div>

                        {/* Heading */}
                        <h1 className="text-3xl font-serif text-stone-900 mb-3">
                            Your Wishlist is Empty
                        </h1>
                        <p className="text-stone-600 mb-8">
                            Save your favorite items here to easily find them later.
                        </p>

                        {/* Browse Products Button */}
                        <Link href="/shop">
                            <Button
                                size="lg"
                                className="bg-stone-900 hover:bg-stone-800 text-white"
                            >
                                Browse Products
                                <ArrowRight className="ml-2 w-4 h-4" />
                            </Button>
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-stone-50 pt-42 pb-16">
            <div className="container mx-auto px-4 lg:px-8">
                {/* Page Header */}
                <div className="mb-8">
                    <h1 className="text-4xl font-serif text-stone-900 mb-2">
                        My Wishlist
                    </h1>
                    <p className="text-stone-600">
                        {wishlistItems.length} {wishlistItems.length === 1 ? "item" : "items"} saved
                    </p>
                </div>

                {/* Wishlist Grid */}
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
                    {wishlistItems.map((item) => (
                        <WishlistCard
                            key={item.id}
                            item={{
                                id: item.id,
                                product: {
                                    id: item.product.id,
                                    name: item.product.name,
                                    slug: item.product.slug,
                                    basePrice: Number(item.product.basePrice),
                                    images: item.product.images,
                                    variants: item.product.variants.map((v) => ({
                                        price: Number(v.price),
                                    })),
                                },
                            }}
                            isPriceVisible={isPriceVisible}
                        />
                    ))}
                </div>

                {/* Continue Shopping Link */}
                <div className="mt-12 text-center">
                    <Link
                        href="/shop"
                        className="inline-flex items-center text-stone-600 hover:text-stone-900 transition-colors"
                    >
                        Continue Shopping
                        <ArrowRight className="ml-2 w-4 h-4" />
                    </Link>
                </div>
            </div>
        </div>
    );
}
