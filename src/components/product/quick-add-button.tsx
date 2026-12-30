"use client";

import { useState } from "react";
import { ShoppingCart } from "lucide-react";
import { useStorefront } from "@/features/cart/cart-context";

export function QuickAddButton({
  variantId,
  productTitle,
}: {
  variantId: string;
  productTitle: string;
}) {
  const { addItem, mutating } = useStorefront();
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleAdd() {
    setAdding(true);
    setError(null);
    const res = await addItem(variantId, 1);
    if (!res.ok) {
      setError(res.error);
    }
    setAdding(false);
  }

  return (
    <div className="quick-add-wrap">
      <button
        type="button"
        className="product-card-action w-full"
        disabled={adding || mutating}
        onClick={() => void handleAdd()}
        aria-label={`Agregar ${productTitle} al carrito`}
      >
        <ShoppingCart size={15} aria-hidden="true" />
        <span>{adding ? "Agregando…" : "Agregar al carrito"}</span>
      </button>
      {error && (
        <p role="alert" className="quick-add-error">
          {error}
        </p>
      )}
    </div>
  );
}
