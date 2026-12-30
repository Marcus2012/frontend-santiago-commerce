import "server-only";
import { storefront } from "@/config/storefront";
import { CART_FIELDS, getCart, mapAddress, mapCart } from "@/lib/medusa/cart";
import { isRecord } from "@/lib/medusa/mappers";
import { medusaRequest, type MedusaResponse } from "@/lib/medusa/server-client";
import type {
  Cart,
  OrderLineItem,
  OrderSummary,
  PaymentProvider,
  ShippingOption,
} from "@/types/commerce";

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

export function mapOrder(raw: unknown): OrderSummary | null {
  if (!isRecord(raw)) return null;
  const id = nullableStr(raw.id);
  if (!id) return null;

  const items: OrderLineItem[] = Array.isArray(raw.items)
    ? raw.items
        .map((item) => {
          if (!isRecord(item)) return null;
          const itemId = nullableStr(item.id);
          const title = nullableStr(item.title) ?? nullableStr(item.product_title);
          if (!itemId || !title) return null;
          const quantity = Math.max(1, Math.floor(num(item.quantity)));
          const unitPrice = num(item.unit_price);
          const total =
            typeof item.total === "number" && Number.isFinite(item.total)
              ? item.total
              : unitPrice * quantity;
          return {
            id: itemId,
            title,
            variantTitle: nullableStr(item.variant_title),
            thumbnail: nullableStr(item.thumbnail),
            quantity,
            unitPrice,
            total,
          };
        })
        .filter((i): i is OrderLineItem => i !== null)
    : [];

  return {
    id,
    displayId: typeof raw.display_id === "number" ? raw.display_id : null,
    createdAt: nullableStr(raw.created_at) ?? new Date().toISOString(),
    status: nullableStr(raw.status) ?? "pending",
    paymentStatus: nullableStr(raw.payment_status) ?? "pending",
    fulfillmentStatus: nullableStr(raw.fulfillment_status) ?? "not_fulfilled",
    currency: (nullableStr(raw.currency_code) ?? storefront.currency).toUpperCase(),
    subtotal: num(raw.subtotal),
    shippingTotal: num(raw.shipping_total),
    discountTotal: num(raw.discount_total),
    taxTotal: num(raw.tax_total),
    total: num(raw.total),
    email: nullableStr(raw.email),
    shippingAddress: mapAddress(raw.shipping_address),
    items,
  };
}

export async function listShippingOptions(
  cartId: string,
  token?: string | null,
): Promise<MedusaResponse<ShippingOption[]>> {
  const res = await medusaRequest("/store/shipping-options", {
    method: "GET",
    token,
    query: new URLSearchParams({ cart_id: cartId }),
  });
  if (!res.ok) return res;
  const rawList = Array.isArray(res.data.shipping_options)
    ? res.data.shipping_options
    : [];
  const options: ShippingOption[] = rawList
    .map((item) => {
      if (!isRecord(item)) return null;
      const id = nullableStr(item.id);
      const name = nullableStr(item.name);
      if (!id || !name) return null;
      const amount =
        typeof item.amount === "number" && Number.isFinite(item.amount)
          ? item.amount
          : isRecord(item.calculated_price) &&
              typeof item.calculated_price.calculated_amount === "number"
            ? item.calculated_price.calculated_amount
            : null;
      return {
        id,
        name,
        amount,
        priceType: nullableStr(item.price_type) ?? "flat",
      };
    })
    .filter((o): o is ShippingOption => o !== null);

  return { ok: true, status: res.status, data: options };
}

export async function selectShippingMethod(
  cartId: string,
  optionId: string,
  token?: string | null,
): Promise<MedusaResponse<Cart>> {
  const res = await medusaRequest(
    `/store/carts/${encodeURIComponent(cartId)}/shipping-methods`,
    {
      method: "POST",
      token,
      query: new URLSearchParams({ fields: CART_FIELDS }),
      body: { option_id: optionId },
    },
  );
  if (!res.ok) return res;
  const directCart = mapCart(res.data.cart);
  if (directCart) {
    return { ok: true, status: res.status, data: directCart };
  }
  return getCart(cartId, token);
}

export async function listPaymentProviders(
  regionId: string,
): Promise<MedusaResponse<PaymentProvider[]>> {
  const res = await medusaRequest("/store/payment-providers", {
    method: "GET",
    query: new URLSearchParams({ region_id: regionId }),
  });
  if (!res.ok) return res;
  const rawList = Array.isArray(res.data.payment_providers)
    ? res.data.payment_providers
    : [];
  const providers: PaymentProvider[] = rawList
    .map((item) => {
      if (!isRecord(item)) return null;
      const id = nullableStr(item.id);
      return id ? { id } : null;
    })
    .filter((p): p is PaymentProvider => p !== null);

  return { ok: true, status: res.status, data: providers };
}

export async function ensurePaymentSession(
  cartId: string,
  existingCollectionId: string | null,
  providerId: string,
  token?: string | null,
): Promise<MedusaResponse<{ paymentCollectionId: string }>> {
  let collectionId = existingCollectionId;
  if (!collectionId) {
    const createCol = await medusaRequest("/store/payment-collections", {
      method: "POST",
      token,
      body: { cart_id: cartId },
    });
    if (!createCol.ok) return createCol;
    const rawCol = isRecord(createCol.data.payment_collection)
      ? createCol.data.payment_collection
      : null;
    collectionId = rawCol ? nullableStr(rawCol.id) : null;
    if (!collectionId) {
      return {
        ok: false,
        status: 502,
        code: "payment_collection_failed",
        message: "No pudimos iniciar la colección de pago.",
      };
    }
  }

  const sessionRes = await medusaRequest(
    `/store/payment-collections/${encodeURIComponent(collectionId)}/payment-sessions`,
    {
      method: "POST",
      token,
      body: { provider_id: providerId },
    },
  );
  if (!sessionRes.ok) return sessionRes;
  return { ok: true, status: sessionRes.status, data: { paymentCollectionId: collectionId } };
}

export async function initializePaymentSession(
  cart: Cart,
  providerId: string,
  token?: string | null,
): Promise<MedusaResponse<Cart>> {
  const ensured = await ensurePaymentSession(
    cart.id,
    cart.paymentCollectionId,
    providerId,
    token,
  );
  if (!ensured.ok) return ensured;
  return getCart(cart.id, token);
}

export async function completeCart(
  cartId: string,
  token?: string | null,
): Promise<MedusaResponse<{ order: OrderSummary }>> {
  const res = await medusaRequest(
    `/store/carts/${encodeURIComponent(cartId)}/complete`,
    {
      method: "POST",
      token,
    },
  );
  if (!res.ok) return res;

  if (res.data.type === "order" && isRecord(res.data.order)) {
    const order = mapOrder(res.data.order);
    if (order) {
      return { ok: true, status: res.status, data: { order } };
    }
  }

  const errMsg =
    isRecord(res.data.error) && typeof res.data.error.message === "string"
      ? res.data.error.message
      : null;

  return {
    ok: false,
    status: 409,
    code: "complete_failed",
    message:
      errMsg && errMsg.toLowerCase().includes("inventory")
        ? "Uno o más artículos cambiaron de disponibilidad. Revisa tu carrito antes de continuar."
        : "No pudimos completar el pedido. Verifica el método de envío y pago e intenta nuevamente.",
  };
}
