import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { formatMoney } from "@/lib/formatting";
import type { Product } from "@/types/commerce";
import { ProductImage } from "./product-image";
import { QuickAddButton } from "./quick-add-button";
import { isAllowedImageSrc } from "@/config/env.public";

export function ProductCard({
  product,
  demoImage,
}: {
  product: Product;
  demoImage?: { src: string; alt: string };
}) {
  const imageExample = !isAllowedImageSrc(product.thumbnail) ? demoImage : undefined;
  const href = `/productos/${encodeURIComponent(product.handle)}`;
  const canQuickAdd =
    !product.hasOptions &&
    Boolean(product.defaultVariantId) &&
    product.availability !== "out_of_stock" &&
    Boolean(product.price);
  const ctaLabel = product.hasOptions ? "Elegir opciones" : "Ver detalle";

  return (
    <article className="product-card">
      <div className="product-card-media">
        <Link href={href} tabIndex={-1} aria-hidden="true">
          <ProductImage
            src={imageExample?.src ?? product.thumbnail}
            alt={imageExample?.alt ?? ""}
          />
        </Link>
        {imageExample && <span className="product-demo-image-badge">Imagen DEMO</span>}
        {product.availability === "out_of_stock" && (
          <span className="product-status-badge">Agotado</span>
        )}
      </div>
      <div className="product-card-content">
        <h3>
          <Link href={href}>{product.title}</Link>
        </h3>
        {imageExample && (
          <p className="product-demo-image-note">
            Imagen ilustrativa de categoría. Fotografía real pendiente.
          </p>
        )}
        {product.price ? (
          <p className="product-price">
            {product.hasMultiplePrices && <span>Desde </span>}
            {formatMoney(product.price.amount, product.price.currency)}
            {!product.hasMultiplePrices && product.price.originalAmount && (
              <del className="product-price-original">
                <span className="sr-only">Precio anterior: </span>
                {formatMoney(
                  product.price.originalAmount,
                  product.price.currency,
                )}
              </del>
            )}
          </p>
        ) : (
          <p className="price-pending">Consulta disponibilidad y precio</p>
        )}
        {canQuickAdd && product.defaultVariantId ? (
          <QuickAddButton
            variantId={product.defaultVariantId}
            productTitle={product.title}
          />
        ) : (
          <Link href={href} className="product-card-action">
            <span>{ctaLabel}</span>
            <ChevronRight size={15} aria-hidden="true" />
          </Link>
        )}
      </div>
    </article>
  );
}
