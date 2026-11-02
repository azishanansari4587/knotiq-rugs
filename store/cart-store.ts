import { create } from "zustand";
import { getCartCount } from "@/actions/cart";
import { GuestStorage } from "@/lib/guest-storage";

interface CartState {
    cartCount: number;
    syncCartCount: () => Promise<void>;
    setCartCount: (count: number) => void;
}

export const useCartStore = create<CartState>((set) => ({
    cartCount: 0,
    setCartCount: (count: number) => set({ cartCount: Math.max(0, count) }),
    syncCartCount: async () => {
        try {
            const dbCount = await getCartCount();
            if (dbCount > 0) {
                set({ cartCount: dbCount });
                return;
            }
            if (typeof window !== "undefined") {
                const guestList = GuestStorage.getQuoteList();
                const guestCount = guestList.reduce((sum, item) => sum + (item.quantity || 1), 0);
                set({ cartCount: guestCount });
                return;
            }
            set({ cartCount: 0 });
        } catch (error) {
            console.error("Failed to sync cart count:", error);
            if (typeof window !== "undefined") {
                try {
                    const guestList = GuestStorage.getQuoteList();
                    const guestCount = guestList.reduce((sum, item) => sum + (item.quantity || 1), 0);
                    set({ cartCount: guestCount });
                } catch {
                    set({ cartCount: 0 });
                }
            }
        }
    },
}));

// Setup global client-side listener for guest quote/cart updates
if (typeof window !== "undefined") {
    window.addEventListener("knotiq_quote_updated", () => {
        useCartStore.getState().syncCartCount();
    });
}
