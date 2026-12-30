/** Models for a browser-only fixture. Never used to price a Medusa cart. */
export type DemoVariant = { sku: string; title: string; amount: number };
export type DemoPurchaseProduct = {
  id: string;
  title: string;
  image: { src: string; alt: string } | null;
  variants: DemoVariant[];
};
export type DemoItem = { sku: string; quantity: number };
export type DemoPricedItem = DemoItem & {
  productTitle: string;
  variantTitle: string;
  amount: number;
  total: number;
};
export const MAX_DEMO_QUANTITY = 10;

export function priceDemoItems(
  products: readonly DemoPurchaseProduct[],
  items: readonly DemoItem[],
): { items: DemoPricedItem[]; total: number } {
  let totalCents = 0;
  const seen = new Set<string>();
  const priced = items.map((item): DemoPricedItem => {
    const product = products.find((candidate) => candidate.variants.some((variant) => variant.sku === item.sku));
    const variant = product?.variants.find((candidate) => candidate.sku === item.sku);
    if (!product || !variant || seen.has(item.sku) ||
      !Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > MAX_DEMO_QUANTITY ||
      !Number.isFinite(variant.amount) || variant.amount <= 0) {
      throw new Error("Artículo de simulación inválido.");
    }
    seen.add(item.sku);
    const cents = Math.round(variant.amount * 100) * item.quantity;
    totalCents += cents;
    return { ...item, productTitle: product.title, variantTitle: variant.title, amount: variant.amount, total: cents / 100 };
  });
  return { items: priced, total: totalCents / 100 };
}
