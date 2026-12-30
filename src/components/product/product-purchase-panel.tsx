"use client";

import { useId, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingCart,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useStorefront } from "@/features/cart/cart-context";
import {
  findMatchingVariant,
  getInitialVariantSelection,
  getOptionValueState,
  isSelectionComplete,
} from "@/lib/commerce/variant-selection";
import { formatMoney } from "@/lib/formatting";
import type { ProductDetail } from "@/types/commerce";

export function ProductPurchasePanel({
  product,
  initialVariantId,
}: {
  product: ProductDetail;
  initialVariantId?: string;
}) {
  const instanceId = useId();
  const { addItem, mutating } = useStorefront();
  const [selection, setSelection] = useState<Record<string, string>>(() =>
    getInitialVariantSelection(product, initialVariantId),
  );
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  const [cartError, setCartError] = useState<string | null>(null);

  const complete = isSelectionComplete(product.options, selection);
  const matchedVariant = findMatchingVariant(
    product.variants,
    product.options,
    selection,
  );
  const incompleteSelection = product.options.length > 0 && !complete;
  const invalidCombination =
    product.options.length > 0 && complete && matchedVariant === null;

  const updateSelection = (optionId: string, value: string) => {
    setCartError(null);
    const next = { ...selection, [optionId]: value };
    setSelection(next);
    const nextVariant = findMatchingVariant(
      product.variants,
      product.options,
      next,
    );
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      if (nextVariant && product.variants.length > 1) {
        url.searchParams.set("variante", nextVariant.id);
      } else {
        url.searchParams.delete("variante");
      }
      window.history.replaceState(null, "", url.pathname + url.search);
    }
  };

  async function handleAddToCart() {
    if (!matchedVariant) return;
    setAdding(true);
    setCartError(null);
    const res = await addItem(matchedVariant.id, quantity);
    if (!res.ok) {
      setCartError(res.error);
    }
    setAdding(false);
  }

  const displayedPrice = matchedVariant ? matchedVariant.price : product.price;
  const showFromPrefix = !matchedVariant && product.hasMultiplePrices;
  const activeAvailability = matchedVariant
    ? matchedVariant.availability
    : product.availability;

  const statusInfo = (() => {
    if (incompleteSelection) {
      return {
        tone: "unknown" as const,
        label: "Selecciona todas las opciones para confirmar disponibilidad",
      };
    }
    if (invalidCombination) {
      return {
        tone: "invalid" as const,
        label:
          "Esta combinación de opciones no está disponible. Elige otra alternativa.",
      };
    }
    if (activeAvailability === "in_stock") {
      return {
        tone: "in_stock" as const,
        label: "Disponible",
      };
    }
    if (activeAvailability === "out_of_stock") {
      return {
        tone: "out_of_stock" as const,
        label: "Agotado temporalmente",
      };
    }
    return {
      tone: "unknown" as const,
      label: "Disponibilidad por confirmar",
    };
  })();

  const activeSku =
    matchedVariant?.sku ??
    (product.variants.length === 1 ? (product.variants[0]?.sku ?? null) : null);

  return (
    <div className="product-purchase-panel">
      <div className="detail-price-row">
        {displayedPrice ? (
          <p className="detail-price">
            {showFromPrefix && (
              <span className="detail-price-prefix">Desde </span>
            )}
            {formatMoney(displayedPrice.amount, displayedPrice.currency)}
            {displayedPrice.originalAmount && !showFromPrefix && (
              <del className="detail-price-original">
                <span className="sr-only">Precio anterior: </span>
                {formatMoney(
                  displayedPrice.originalAmount,
                  displayedPrice.currency,
                )}
              </del>
            )}
          </p>
        ) : (
          <p className="price-pending">Consulta disponibilidad y precio</p>
        )}
      </div>

      <div className="detail-status-row" aria-live="polite">
        <span
          className="availability-badge"
          data-availability={statusInfo.tone}
        >
          {statusInfo.tone === "in_stock" && (
            <CheckCircle2 size={15} aria-hidden="true" />
          )}
          {(statusInfo.tone === "out_of_stock" ||
            statusInfo.tone === "invalid") && (
            <AlertCircle size={15} aria-hidden="true" />
          )}
          {statusInfo.tone === "unknown" && (
            <Clock size={15} aria-hidden="true" />
          )}
          <span>{statusInfo.label}</span>
        </span>
        {activeSku && (
          <span className="detail-sku">
            SKU: <code>{activeSku}</code>
          </span>
        )}
      </div>

      {product.options.length > 0 && (
        <div className="variant-selector">
          {product.options.map((option) => {
            const selectedValue = selection[option.id];
            return (
              <fieldset key={option.id} className="variant-fieldset">
                <legend className="variant-legend">
                  <span>{option.title}:</span>{" "}
                  <strong>{selectedValue ?? "Selecciona una opción"}</strong>
                </legend>
                <div className="variant-options">
                  {option.values.map((optValue) => {
                    const state = getOptionValueState(
                      product.variants,
                      product.options,
                      selection,
                      option.id,
                      optValue.value,
                    );
                    const checked = selectedValue === optValue.value;
                    const inputId = `${instanceId}-${option.id}-${optValue.id}`;
                    return (
                      <div key={optValue.id} className="variant-choice">
                        <input
                          id={inputId}
                          type="radio"
                          name={`variant-option-${option.id}`}
                          value={optValue.value}
                          checked={checked}
                          onChange={() =>
                            updateSelection(option.id, optValue.value)
                          }
                          className="visually-hidden variant-radio-input"
                        />
                        <label
                          htmlFor={inputId}
                          data-state={state}
                          className="variant-pill"
                        >
                          <span>{optValue.value}</span>
                          {state === "out_of_stock" && (
                            <span className="variant-pill-tag">Agotado</span>
                          )}
                          {state === "unavailable_combination" && (
                            <span className="variant-pill-tag">
                              Sin combinación
                            </span>
                          )}
                        </label>
                      </div>
                    );
                  })}
                </div>
              </fieldset>
            );
          })}
        </div>
      )}

      {cartError && (
        <p role="alert" className="form-alert form-alert-error mb-4">
          {cartError}
        </p>
      )}

      <div className="detail-actions">
        {incompleteSelection || invalidCombination ? (
          <>
            <Button type="button" size="lg" disabled>
              Elige una combinación válida
            </Button>
            <Link href="/contacto" className="text-link">
              ¿Necesitas orientación? Contáctanos{" "}
              <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </>
        ) : activeAvailability === "out_of_stock" ? (
          <>
            <Button type="button" size="lg" disabled>
              Agotado temporalmente
            </Button>
            <Link href="/contacto" className="text-link">
              Consultar reposición{" "}
              <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </>
        ) : matchedVariant ? (
          <>
            <div className="detail-buy-row">
              <div className="qty-stepper qty-stepper-lg" role="group" aria-label="Cantidad a agregar">
                <button
                  type="button"
                  disabled={adding || mutating || quantity <= 1}
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Disminuir cantidad"
                >
                  <Minus size={16} aria-hidden="true" />
                </button>
                <span aria-live="polite">{quantity}</span>
                <button
                  type="button"
                  disabled={adding || mutating || quantity >= 99}
                  onClick={() => setQuantity((q) => Math.min(99, q + 1))}
                  aria-label="Aumentar cantidad"
                >
                  <Plus size={16} aria-hidden="true" />
                </button>
              </div>
              <Button
                type="button"
                size="lg"
                className="flex-1"
                disabled={adding || mutating}
                onClick={() => void handleAddToCart()}
              >
                <ShoppingCart size={18} aria-hidden="true" />
                {adding ? "Agregando…" : "Agregar al carrito"}
              </Button>
            </div>
            <p className="cart-trust-note">
              <ShieldCheck size={15} aria-hidden="true" />
              <span>Revisa los detalles de tu pedido antes de confirmar</span>
            </p>
            <Link href="/contacto" className="text-link">
              ¿Tienes dudas sobre este artículo? Contáctanos{" "}
              <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </>
        ) : (
          <Button asChild size="lg">
            <Link href="/contacto">
              Consultar este artículo{" "}
              <ArrowUpRight size={18} aria-hidden="true" />
            </Link>
          </Button>
        )}
      </div>
    </div>
  );
}
