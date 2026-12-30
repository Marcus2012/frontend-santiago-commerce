import type {
  ProductDetail,
  ProductOption,
  ProductVariant,
} from "@/types/commerce";

export type OptionValueState =
  | "available"
  | "out_of_stock"
  | "unavailable_combination";

export function isSelectionComplete(
  options: ProductOption[],
  selection: Record<string, string>,
): boolean {
  return options.every((option) => Boolean(selection[option.id]));
}

export function findMatchingVariant(
  variants: ProductVariant[],
  options: ProductOption[],
  selection: Record<string, string>,
): ProductVariant | null {
  if (options.length === 0) {
    return variants[0] ?? null;
  }
  if (!isSelectionComplete(options, selection)) {
    return null;
  }
  return (
    variants.find((variant) =>
      options.every(
        (option) => variant.optionValues[option.id] === selection[option.id],
      ),
    ) ?? null
  );
}

export function getOptionValueState(
  variants: ProductVariant[],
  options: ProductOption[],
  currentSelection: Record<string, string>,
  optionId: string,
  candidateValue: string,
): OptionValueState {
  const matching = variants.filter((variant) => {
    if (variant.optionValues[optionId] !== candidateValue) return false;
    return options.every((option) => {
      if (option.id === optionId) return true;
      const selectedOther = currentSelection[option.id];
      if (!selectedOther) return true;
      return variant.optionValues[option.id] === selectedOther;
    });
  });

  if (matching.length === 0) {
    return "unavailable_combination";
  }
  if (matching.every((variant) => variant.availability === "out_of_stock")) {
    return "out_of_stock";
  }
  return "available";
}

export function getInitialVariantSelection(
  product: ProductDetail,
  requestedVariantId?: string,
): Record<string, string> {
  if (product.options.length === 0) {
    return {};
  }

  const coversAllOptions = (variant: ProductVariant) =>
    product.options.every((opt) => Boolean(variant.optionValues[opt.id]));

  if (requestedVariantId) {
    const requested = product.variants.find(
      (variant) =>
        variant.id === requestedVariantId && coversAllOptions(variant),
    );
    if (requested) {
      return { ...requested.optionValues };
    }
  }

  const preferred =
    product.variants.find(
      (variant) =>
        variant.availability !== "out_of_stock" && coversAllOptions(variant),
    ) ?? product.variants.find(coversAllOptions);

  if (preferred) {
    return { ...preferred.optionValues };
  }

  const fallback: Record<string, string> = {};
  for (const option of product.options) {
    if (option.values.length === 1 && option.values[0]) {
      fallback[option.id] = option.values[0].value;
    }
  }
  return fallback;
}
