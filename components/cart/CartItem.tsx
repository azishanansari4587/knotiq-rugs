/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, Trash2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ClientSafePrice } from "@/components/ui/SafePrice";
import {
    incrementCartItemQuantity,
    decrementCartItemQuantity,
    removeFromCartAction,
} from "@/actions/cart";
import { useCartStore } from "@/store/cart-store";
import { getOptimizedImageUrl } from "@/lib/image-utils";

interface CartItemProps {
    item: {
        id: string;
        quantity: number;
        product: {
            id: string;
            name: string;
            slug: string;
            basePrice: number;
            images: Array<{
                url: string;
                altText: string | null;
            }>;
        };
        variant: {
            id: string;
            size: string;
            color: string;
            price: number;
            stock: number;
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
        } | null;
    };
    isPriceVisible: boolean;
}

export default function CartItem({ item, isPriceVisible }: CartItemProps) {
    const [isUpdating, setIsUpdating] = useState(false);
    const [isRemoving, setIsRemoving] = useState(false);

    const syncCartCount = useCartStore((state) => state.syncCartCount);

    const price = item.variant ? Number(item.variant.price) : Number(item.product.basePrice);
    const itemTotal = price * item.quantity;
    const productImage = getOptimizedImageUrl(item.product.images[0]?.url, { width: 250, height: 250, crop: "fill" });

    const handleIncrement = async () => {
        setIsUpdating(true);
        try {
            const result = await incrementCartItemQuantity(item.id);
            if (!result.success) {
                toast.error(result.error || "Failed to update quantity");
            } else {
                syncCartCount();
            }
        } catch (error) {
            toast.error("Something went wrong");
        } finally {
            setIsUpdating(false);
        }
    };

    const handleDecrement = async () => {
        setIsUpdating(true);
        try {
            const result = await decrementCartItemQuantity(item.id);
            if (!result.success) {
                toast.error(result.error || "Failed to update quantity");
            } else {
                syncCartCount();
            }
        } catch (error) {
            toast.error("Something went wrong");
        } finally {
            setIsUpdating(false);
        }
    };

    const handleRemove = async () => {
        setIsRemoving(true);
        try {
            const result = await removeFromCartAction(item.id);
            if (result.success) {
                toast.success("Item removed from cart");
                syncCartCount();
            } else {
                toast.error(result.error || "Failed to remove item");
                setIsRemoving(false);
            }
        } catch (error) {
            toast.error("Something went wrong");
            setIsRemoving(false);
        }
    };

    return (
        <div
            className={cn(
                "flex gap-4 p-4 bg-white border border-stone-200 rounded-lg transition-opacity",
                isRemoving && "opacity-50 pointer-events-none"
            )}
        >
            {/* Product Image */}
            <Link
                href={`/product/${item.product.slug}`}
                className="relative w-24 h-24 shrink-0 bg-stone-100 rounded-md overflow-hidden group"
            >
                <Image
                    src={productImage}
                    alt={item.product.images[0]?.altText || item.product.name}
                    fill
                    sizes="96px"
                    loading="lazy"
                    className="object-cover transition-transform duration-300 ease-out group-hover:scale-[1.025] motion-reduce:transition-none"
                />
            </Link>

            {/* Product Details */}
            <div className="flex-1 flex flex-col justify-between min-w-0">
                <div>
                    <Link
                        href={`/product/${item.product.slug}`}
                        className="font-medium text-stone-900 hover:underline line-clamp-2"
                    >
                        {item.product.name}
                    </Link>

                    {item.variant && (
                        <div className="mt-1 text-sm text-stone-600">
                            <span>{item.variant.size}</span>
                            {item.variant.color && (
                                <>
                                    <span className="mx-1">•</span>
                                    <span>{item.variant.color}</span>
                                </>
                            )}
                        </div>
                    )}

                    {/* Stock Warning */}
                    {item.variant && item.variant.stock < 5 && (
                        <p className="mt-1 text-xs text-amber-600">
                            Only {item.variant.stock} left in stock
                        </p>
                    )}
                </div>

                {/* Mobile: Quantity + Price */}
                <div className="flex items-center justify-between mt-2 md:hidden">
                    {/* Quantity Selector */}
                    <div className="flex items-center border border-stone-300 rounded-md">
                        <button
                            onClick={handleDecrement}
                            disabled={isUpdating || item.quantity <= 1}
                            aria-label="Decrease quantity"
                            className="w-8 h-8 flex items-center justify-center hover:bg-stone-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-1 focus:ring-stone-900"
                        >
                            <Minus className="w-3 h-3 text-stone-600" />
                        </button>

                        <div className="w-10 text-center text-sm font-medium text-stone-900">
                            {isUpdating ? (
                                <Loader2 className="w-3 h-3 animate-spin mx-auto" />
                            ) : (
                                item.quantity
                            )}
                        </div>

                        <button
                            onClick={handleIncrement}
                            disabled={isUpdating || Boolean(item.variant && item.quantity >= item.variant.stock)}
                            aria-label="Increase quantity"
                            className="w-8 h-8 flex items-center justify-center hover:bg-stone-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-1 focus:ring-stone-900"
                        >
                            <Plus className="w-3 h-3 text-stone-600" />
                        </button>
                    </div>

                    {/* Price */}
                    <div className="text-right">
                        <ClientSafePrice
                            amount={itemTotal}
                            isPriceVisible={isPriceVisible}
                            className="font-semibold text-stone-900"
                        />
                    </div>
                </div>
            </div>

            {/* Desktop: Quantity, Price, Remove */}
            <div className="hidden md:flex items-center gap-6">
                {/* Quantity Selector */}
                <div className="flex items-center border border-stone-300 rounded-md">
                    <button
                        onClick={handleDecrement}
                        disabled={isUpdating || item.quantity <= 1}
                        aria-label="Decrease quantity"
                        className="w-9 h-9 flex items-center justify-center hover:bg-stone-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-1 focus:ring-stone-900"
                    >
                        <Minus className="w-4 h-4 text-stone-600" />
                    </button>

                    <div className="w-12 text-center text-sm font-medium text-stone-900">
                        {isUpdating ? (
                            <Loader2 className="w-4 h-4 animate-spin mx-auto" />
                        ) : (
                            item.quantity
                        )}
                    </div>

                    <button
                        onClick={handleIncrement}
                        disabled={isUpdating || Boolean(item.variant && item.quantity >= item.variant.stock)}
                        aria-label="Increase quantity"
                        className="w-9 h-9 flex items-center justify-center hover:bg-stone-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-1 focus:ring-stone-900"
                    >
                        <Plus className="w-4 h-4 text-stone-600" />
                    </button>
                </div>

                {/* Price */}
                <div className="w-28 text-right">
                    <ClientSafePrice
                        amount={itemTotal}
                        isPriceVisible={isPriceVisible}
                        className="font-semibold text-stone-900"
                    />
                </div>

                {/* Remove Button */}
                <Button
                    variant="ghost"
                    size="icon"
                    onClick={handleRemove}
                    disabled={isRemoving}
                    aria-label={`Remove ${item.product.name} from cart`}
                    className="text-stone-400 hover:text-red-600 hover:bg-red-50 focus:outline-none focus:ring-1 focus:ring-red-500"
                >
                    {isRemoving ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                        <Trash2 className="w-4 h-4" />
                    )}
                </Button>
            </div>

            {/* Mobile: Remove Button */}
            <div className="md:hidden">
                <Button
                    variant="ghost"
                    size="icon"
                    onClick={handleRemove}
                    disabled={isRemoving}
                    aria-label={`Remove ${item.product.name} from cart`}
                    className="text-stone-400 hover:text-red-600 hover:bg-red-50 focus:outline-none focus:ring-1 focus:ring-red-500"
                >
                    {isRemoving ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                        <Trash2 className="w-4 h-4" />
                    )}
                </Button>
            </div>
        </div>
    );
}
