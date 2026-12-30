import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  mapProductDetail,
  resolveRegion,
} from "../../src/lib/medusa/mappers.ts";
import {
  findMatchingVariant,
  getInitialVariantSelection,
  getOptionValueState,
} from "../../src/lib/commerce/variant-selection.ts";
import {
  buildProductJsonLd,
  serializeJsonLd,
} from "../../src/lib/seo/json-ld.ts";

describe("Contrato Medusa v2 — Región Perú/PEN", () => {
  const sampleRegions = [
    {
      id: "reg_eur",
      name: "Europa",
      currency_code: "eur",
      countries: [{ iso_2: "es" }],
    },
    {
      id: "reg_peru_pen",
      name: "Perú",
      currency_code: "pen",
      countries: [{ iso_2: "PE" }],
    },
  ];

  it("resuelve el ID configurado cuando coincide con pe y pen", () => {
    const res = resolveRegion(sampleRegions, {
      configuredRegionId: "reg_peru_pen",
      expectedCurrency: "PEN",
      expectedCountry: "pe",
    });
    assert.equal(res.status, "resolved");
    assert.equal(res.region?.id, "reg_peru_pen");
    assert.equal(res.region?.currency, "PEN");
  });

  it("rechaza un ID configurado cuya moneda o país no coincida con Perú/PEN", () => {
    const res = resolveRegion(sampleRegions, {
      configuredRegionId: "reg_eur",
      expectedCurrency: "PEN",
      expectedCountry: "pe",
    });
    assert.equal(res.status, "mismatch");
    assert.equal(res.region, null);
  });

  it("resuelve automáticamente cuando existe una única región Perú/PEN y no hay ID fijo", () => {
    const res = resolveRegion(sampleRegions, {
      configuredRegionId: null,
      expectedCurrency: "PEN",
      expectedCountry: "pe",
    });
    assert.equal(res.status, "resolved");
    assert.equal(res.region?.id, "reg_peru_pen");
  });

  it("no elige una región arbitraria cuando existen múltiples regiones PEN ambiguas sin ID configurado", () => {
    const ambiguous = [
      ...sampleRegions,
      {
        id: "reg_peru_pen_2",
        name: "Perú Mayorista",
        currency_code: "pen",
        countries: [{ iso_2: "pe" }],
      },
    ];
    const res = resolveRegion(ambiguous, {
      configuredRegionId: null,
      expectedCurrency: "PEN",
      expectedCountry: "pe",
    });
    assert.equal(res.status, "ambiguous");
    assert.equal(res.region, null);
  });
});

