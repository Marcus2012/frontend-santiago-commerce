"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ProductImage } from "@/components/product/product-image";
import { formatMoney } from "@/lib/formatting";
import { MAX_DEMO_QUANTITY, priceDemoItems, type DemoItem, type DemoPurchaseProduct } from "./simulation";

export function DemoPurchase({ products, initialProductId }: {
  products: DemoPurchaseProduct[];
  initialProductId?: string;
}) {
  const [productId, setProductId] = useState(initialProductId ?? products[0]?.id ?? "");
  const [sku, setSku] = useState("");
  const [cart, setCart] = useState<DemoItem[]>([]);
  const [paymentResult, setPaymentResult] = useState("approved");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState("");
  const [confirmation, setConfirmation] = useState<ReturnType<typeof priceDemoItems> | null>(null);
  const confirmationHeading = useRef<HTMLHeadingElement>(null);
  useEffect(() => { if (confirmation) confirmationHeading.current?.focus(); }, [confirmation]);

  const product = products.find((item) => item.id === productId) ?? products[0];
  const variant = product?.variants.find((item) => item.sku === sku) ?? product?.variants[0];
  const priced = priceDemoItems(products, cart);
  const quantities = Array.from({ length: MAX_DEMO_QUANTITY }, (_, index) => index + 1);

  function addItem() {
    if (!product || !variant) return;
    setError(null);
    const existing = cart.find((item) => item.sku === variant.sku);
    if (existing && existing.quantity >= MAX_DEMO_QUANTITY) {
      setError(`La simulación admite hasta ${MAX_DEMO_QUANTITY} unidades por variante.`);
      return;
    }
    setCart(existing
      ? cart.map((item) => item.sku === variant.sku ? { ...item, quantity: item.quantity + 1 } : item)
      : [...cart, { sku: variant.sku, quantity: 1 }]);
    setNotice(`Agregado al carrito demo: ${product.title}, ${variant.title}.`);
  }

  function confirmPurchase(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (cart.length === 0) return;
    setNotice("");
    if (paymentResult === "rejected") {
      setError("Pago demo rechazado. No se realizó ningún cobro. Puedes cambiar el resultado y reintentar.");
      return;
    }
    setError(null);
    setConfirmation(priced);
    setCart([]);
  }

  if (confirmation) {
    return (
      <div className="checkout-card demo-confirmation">
        <h2 ref={confirmationHeading} tabIndex={-1}>Compra demo completada</h2>
        <p>La simulación terminó correctamente. No se realizó ningún cobro ni se creó un pedido real.</p>
        <ul className="demo-cart-list">
          {confirmation.items.map((item) => (
            <li key={item.sku}>
              <strong>{item.productTitle}</strong>
              <p>{item.variantTitle} · Cantidad: {item.quantity}</p>
              <p>{formatMoney(item.total, "PEN")}</p>
            </li>
          ))}
        </ul>
        <p className="demo-total">Total simulado: {formatMoney(confirmation.total, "PEN")}</p>
        <Button type="button" onClick={() => { setConfirmation(null); setPaymentResult("approved"); }}>Iniciar otra compra demo</Button>
        <Link href="/#latest-products-title" className="text-link mt-5">Volver a los productos de ejemplo</Link>
      </div>
    );
  }

  return (
    <>
      <p role="status" className="demo-purchase-status">{notice}</p>
      {error && <p role="alert" className="form-alert form-alert-error mb-5">{error}</p>}
      <div className="checkout-grid demo-purchase-grid">
        <section className="checkout-card" aria-labelledby="demo-product-heading">
          <h2 id="demo-product-heading">Elige un artículo de ejemplo</h2>
          <div className="demo-purchase-product-image">
            <ProductImage src={product?.image?.src ?? null} alt={product?.image?.alt ?? "Imagen DEMO"} sizes="(max-width: 767px) 85vw, 340px" />
          </div>
          <div className="auth-form">
            <div className="form-field">
              <label htmlFor="demo-product">Producto demo</label>
              <select id="demo-product" className="native-select" value={productId} onChange={(event) => { setProductId(event.target.value); setSku(""); }}>
                {products.map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}
              </select>
            </div>
            <div className="form-field">
              <label htmlFor="demo-variant">Variante demo</label>
              <select id="demo-variant" className="native-select" value={variant?.sku ?? ""} onChange={(event) => setSku(event.target.value)}>
                {product?.variants.map((item) => <option key={item.sku} value={item.sku}>{item.title} · {formatMoney(item.amount, "PEN")}</option>)}
              </select>
            </div>
            <p className="product-price">Precio DEMO: {variant ? formatMoney(variant.amount, "PEN") : "Sin precio demo"}</p>
            <Button type="button" onClick={addItem} disabled={!variant}>Agregar al carrito demo</Button>
          </div>
        </section>
        <section className="cart-summary-card" aria-labelledby="demo-cart-heading">
          <h2 id="demo-cart-heading">Carrito demo</h2>
          {priced.items.length === 0 ? <p className="mt-4">Tu carrito demo está vacío.</p> : (
            <ul className="demo-cart-list">
              {priced.items.map((item) => (
                <li key={item.sku}>
                  <h3>{item.productTitle}</h3>
                  <p>{item.variantTitle} · {formatMoney(item.amount, "PEN")} por unidad</p>
                  <label htmlFor={`demo-qty-${item.sku}`}>Cantidad de {item.productTitle} ({item.variantTitle})</label>
                  <select id={`demo-qty-${item.sku}`} className="native-select" value={item.quantity} onChange={(event) => {
                    const quantity = Number(event.target.value);
                    if (!Number.isInteger(quantity) || quantity < 1 || quantity > MAX_DEMO_QUANTITY) return;
                    setCart(cart.map((line) => line.sku === item.sku ? { ...line, quantity } : line));
                    setError(null);
                  }}>
                    {quantities.map((quantity) => <option key={quantity} value={quantity}>{quantity}</option>)}
                  </select>
                  <p>Total del artículo: {formatMoney(item.total, "PEN")}</p>
                  <button type="button" className="text-link" aria-label={`Quitar ${item.productTitle} (${item.variantTitle}) del carrito demo`} onClick={() => { setCart(cart.filter((line) => line.sku !== item.sku)); setError(null); setNotice("Artículo eliminado del carrito demo."); }}>Quitar</button>
                </li>
              ))}
            </ul>
          )}
          <p className="demo-total" aria-live="polite">Total simulado: {formatMoney(priced.total, "PEN")}</p>
          <form onSubmit={confirmPurchase} className="auth-form">
            <div className="form-field">
              <label htmlFor="demo-payment-result">Resultado del pago simulado</label>
              <select id="demo-payment-result" className="native-select" value={paymentResult} onChange={(event) => { setPaymentResult(event.target.value); setError(null); }}>
                <option value="approved">Aprobado (simulación)</option>
                <option value="rejected">Rechazado (simulación)</option>
              </select>
            </div>
            <Button type="submit" disabled={cart.length === 0}>Confirmar compra demo</Button>
          </form>
          <p className="demo-product-label mt-4">Prueba visual sin pago real. El carrito demo se reinicia al recargar.</p>
        </section>
      </div>
    </>
  );
}
