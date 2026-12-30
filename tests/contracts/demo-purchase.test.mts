import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { priceDemoItems, type DemoPurchaseProduct } from "../../src/features/demo/simulation.ts";

const products: DemoPurchaseProduct[] = [{ id: "demo", title: "[DEMO] Ejemplo aislado", image: null, variants: [
  { sku: "demo_a", title: "A", amount: 0.1 },
  { sku: "demo_b", title: "B", amount: 0.2 },
] }];

test("precios del JSON: las 19 variantes usan PEN, importes positivos y marca demo", () => {
  const data = JSON.parse(readFileSync(new URL("../../docs/demo/productos-religiosos.demo.json", import.meta.url), "utf8"));
  assert.equal(data.metadata.purchase_simulation.real_charges, false);
  assert.equal(data.metadata.purchase_simulation.creates_medusa_orders, false);
  let variants = 0;
  for (const product of data.products) {
    assert.equal(product.demo_only, true);
    for (const variant of product.variants) {
      assert.equal(variant.prices.length, 1);
      const price = variant.prices[0];
      assert.equal(price.currency_code, "pen");
      assert.equal(price.demo_only, true);
      assert(Number.isFinite(price.amount) && price.amount > 0);
      variants++;
    }
  }
  assert.equal(variants, 19);
});

test("simulación: suma variantes y cantidades sin errores de coma flotante", () => {
  const result = priceDemoItems(products, [{ sku: "demo_a", quantity: 3 }, { sku: "demo_b", quantity: 1 }]);
  assert.equal(result.total, 0.5);
  assert.equal(result.items[0]?.total, 0.3);
  assert.equal(priceDemoItems(products, []).total, 0);
});

test("simulación: rechaza variantes desconocidas, duplicados y cantidades fuera de límite", () => {
  assert.throws(() => priceDemoItems(products, [{ sku: "real_medusa_variant", quantity: 1 }]));
  for (const quantity of [0, -1, 1.5, 11, NaN, Infinity]) {
    assert.throws(() => priceDemoItems(products, [{ sku: "demo_a", quantity }]));
  }
  assert.throws(() => priceDemoItems(products, [{ sku: "demo_a", quantity: 1 }, { sku: "demo_a", quantity: 2 }]));
});
