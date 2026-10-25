"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ShoppingCart, Trash2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ClientSafePrice } from "@/components/ui/SafePrice";
import { removeFromWishlistAction } from "@/actions/wishlist";
import { useRouter } from "next/navigation";
import { getOptimizedImageUrl } from "@/lib/image-utils";
import { hasPrice } from "@/lib/pricing";

interface WishlistCardProps {
    item: {
        id: string;
        product: {
            id: string;
            name: string;
            slug: string;
            basePrice: number;
            images: Array<{
                url: string;
                altText: string | null;
            }>;
            variants: Array<{
                price: number;
            }>;
        };
    };
    isPriceVisible: boolean;
}

export default function WishlistCard({ item, isPriceVisible }: WishlistCardProps) {
    const router = useRouter();
    const [isRemoving, setIsRemoving] = useState(false);

    const price = item.product.variants[0]
        ? Number(item.product.variants[0].price)
        : Number(item.product.basePrice);
    const isPriced = hasPrice(price, isPriceVisible);
    const productImage = getOptimizedImageUrl(item.product.images[0]?.url, { width: 500 });

    const handleRemove = async () => {
        setIsRemoving(true);
        try {
            const result = await removeFromWishlistAction(item.product.id);
            if (result.success) {
                toast.success("Removed from wishlist");
            } else {
                toast.error(result.error || "Failed to remove item");
                setIsRemoving(false);
            }
        } catch (error) {
            toast.error("Something went wrong");
            setIsRemoving(false);
        }
    };

    const handleMoveToCart = () => {
        // Navigate to product page where user can select size/color and add to cart
        router.push(`/product/${item.product.slug}`);
    };

    return (
        <div
            className={cn(
                "group bg-white border border-stone-200 rounded-lg overflow-hidden transition-all hover:shadow-md",
                isRemoving && "opacity-50 pointer-events-none"
            )}
        >
            {/* Product Image */}
            <Link
                href={`/product/${item.product.slug}`}
                className="relative aspect-3/4 bg-stone-100 block overflow-hidden"
            >
                <Image
                    src={productImage}
                    alt={item.product.images[0]?.altText || item.product.name}
                    fill
                    sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                    loading="lazy"
                    className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.025] motion-reduce:transition-none"
                />

                {/* Remove Button (Top Right) */}
                <button
                    onClick={(e) => {
                        e.preventDefault();
                        handleRemove();
                    }}
                    disabled={isRemoving}
                    aria-label={`Remove ${item.product.name} from wishlist`}
                    className="absolute top-2 right-2 w-8 h-8 bg-white/90 hover:bg-white rounded-full flex items-center justify-center text-stone-400 hover:text-red-600 transition-colors shadow-sm cursor-pointer"
                >
                    {isRemoving ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                        <Trash2 className="w-4 h-4" />
                    )}
                </button>
            </Link>

            {/* Product Details */}
            <div className="p-4">
                <Link
                    href={`/product/${item.product.slug}`}
                    className="block mb-2"
                >
                    <h3 className="font-medium text-stone-900 line-clamp-2 group-hover:underline">
                        {item.product.name}
                    </h3>
                </Link>

                {isPriced ? (
                    <ClientSafePrice
                        amount={price}
                        isPriceVisible={true}
                        className="text-sm font-semibold text-stone-900 mb-4 block"
                    />
                ) : (
                    <span className="text-sm font-medium text-stone-900 mb-4 block">
                        Price on Request
                    </span>
                )}

                {/* Move to Cart / Quote Button */}
                <Button
                    onClick={handleMoveToCart}
                    className="w-full bg-stone-900 hover:bg-stone-800 text-white cursor-pointer"
                    size="sm"
                >
                    <ShoppingCart className="w-4 h-4 mr-2" />
                    {isPriced ? "View & Order" : "Request a Quote"}
                </Button>
            </div>
        </div>
    );
}
