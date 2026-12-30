import { storefront } from "@/config/storefront";
import {
  clearCartIdCookie,
  getCartIdCookie,
  getSessionTokenCookie,
  setLastOrderCookie,
} from "@/lib/medusa/cookies";
import { CHECKOUT_CART_FIELDS, getCart, updateCartDetails } from "@/lib/medusa/cart";
import {
  completeCart,
  ensurePaymentSession,
  initializePaymentSession,
  listPaymentProviders,
  listShippingOptions,
  selectShippingMethod,
} from "@/lib/medusa/checkout";
import {
  privateJson,
  readJsonBody,
  verifyMutationOrigin,
} from "@/lib/security/origin";

export const dynamic = "force-dynamic";

function cleanField(value: unknown, maxLen: number): string {
  return typeof value === "string" ? value.trim().slice(0, maxLen) : "";
}

export async function GET() {
  const cartId = await getCartIdCookie();
  if (!cartId) {
    return privateJson({
      cart: null,
      shippingOptions: [],
      paymentProviders: [],
    });
  }
  const token = await getSessionTokenCookie();
  const cartRes = await getCart(cartId, token, CHECKOUT_CART_FIELDS);
  if (!cartRes.ok) {
    if (cartRes.status === 404) {
      await clearCartIdCookie();
      return privateJson({
        cart: null,
        shippingOptions: [],
        paymentProviders: [],
      });
    }
    return privateJson({ error: cartRes.message }, cartRes.status);
  }

  const [shippingRes, providersRes] = await Promise.all([
    listShippingOptions(cartRes.data.id, token),
    cartRes.data.regionId
      ? listPaymentProviders(cartRes.data.regionId)
      : Promise.resolve({ ok: true as const, status: 200, data: [] }),
  ]);

  return privateJson({
    cart: cartRes.data,
    shippingOptions: shippingRes.ok ? shippingRes.data : [],
    paymentProviders: providersRes.ok ? providersRes.data : [],
  });
}

export async function POST(request: Request) {
  if (!verifyMutationOrigin(request)) {
    return privateJson({ error: "Origen de solicitud no permitido." }, 403);
  }
  const cartId = await getCartIdCookie();
  if (!cartId) {
    return privateJson(
      { error: "Tu carrito expiró o está vacío. Agrega artículos para continuar." },
      404,
    );
  }
  const parsed = await readJsonBody<Record<string, unknown>>(request, 16384);
  if (!parsed.ok) {
    return privateJson({ error: parsed.error }, parsed.status);
  }

  const step = cleanField(parsed.data.step, 32);
  const token = await getSessionTokenCookie();

  if (step === "address") {
    const email = cleanField(parsed.data.email, 160);
    const firstName = cleanField(parsed.data.firstName, 80);
    const lastName = cleanField(parsed.data.lastName, 80);
    const address1 = cleanField(parsed.data.address1, 180);
    const address2 = cleanField(parsed.data.address2, 180);
    const city = cleanField(parsed.data.city, 100);
    const province = cleanField(parsed.data.province, 100);
    const postalCode = cleanField(parsed.data.postalCode, 24);
    const phone = cleanField(parsed.data.phone, 32);

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return privateJson({ error: "Ingresa un correo electrónico válido." }, 400);
    }
    if (!firstName || !lastName || !address1 || !city || !province) {
      return privateJson(
        { error: "Completa nombre, apellidos, dirección, distrito/ciudad y departamento." },
        400,
      );
    }

    const addressPayload = {
      first_name: firstName,
      last_name: lastName,
      address_1: address1,
      address_2: address2,
      city,
      province,
      postal_code: postalCode,
      country_code: storefront.country,
      phone,
    };

    const updated = await updateCartDetails(
      cartId,
      {
        email,
        shipping_address: addressPayload,
        billing_address: addressPayload,
      },
      token,
      CHECKOUT_CART_FIELDS,
    );
    if (!updated.ok) {
      return privateJson({ error: updated.message }, updated.status);
    }

    const shippingRes = await listShippingOptions(updated.data.id, token);
    return privateJson({
      cart: updated.data,
      shippingOptions: shippingRes.ok ? shippingRes.data : [],
    });
  }

  if (step === "shipping") {
    const optionId = cleanField(parsed.data.optionId, 120);
    if (!optionId) {
      return privateJson({ error: "Selecciona un método de envío." }, 400);
    }
    const updated = await selectShippingMethod(cartId, optionId, token);
    if (!updated.ok) {
      return privateJson({ error: updated.message }, updated.status);
    }
    return privateJson({ cart: updated.data });
  }

  if (step === "payment") {
    const providerId = cleanField(parsed.data.providerId, 120);
    if (!providerId) {
      return privateJson({ error: "Selecciona un método de pago." }, 400);
    }
    const current = await getCart(cartId, token, CHECKOUT_CART_FIELDS);
    if (!current.ok) {
      return privateJson({ error: current.message }, current.status);
    }
    const updated = await initializePaymentSession(
      current.data,
      providerId,
      token,
    );
    if (!updated.ok) {
      return privateJson({ error: updated.message }, updated.status);
    }
    return privateJson({ cart: updated.data });
  }

  if (step === "pay_and_complete") {
    const providerId = cleanField(parsed.data.providerId, 120);
    if (!providerId) {
      return privateJson({ error: "Selecciona un método de pago." }, 400);
    }
    const existingCollectionId =
      cleanField(parsed.data.paymentCollectionId, 120) || null;
    const ensured = await ensurePaymentSession(
      cartId,
      existingCollectionId,
      providerId,
      token,
    );
    if (!ensured.ok) {
      return privateJson({ error: ensured.message }, ensured.status);
    }
    const completed = await completeCart(cartId, token);
    if (!completed.ok) {
      return privateJson(
        { error: completed.message, code: completed.code },
        completed.status,
      );
    }
    await clearCartIdCookie();
    await setLastOrderCookie(completed.data.order.id);
    return privateJson({ order: completed.data.order });
  }

  if (step === "complete") {
    const completed = await completeCart(cartId, token);
    if (!completed.ok) {
      return privateJson(
        { error: completed.message, code: completed.code },
        completed.status,
      );
    }
    await clearCartIdCookie();
    await setLastOrderCookie(completed.data.order.id);
    return privateJson({ order: completed.data.order });
  }

  return privateJson({ error: "Paso de checkout no reconocido." }, 400);
}
