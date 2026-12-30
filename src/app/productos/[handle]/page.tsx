import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, ChevronRight } from "lucide-react";
import type { Category, ProductDetail } from "@/types/commerce";
import { isAllowedImageSrc } from "@/config/env.public";
import { getStoreOrigin } from "@/config/env.server";
import { storefront } from "@/config/storefront";
import { param, type SearchParams } from "@/features/catalog/catalog-page";
import {
  findMatchingVariant,
  getInitialVariantSelection,
} from "@/lib/commerce/variant-selection";
import {
  getProductByHandle,
  getRelatedProducts,
} from "@/lib/medusa/catalog";
import {
  buildBreadcrumbJsonLd,
  buildProductJsonLd,
  serializeJsonLd,
} from "@/lib/seo/json-ld";
import { EmptyState } from "@/components/commerce/empty-state";
import { ProductCard } from "@/components/product/product-card";
import { ProductGallery } from "@/components/product/product-gallery";
import { ProductPurchasePanel } from "@/components/product/product-purchase-panel";

type Props = {
  params: Promise<{ handle: string }>;
  searchParams: Promise<SearchParams>;
};

function decodeHandle(raw: string): string {
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const handle = decodeHandle((await params).handle);
  const result = await getProductByHandle(handle);
  const product = result.data;
  const title = product?.title ?? "Artículo";
  const canonical = `/productos/${encodeURIComponent(handle)}`;
  const allowedImages =
    product?.images
      .filter((img) => isAllowedImageSrc(img.url))
      .map((img) => ({ url: img.url, alt: product.title })) ?? [];

  return {
    title,
    ...(product?.description ? { description: product.description } : {}),
    alternates: { canonical },
    openGraph: {
      type: "website",
      locale: storefront.openGraphLocale,
      url: canonical,
      title,
      ...(product?.description ? { description: product.description } : {}),
      ...(allowedImages.length > 0 ? { images: allowedImages } : {}),
    },
  };
}

async function RelatedProductsSection({
  product,
  primaryCategory,
}: {
  product: ProductDetail;
  primaryCategory: Category | null;
}) {
  const relatedProducts = await getRelatedProducts(product, 4);
  if (relatedProducts.length === 0) return null;

  return (
    <section
      className="related-section"
      aria-labelledby="related-products-heading"
    >
      <div className="container-shell section-space">
        <div className="section-heading-row">
          <div>
            <p className="eyebrow">De la misma colección</p>
            <h2 id="related-products-heading">Artículos relacionados</h2>
          </div>
          <Link
            href={
              primaryCategory
                ? `/categorias/${encodeURIComponent(primaryCategory.handle)}`
                : "/catalogo"
            }
            className="text-link"
          >
            Ver más <ArrowRight size={17} aria-hidden="true" />
          </Link>
        </div>
        <div className="product-grid">
          {relatedProducts.map((related) => (
            <ProductCard key={related.id} product={related} />
          ))}
        </div>
      </div>
    </section>
  );
}

export default async function Page({ params, searchParams }: Props) {
  const [rawParams, queryParams] = await Promise.all([params, searchParams]);
  const handle = decodeHandle(rawParams.handle);
  const result = await getProductByHandle(handle);
  const product = result.data;

  if (!product && result.state === "ready") {
    notFound();
  }
  if (!product) {
    return (
      <div className="container-shell section-space">
        <EmptyState
          title="No pudimos cargar este artículo"
          description="Vuelve a intentarlo en unos momentos."
        />
      </div>
    );
  }

  const primaryCategory = product.categories[0] ?? null;
  const requestedVariantId = param(queryParams, "variante") || undefined;
  const initialSelection = getInitialVariantSelection(
    product,
    requestedVariantId,
  );
  const activeVariant = findMatchingVariant(
    product.variants,
    product.options,
    initialSelection,
  );

  const origin = getStoreOrigin();
  const breadcrumbItems = [
    { name: "Inicio", path: "/" },
    { name: "Catálogo", path: "/catalogo" },
    ...(primaryCategory
      ? [
          {
            name: primaryCategory.name,
            path: `/categorias/${encodeURIComponent(primaryCategory.handle)}`,
          },
        ]
      : []),
    {
      name: product.title,
      path: `/productos/${encodeURIComponent(product.handle)}`,
    },
  ];

  const allowedImageUrls = product.images
    .map((img) => img.url)
    .filter((url) => isAllowedImageSrc(url));

  const breadcrumbSchema = buildBreadcrumbJsonLd(origin, breadcrumbItems);
  const productSchema = buildProductJsonLd({
    origin,
    product,
    activeVariant,
    allowedImageUrls,
  });

  const eyebrowLabel =
    product.collection?.title ??
    primaryCategory?.name ??
    "Un detalle con significado";

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(breadcrumbSchema),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(productSchema),
        }}
      />
      <div className="container-shell">
        <nav aria-label="Ruta de navegación" className="breadcrumbs">
          <Link href="/">Inicio</Link>
          <ChevronRight size={13} aria-hidden="true" />
          <Link href="/catalogo">Catálogo</Link>
          {primaryCategory && (
            <>
              <ChevronRight size={13} aria-hidden="true" />
              <Link
                href={`/categorias/${encodeURIComponent(primaryCategory.handle)}`}
              >
                {primaryCategory.name}
              </Link>
            </>
          )}
          <ChevronRight size={13} aria-hidden="true" />
          <span aria-current="page">{product.title}</span>
        </nav>

        <article className="product-detail">
          <ProductGallery images={product.images} productTitle={product.title} />
          <div className="product-detail-info">
            <p className="eyebrow">{eyebrowLabel}</p>
            <h1>{product.title}</h1>
            <ProductPurchasePanel
              product={product}
              initialVariantId={requestedVariantId}
            />
            {product.description && (
              <div className="product-description-block">
                <h2>Descripción</h2>
                <p className="product-description">{product.description}</p>
              </div>
            )}
            {(product.categories.length > 0 || product.collection) && (
              <dl className="detail-taxonomy">
                {product.categories.length > 0 && (
                  <div>
                    <dt>
                      {product.categories.length === 1
                        ? "Categoría"
                        : "Categorías"}
                    </dt>
                    <dd>
                      {product.categories.map((cat) => (
                        <Link
                          key={cat.id}
                          href={`/categorias/${encodeURIComponent(cat.handle)}`}
                          className="taxonomy-chip"
                        >
                          {cat.name}
                        </Link>
                      ))}
                    </dd>
                  </div>
                )}
                {product.collection && (
                  <div>
                    <dt>Colección</dt>
                    <dd>
                      <Link
                        href={`/catalogo?coleccion=${encodeURIComponent(product.collection.handle)}`}
                        className="taxonomy-chip"
                      >
                        {product.collection.title}
                      </Link>
                    </dd>
                  </div>
                )}
              </dl>
            )}
          </div>
        </article>
      </div>

      <Suspense fallback={null}>
        <RelatedProductsSection
          product={product}
          primaryCategory={primaryCategory}
        />
      </Suspense>
    </>
  );
}
