"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import type { ProductDTO } from "@/lib/catalog";

export interface CartItemClient {
  id: string;
  quantity: number;
  product: ProductDTO;
}

export interface UserClient {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: "CUSTOMER" | "ADMIN";
}

export interface StoreSettingsClient {
  businessName: string;
  tagline: string;
  heroTitle?: string;
  heroSubtitle?: string;
  address: string;
  whatsappNumber: string;
  phone: string;
  email: string;
  gstin: string;
  openingHours: string;
  shippingFlatRate: number;
  freeShippingThreshold: number;
  announcementText: string;
}

interface ToastMessage {
  id: number;
  text: string;
  type: "success" | "error" | "info";
}

interface StoreContextValue {
  user: UserClient | null;
  authLoading: boolean;
  cartItems: CartItemClient[];
  cartCount: number;
  subtotal: number;
  shippingCharge: number;
  freeShippingThreshold: number;
  wishlistIds: string[];
  settings: StoreSettingsClient | null;
  razorpayConfigured: boolean;
  refreshCart: () => Promise<void>;
  refreshAuth: () => Promise<void>;
  refreshWishlist: () => Promise<void>;
  addToCart: (productId: string, quantity?: number) => Promise<boolean>;
  updateCartQuantity: (productId: string, quantity: number) => Promise<void>;
  removeFromCart: (productId: string) => Promise<void>;
  toggleWishlist: (productId: string) => Promise<void>;
  logout: () => Promise<void>;
  showToast: (text: string, type?: "success" | "error" | "info") => void;
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

const GUEST_WISHLIST_KEY = "kl_guest_wishlist";

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserClient | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [cartItems, setCartItems] = useState<CartItemClient[]>([]);
  const [subtotal, setSubtotal] = useState(0);
  const [shippingCharge, setShippingCharge] = useState(0);
  const [freeShippingThreshold, setFreeShippingThreshold] = useState(10000);
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [settings, setSettings] = useState<StoreSettingsClient | null>(null);
  const [razorpayConfigured, setRazorpayConfigured] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const showToast = useCallback(
    (text: string, type: "success" | "error" | "info" = "success") => {
      const id = Date.now() + Math.floor(Math.random() * 1000);
      setToasts((prev) => [...prev, { id, text, type }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3600);
    },
    []
  );

  const refreshCart = useCallback(async () => {
    try {
      const res = await fetch("/api/cart", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      setCartItems(data.items ?? []);
      setSubtotal(data.subtotal ?? 0);
      setShippingCharge(data.shippingCharge ?? 0);
      setFreeShippingThreshold(data.freeShippingThreshold ?? 10000);
    } catch {
      // ignore network error on initial load
    }
  }, []);

  const refreshWishlist = useCallback(async (loggedInUser?: UserClient | null) => {
    const activeUser = loggedInUser !== undefined ? loggedInUser : user;
    if (activeUser) {
      try {
        const res = await fetch("/api/wishlist", { cache: "no-store" });
        if (res.ok) {
          const data = await res.json();
          setWishlistIds((data.items ?? []).map((p: ProductDTO) => p.id));
        }
      } catch {
        // ignore
      }
    } else if (typeof window !== "undefined") {
      try {
        const raw = localStorage.getItem(GUEST_WISHLIST_KEY);
        const parsed = raw ? (JSON.parse(raw) as string[]) : [];
        setWishlistIds(Array.isArray(parsed) ? parsed : []);
      } catch {
        setWishlistIds([]);
      }
    }
  }, [user]);

  const refreshAuth = useCallback(async () => {
    setAuthLoading(true);
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setUser(data.user ?? null);
        await refreshWishlist(data.user ?? null);
      }
    } finally {
      setAuthLoading(false);
    }
  }, [refreshWishlist]);

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const [meRes, cartRes, settingsRes] = await Promise.all([
          fetch("/api/auth/me", { cache: "no-store" }),
          fetch("/api/cart", { cache: "no-store" }),
          fetch("/api/settings", { cache: "no-store" }),
        ]);
        if (!active) return;

