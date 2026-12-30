import "server-only";
import { storefront } from "@/config/storefront";
import { getStoreRegion } from "@/lib/medusa/catalog";
import { isRecord } from "@/lib/medusa/mappers";
import { medusaRequest, type MedusaResponse } from "@/lib/medusa/server-client";
import type {
  Cart,
  CartAddress,
  CartLineItem,
  CartPromotion,
  CartShippingMethod,
} from "@/types/commerce";

export const CART_FIELDS =
  "id,region_id,currency_code,email,subtotal,discount_total,shipping_total,tax_total,total,*items,*shipping_methods,*promotions";

export const CHECKOUT_CART_FIELDS =
  "id,region_id,currency_code,email,subtotal,discount_total,shipping_total,tax_total,total,*items,*shipping_address,*shipping_methods,*promotions,*payment_collection,*payment_collection.payment_sessions";

function str(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function nullableStr(value: unknown): string | null {
  const s = str(value);
  return s.length > 0 ? s : null;
}

function num(value: unknown): number {
  return typeof value === "number" && Number.isFinite(value) ? value : 0;
}

export function mapAddress(raw: unknown): CartAddress | null {
  if (!isRecord(raw)) return null;
  const address1 = str(raw.address_1);
  const firstName = str(raw.first_name);
  if (!address1 && !firstName) return null;
  return {
    firstName,
    lastName: str(raw.last_name),
    address1,
    address2: str(raw.address_2),
    city: str(raw.city),
    province: str(raw.province),
    postalCode: str(raw.postal_code),
    countryCode: str(raw.country_code) || storefront.country,
    phone: str(raw.phone),
  };
}

function mapLineItem(raw: unknown): CartLineItem | null {
  if (!isRecord(raw)) return null;
  const id = nullableStr(raw.id);
  const title = nullableStr(raw.title) ?? nullableStr(raw.product_title);
  if (!id || !title) return null;
  const quantity = Math.max(1, Math.floor(num(raw.quantity)));
  const unitPrice = num(raw.unit_price);
  const total = typeof raw.total === "number" && Number.isFinite(raw.total)
    ? raw.total
    : typeof raw.subtotal === "number" && Number.isFinite(raw.subtotal)
      ? raw.subtotal
      : unitPrice * quantity;

  const variant = isRecord(raw.variant) ? raw.variant : null;
  const product = variant && isRecord(variant.product) ? variant.product : null;

  return {
    id,
    title,
    variantId: nullableStr(raw.variant_id) ?? (variant ? nullableStr(variant.id) : null),
    variantTitle: nullableStr(raw.variant_title) ?? (variant ? nullableStr(variant.title) : null),
    productHandle: nullableStr(raw.product_handle) ?? (product ? nullableStr(product.handle) : null),
    thumbnail: nullableStr(raw.thumbnail) ?? (product ? nullableStr(product.thumbnail) : null),
    quantity,
    unitPrice,
    total,
  };
}

export function mapCart(raw: unknown): Cart | null {
  if (!isRecord(raw)) return null;
  const id = nullableStr(raw.id);
  if (!id) return null;

  const items = Array.isArray(raw.items)
    ? raw.items.map(mapLineItem).filter((item): item is CartLineItem => item !== null)
    : [];

  const shippingMethods: CartShippingMethod[] = Array.isArray(raw.shipping_methods)
    ? raw.shipping_methods
        .map((m) => {
          if (!isRecord(m)) return null;
          const mid = nullableStr(m.id);
          if (!mid) return null;
          return {
            id: mid,
            shippingOptionId: nullableStr(m.shipping_option_id),
            name: nullableStr(m.name) ?? "Envío",
            amount: num(m.amount),
          };
        })
        .filter((m): m is CartShippingMethod => m !== null)
    : [];

  const promotions: CartPromotion[] = Array.isArray(raw.promotions)
    ? raw.promotions
        .map((p) => (isRecord(p) && nullableStr(p.code) ? { code: str(p.code) } : null))
        .filter((p): p is CartPromotion => p !== null)
    : [];

  const paymentCollection = isRecord(raw.payment_collection) ? raw.payment_collection : null;
  const paymentCollectionId = paymentCollection ? nullableStr(paymentCollection.id) : null;
  const paymentSessions =
    paymentCollection && Array.isArray(paymentCollection.payment_sessions)
      ? paymentCollection.payment_sessions
      : [];
  const activeSession = paymentSessions.find(
    (s) => isRecord(s) && (s.status === "pending" || s.status === "authorized"),
  );
  const paymentSessionProviderId =
    isRecord(activeSession) ? nullableStr(activeSession.provider_id) : null;

  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  return {
    id,
    regionId: nullableStr(raw.region_id),
    currency: (nullableStr(raw.currency_code) ?? storefront.currency).toUpperCase(),
    email: nullableStr(raw.email),
    items,
    itemCount,
    subtotal: num(raw.subtotal),
    discountTotal: num(raw.discount_total),
    shippingTotal: num(raw.shipping_total),
    taxTotal: num(raw.tax_total),
    total: num(raw.total),
    shippingAddress: mapAddress(raw.shipping_address),
    shippingMethods,
    promotions,
    paymentCollectionId,
    paymentSessionProviderId,
  };
}

function unwrapCart(res: MedusaResponse): MedusaResponse<Cart> {
  if (!res.ok) return res;
  const mapped = mapCart(res.data.cart);
  if (!mapped) {
    return {
      ok: false,
      status: 502,
      code: "invalid_cart",
      message: "No pudimos interpretar la respuesta del carrito.",
    };
  }
  return { ok: true, status: res.status, data: mapped };
}

export async function getCart(
  cartId: string,
  token?: string | null,
  fields: string = CART_FIELDS,
): Promise<MedusaResponse<Cart>> {
  const res = await medusaRequest(`/store/carts/${encodeURIComponent(cartId)}`, {
    method: "GET",
    token,
    query: new URLSearchParams({ fields }),
  });
  return unwrapCart(res);
}

export async function createCart(
  token?: string | null,
  initialItem?: { variantId: string; quantity: number },
): Promise<MedusaResponse<Cart>> {
  const regionResult = await getStoreRegion();
  const regionId = regionResult.data.region?.id ?? null;
  if (!regionId) {
    return {
      ok: false,
      status: 503,
      code: "region_missing",
      message:
        "La región comercial Perú (PEN) aún no está configurada en el backend de la tienda.",
    };
  }
  const res = await medusaRequest("/store/carts", {
    method: "POST",
    token,
    query: new URLSearchParams({ fields: CART_FIELDS }),
    body: {
      region_id: regionId,
      ...(initialItem
        ? {
            items: [
              {
                variant_id: initialItem.variantId,
                quantity: initialItem.quantity,
              },
            ],
          }
        : {}),
    },
  });
  return unwrapCart(res);
}

export async function addCartLineItem(
  cartId: string,
  variantId: string,
  quantity: number,
  token?: string | null,
): Promise<MedusaResponse<Cart>> {
  const res = await medusaRequest(
    `/store/carts/${encodeURIComponent(cartId)}/line-items`,
    {
      method: "POST",
      token,
      query: new URLSearchParams({ fields: CART_FIELDS }),
      body: { variant_id: variantId, quantity },
    },
  );
  return unwrapCart(res);
}

export async function updateCartLineItem(
  cartId: string,
  lineId: string,
  quantity: number,
  token?: string | null,
): Promise<MedusaResponse<Cart>> {
  const res = await medusaRequest(
    `/store/carts/${encodeURIComponent(cartId)}/line-items/${encodeURIComponent(lineId)}`,
    {
      method: "POST",
      token,
      query: new URLSearchParams({ fields: CART_FIELDS }),
      body: { quantity },
    },
  );
  return unwrapCart(res);
}

export async function removeCartLineItem(
  cartId: string,
  lineId: string,
  token?: string | null,
): Promise<MedusaResponse<Cart>> {
  const res = await medusaRequest(
    `/store/carts/${encodeURIComponent(cartId)}/line-items/${encodeURIComponent(lineId)}`,
    {
      method: "DELETE",
      token,
    },
  );
  if (!res.ok) return res;
  if (isRecord(res.data.parent)) {
    const mapped = mapCart(res.data.parent);
    if (mapped) return { ok: true, status: res.status, data: mapped };
  }
  return getCart(cartId, token);
}

export async function updateCartDetails(
  cartId: string,
  payload: {
    email?: string;
    shipping_address?: Record<string, string>;
    billing_address?: Record<string, string>;
    promo_codes?: string[];
  },
  token?: string | null,
  fields: string = CART_FIELDS,
): Promise<MedusaResponse<Cart>> {
  const res = await medusaRequest(`/store/carts/${encodeURIComponent(cartId)}`, {
    method: "POST",
    token,
    query: new URLSearchParams({ fields }),
    body: payload,
  });
  return unwrapCart(res);
}

export async function associateCartCustomer(
  cartId: string,
  token: string,
): Promise<void> {
  await medusaRequest(`/store/carts/${encodeURIComponent(cartId)}/customer`, {
    method: "POST",
    token,
  });
}
