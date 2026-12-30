import "server-only";
import Link from "next/link";
import type demoCatalog from "../../../docs/demo/productos-religiosos.demo.json";
import { ProductImage } from "@/components/product/product-image";
import { formatMoney } from "@/lib/formatting";

export function DemoProductCard({ product, category, headingLevel = 3 }: {
  product: (typeof demoCatalog.products)[number];
  category?: string;
  headingLevel?: 3 | 4;
}) {
  const image = product.images[0];
  const prices = product.variants.flatMap((variant) =>
    variant.prices.filter((price) => price.currency_code === "pen" && price.demo_only).map((price) => price.amount),
  );
  const Heading = headingLevel === 4 ? "h4" : "h3";

  return (
    <article className="product-card demo-product-card">
      <div className="product-card-media">
        <ProductImage
          src={image?.url.replace("./imagenes/", "/demo/religiosos/") ?? null}
          alt={image?.alt ?? "Ilustración de categoría de demostración"}
        />
        <span className="product-status-badge">Demo</span>
      </div>
      <div className="product-card-content">
        {category && <p className="demo-product-category">{category}</p>}
        <Heading>{product.title}</Heading>
        <p className="demo-product-options">
          {product.options.map((option) => (
            <span key={option.title}>{option.title}: {option.values.join(" / ")}</span>
          ))}
        </p>
        <p className="product-price">
          <span>Precio DEMO{new Set(prices).size > 1 ? " desde" : ""}</span>
          {prices.length > 0 ? formatMoney(Math.min(...prices), "PEN") : "Sin precio demo"}
        </p>
        <p className="demo-product-label">Solo demostración · Sin cobros reales</p>
        <Link
          href={`/demo/compra?producto=${encodeURIComponent(product.id)}`}
          className="product-card-action mt-3"
          aria-label={`Probar compra demo de ${product.title}`}
        >Probar compra demo</Link>
      </div>
    </article>
  );
}
