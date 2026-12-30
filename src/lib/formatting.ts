import { storefront } from "@/config/storefront";

const defaultMoneyFormatter = new Intl.NumberFormat(storefront.locale, {
  style: "currency",
  currency: storefront.currency,
});

export function formatMoney(
  amount: number,
  currency: string = storefront.currency,
  locale: string = storefront.locale,
): string {
  if (
    currency.toUpperCase() === storefront.currency &&
    locale === storefront.locale
  ) {
    return defaultMoneyFormatter.format(amount);
  }
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency: currency.toUpperCase(),
  }).format(amount);
}
