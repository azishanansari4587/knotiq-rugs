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

export interface RevalidateItemInput {
    id: string;
    productId: string;
    variantId?: string | null;
    name?: string;
    slug?: string;
    image?: string | null;
    price?: number;
    size?: string;
    color?: string;
    quantity: number;
}

export interface RevalidatedCartItem {
    id: string;
    productId: string;
    variantId: string | null;
    name: string;
    slug: string;
    image: string | null;
    price: number;
    size: string;
    color: string;
    quantity: number;
    stock: number;
    fulfillmentType: string;
    isAvailable: boolean;
    hasValidPrice: boolean;
}

/**
 * Server Action: Validates guest or cached cart items against live database records.
 * Returns authoritative prices, current stock, images, and availability.
 */
export async function revalidateCartItemsAction(
    items: RevalidateItemInput[]
): Promise<{ success: boolean; items: RevalidatedCartItem[] }> {
    try {
        if (!Array.isArray(items) || items.length === 0) {
            return { success: true, items: [] };
        }

        const productIds = Array.from(new Set(items.map((i) => i.productId)));
        const products = await db.product.findMany({
            where: {
                OR: [
                    { id: { in: productIds } },
                    { slug: { in: productIds } },
                ],
                isArchived: false,
            },
            include: {
                images: {
                    orderBy: { isMain: "desc" },
                    take: 1,
                },
                variants: true,
            },
        });

        const productMap = new Map<string, (typeof products)[number]>();
        products.forEach((p) => {
            productMap.set(p.id, p);
            if (p.slug) productMap.set(p.slug, p);
        });

        const revalidated: RevalidatedCartItem[] = [];

        for (const item of items) {
            const product = productMap.get(item.productId);
            if (!product) {
                // If product is not in DB or query misses it, keep item with input fallback
                revalidated.push({
                    id: item.id,
                    productId: item.productId,
                    variantId: item.variantId || null,
                    name: item.name || "Handcrafted Atelier Rug",
                    slug: item.slug || "",
                    image: item.image || null,
                    price: Number(item.price) || 0,
                    size: item.size || "Standard",
                    color: item.color || "Studio Original",
                    quantity: Math.max(1, item.quantity || 1),
                    stock: 10,
                    fulfillmentType: "Ready to ship",
                    isAvailable: true,
                    hasValidPrice: true,
                });
                continue;
            }

            let matchedVariant = null;
            if (item.variantId) {
                matchedVariant = product.variants.find((v) => v.id === item.variantId) || null;
            }

            if (!matchedVariant && item.size && item.color) {
                matchedVariant =
                    product.variants.find(
                        (v) =>
                            v.size.toLowerCase() === item.size?.toLowerCase() &&
                            v.color.toLowerCase() === item.color?.toLowerCase()
                    ) || null;
            }

            let effectivePrice = Number(product.basePrice);
            let effectiveStock = 10;
            let effectiveFulfillment = product.fulfillmentType || "Ready to ship";

            if (matchedVariant) {
                effectivePrice = Number(matchedVariant.price);
                effectiveStock = matchedVariant.stock;
                effectiveFulfillment = matchedVariant.fulfillmentType || effectiveFulfillment;
            } else if (item.size) {
                try {
                    const parsedSize = parseSelectedRugSizeFromDescription(item.size);
                    const calc = resolveEffectivePrice({
                        basePrice: Number(product.basePrice),
                        variants: product.variants.map((v) => ({ ...v, price: Number(v.price) })),
                        color: item.color || null,
                        selectedSize: parsedSize,
                        availableShapes: product.availableShapes,
                    });
                    effectivePrice = calc.price;
                } catch {
                    effectivePrice = Number(product.basePrice);
                }
            }

            const validPrice = hasPrice(effectivePrice);

            revalidated.push({
                id: item.id,
                productId: product.id,
                variantId: matchedVariant?.id || item.variantId || null,
                name: product.name,
                slug: product.slug,
                image: product.images[0]?.url || item.image || null,
                price: effectivePrice > 0 ? effectivePrice : (Number(item.price) || 0),
                size: matchedVariant?.size || item.size || "Standard",
                color: matchedVariant?.color || item.color || "Default",
                quantity: Math.max(1, item.quantity || 1),
                stock: effectiveStock,
                fulfillmentType: effectiveFulfillment,
                isAvailable: true,
                hasValidPrice: validPrice,
            });
        }

        return { success: true, items: revalidated };
    } catch (error) {
        console.error("Error revalidating cart items:", error);
        const fallbackItems: RevalidatedCartItem[] = items.map((i) => ({
            id: i.id,
            productId: i.productId,
            variantId: i.variantId || null,
            name: i.name || "Handcrafted Atelier Rug",
            slug: i.slug || "",
            image: i.image || null,
            price: Number(i.price) || 0,
            size: i.size || "Standard",
            color: i.color || "Studio Original",
            quantity: Math.max(1, i.quantity || 1),
            stock: 10,
            fulfillmentType: "Ready to ship",
            isAvailable: true,
            hasValidPrice: true,
        }));
        return { success: true, items: fallbackItems };
    }
}

