"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { Cart, CustomerProfile } from "@/types/commerce";

type ActionOutcome = { ok: true; cart: Cart | null } | { ok: false; error: string };

type StorefrontContextValue = {
  cart: Cart | null;
  customer: CustomerProfile | null;
  cartOpen: boolean;
  loadingCart: boolean;
  pendingLineId: string | null;
  mutating: boolean;
  announcement: string;
  openCart: () => void;
  closeCart: () => void;
  setCartOpen: (open: boolean) => void;
  refreshCart: () => Promise<void>;
  refreshSession: () => Promise<void>;
  setCartState: (cart: Cart | null) => void;
  setCustomerState: (customer: CustomerProfile | null) => void;
  addItem: (variantId: string, quantity?: number) => Promise<ActionOutcome>;
  updateItemQuantity: (lineId: string, quantity: number) => Promise<ActionOutcome>;
  removeItem: (lineId: string) => Promise<ActionOutcome>;
  applyPromo: (code: string) => Promise<ActionOutcome>;
  removePromo: (code: string) => Promise<ActionOutcome>;
};

const StorefrontContext = createContext<StorefrontContextValue | null>(null);

export function StorefrontSessionProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [cart, setCart] = useState<Cart | null>(null);
  const [customer, setCustomer] = useState<CustomerProfile | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [loadingCart, setLoadingCart] = useState(true);
  const [pendingLineId, setPendingLineId] = useState<string | null>(null);
  const [mutating, setMutating] = useState(false);
  const [announcement, setAnnouncement] = useState("");

  const refreshCart = useCallback(async () => {
    try {
      const res = await fetch("/api/cart", { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as { cart?: Cart | null };
        setCart(data.cart ?? null);
      }
    } catch {
      // Silencioso en hidratación inicial; mutaciones muestran errores explícitos.
    } finally {
      setLoadingCart(false);
    }
  }, []);

  const refreshSession = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/session", { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as { customer?: CustomerProfile | null };
        setCustomer(data.customer ?? null);
      }
    } catch {
      // Silencioso en hidratación inicial.
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/cart", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { cart?: Cart | null } | null) => {
        if (active && data) setCart(data.cart ?? null);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoadingCart(false);
      });

    fetch("/api/auth/session", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { customer?: CustomerProfile | null } | null) => {
        if (active && data) setCustomer(data.customer ?? null);
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  const addItem = useCallback(
    async (variantId: string, quantity = 1): Promise<ActionOutcome> => {
      setMutating(true);
      try {
        const res = await fetch("/api/cart/items", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ variantId, quantity }),
        });
        const data = (await res.json()) as { cart?: Cart | null; error?: string };
        if (!res.ok) {
          const msg = data.error ?? "No pudimos agregar el artículo al carrito.";
          setAnnouncement(msg);
          return { ok: false, error: msg };
        }
        const nextCart = data.cart ?? null;
        setCart(nextCart);
        setCartOpen(true);
        setAnnouncement("Artículo agregado al carrito.");
        return { ok: true, cart: nextCart };
      } catch {
        const msg = "Error de conexión al agregar al carrito. Intenta nuevamente.";
        setAnnouncement(msg);
        return { ok: false, error: msg };
      } finally {
        setMutating(false);
      }
    },
    [],
  );

  const updateItemQuantity = useCallback(
    async (lineId: string, quantity: number): Promise<ActionOutcome> => {
      setPendingLineId(lineId);
      setMutating(true);
      try {
        const res = await fetch(`/api/cart/items/${encodeURIComponent(lineId)}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ quantity }),
        });
        const data = (await res.json()) as { cart?: Cart | null; error?: string };
        if (!res.ok) {
          const msg = data.error ?? "No pudimos actualizar la cantidad.";
          setAnnouncement(msg);
          return { ok: false, error: msg };
        }
        const nextCart = data.cart ?? null;
        setCart(nextCart);
        setAnnouncement(`Cantidad actualizada a ${quantity}.`);
        return { ok: true, cart: nextCart };
      } catch {
        const msg = "Error de conexión al actualizar la cantidad.";
        setAnnouncement(msg);
        return { ok: false, error: msg };
      } finally {
        setPendingLineId(null);
        setMutating(false);
      }
    },
    [],
  );

  const removeItem = useCallback(async (lineId: string): Promise<ActionOutcome> => {
    setPendingLineId(lineId);
    setMutating(true);
    try {
      const res = await fetch(`/api/cart/items/${encodeURIComponent(lineId)}`, {
        method: "DELETE",
      });
      const data = (await res.json()) as { cart?: Cart | null; error?: string };
      if (!res.ok) {
        const msg = data.error ?? "No pudimos quitar el artículo del carrito.";
        setAnnouncement(msg);
        return { ok: false, error: msg };
      }
      const nextCart = data.cart ?? null;
      setCart(nextCart);
      setAnnouncement("Artículo retirado del carrito.");
      return { ok: true, cart: nextCart };
    } catch {
      const msg = "Error de conexión al retirar el artículo.";
      setAnnouncement(msg);
      return { ok: false, error: msg };
    } finally {
      setPendingLineId(null);
      setMutating(false);
    }
  }, []);

  const applyPromo = useCallback(async (code: string): Promise<ActionOutcome> => {
    setMutating(true);
    try {
      const res = await fetch("/api/cart/promo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      });
      const data = (await res.json()) as { cart?: Cart | null; error?: string };
      if (!res.ok) {
        const msg = data.error ?? "No pudimos aplicar el código promocional.";
        setAnnouncement(msg);
        return { ok: false, error: msg };
      }
      const nextCart = data.cart ?? null;
      setCart(nextCart);
      setAnnouncement(`Código ${code} aplicado.`);
      return { ok: true, cart: nextCart };
    } catch {
      const msg = "Error de conexión al validar el cupón.";
      setAnnouncement(msg);
      return { ok: false, error: msg };
    } finally {
      setMutating(false);
    }
  }, []);

  const removePromo = useCallback(async (code: string): Promise<ActionOutcome> => {
    setMutating(true);
    try {
      const res = await fetch("/api/cart/promo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ removeCode: code }),
      });
      const data = (await res.json()) as { cart?: Cart | null; error?: string };
      if (!res.ok) {
        const msg = data.error ?? "No pudimos quitar el código promocional.";
        setAnnouncement(msg);
        return { ok: false, error: msg };
      }
      const nextCart = data.cart ?? null;
      setCart(nextCart);
      setAnnouncement(`Código ${code} retirado.`);
      return { ok: true, cart: nextCart };
    } catch {
      const msg = "Error de conexión al quitar el cupón.";
      setAnnouncement(msg);
      return { ok: false, error: msg };
    } finally {
      setMutating(false);
    }
  }, []);

  const value = useMemo<StorefrontContextValue>(
    () => ({
      cart,
      customer,
      cartOpen,
      loadingCart,
      pendingLineId,
      mutating,
      announcement,
      openCart: () => setCartOpen(true),
      closeCart: () => setCartOpen(false),
      setCartOpen,
      refreshCart,
      refreshSession,
      setCartState: setCart,
      setCustomerState: setCustomer,
      addItem,
      updateItemQuantity,
      removeItem,
      applyPromo,
      removePromo,
    }),
    [
      cart,
      customer,
      cartOpen,
      loadingCart,
      pendingLineId,
      mutating,
      announcement,
      refreshCart,
      refreshSession,
      addItem,
      updateItemQuantity,
      removeItem,
      applyPromo,
      removePromo,
    ],
  );

  return (
    <StorefrontContext.Provider value={value}>
      {children}
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {announcement}
      </div>
    </StorefrontContext.Provider>
  );
}

export function useStorefront() {
  const ctx = useContext(StorefrontContext);
  if (!ctx) {
    throw new Error("useStorefront debe usarse dentro de StorefrontSessionProvider.");
  }
  return ctx;
}
