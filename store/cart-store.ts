import { create } from 'zustand';
import { getCartCount } from '@/actions/cart';

interface CartState {
    cartCount: number;
    syncCartCount: () => Promise<void>;
}

export const useCartStore = create<CartState>((set) => ({
    cartCount: 0,
    syncCartCount: async () => {
        try {
            const count = await getCartCount();
            set({ cartCount: count });
        } catch (error) {
            console.error("Failed to sync cart count:", error);
        }
    },
}));
