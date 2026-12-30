import type { Metadata } from "next";
import { getProducts } from "@/lib/medusa/catalog";
import { ProductCard } from "@/components/product/product-card";
import { EmptyState } from "@/components/commerce/empty-state";

export const metadata: Metadata = {
  title: "Promociones",
  alternates: { canonical: "/promociones" },
};

export default async function Page() {
  const result = await getProducts({ limit: 48 });
  const discounted = result.data.products.filter(
    (product) => product.price && product.price.originalAmount !== null,
  );

  return (
    <section className="container-shell institutional-page">
      <p className="eyebrow">Ofertas vigentes</p>
      <h1>Promociones</h1>
      <p className="institutional-lead">
        Artículos con precios especiales publicados directamente en nuestro
        catálogo oficial.
      </p>

      <div className="mt-8">
        {discounted.length > 0 ? (
          <div className="product-grid">
            {discounted.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <EmptyState
            title={
              result.state === "ready"
                ? "No hay promociones vigentes en este momento"
                : "No pudimos cargar las promociones"
            }
            description={
              result.state === "ready"
                ? "Cuando activemos descuentos oficiales en el catálogo, aparecerán aquí automáticamente."
                : "Vuelve a intentarlo en unos momentos."
            }
          />
        )}
      </div>
    </section>
  );
}
