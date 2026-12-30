import type {
  ProductDetail,
  ProductVariant,
  VariantAvailability,
} from "@/types/commerce";

export function serializeJsonLd(data: Record<string, unknown>): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

export function buildBreadcrumbJsonLd(
  origin: string,
  items: readonly { name: string; path: string }[],
): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: new URL(item.path, origin).toString(),
    })),
  };
}

function schemaAvailability(availability: VariantAvailability): string | null {
  if (availability === "in_stock") return "https://schema.org/InStock";
  if (availability === "out_of_stock") return "https://schema.org/OutOfStock";
  return null;
}

export function buildProductJsonLd(params: {
  origin: string;
  product: ProductDetail;
  activeVariant: ProductVariant | null;
  allowedImageUrls: string[];
}): Record<string, unknown> {
  const canonicalUrl = new URL(
    `/productos/${encodeURIComponent(params.product.handle)}`,
    params.origin,
  ).toString();

  const schema: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: params.product.title,
    url: canonicalUrl,
  };

  if (params.product.description) {
    schema.description = params.product.description;
  }

  if (params.allowedImageUrls.length > 0) {
    schema.image = params.allowedImageUrls.map((src) =>
      src.startsWith("/") ? new URL(src, params.origin).toString() : src,
    );
  }

  const singleSku =
    params.activeVariant?.sku ??
    (params.product.variants.length === 1
      ? (params.product.variants[0]?.sku ?? null)
      : null);
  if (singleSku) {
    schema.sku = singleSku;
  }

  const price = params.activeVariant?.price ?? params.product.price;
  if (price) {
    const offer: Record<string, unknown> = {
      "@type": "Offer",
      url: canonicalUrl,
      priceCurrency: price.currency,
      price: price.amount,
    };
    const availabilityUrl = schemaAvailability(
      params.activeVariant?.availability ?? params.product.availability,
    );
    if (availabilityUrl) {
      offer.availability = availabilityUrl;
    }
    schema.offers = offer;
  }

  return schema;
}
