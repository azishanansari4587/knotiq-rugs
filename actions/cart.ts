"use server";

import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { getCurrentSession } from "@/lib/auth-session";
import { resolveEffectivePrice, parseSelectedRugSizeFromDescription } from "@/lib/rug-sizes";
import { hasPrice } from "@/lib/pricing";

/**
 * Get the current authenticated user from cryptographically verified session
 */
async function getCurrentUser() {
    const session = await getCurrentSession();
    if (!session?.userId) {
        return null;
    }

    const user = await db.user.findUnique({
        where: { id: session.userId },
    });

    return user;
}

/**
 * Add item to cart with variant selection and stock validation
 */
export async function addToCartAction(data: {
    productId: string;
    color?: string;
    size?: string;
    shape?: string;
    quantity: number;
    customizationId?: string;
}) {
    try {
        // 1. Check authentication
        const user = await getCurrentUser();
        if (!user) {
            return {
                success: false,
                error: "Please login to add items to cart",
                requiresAuth: true,
            };
        }

        // Fetch product to validate price & existence
        const product = await db.product.findUnique({
            where: { id: data.productId },
            include: { variants: true },
        });

        if (!product) {
            return {
                success: false,
                error: "Product not found",
            };
        }

        // 2. Find variant (or create one for the selected size & shape)
        let variant = null;
        let itemPrice = Number(product.basePrice);

        if (data.color && data.size) {
            variant = await db.productVariant.findFirst({
                where: {
                    productId: data.productId,
                    color: data.color,
                    size: data.size,
                },
            });

            if (variant) {
                itemPrice = Number(variant.price);
            } else {
                // If variant does not exist yet for this standard/custom size, resolve effective price & create one
                const cleanSlug = product.slug || "RUG";
                const cleanSizeTag = data.size.replace(/[^a-zA-Z0-9]/g, "").slice(0, 12);
                const sku = `${cleanSlug}-${data.color}-${(data.shape || "STD").slice(0, 4)}-${cleanSizeTag}-${Date.now().toString().slice(-4)}`.toUpperCase();

                const parsedSize = parseSelectedRugSizeFromDescription(data.size, data.shape);
                const effectivePrice = resolveEffectivePrice({
                    basePrice: Number(product.basePrice),
                    variants: product.variants.map((v) => ({ ...v, price: Number(v.price) })),
                    color: data.color || null,
                    selectedSize: parsedSize,
                    availableShapes: product.availableShapes,
                }).price;

                itemPrice = effectivePrice;

                // Guard: Disallow creating a price-less variant
                if (!hasPrice(itemPrice)) {
                    return {
                        success: false,
                        error: "This rug requires a quote and cannot be added directly to the cart. Please use 'Request a Quote'.",
                    };
                }

                variant = await db.productVariant.create({
                    data: {
                        productId: product.id,
                        color: data.color,
                        size: data.size,
                        shape: data.shape || null,
                        sku,
                        price: effectivePrice,
                        stock: 999,
                        fulfillmentType: product.fulfillmentType || "Ready to ship",
                        deliveryProcess: product.deliveryProcess || null,
                    },
                });
            }
        } else {
            variant = await db.productVariant.findFirst({
                where: { productId: data.productId },
            });
            if (variant) {
                itemPrice = Number(variant.price);
            }
        }

        // Guard: Disallow adding items without a valid price
        if (!hasPrice(itemPrice)) {
            return {
                success: false,
                error: "This rug requires a quote and cannot be added directly to the cart. Please use 'Request a Quote'.",
            };
        }

        // 3. Find or create cart
        let cart = await db.cart.findUnique({
            where: { userId: user.id },
            include: { items: true },
        });

        if (!cart) {
            cart = await db.cart.create({
                data: {
                    userId: user.id,
                },
                include: { items: true },
            });
        }

        // 4. Check if exact item exists in cart
        const existingItem = await db.cartItem.findFirst({
            where: {
                cartId: cart.id,
                productId: data.productId,
                variantId: variant?.id || null,
                customizationId: data.customizationId || null,
            },
        });

        if (existingItem) {
            await db.cartItem.update({
                where: { id: existingItem.id },
                data: { quantity: existingItem.quantity + data.quantity },
            });
        } else {
            // Create new cart item
            await (db.cartItem as any).create({
                data: {
                    cartId: cart.id,
                    productId: data.productId,
                    variantId: variant?.id || null,
                    customizationId: data.customizationId || null,
                    quantity: data.quantity,
                },
            });
        }

        // 6. Revalidate cart page
        revalidatePath("/cart");

        return {
            success: true,
            message: "Added to cart successfully",
        };
    } catch (error) {
        console.error("Add to cart error:", error);
        return {
            success: false,
            error: "Failed to add item to cart. Please try again.",
        };
    }
}

/**
 * Get cart items count for the current user
 */
