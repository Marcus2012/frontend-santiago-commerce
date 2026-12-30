import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CheckCircle2, PackageSearch } from "lucide-react";
import {
  getLastOrderCookie,
  getSessionTokenCookie,
} from "@/lib/medusa/cookies";
import { getCustomerOrder } from "@/lib/medusa/customer";
import { formatMoney } from "@/lib/formatting";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/commerce/empty-state";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Confirmación de pedido",
  robots: { index: false, follow: false },
};

export default async function Page() {
  const [lastOrderId, token] = await Promise.all([
    getLastOrderCookie(),
    getSessionTokenCookie(),
  ]);

  if (!lastOrderId) {
    return (
      <section className="container-shell institutional-page">
        <h1>Confirmación de pedido</h1>
        <EmptyState
          title="No encontramos una confirmación reciente"
          description="Si realizaste un pedido con tu cuenta, puedes consultarlo en tu historial de pedidos."
        />
      </section>
    );
  }

  const orderRes = token ? await getCustomerOrder(token, lastOrderId) : null;
  const order = orderRes && orderRes.ok ? orderRes.data : null;

  return (
    <section className="container-shell institutional-page">
      <div className="confirmation-card">
        <span className="confirmation-icon">
          {order ? <CheckCircle2 size={36} strokeWidth={1.5} aria-hidden="true" /> : <PackageSearch size={36} strokeWidth={1.5} aria-hidden="true" />}
        </span>
        <p className="eyebrow">{order ? "Pedido registrado" : "Consulta de pedido"}</p>
        <h1>{order ? "Gracias por tu compra" : "Consulta tu pedido"}</h1>
        <p className="institutional-lead">
          {order
            ? `Tu pedido está registrado en el comercio.${order.displayId ? ` Referencia: #${order.displayId}.` : ""}`
            : "No podemos verificar los detalles del pedido en esta sesión. Revisa la constancia de tu compra o consulta tu historial si compraste con una cuenta."}
        </p>

        {order && (
          <div className="confirmation-summary">
            <h2>Detalle del pedido</h2>
            <ul role="list" className="confirmation-items">
              {order.items.map((item) => (
                <li key={item.id}>
                  <span>
                    {item.quantity} × {item.title}
                  </span>
                  <strong>{formatMoney(item.total, order.currency)}</strong>
                </li>
              ))}
            </ul>
            <div className="confirmation-total">
              <span>{order.paymentStatus === "captured" ? "Total pagado" : "Total del pedido"}</span>
              <strong>{formatMoney(order.total, order.currency)}</strong>
            </div>
          </div>
        )}

        <div className="confirmation-actions">
          <Button asChild size="lg">
            <Link href="/catalogo">
              Seguir explorando <ArrowRight size={17} aria-hidden="true" />
            </Link>
          </Button>
          {token && (
            <Button asChild variant="outline" size="lg">
              <Link href="/mi-cuenta/pedidos">Ver mis pedidos</Link>
            </Button>
          )}
        </div>
      </div>
    </section>
  );
}
