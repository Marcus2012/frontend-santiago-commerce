"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Tag,
  Trash2,
  X,
} from "lucide-react";
import { useStorefront } from "@/features/cart/cart-context";
import { formatMoney } from "@/lib/formatting";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from "@/components/ui/sheet";
import { ProductImage } from "@/components/product/product-image";

export function CartDrawer() {
  const {
    cart,
    cartOpen,
    setCartOpen,
    pendingLineId,
    mutating,
    updateItemQuantity,
    removeItem,
    applyPromo,
    removePromo,
  } = useStorefront();

  const [promoInput, setPromoInput] = useState("");
  const [error, setError] = useState<string | null>(null);

  const items = cart?.items ?? [];
  const itemCount = cart?.itemCount ?? 0;

  async function handleQty(lineId: string, nextQty: number) {
    setError(null);
    const res =
      nextQty <= 0
        ? await removeItem(lineId)
        : await updateItemQuantity(lineId, nextQty);
    if (!res.ok) setError(res.error);
  }

  async function handlePromoSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const code = promoInput.trim();
    if (!code) return;
    setError(null);
    const res = await applyPromo(code);
    if (res.ok) {
      setPromoInput("");
    } else {
      setError(res.error);
    }
  }

  return (
    <Sheet open={cartOpen} onOpenChange={setCartOpen}>
      <SheetContent side="right" className="cart-drawer-sheet">
        <div className="cart-drawer-header">
          <div>
            <SheetTitle className="cart-drawer-title">
              Tu carrito {itemCount > 0 ? `(${itemCount})` : ""}
            </SheetTitle>
            <SheetDescription className="cart-drawer-subtitle">
              {itemCount > 0
                ? "Revisa tu selección antes de continuar al pago."
                : "Agrega artículos desde nuestro catálogo."}
            </SheetDescription>
          </div>
        </div>

        {error && (
          <p role="alert" className="form-alert form-alert-error mt-3">
            {error}
          </p>
        )}

        {items.length === 0 ? (
          <div className="cart-drawer-empty">
            <span className="empty-icon">
              <ShoppingBag size={28} strokeWidth={1.3} aria-hidden="true" />
            </span>
            <p className="cart-drawer-empty-title">Tu carrito está vacío</p>
            <p className="cart-drawer-empty-text">
              Descubre artículos religiosos para acompañar tu fe y agrégalos con
              un clic.
            </p>
            <Button asChild onClick={() => setCartOpen(false)}>
              <Link href="/catalogo">
                Explorar catálogo <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </Button>
          </div>
        ) : (
          <>
            <ul role="list" className="cart-drawer-list">
              {items.map((item) => {
                const isBusy = pendingLineId === item.id;
                const productHref = item.productHandle
                  ? `/productos/${encodeURIComponent(item.productHandle)}`
                  : "/catalogo";
                return (
                  <li key={item.id} className="cart-drawer-item">
                    <Link
                      href={productHref}
                      onClick={() => setCartOpen(false)}
                      className="cart-drawer-thumb"
                      tabIndex={-1}
                      aria-hidden="true"
                    >
                      <ProductImage src={item.thumbnail} alt="" sizes="76px" />
                    </Link>
                    <div className="cart-drawer-item-body">
                      <div className="cart-drawer-item-top">
                        <Link
                          href={productHref}
                          onClick={() => setCartOpen(false)}
                          className="cart-drawer-item-title"
                        >
                          {item.title}
                        </Link>
                        <button
                          type="button"
                          className="cart-remove-btn"
                          disabled={isBusy || mutating}
                          onClick={() => void handleQty(item.id, 0)}
                          aria-label={`Quitar ${item.title} del carrito`}
                        >
                          <Trash2 size={15} aria-hidden="true" />
                        </button>
                      </div>
                      {item.variantTitle && item.variantTitle !== "Default Variant" && (
                        <p className="cart-drawer-item-variant">{item.variantTitle}</p>
                      )}
                      <div className="cart-drawer-item-bottom">
                        <div className="qty-stepper" role="group" aria-label={`Cantidad de ${item.title}`}>
                          <button
                            type="button"
                            disabled={isBusy || mutating}
                            onClick={() => void handleQty(item.id, item.quantity - 1)}
                            aria-label={`Disminuir cantidad de ${item.title}`}
                          >
                            <Minus size={14} aria-hidden="true" />
                          </button>
                          <span aria-live="polite">{item.quantity}</span>
                          <button
                            type="button"
                            disabled={isBusy || mutating || item.quantity >= 99}
                            onClick={() => void handleQty(item.id, item.quantity + 1)}
                            aria-label={`Aumentar cantidad de ${item.title}`}
                          >
                            <Plus size={14} aria-hidden="true" />
                          </button>
                        </div>
                        <p className="cart-drawer-item-price">
                          {formatMoney(item.total, cart?.currency)}
                        </p>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>

            <div className="cart-drawer-footer">
              <details className="cart-promo-details">
                <summary>
                  <Tag size={14} aria-hidden="true" /> ¿Tienes un código promocional?
                </summary>
                <form onSubmit={handlePromoSubmit} className="cart-promo-form">
                  <label htmlFor="drawer-promo-code" className="sr-only">
                    Código promocional
                  </label>
                  <Input
                    id="drawer-promo-code"
                    name="code"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    placeholder="Ingresa tu código"
                    maxLength={64}
                  />
                  <Button type="submit" variant="outline" disabled={mutating || !promoInput.trim()}>
                    Aplicar
                  </Button>
                </form>
                {cart && cart.promotions.length > 0 && (
                  <div className="cart-promo-tags">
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
              </details>

              {cart && (
                <dl className="cart-summary-lines">
                  <div>
                    <dt>Subtotal</dt>
                    <dd>{formatMoney(cart.subtotal, cart.currency)}</dd>
                  </div>
                  {cart.discountTotal > 0 && (
                    <div className="cart-summary-discount">
                      <dt>Descuentos</dt>
                      <dd>-{formatMoney(cart.discountTotal, cart.currency)}</dd>
                    </div>
                  )}
                  {cart.shippingTotal > 0 && (
                    <div>
                      <dt>Envío</dt>
                      <dd>{formatMoney(cart.shippingTotal, cart.currency)}</dd>
                    </div>
                  )}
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
              )}

              <p className="cart-trust-note">
                <ShieldCheck size={15} aria-hidden="true" />
                <span>Revisa los detalles de tu pedido antes de confirmar</span>
              </p>

              <div className="cart-drawer-actions">
                <Button asChild size="lg" className="w-full" onClick={() => setCartOpen(false)}>
                  <Link href="/checkout">
                    Finalizar compra <ArrowRight size={17} aria-hidden="true" />
                  </Link>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  className="w-full"
                  onClick={() => setCartOpen(false)}
                >
                  <Link href="/carrito">Ver carrito completo</Link>
                </Button>
              </div>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