        if (meRes.ok) {
          const meData = await meRes.json();
          setUser(meData.user ?? null);
          await refreshWishlist(meData.user ?? null);
        }
        if (cartRes.ok) {
          const cartData = await cartRes.json();
          setCartItems(cartData.items ?? []);
          setSubtotal(cartData.subtotal ?? 0);
          setShippingCharge(cartData.shippingCharge ?? 0);
          setFreeShippingThreshold(cartData.freeShippingThreshold ?? 10000);
        }
        if (settingsRes.ok) {
          const settingsData = await settingsRes.json();
          if (settingsData.settings) setSettings(settingsData.settings);
          setRazorpayConfigured(Boolean(settingsData.razorpayConfigured));
        }
      } finally {
        if (active) setAuthLoading(false);
      }
    })();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const addToCart = useCallback(
    async (productId: string, quantity = 1): Promise<boolean> => {
      try {
        const res = await fetch("/api/cart", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ productId, quantity }),
        });
        const data = await res.json();
        if (!res.ok) {
          showToast(data.error || "Unable to add item to cart.", "error");
          return false;
        }
        setCartItems(data.items ?? []);
        setSubtotal(data.subtotal ?? 0);
        setShippingCharge(data.shippingCharge ?? 0);
        showToast("Added to shopping cart.", "success");
        return true;
      } catch {
        showToast("Network error updating cart.", "error");
        return false;
      }
    },
    [showToast]
  );

  const updateCartQuantity = useCallback(
    async (productId: string, quantity: number) => {
      try {
        const res = await fetch("/api/cart", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ productId, quantity }),
        });
        const data = await res.json();
        if (!res.ok) {
          showToast(data.error || "Unable to update quantity.", "error");
          return;
        }
        setCartItems(data.items ?? []);
        setSubtotal(data.subtotal ?? 0);
        setShippingCharge(data.shippingCharge ?? 0);
      } catch {
        showToast("Network error updating cart.", "error");
      }
    },
    [showToast]
  );

  const removeFromCart = useCallback(
    async (productId: string) => {
      try {
        const res = await fetch(`/api/cart?productId=${encodeURIComponent(productId)}`, {
          method: "DELETE",
        });
        const data = await res.json();
        if (res.ok) {
          setCartItems(data.items ?? []);
          setSubtotal(data.subtotal ?? 0);
          setShippingCharge(data.shippingCharge ?? 0);
          showToast("Removed from cart.", "info");
        }
      } catch {
        showToast("Network error removing item.", "error");
      }
    },
    [showToast]
  );

  const toggleWishlist = useCallback(
    async (productId: string) => {
      if (user) {
        const res = await fetch("/api/wishlist", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ productId }),
        });
        const data = await res.json();
        if (res.ok) {
          setWishlistIds((prev) =>
            data.wishlisted
              ? Array.from(new Set([...prev, productId]))
              : prev.filter((id) => id !== productId)
          );
          showToast(
            data.wishlisted ? "Saved to your wishlist." : "Removed from wishlist.",
            "info"
          );
        }
      } else {
        setWishlistIds((prev) => {
          const exists = prev.includes(productId);
          const next = exists
            ? prev.filter((id) => id !== productId)
            : [...prev, productId];
          localStorage.setItem(GUEST_WISHLIST_KEY, JSON.stringify(next));
          showToast(
            exists
              ? "Removed from wishlist."
              : "Saved to wishlist (sign in to sync across devices).",
            "info"
          );
          return next;
        });
      }
    },
    [user, showToast]
  );

  const logout = useCallback(async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    await refreshCart();
    await refreshWishlist(null);
    showToast("Signed out successfully.", "info");
  }, [refreshCart, refreshWishlist, showToast]);

  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <StoreContext.Provider
      value={{
        user,
        authLoading,
        cartItems,
        cartCount,
        subtotal,
        shippingCharge,
        freeShippingThreshold,
        wishlistIds,
        settings,
        razorpayConfigured,
        refreshCart,
        refreshAuth,
        refreshWishlist: () => refreshWishlist(),
        addToCart,
        updateCartQuantity,
        removeFromCart,
        toggleWishlist,
        logout,
        showToast,
      }}
    >
      {children}

      {/* Toast stack */}
      <div className="fixed bottom-24 right-4 z-50 flex flex-col gap-2 max-w-sm pointer-events-none">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`pointer-events-auto rounded-lg border px-4 py-3 text-sm font-medium shadow-2xl backdrop-blur-md transition-all ${
              t.type === "error"
                ? "border-red-500/40 bg-red-950/90 text-red-100"
                : t.type === "info"
                ? "border-zinc-700 bg-zinc-900/95 text-zinc-100"
                : "border-[#FF6B1A]/50 bg-[#13151B]/95 text-white"
            }`}
          >
            {t.text}
          </div>
        ))}
      </div>
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}

