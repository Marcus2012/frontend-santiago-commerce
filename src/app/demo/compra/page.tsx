import type { Metadata } from "next";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { isLocalDemoEnabled } from "@/config/demo";
import { getDemoPurchaseProducts } from "@/features/demo/catalog";
import { DemoPurchase } from "@/features/demo/demo-purchase";

export const metadata: Metadata = {
  title: "Compra de demostración",
  robots: { index: false, follow: false },
};

export default async function Page({ searchParams }: {
  searchParams: Promise<{ producto?: string | string[] }>;
}) {
  await connection();
  if (!isLocalDemoEnabled(process.env.APP_ENV, process.env.STOREFRONT_DEMO_HOME)) notFound();
  const products = getDemoPurchaseProducts();
  const requested = (await searchParams).producto;
  if (requested && (typeof requested !== "string" || !products.some((product) => product.id === requested))) notFound();
  return (
    <section className="container-shell institutional-page">
      <p className="eyebrow">Simulación local</p>
      <h1>Compra de demostración</h1>
      <p className="demo-catalog-notice mt-6" role="note">
        Productos y precios ficticios en soles. Esta prueba no realiza cobros,
        no crea pedidos ni modifica el carrito del comercio. No solicita datos
        personales. Los importes incluyen solo los artículos: no se simulan envíos ni impuestos.
        Al recargar se reinicia la simulación.
      </p>
      <DemoPurchase products={products} initialProductId={typeof requested === "string" ? requested : undefined} />
    </section>
  );
}
