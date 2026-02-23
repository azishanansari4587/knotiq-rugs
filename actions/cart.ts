"use server";

import { db } from "@/lib/db";
import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";

/**
 * Get the current authenticated user from cookies
 */
async function getCurrentUser() {
    const cookieStore = await cookies();
    const userId = cookieStore.get("userId")?.value;

    if (!userId) {
        return null;
    }

    const user = await db.user.findUnique({
        where: { id: userId },
    });

    return user;
}

/**
 * Add item to cart with variant selection and stock validation
 */
export async function addToCartAction(data: {
    productId: string;
    color: string;
    size: string;
    quantity: number;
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

        // 2. Find the specific variant
        const variant = await db.productVariant.findFirst({
            where: {
                productId: data.productId,
                color: data.color,
                size: data.size,
            },
        });

        if (!variant) {
            return {
                success: false,
                error: "Selected variant not found",
            };
        }

        // 3. Stock validation
        if (variant.stock < data.quantity) {
            return {
                success: false,
                error: `Only ${variant.stock} items available in stock`,
            };
        }

        // 4. Find or create cart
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

        // 5. Check if item already exists in cart
        const existingItem = await db.cartItem.findFirst({
            where: {
                cartId: cart.id,
                productId: data.productId,
                variantId: variant.id,
            },
        });

        if (existingItem) {
            // Check if adding more would exceed stock
            const newQuantity = existingItem.quantity + data.quantity;
            if (newQuantity > variant.stock) {
                return {
                    success: false,
                    error: `Cannot add more. Only ${variant.stock} items available (${existingItem.quantity} already in cart)`,
                };
            }

            // Update quantity
            await db.cartItem.update({
                where: { id: existingItem.id },
                data: { quantity: newQuantity },
            });
        } else {
            // Create new cart item
            await db.cartItem.create({
                data: {
                    cartId: cart.id,
                    productId: data.productId,
                    variantId: variant.id,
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
                items: true,
            },
        });

        if (!cart) return 0;

        // Return total quantity of all items
        return cart.items.reduce((total, item) => total + item.quantity, 0);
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

