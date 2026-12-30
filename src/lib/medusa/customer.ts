import "server-only";
import { storefront } from "@/config/storefront";
import { mapOrder } from "@/lib/medusa/checkout";
import { isRecord } from "@/lib/medusa/mappers";
import { medusaRequest, type MedusaResponse } from "@/lib/medusa/server-client";
import type {
  CustomerAddress,
  CustomerProfile,
  OrderSummary,
} from "@/types/commerce";

function str(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function nullableStr(value: unknown): string | null {
  const s = str(value);
  return s.length > 0 ? s : null;
}

function mapCustomerAddress(raw: unknown): CustomerAddress | null {
  if (!isRecord(raw)) return null;
  const id = nullableStr(raw.id);
  if (!id) return null;
  return {
    id,
    addressName: nullableStr(raw.address_name),
    firstName: str(raw.first_name),
    lastName: str(raw.last_name),
    address1: str(raw.address_1),
    address2: str(raw.address_2),
    city: str(raw.city),
    province: str(raw.province),
    postalCode: str(raw.postal_code),
    countryCode: str(raw.country_code) || storefront.country,
    phone: str(raw.phone),
  };
}

function mapCustomer(raw: unknown): CustomerProfile | null {
  if (!isRecord(raw)) return null;
  const id = nullableStr(raw.id);
  const email = nullableStr(raw.email);
  if (!id || !email) return null;
  const addresses = Array.isArray(raw.addresses)
    ? raw.addresses
        .map(mapCustomerAddress)
        .filter((a): a is CustomerAddress => a !== null)
    : [];
  return {
    id,
    email,
    firstName: str(raw.first_name),
    lastName: str(raw.last_name),
    phone: str(raw.phone),
    addresses,
  };
}

export async function loginCustomer(
  email: string,
  password: string,
): Promise<MedusaResponse<{ token: string }>> {
  const res = await medusaRequest("/auth/customer/emailpass", {
    method: "POST",
    includePublishableKey: false,
    body: { email, password },
  });
  if (!res.ok) return res;
  const token = nullableStr(res.data.token);
  if (!token) {
    return {
      ok: false,
      status: 401,
      code: "unauthorized",
      message: "No pudimos iniciar sesión con esos datos.",
    };
  }
  return { ok: true, status: res.status, data: { token } };
}

export async function registerCustomer(params: {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone?: string;
}): Promise<MedusaResponse<{ token: string; customer: CustomerProfile }>> {
  const regRes = await medusaRequest("/auth/customer/emailpass/register", {
    method: "POST",
    includePublishableKey: false,
    body: { email: params.email, password: params.password },
  });
  if (!regRes.ok) return regRes;
  const regToken = nullableStr(regRes.data.token);
  if (!regToken) {
    return {
      ok: false,
      status: 502,
      code: "register_failed",
      message: "No pudimos completar el registro de identidad.",
    };
  }

  const createRes = await medusaRequest("/store/customers", {
    method: "POST",
    token: regToken,
    body: {
      email: params.email,
      first_name: params.firstName,
      last_name: params.lastName,
      ...(params.phone ? { phone: params.phone } : {}),
    },
  });
  if (!createRes.ok) return createRes;

  const customer = mapCustomer(createRes.data.customer);
  const loginRes = await loginCustomer(params.email, params.password);
  const finalToken = loginRes.ok ? loginRes.data.token : regToken;

  if (!customer) {
    return {
      ok: false,
      status: 502,
      code: "invalid_customer",
      message: "La cuenta fue creada, pero no pudimos cargar tu perfil.",
    };
  }
  return { ok: true, status: 201, data: { token: finalToken, customer } };
}

export async function requestPasswordReset(email: string): Promise<void> {
  await medusaRequest("/auth/customer/emailpass/reset-password", {
    method: "POST",
    includePublishableKey: false,
    body: { identifier: email },
  });
}

export async function getCustomerProfile(
  token: string,
): Promise<MedusaResponse<CustomerProfile>> {
  const res = await medusaRequest("/store/customers/me", {
    method: "GET",
    token,
    query: new URLSearchParams({ fields: "*addresses" }),
  });
  if (!res.ok) return res;
  const customer = mapCustomer(res.data.customer);
  if (!customer) {
    return {
      ok: false,
      status: 401,
      code: "unauthorized",
      message: "Tu sesión expiró. Ingresa nuevamente.",
    };
  }
  return { ok: true, status: res.status, data: customer };
}

export async function updateCustomerProfile(
  token: string,
  payload: { firstName: string; lastName: string; phone: string },
): Promise<MedusaResponse<CustomerProfile>> {
  const res = await medusaRequest("/store/customers/me", {
    method: "POST",
    token,
    query: new URLSearchParams({ fields: "*addresses" }),
    body: {
      first_name: payload.firstName,
      last_name: payload.lastName,
      phone: payload.phone || undefined,
    },
  });
  if (!res.ok) return res;
  const direct = mapCustomer(res.data.customer);
  if (direct) return { ok: true, status: res.status, data: direct };
  return getCustomerProfile(token);
}

export async function addCustomerAddress(
  token: string,
  address: {
    addressName?: string;
    firstName: string;
    lastName: string;
    address1: string;
    address2?: string;
    city: string;
    province: string;
    postalCode?: string;
    phone?: string;
  },
): Promise<MedusaResponse<CustomerProfile>> {
  const res = await medusaRequest("/store/customers/me/addresses", {
    method: "POST",
    token,
    query: new URLSearchParams({ fields: "*addresses" }),
    body: {
      address_name: address.addressName || undefined,
      first_name: address.firstName,
      last_name: address.lastName,
      address_1: address.address1,
      address_2: address.address2 || undefined,
      city: address.city,
      province: address.province,
      postal_code: address.postalCode || undefined,
      country_code: storefront.country,
      phone: address.phone || undefined,
    },
  });
  if (!res.ok) return res;
  const direct = mapCustomer(res.data.customer);
  if (direct) return { ok: true, status: res.status, data: direct };
  return getCustomerProfile(token);
}

export async function deleteCustomerAddress(
  token: string,
  addressId: string,
): Promise<MedusaResponse<CustomerProfile>> {
  const res = await medusaRequest(
    `/store/customers/me/addresses/${encodeURIComponent(addressId)}`,
    {
      method: "DELETE",
      token,
      query: new URLSearchParams({ fields: "*addresses" }),
    },
  );
  if (!res.ok) return res;
  const direct = mapCustomer(res.data.parent ?? res.data.customer);
  if (direct) return { ok: true, status: res.status, data: direct };
  return getCustomerProfile(token);
}

export async function listCustomerOrders(
  token: string,
): Promise<MedusaResponse<OrderSummary[]>> {
  const res = await medusaRequest("/store/orders", {
    method: "GET",
    token,
    query: new URLSearchParams({
      limit: "20",
      order: "-created_at",
      fields:
        "id,display_id,created_at,status,payment_status,fulfillment_status,currency_code,subtotal,shipping_total,discount_total,tax_total,total,email,*items,*shipping_address",
    }),
  });
  if (!res.ok) return res;
  const rawOrders = Array.isArray(res.data.orders) ? res.data.orders : [];
  const orders = rawOrders
    .map(mapOrder)
    .filter((o): o is OrderSummary => o !== null);
  return { ok: true, status: res.status, data: orders };
}

export async function getCustomerOrder(
  token: string,
  orderId: string,
): Promise<MedusaResponse<OrderSummary>> {
  const res = await medusaRequest(`/store/orders/${encodeURIComponent(orderId)}`, {
    method: "GET",
    token,
    query: new URLSearchParams({
      fields:
        "id,display_id,created_at,status,payment_status,fulfillment_status,currency_code,subtotal,shipping_total,discount_total,tax_total,total,email,*items,*shipping_address",
    }),
  });
  if (!res.ok) return res;
  const order = mapOrder(res.data.order);
  if (!order) {
    return {
      ok: false,
      status: 404,
      code: "not_found",
      message: "No encontramos este pedido en tu cuenta.",
    };
  }
  return { ok: true, status: res.status, data: order };
}
