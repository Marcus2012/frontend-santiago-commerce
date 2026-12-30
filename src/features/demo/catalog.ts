import "server-only";
import demoCatalog from "../../../docs/demo/productos-religiosos.demo.json";
import type { DemoPurchaseProduct } from "./simulation";

export function getDemoPurchaseProducts(): DemoPurchaseProduct[] {
  return demoCatalog.products.map((product) => {
    const image = product.images[0];
    return {
      id: product.id,
      title: product.title,
      image: image ? { src: image.url.replace("./imagenes/", "/demo/religiosos/"), alt: image.alt } : null,
      variants: product.variants.map((variant) => {
        const price = variant.prices.find((item) => item.currency_code === "pen" && item.demo_only);
        if (!product.demo_only || !price || !Number.isFinite(price.amount) || price.amount <= 0) {
          throw new Error("El catálogo demo necesita precios ficticios PEN válidos.");
        }
        return { sku: variant.sku, title: variant.title, amount: price.amount };
      }),
    };
  });
}
