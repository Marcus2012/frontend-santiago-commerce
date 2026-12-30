import type {
  Category,
  Collection,
  MoneyPrice,
  Product,
  ProductDetail,
  ProductImageItem,
  ProductOption,
  ProductVariant,
  RegionResolution,
  StoreRegion,
  VariantAvailability,
} from "@/types/commerce";

type RecordValue = Record<string, unknown>;

export function isRecord(value: unknown): value is RecordValue {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function nonEmptyText(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

export function mapRegion(item: unknown): StoreRegion | null {
  if (!isRecord(item)) return null;
  const id = nonEmptyText(item.id);
  const currency = nonEmptyText(item.currency_code)?.toUpperCase() ?? null;
  if (!id || !currency) return null;
  const name = nonEmptyText(item.name) ?? id;
  const countries = Array.isArray(item.countries)
    ? item.countries
        .map((country) =>
          isRecord(country)
            ? nonEmptyText(country.iso_2)?.toLowerCase() ?? null
            : null,
        )
        .filter((iso): iso is string => iso !== null)
    : [];
  return { id, name, currency, countries };
}

export function resolveRegion(
  rawRegions: unknown[],
  options: {
    configuredRegionId: string | null;
    expectedCurrency: string;
    expectedCountry: string;
  },
): RegionResolution {
  const expectedCurrency = options.expectedCurrency.toUpperCase();
  const expectedCountry = options.expectedCountry.toLowerCase();
  const regions = rawRegions
    .map(mapRegion)
    .filter((region): region is StoreRegion => region !== null);

  const matchesMarket = (region: StoreRegion) =>
    region.currency === expectedCurrency &&
    region.countries.includes(expectedCountry);

  if (options.configuredRegionId) {
    const found = regions.find(
      (region) => region.id === options.configuredRegionId,
    );
    if (!found) {
      return { region: null, status: "not_found" };
    }
    if (!matchesMarket(found)) {
      return { region: null, status: "mismatch" };
    }
    return { region: found, status: "resolved" };
  }

  const matching = regions.filter(matchesMarket);
  if (matching.length === 1) {
    return { region: matching[0] ?? null, status: "resolved" };
  }
  if (matching.length > 1) {
    return { region: null, status: "ambiguous" };
  }
  return { region: null, status: "missing" };
}

export function mapCategory(item: unknown): Category | null {
  if (!isRecord(item) || item.is_active === false || item.is_internal === true) {
    return null;
  }
  const id = nonEmptyText(item.id);
  const name = nonEmptyText(item.name);
  const handle = nonEmptyText(item.handle);
  if (!id || !name || !handle) return null;
  return {
    id,
    name,
    handle,
    description: nonEmptyText(item.description),
    parentId: nonEmptyText(item.parent_category_id),
  };
}

export function mapCollection(item: unknown): Collection | null {
  if (!isRecord(item)) return null;
  const id = nonEmptyText(item.id);
  const title = nonEmptyText(item.title);
  const handle = nonEmptyText(item.handle);
  if (!id || !title || !handle) return null;
  return { id, title, handle };
}

function mapVariantPrice(
  rawPrice: unknown,
  expectedCurrency: string,
): MoneyPrice | null {
  if (!isRecord(rawPrice)) return null;
  const amount = rawPrice.calculated_amount;
  const currencyCode = nonEmptyText(rawPrice.currency_code);
  if (
    typeof amount !== "number" ||
    !Number.isFinite(amount) ||
    amount < 0 ||
    !currencyCode ||
    currencyCode.toLowerCase() !== expectedCurrency.toLowerCase()
  ) {
    return null;
  }
  const rawOriginal = rawPrice.original_amount;
  const originalAmount =
    typeof rawOriginal === "number" &&
    Number.isFinite(rawOriginal) &&
    rawOriginal > amount
      ? rawOriginal
      : null;

  return {
    amount,
    originalAmount,
    currency: expectedCurrency.toUpperCase(),
  };
}

function computeVariantAvailability(params: {
  manageInventory: boolean | null;
  allowBackorder: boolean | null;
  inventoryQuantity: number | null;
}): VariantAvailability {
  if (params.allowBackorder === true || params.manageInventory === false) {
    return "in_stock";
  }
  if (params.inventoryQuantity !== null) {
    return params.inventoryQuantity > 0 ? "in_stock" : "out_of_stock";
  }
  return "unknown";
}

export function mapVariant(
  item: unknown,
  expectedCurrency: string = "PEN",
): ProductVariant | null {
  if (!isRecord(item)) return null;
  const id = nonEmptyText(item.id);
  if (!id) return null;
  const title = nonEmptyText(item.title) ?? "Variante";
  const sku = nonEmptyText(item.sku);

  const optionValues: Record<string, string> = {};
  if (Array.isArray(item.options)) {
    for (const entry of item.options) {
      if (!isRecord(entry)) continue;
      const optionId = nonEmptyText(entry.option_id);
      const value = nonEmptyText(entry.value);
      if (optionId && value) {
        optionValues[optionId] = value;
      }
    }
  }

  const manageInventory =
    typeof item.manage_inventory === "boolean" ? item.manage_inventory : null;
  const allowBackorder =
    typeof item.allow_backorder === "boolean" ? item.allow_backorder : null;
  const inventoryQuantity =
    typeof item.inventory_quantity === "number" &&
    Number.isFinite(item.inventory_quantity)
      ? item.inventory_quantity
      : null;

  return {
    id,
    title,
    sku,
    optionValues,
    price: mapVariantPrice(item.calculated_price, expectedCurrency),
    availability: computeVariantAvailability({
      manageInventory,
      allowBackorder,
      inventoryQuantity,
    }),
    inventoryQuantity,
    manageInventory,
    allowBackorder,
  };
}

function mapProductOptions(
  rawOptions: unknown,
  variants: ProductVariant[],
): ProductOption[] {
  if (!Array.isArray(rawOptions)) return [];
  const options: ProductOption[] = [];

  for (const rawOption of rawOptions) {
    if (!isRecord(rawOption)) continue;
    const id = nonEmptyText(rawOption.id);
    const title = nonEmptyText(rawOption.title);
    if (!id || !title) continue;

    const seenValues = new Set<string>();
    const values: { id: string; value: string }[] = [];

    if (Array.isArray(rawOption.values)) {
      for (const rawVal of rawOption.values) {
        if (!isRecord(rawVal)) continue;
        const valText = nonEmptyText(rawVal.value);
        if (!valText || seenValues.has(valText)) continue;
        seenValues.add(valText);
        values.push({
          id: nonEmptyText(rawVal.id) ?? `${id}-${valText}`,
          value: valText,
        });
      }
    }

    for (const variant of variants) {
      const variantValue = variant.optionValues[id];
      if (variantValue && !seenValues.has(variantValue)) {
        seenValues.add(variantValue);
        values.push({ id: `${id}-${variantValue}`, value: variantValue });
      }
    }

    if (
      values.length === 1 &&
      title.toLowerCase() === "default option" &&
      values[0]?.value.toLowerCase() === "default option value"
    ) {
      continue;
    }

    if (values.length > 0) {
      options.push({ id, title, values });
    }
  }

  return options;
}

function summarizeProductVariants(
  variants: ProductVariant[],
  options: ProductOption[],
) {
  const prices = variants
    .map((variant) => variant.price)
    .filter((price): price is MoneyPrice => price !== null)
    .sort((a, b) => a.amount - b.amount);

  const lowest = prices[0] ?? null;
  const highest = prices[prices.length - 1] ?? null;
  const hasMultiplePrices =
    lowest !== null && highest !== null && lowest.amount !== highest.amount;

  const hasMultiValueOption = options.some((opt) => opt.values.length > 1);
  const hasOptions = variants.length > 1 || hasMultiValueOption;

  let availability: VariantAvailability = "unknown";
  if (variants.length > 0) {
    if (variants.every((variant) => variant.availability === "out_of_stock")) {
      availability = "out_of_stock";
    } else if (
      variants.some((variant) => variant.availability === "in_stock")
    ) {
      availability = "in_stock";
    }
  }

  return {
    price: lowest,
    hasMultiplePrices,
    variantCount: variants.length,
    hasOptions,
    defaultVariantId: !hasOptions && variants.length === 1 ? (variants[0]?.id ?? null) : null,
    availability,
  };
}

export function mapProductSummary(
  item: unknown,
  expectedCurrency: string = "PEN",
): Product | null {
  if (!isRecord(item)) return null;
  const id = nonEmptyText(item.id);
  const title = nonEmptyText(item.title);
  const handle = nonEmptyText(item.handle);
  if (!id || !title || !handle) return null;

  const variants = Array.isArray(item.variants)
    ? item.variants
        .map((variant) => mapVariant(variant, expectedCurrency))
        .filter((variant): variant is ProductVariant => variant !== null)
    : [];

  const options = mapProductOptions(item.options, variants);
  const summary = summarizeProductVariants(variants, options);

  return {
    id,
    title,
    handle,
    description: nonEmptyText(item.description),
    thumbnail: nonEmptyText(item.thumbnail),
    ...summary,
  };
}

export function mapProductDetail(
  item: unknown,
  expectedCurrency: string = "PEN",
): ProductDetail | null {
  const base = mapProductSummary(item, expectedCurrency);
  if (!base || !isRecord(item)) return null;

  const variants = Array.isArray(item.variants)
    ? item.variants
        .map((variant) => mapVariant(variant, expectedCurrency))
        .filter((variant): variant is ProductVariant => variant !== null)
    : [];

  const options = mapProductOptions(item.options, variants);

  const images: ProductImageItem[] = [];
  const seenUrls = new Set<string>();
  if (base.thumbnail) {
    seenUrls.add(base.thumbnail);
    images.push({ id: `${base.id}-thumb`, url: base.thumbnail });
  }
  if (Array.isArray(item.images)) {
    for (const [index, rawImage] of item.images.entries()) {
      if (!isRecord(rawImage)) continue;
      const url = nonEmptyText(rawImage.url);
      if (!url || seenUrls.has(url)) continue;
      seenUrls.add(url);
      images.push({
        id: nonEmptyText(rawImage.id) ?? `${base.id}-img-${index}`,
        url,
      });
    }
  }

  const categories = Array.isArray(item.categories)
    ? item.categories
        .map(mapCategory)
        .filter((category): category is Category => category !== null)
    : [];

  const collection = mapCollection(item.collection);

  return {
    ...base,
    images,
    options,
    variants,
    categories,
    collection,
  };
}