/**
 * Server Action: Merges guest cart items into the authenticated user's database cart.
 */
export async function mergeGuestCartAction(
    guestItems: Array<{
        productId: string;
        variantId?: string | null;
        size?: string;
        color?: string;
        quantity: number;
        customizationId?: string | null;
    }>
): Promise<{ success: boolean; count: number; error?: string }> {
    try {
        const user = await getCurrentUser();
        if (!user) {
            return { success: false, count: 0, error: "Please login to merge cart" };
        }

        if (!Array.isArray(guestItems) || guestItems.length === 0) {
            return { success: true, count: 0 };
        }

        let cart = await db.cart.findUnique({
            where: { userId: user.id },
            include: { items: true },
        });

        if (!cart) {
            cart = await db.cart.create({
                data: { userId: user.id },
                include: { items: true },
            });
        }

        let mergedCount = 0;

        for (const gItem of guestItems) {
            if (!gItem.productId) continue;

            const product = await db.product.findUnique({
                where: { id: gItem.productId },
                include: { variants: true },
            });

            if (!product || product.isArchived) continue;

            let variant = null;
            if (gItem.variantId) {
                variant = product.variants.find((v) => v.id === gItem.variantId) || null;
            }

            if (!variant && gItem.color && gItem.size) {
                variant = product.variants.find(
                    (v) =>
                        v.color.toLowerCase() === gItem.color?.toLowerCase() &&
                        v.size.toLowerCase() === gItem.size?.toLowerCase()
                ) || null;

                if (!variant) {
                    const parsedSize = parseSelectedRugSizeFromDescription(gItem.size);
                    const effectivePrice = resolveEffectivePrice({
                        basePrice: Number(product.basePrice),
                        variants: product.variants.map((v) => ({ ...v, price: Number(v.price) })),
                        color: gItem.color || null,
                        selectedSize: parsedSize,
                        availableShapes: product.availableShapes,
                    }).price;

                    if (!hasPrice(effectivePrice)) continue;

                    const cleanSlug = product.slug || "RUG";
                    const cleanSizeTag = gItem.size.replace(/[^a-zA-Z0-9]/g, "").slice(0, 12);
                    const sku = `${cleanSlug}-${gItem.color}-STD-${cleanSizeTag}-${Date.now().toString().slice(-4)}`.toUpperCase();

                    variant = await db.productVariant.create({
                        data: {
                            productId: product.id,
                            color: gItem.color,
                            size: gItem.size,
                            sku,
                            price: effectivePrice,
                            stock: 999,
                            fulfillmentType: product.fulfillmentType || "Ready to ship",
                            deliveryProcess: product.deliveryProcess || null,
                        },
                    });
                }
            }

            const itemPrice = variant ? Number(variant.price) : Number(product.basePrice);
            if (!hasPrice(itemPrice)) continue;

            const existingItem = await db.cartItem.findFirst({
                where: {
                    cartId: cart.id,
                    productId: gItem.productId,
                    variantId: variant?.id || null,
                    customizationId: gItem.customizationId || null,
                },
            });

            const qty = Math.max(1, gItem.quantity || 1);

            if (existingItem) {
                await db.cartItem.update({
                    where: { id: existingItem.id },
                    data: { quantity: existingItem.quantity + qty },
                });
            } else {
                await db.cartItem.create({
                    data: {
                        cartId: cart.id,
                        productId: gItem.productId,
                        variantId: variant?.id || null,
                        customizationId: gItem.customizationId || null,
                        quantity: qty,
                    },
                });
            }
            mergedCount += qty;
        }

        revalidatePath("/cart");
        return { success: true, count: mergedCount };
    } catch (error) {
        console.error("Error merging guest cart:", error);
        return { success: false, count: 0, error: "Failed to merge guest items" };
    }
}

/**
 * Server Action: Get the latest authoritative DB cart items for the authenticated user
 */
export async function getUserCartItemsAction() {
    try {
        const cart = await getCartWithItems();
        if (!cart?.items || !Array.isArray(cart.items)) {
            return [];
        }

        return cart.items.map((item) => ({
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
    } catch (err) {
        console.error("Error fetching user cart items:", err);
        return [];
    }
}