describe("Contrato Medusa v2 — Precios PEN, variantes y disponibilidad", () => {
  const fixtureRawProduct = {
    id: "prod_test_01",
    title: "[FIXTURE] Cruz de Madera",
    handle: "fixture-cruz-madera",
    description: "Ficha de prueba aislada.",
    thumbnail: "/brand/fixture-1.png",
    images: [
      { id: "img_1", url: "/brand/fixture-1.png" },
      { id: "img_2", url: "/brand/fixture-2.png" },
    ],
    options: [
      {
        id: "opt_mat",
        title: "Material",
        values: [
          { id: "val_cedro", value: "Cedro" },
          { id: "val_olivo", value: "Olivo" },
        ],
      },
      {
        id: "opt_tam",
        title: "Tamaño",
        values: [
          { id: "val_20", value: "20 cm" },
          { id: "val_30", value: "30 cm" },
        ],
      },
    ],
    variants: [
      {
        id: "var_cedro_20",
        title: "Cedro / 20 cm",
        sku: "FIX-CED-20",
        manage_inventory: true,
        allow_backorder: false,
        inventory_quantity: 4,
        options: [
          { option_id: "opt_mat", value: "Cedro" },
          { option_id: "opt_tam", value: "20 cm" },
        ],
        calculated_price: {
          calculated_amount: 85.5,
          original_amount: 95,
          currency_code: "pen",
        },
      },
      {
        id: "var_cedro_30",
        title: "Cedro / 30 cm",
        sku: "FIX-CED-30",
        manage_inventory: true,
        allow_backorder: false,
        inventory_quantity: 0,
        options: [
          { option_id: "opt_mat", value: "Cedro" },
          { option_id: "opt_tam", value: "30 cm" },
        ],
        calculated_price: {
          calculated_amount: 120,
          original_amount: 120,
          currency_code: "pen",
        },
      },
      {
        id: "var_olivo_20",
        title: "Olivo / 20 cm",
        sku: "FIX-OLI-20",
        manage_inventory: true,
        allow_backorder: false,
        options: [
          { option_id: "opt_mat", value: "Olivo" },
          { option_id: "opt_tam", value: "20 cm" },
        ],
        calculated_price: {
          calculated_amount: 140,
          currency_code: "eur",
        },
      },
    ],
  };

  it("conserva unidades monetarias v2 sin dividir entre 100 e ignora monedas distintas a PEN", () => {
    const detail = mapProductDetail(fixtureRawProduct, "PEN");
    assert.ok(detail);
    assert.equal(detail.images.length, 2);
    assert.equal(detail.price?.amount, 85.5);
    assert.equal(detail.price?.originalAmount, 95);
    assert.equal(detail.hasMultiplePrices, true);

    const cedro30 = detail.variants.find((v) => v.id === "var_cedro_30");
    assert.equal(cedro30?.price?.amount, 120);
    assert.equal(cedro30?.price?.originalAmount, null);
    assert.equal(cedro30?.availability, "out_of_stock");

    const olivo20 = detail.variants.find((v) => v.id === "var_olivo_20");
    assert.equal(olivo20?.price, null);
    assert.equal(olivo20?.availability, "unknown");
  });

  it("diferencia combinación disponible, agotada e inexistente en el selector", () => {
    const detail = mapProductDetail(fixtureRawProduct, "PEN");
    assert.ok(detail);

    const initial = getInitialVariantSelection(detail);
    assert.deepEqual(initial, { opt_mat: "Cedro", opt_tam: "20 cm" });

    assert.equal(
      getOptionValueState(
        detail.variants,
        detail.options,
        initial,
        "opt_tam",
        "20 cm",
      ),
      "available",
    );
    assert.equal(
      getOptionValueState(
        detail.variants,
        detail.options,
        initial,
        "opt_tam",
        "30 cm",
      ),
      "out_of_stock",
    );

    const olivoSelected = { opt_mat: "Olivo", opt_tam: "20 cm" };
    assert.equal(
      getOptionValueState(
        detail.variants,
        detail.options,
        olivoSelected,
        "opt_tam",
        "30 cm",
      ),
      "unavailable_combination",
    );
    assert.equal(
      findMatchingVariant(detail.variants, detail.options, {
        opt_mat: "Olivo",
        opt_tam: "30 cm",
      }),
      null,
    );
  });

  it("escapa '<' en JSON-LD y solo incluye availability cuando está respaldada", () => {
    const detail = mapProductDetail(
      {
        ...fixtureRawProduct,
        description: "Texto con </script><script>alert(1)</script>",
      },
      "PEN",
    );
    assert.ok(detail);
    const inStockVariant = detail.variants[0] ?? null;
    const schema = buildProductJsonLd({
      origin: "https://articulosreligiososgarpe.com",
      product: detail,
      activeVariant: inStockVariant,
      allowedImageUrls: ["/brand/fixture-1.png"],
    });
    const serialized = serializeJsonLd(schema);
    assert.ok(!serialized.includes("</script>"));
    assert.ok(serialized.includes("\\u003c/script>"));
    assert.ok(serialized.includes("https://schema.org/InStock"));

    const unknownVariant = detail.variants[2] ?? null;
    const schemaWithoutOffer = buildProductJsonLd({
      origin: "https://articulosreligiososgarpe.com",
      product: { ...detail, price: null },
      activeVariant: unknownVariant,
      allowedImageUrls: [],
    });
    assert.equal("offers" in schemaWithoutOffer, false);
  });
});
