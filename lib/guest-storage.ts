/**
 * Client-side Storage for Guest Wishlist and Quote List (Cart)
 * Allows guests to browse, save favorites, and build inquiry quote lists
 * without being forced to authenticate.
 */

export interface GuestWishlistItem {
  productId: string;
  name: string;
  slug: string;
  image?: string;
  price?: number;
  category?: string;
  addedAt: string;
}

export interface GuestQuoteItem {
  id: string; // unique item id (productId + variant/size/color combination)
  productId: string;
  name: string;
  slug: string;
  image?: string;
  price?: number;
  size: string;
  color: string;
  quantity: number;
  note?: string; // item-specific custom instructions/requirements
  addedAt: string;
}

const WISHLIST_KEY = "knotiq_guest_wishlist";
const QUOTE_KEY = "knotiq_guest_quote_list";

export const GuestStorage = {
  // --- WISHLIST ---
  getWishlist(): GuestWishlistItem[] {
    if (typeof window === "undefined") return [];
    try {
      const data = localStorage.getItem(WISHLIST_KEY);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  },

  isInWishlist(productId: string): boolean {
    const list = this.getWishlist();
    return list.some((item) => item.productId === productId);
  },

  toggleWishlist(item: Omit<GuestWishlistItem, "addedAt">): boolean {
    if (typeof window === "undefined") return false;
    let list = this.getWishlist();
    const exists = list.some((i) => i.productId === item.productId);

    if (exists) {
      list = list.filter((i) => i.productId !== item.productId);
    } else {
      list.push({
        ...item,
        addedAt: new Date().toISOString(),
      });
    }

    try {
      localStorage.setItem(WISHLIST_KEY, JSON.stringify(list));
      window.dispatchEvent(new Event("knotiq_wishlist_updated"));
    } catch {
      // Storage full or restricted
    }
    return !exists;
  },

  removeFromWishlist(productId: string): void {
    if (typeof window === "undefined") return;
    const list = this.getWishlist().filter((i) => i.productId !== productId);
    try {
      localStorage.setItem(WISHLIST_KEY, JSON.stringify(list));
      window.dispatchEvent(new Event("knotiq_wishlist_updated"));
    } catch {
      // Ignore
    }
  },

  clearWishlist(): void {
    if (typeof window === "undefined") return;
    try {
      localStorage.removeItem(WISHLIST_KEY);
      window.dispatchEvent(new Event("knotiq_wishlist_updated"));
    } catch {
      // Ignore
    }
  },

  // --- QUOTE LIST (CART) ---
  getQuoteList(): GuestQuoteItem[] {
    if (typeof window === "undefined") return [];
    try {
      const data = localStorage.getItem(QUOTE_KEY);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  },

  addToQuoteList(
    item: Omit<GuestQuoteItem, "id" | "addedAt"> & { id?: string }
  ): GuestQuoteItem {
    if (typeof window === "undefined") {
      return {
        ...item,
        id: "temp",
        addedAt: new Date().toISOString(),
      };
    }

    const list = this.getQuoteList();
    const itemId =
      item.id ||
      `${item.productId}-${item.size || "std"}-${item.color || "std"}`;

    const existingIndex = list.findIndex((i) => i.id === itemId);
    let updatedItem: GuestQuoteItem;

    if (existingIndex > -1) {
      list[existingIndex].quantity += item.quantity || 1;
      if (item.note) list[existingIndex].note = item.note;
      updatedItem = list[existingIndex];
    } else {
      updatedItem = {
        ...item,
        id: itemId,
        quantity: item.quantity || 1,
        addedAt: new Date().toISOString(),
      };
      list.push(updatedItem);
    }

    try {
      localStorage.setItem(QUOTE_KEY, JSON.stringify(list));
      window.dispatchEvent(new Event("knotiq_quote_updated"));
    } catch {
      // Ignore
    }
    return updatedItem;
  },

  updateQuoteItem(id: string, updates: Partial<GuestQuoteItem>): void {
    if (typeof window === "undefined") return;
    const list = this.getQuoteList();
    const idx = list.findIndex((i) => i.id === id);
    if (idx > -1) {
      list[idx] = { ...list[idx], ...updates };
      try {
        localStorage.setItem(QUOTE_KEY, JSON.stringify(list));
        window.dispatchEvent(new Event("knotiq_quote_updated"));
      } catch {
        // Ignore
      }
    }
  },

  removeFromQuoteList(id: string): void {
    if (typeof window === "undefined") return;
    const list = this.getQuoteList().filter((i) => i.id !== id);
    try {
      localStorage.setItem(QUOTE_KEY, JSON.stringify(list));
      window.dispatchEvent(new Event("knotiq_quote_updated"));
    } catch {
      // Ignore
    }
  },

  clearQuoteList(): void {
    if (typeof window === "undefined") return;
    try {
      localStorage.removeItem(QUOTE_KEY);
      window.dispatchEvent(new Event("knotiq_quote_updated"));
    } catch {
      // Ignore
    }
  },
};
