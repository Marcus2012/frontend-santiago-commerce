import "server-only";
import demoCatalog from "../../../docs/demo/productos-religiosos.demo.json";
import { DemoProductCard } from "./demo-product-card";

/** Local examples link only to the isolated browser simulation. */
export function HomeDemoProducts() {
  const categories = new Map(
    demoCatalog.categories.map((category) => [category.id, category.name]),
  );

  return (
    <div data-demo-catalog>
      <p className="demo-catalog-notice" role="note">
        <strong>Catálogo de demostración.</strong> Productos ficticios e
        ilustraciones de categoría generadas con IA para revisar el diseño.
        Precios ficticios en soles. Puedes probar una compra simulada sin cobros ni pedidos reales.
      </p>
      <div className="product-grid">
        {demoCatalog.products.map((product) => (
          <DemoProductCard
            key={product.id}
            product={product}
            category={product.category_ids[0] ? categories.get(product.category_ids[0]) : undefined}
          />
        ))}
      </div>
    </div>
  );
}
