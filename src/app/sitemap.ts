import type { MetadataRoute } from "next";
import { getStoreOrigin } from "@/config/env.server";
import { getCategories, getProducts } from "@/lib/medusa/catalog";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const origin = getStoreOrigin();
  const staticPaths = [
    "/",
    "/catalogo",
    "/promociones",
    "/nosotros",
    "/contacto",
    "/envios-y-devoluciones",
    "/privacidad",
    "/terminos",
    "/libro-de-reclamaciones",
  ];

  const entries: MetadataRoute.Sitemap = staticPaths.map((path) => ({
    url: new URL(path, origin).toString(),
  }));

  const categoriesRes = await getCategories();
  if (categoriesRes.state === "ready") {
    for (const category of categoriesRes.data) {
      entries.push({
        url: new URL(
          `/categorias/${encodeURIComponent(category.handle)}`,
          origin,
        ).toString(),
      });
    }
  }

  const limit = 100;
  for (let page = 1; page <= 20; page += 1) {
    const productsRes = await getProducts({ page, limit });
    if (productsRes.state !== "ready") break;
    for (const product of productsRes.data.products) {
      entries.push({
        url: new URL(
          `/productos/${encodeURIComponent(product.handle)}`,
          origin,
        ).toString(),
      });
    }
    if (
      productsRes.data.offset + productsRes.data.products.length >=
      productsRes.data.count
    ) {
      break;
    }
  }

  return entries;
}
