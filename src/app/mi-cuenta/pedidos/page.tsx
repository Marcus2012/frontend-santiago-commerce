import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { getSessionTokenCookie } from "@/lib/medusa/cookies";
import { listCustomerOrders } from "@/lib/medusa/customer";
import { formatMoney } from "@/lib/formatting";
import { EmptyState } from "@/components/commerce/empty-state";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Mis pedidos",
  robots: { index: false, follow: false },
};

export default async function Page() {
  const token = await getSessionTokenCookie();
  if (!token) {
    redirect("/ingresar?next=/mi-cuenta/pedidos");
  }

  const ordersRes = await listCustomerOrders(token);
  if (!ordersRes.ok && (ordersRes.status === 401 || ordersRes.status === 403)) {
    redirect("/ingresar?next=/mi-cuenta/pedidos");
  }

  const orders = ordersRes.ok ? ordersRes.data : [];

  return (
    <section className="container-shell institutional-page">
      <Link href="/mi-cuenta" className="text-link mb-4">
        <ArrowLeft size={16} aria-hidden="true" /> Volver a mi cuenta
      </Link>
      <p className="eyebrow">Historial</p>
      <h1>Mis pedidos</h1>

      <div className="mt-8">
        {orders.length > 0 ? (
          <ul role="list" className="orders-list">
            {orders.map((order) => (
              <li key={order.id} className="order-row order-row-card">
                <div>
                  <strong>
                    Pedido #{order.displayId ?? order.id.slice(-6)}
                  </strong>
                  <span>
                    {new Intl.DateTimeFormat("es-PE", {
                      dateStyle: "long",
                    }).format(new Date(order.createdAt))}{" "}
                    · {order.items.length}{" "}
                    {order.items.length === 1 ? "artículo" : "artículos"}
                  </span>
                </div>
                <div className="order-row-right">
                  <strong>{formatMoney(order.total, order.currency)}</strong>
                  <Link
                    href={`/mi-cuenta/pedidos/${encodeURIComponent(order.id)}`}
                    className="text-link"
                  >
                    Ver detalle <ArrowRight size={15} aria-hidden="true" />
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState
            title="Aún no tienes pedidos"
            description="Cuando realices una compra con tu cuenta, podrás consultar su estado y detalle aquí."
          />
        )}
      </div>
    </section>
  );
}
