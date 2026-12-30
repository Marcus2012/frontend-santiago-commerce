import "server-only";
import demoCatalog from "../../../docs/demo/productos-religiosos.demo.json";
import { DemoProductCard } from "./demo-product-card";

export function CatalogDemoProducts() {
  return (
    <section className="catalog-demo-section" data-demo-catalog aria-labelledby="demo-catalog-title">
      <div className="catalog-category-heading">
        <h2 id="demo-catalog-title">Catálogos de ejemplo</h2>
        <p>{demoCatalog.products.length} artículos ficticios en {demoCatalog.categories.length} categorías</p>
      </div>
      <p className="demo-catalog-notice" role="note">
        <strong>Solo demostración.</strong> Productos, imágenes y precios de ejemplo.
        Puedes probar una compra simulada sin cobros ni pedidos reales.
        Los filtros y el orden del catálogo se aplican a los artículos del comercio.
      </p>
      <nav className="demo-category-navigation" aria-label="Categorías de ejemplo">
        {demoCatalog.categories.map((category) => (
          <a className="collection-pill" key={category.id} href={`#demo-category-${category.handle}`}>
            {category.name}
          </a>
        ))}
      </nav>
      {demoCatalog.categories.map((category) => {
        const products = demoCatalog.products.filter((product) => product.category_ids.includes(category.id));
        if (products.length === 0) return null;
        return (
          <section
            key={category.id}
            id={`demo-category-${category.handle}`}
            className="catalog-demo-category"
            aria-labelledby={`demo-category-title-${category.handle}`}
          >
            <div className="catalog-category-heading">
              <h3 id={`demo-category-title-${category.handle}`}>{category.name} · DEMO</h3>
              <p>{products.length} artículos de ejemplo</p>
            </div>
            <div className="product-grid catalog-product-grid">
              {products.map((product) => (
                <DemoProductCard key={product.id} product={product} category={category.name} headingLevel={4} />
              ))}
            </div>
          </section>
        );
      })}
    </section>
  );
}