export async function getCartCount() {
    try {
        const user = await getCurrentUser();
        if (!user) return 0;

        const cart = await db.cart.findUnique({
            where: { userId: user.id },
            include: {
                items: {
                    include: {
                        product: true,
                        variant: true,
                    },
                },
            },
        });

        if (!cart) return 0;

        // Return total quantity of valid priced items only
        return cart.items
            .filter((item) => {
                const p = item.variant ? Number(item.variant.price) : Number(item.product.basePrice);
                return hasPrice(p);
            })
            .reduce((total, item) => total + item.quantity, 0);
    } catch (error) {
        console.error("Get cart count error:", error);
        return 0;
    }
}

/**
 * Remove item from cart
 */
export async function removeFromCartAction(cartItemId: string) {
    try {
        const user = await getCurrentUser();
        if (!user) {
            return {
                success: false,
                error: "Please login to manage cart",
            };
        }

        await db.cartItem.delete({
            where: { id: cartItemId },
        });

        revalidatePath("/cart");

        return {
            success: true,
            message: "Item removed from cart",
        };
    } catch (error) {
        console.error("Remove from cart error:", error);
        return {
            success: false,
            error: "Failed to remove item from cart",
        };
    }
}

/**
 * Update cart item quantity
 */
export async function updateCartItemQuantity(cartItemId: string, quantity: number) {
    try {
        const user = await getCurrentUser();
        if (!user) {
            return {
                success: false,
                error: "Please login to manage cart",
            };
        }

        // Get the cart item with variant info
        const cartItem = await db.cartItem.findUnique({
            where: { id: cartItemId },
            include: { variant: true },
        });

        if (!cartItem) {
            return {
                success: false,
                error: "Cart item not found",
            };
        }

        // Validate stock
        if (cartItem.variant && quantity > cartItem.variant.stock) {
            return {
                success: false,
                error: `Only ${cartItem.variant.stock} items available`,
            };
        }

        await db.cartItem.update({
            where: { id: cartItemId },
            data: { quantity },
        });

        revalidatePath("/cart");

        return {
            success: true,
            message: "Cart updated",
        };
    } catch (error) {
        console.error("Update cart quantity error:", error);
        return {
            success: false,
            error: "Failed to update cart",
        };
    }
}

/**
 * Get cart with all items for the current user
 */
export async function getCartWithItems() {
    try {
        const user = await getCurrentUser();
        if (!user) {
            return null;
        }

        const cart = await db.cart.findUnique({
            where: { userId: user.id },
            include: {
                items: {
                    include: {
                        product: {
                            include: {
                                images: {
                                    orderBy: { isMain: 'desc' },
                                    take: 1,
                                },
                            },
                        },
                        variant: true,
                    },
                },
            },
        });

        if (cart && cart.items.length > 0) {
            // Automatically purge any unpriced items so cart cannot contain price-less items
            const invalidItems = cart.items.filter((item) => {
                const itemPrice = item.variant ? Number(item.variant.price) : Number(item.product.basePrice);
                return !hasPrice(itemPrice);
            });

            if (invalidItems.length > 0) {
                await db.cartItem.deleteMany({
                    where: { id: { in: invalidItems.map((i) => i.id) } },
                });
                cart.items = cart.items.filter((item) => {
                    const itemPrice = item.variant ? Number(item.variant.price) : Number(item.product.basePrice);
                    return hasPrice(itemPrice);
                });
            }
        }

        return cart;
    } catch (error) {
        console.error("Get cart with items error:", error);
        return null;
    }
}

/**
 * Increment cart item quantity by 1
 */
export async function incrementCartItemQuantity(cartItemId: string) {
    try {
        const user = await getCurrentUser();
        if (!user) {
            return {
                success: false,
                error: "Please login to manage cart",
            };
        }

        const cartItem = await db.cartItem.findUnique({
            where: { id: cartItemId },
            include: { variant: true },
        });

        if (!cartItem) {
            return {
                success: false,
                error: "Cart item not found",
            };
        }

        const newQuantity = cartItem.quantity + 1;

        // Validate stock
        if (cartItem.variant && newQuantity > cartItem.variant.stock) {
            return {
                success: false,
                error: `Only ${cartItem.variant.stock} items available`,
            };
        }

        await db.cartItem.update({
            where: { id: cartItemId },
            data: { quantity: newQuantity },
        });

        revalidatePath("/cart");

        return {
            success: true,
            message: "Quantity updated",
        };
    } catch (error) {
        console.error("Increment quantity error:", error);
        return {
            success: false,
            error: "Failed to update quantity",
        };
    }
}

/**
 * Decrement cart item quantity by 1 (minimum 1)
 */
export async function decrementCartItemQuantity(cartItemId: string) {
    try {
        const user = await getCurrentUser();
        if (!user) {
            return {
                success: false,
                error: "Please login to manage cart",
            };
        }

        const cartItem = await db.cartItem.findUnique({
            where: { id: cartItemId },
        });

        if (!cartItem) {
            return {
                success: false,
                error: "Cart item not found",
            };
        }

        const newQuantity = Math.max(1, cartItem.quantity - 1);

        await db.cartItem.update({
            where: { id: cartItemId },
            data: { quantity: newQuantity },
        });

        revalidatePath("/cart");

        return {
            success: true,
            message: "Quantity updated",
        };
    } catch (error) {
        console.error("Decrement quantity error:", error);
        return {
            success: false,
            error: "Failed to update quantity",
        };
    }
}

