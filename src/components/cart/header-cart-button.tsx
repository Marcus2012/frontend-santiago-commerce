"use client";

import { ShoppingCart } from "lucide-react";
import { useStorefront } from "@/features/cart/cart-context";
import { formatMoney } from "@/lib/formatting";

export function HeaderCartButton() {
  const { cart, openCart } = useStorefront();
  const count = cart?.itemCount ?? 0;

  return (
    <button
      type="button"
      onClick={openCart}
      className="header-action cart-action"
      aria-label={
        count > 0
          ? `Abrir carrito, ${count} ${count === 1 ? "artículo" : "artículos"}`
          : "Abrir carrito"
      }
    >
      <span className="cart-icon-wrap">
        <ShoppingCart size={27} strokeWidth={1.4} aria-hidden="true" />
        {count > 0 && (
          <span className="cart-count-badge" aria-hidden="true">
            {count > 99 ? "99+" : count}
          </span>
        )}
      </span>
      <span className="header-action-text cart-label">
        Carrito
        {cart && count > 0 && (
          <span className="action-caption cart-total-caption">
            {formatMoney(cart.total, cart.currency)}
          </span>
        )}
      </span>
    </button>
  );
}
