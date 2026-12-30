import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getSessionTokenCookie } from "@/lib/medusa/cookies";
import { getCustomerOrder } from "@/lib/medusa/customer";
import { formatMoney } from "@/lib/formatting";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Detalle de pedido",
  robots: { index: false, follow: false },
};

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const token = await getSessionTokenCookie();
  if (!token) {
    redirect("/ingresar?next=/mi-cuenta/pedidos");
  }
  const { id } = await params;
  const orderRes = await getCustomerOrder(token, id);
  if (!orderRes.ok) {
    if (orderRes.status === 401 || orderRes.status === 403) {
      redirect("/ingresar?next=/mi-cuenta/pedidos");
    }
    notFound();
  }

  const order = orderRes.data;

  return (
    <section className="container-shell institutional-page">
      <Link href="/mi-cuenta/pedidos" className="text-link mb-4">
        <ArrowLeft size={16} aria-hidden="true" /> Volver a mis pedidos
      </Link>
      <p className="eyebrow">Detalle de compra</p>
      <h1>Pedido #{order.displayId ?? order.id.slice(-6)}</h1>
      <p className="detail-note mt-2">
        Realizado el{" "}
        {new Intl.DateTimeFormat("es-PE", { dateStyle: "long" }).format(
          new Date(order.createdAt),
        )}
      </p>

      <div className="checkout-grid mt-8">
        <div className="checkout-card">
          <h2>Artículos</h2>
          <ul role="list" className="confirmation-items mt-4">
            {order.items.map((item) => (
              <li key={item.id}>
                <span>
                  {item.quantity} × {item.title}
                  {item.variantTitle && item.variantTitle !== "Default Variant"
                    ? ` (${item.variantTitle})`
                    : ""}
                </span>
                <strong>{formatMoney(item.total, order.currency)}</strong>
              </li>
            ))}
          </ul>
          {order.shippingAddress && (
            <div className="mt-6 border-t border-border pt-4">
              <h3>Dirección de entrega</h3>
              <p className="detail-note mt-2">
                {order.shippingAddress.firstName} {order.shippingAddress.lastName}
                <br />
                {order.shippingAddress.address1}
                {order.shippingAddress.address2
                  ? `, ${order.shippingAddress.address2}`
                  : ""}
                <br />
                {order.shippingAddress.city}, {order.shippingAddress.province} ·
                Perú
              </p>
            </div>
          )}
        </div>

        <aside className="cart-summary-card">
          <h2>Resumen</h2>
          <dl className="cart-summary-lines mt-4">
            <div>
              <dt>Subtotal</dt>
              <dd>{formatMoney(order.subtotal, order.currency)}</dd>
            </div>
            {order.discountTotal > 0 && (
              <div className="cart-summary-discount">
                <dt>Descuentos</dt>
                <dd>-{formatMoney(order.discountTotal, order.currency)}</dd>
              </div>
            )}
            <div>
              <dt>Envío</dt>
              <dd>{formatMoney(order.shippingTotal, order.currency)}</dd>
            </div>
            {order.taxTotal > 0 && (
              <div>
                <dt>Impuestos</dt>
                <dd>{formatMoney(order.taxTotal, order.currency)}</dd>
              </div>
            )}
            <div className="cart-summary-total">
              <dt>Total</dt>
              <dd>{formatMoney(order.total, order.currency)}</dd>
            </div>
          </dl>
        </aside>
      </div>
    </section>
  );
}
