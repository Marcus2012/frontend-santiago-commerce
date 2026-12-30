"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Minus,
  Plus,
  ShieldCheck,
  Tag,
  Trash2,
  X,
} from "lucide-react";
import { useStorefront } from "@/features/cart/cart-context";
import { formatMoney } from "@/lib/formatting";
import type { Cart } from "@/types/commerce";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { EmptyState } from "@/components/commerce/empty-state";
import { ProductImage } from "@/components/product/product-image";

export function CartPageClient({ initialCart }: { initialCart: Cart | null }) {
  const {
    cart: contextCart,
    setCartState,
    pendingLineId,
    mutating,
    updateItemQuantity,
    removeItem,
    applyPromo,
    removePromo,
  } = useStorefront();

  const [promoCode, setPromoCode] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (initialCart && !contextCart) {
      setCartState(initialCart);
    }
  }, [initialCart, contextCart, setCartState]);

  const cart = contextCart ?? initialCart;
  const items = cart?.items ?? [];

  async function handleQty(lineId: string, nextQty: number) {
    setError(null);
    const res =
      nextQty <= 0
        ? await removeItem(lineId)
        : await updateItemQuantity(lineId, nextQty);
    if (!res.ok) setError(res.error);
  }

  async function handlePromo(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const code = promoCode.trim();
    if (!code) return;
    setError(null);
    const res = await applyPromo(code);
    if (res.ok) {
      setPromoCode("");
    } else {
      setError(res.error);
    }
  }

  if (!cart || items.length === 0) {
    return (
      <EmptyState
        title="Tu carrito está vacío"
        description="Explora nuestro catálogo y agrega los artículos que acompañen tu fe."
      />
    );
  }

  return (
    <div className="cart-page-grid">
      <div className="cart-page-items">
        {error && (
          <p role="alert" className="form-alert form-alert-error mb-5">
            {error}
          </p>
        )}

        <ul role="list" className="cart-full-list">
          {items.map((item) => {
            const isBusy = pendingLineId === item.id;
            const href = item.productHandle
              ? `/productos/${encodeURIComponent(item.productHandle)}`
              : "/catalogo";
            return (
              <li key={item.id} className="cart-full-item">
                <Link
                  href={href}
                  className="cart-full-thumb"
                  tabIndex={-1}
                  aria-hidden="true"
                >
                  <ProductImage src={item.thumbnail} alt="" sizes="100px" />
                </Link>
                <div className="cart-full-details">
                  <Link href={href} className="cart-full-title">
                    {item.title}
                  </Link>
                  {item.variantTitle && item.variantTitle !== "Default Variant" && (
                    <p className="cart-drawer-item-variant">{item.variantTitle}</p>
                  )}
                  <p className="cart-full-unit">
                    Precio unitario: {formatMoney(item.unitPrice, cart.currency)}
                  </p>
                </div>
                <div className="cart-full-controls">
                  <div className="qty-stepper" role="group" aria-label={`Cantidad de ${item.title}`}>
                    <button
                      type="button"
                      disabled={isBusy || mutating}
                      onClick={() => void handleQty(item.id, item.quantity - 1)}
                      aria-label={`Disminuir cantidad de ${item.title}`}
                    >
                      <Minus size={14} aria-hidden="true" />
                    </button>
                    <span>{item.quantity}</span>
                    <button
                      type="button"
                      disabled={isBusy || mutating || item.quantity >= 99}
                      onClick={() => void handleQty(item.id, item.quantity + 1)}
                      aria-label={`Aumentar cantidad de ${item.title}`}
                    >
                      <Plus size={14} aria-hidden="true" />
                    </button>
                  </div>
                  <p className="cart-full-subtotal">
                    {formatMoney(item.total, cart.currency)}
                  </p>
                  <button
                    type="button"
                    className="cart-remove-btn"
                    disabled={isBusy || mutating}
                    onClick={() => void handleQty(item.id, 0)}
                    aria-label={`Quitar ${item.title} del carrito`}
                  >
                    <Trash2 size={16} aria-hidden="true" />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>

        <Link href="/catalogo" className="text-link mt-6">
          <ArrowLeft size={16} aria-hidden="true" /> Seguir comprando
        </Link>
      </div>

      <aside className="cart-summary-card" aria-label="Resumen de compra">
        <h2>Resumen de tu pedido</h2>

        <form onSubmit={handlePromo} className="cart-promo-form mt-4">
          <label htmlFor="page-promo-code" className="sr-only">
            Código promocional
          </label>
          <Input
            id="page-promo-code"
            name="code"
            value={promoCode}
            onChange={(e) => setPromoCode(e.target.value)}
            placeholder="Código de cupón"
            maxLength={64}
          />
          <Button type="submit" variant="outline" disabled={mutating || !promoCode.trim()}>
            <Tag size={14} aria-hidden="true" /> Aplicar
          </Button>
        </form>

        {cart.promotions.length > 0 && (
          <div className="cart-promo-tags mt-3">
            {cart.promotions.map((promo) => (
              <button
                key={promo.code}
                type="button"
                className="cart-promo-chip"
                disabled={mutating}
                onClick={() => void removePromo(promo.code)}
                aria-label={`Quitar código ${promo.code}`}
              >
                <span>{promo.code}</span>
                <X size={12} aria-hidden="true" />
              </button>
            ))}
          </div>
        )}

        <dl className="cart-summary-lines mt-5">
          <div>
            <dt>
              Subtotal ({cart.itemCount}{" "}
              {cart.itemCount === 1 ? "artículo" : "artículos"})
            </dt>
            <dd>{formatMoney(cart.subtotal, cart.currency)}</dd>
          </div>
          {cart.discountTotal > 0 && (
            <div className="cart-summary-discount">
              <dt>Descuentos</dt>
              <dd>-{formatMoney(cart.discountTotal, cart.currency)}</dd>
            </div>
          )}
          <div>
            <dt>Envío</dt>
            <dd>
              {cart.shippingMethods.length > 0
                ? formatMoney(cart.shippingTotal, cart.currency)
                : "Se calcula en checkout"}
            </dd>
          </div>
          {cart.taxTotal > 0 && (
            <div>
              <dt>Impuestos</dt>
              <dd>{formatMoney(cart.taxTotal, cart.currency)}</dd>
            </div>
          )}
          <div className="cart-summary-total">
            <dt>Total</dt>
            <dd>{formatMoney(cart.total, cart.currency)}</dd>
          </div>
        </dl>

        <Button asChild size="lg" className="mt-6 w-full">
          <Link href="/checkout">
            Continuar al checkout <ArrowRight size={17} aria-hidden="true" />
          </Link>
        </Button>

        <p className="cart-trust-note mt-4">
          <ShieldCheck size={15} aria-hidden="true" />
          <span>Revisa los detalles de tu pedido antes de confirmar</span>
        </p>
      </aside>
    </div>
  );
}
