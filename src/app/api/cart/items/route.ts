import {
  clearCartIdCookie,
  getCartIdCookie,
  getSessionTokenCookie,
  setCartIdCookie,
} from "@/lib/medusa/cookies";
import { addCartLineItem, createCart } from "@/lib/medusa/cart";
import {
  privateJson,
  readJsonBody,
  verifyMutationOrigin,
} from "@/lib/security/origin";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!verifyMutationOrigin(request)) {
    return privateJson({ error: "Origen de solicitud no permitido." }, 403);
  }
  const parsed = await readJsonBody<{ variantId?: unknown; quantity?: unknown }>(
    request,
    4096,
  );
  if (!parsed.ok) {
    return privateJson({ error: parsed.error }, parsed.status);
  }

  const variantId =
    typeof parsed.data.variantId === "string"
      ? parsed.data.variantId.trim()
      : "";
  const rawQty = parsed.data.quantity;
  const quantity =
    typeof rawQty === "number" && Number.isInteger(rawQty) ? rawQty : 1;

  if (!/^[A-Za-z0-9_-]{3,120}$/.test(variantId)) {
    return privateJson({ error: "Variante inválida." }, 400);
  }
  if (quantity < 1 || quantity > 99) {
    return privateJson(
      { error: "La cantidad debe estar entre 1 y 99." },
      400,
    );
  }

  const token = await getSessionTokenCookie();
  let cartId = await getCartIdCookie();

  if (!cartId) {
    const created = await createCart(token, { variantId, quantity });
    if (!created.ok) {
      return privateJson(
        { error: created.message, code: created.code },
        created.status,
      );
    }
    cartId = created.data.id;
    await setCartIdCookie(cartId);
    if (created.data.items.length > 0) {
      return privateJson({ cart: created.data });
    }
  }

  let added = await addCartLineItem(cartId, variantId, quantity, token);
  if (!added.ok && added.status === 404) {
    await clearCartIdCookie();
    const recreated = await createCart(token, { variantId, quantity });
    if (!recreated.ok) {
      return privateJson(
        { error: recreated.message, code: recreated.code },
        recreated.status,
      );
    }
    cartId = recreated.data.id;
    await setCartIdCookie(cartId);
    if (recreated.data.items.length > 0) {
      return privateJson({ cart: recreated.data });
    }
    added = await addCartLineItem(cartId, variantId, quantity, token);
  }

  if (!added.ok) {
    return privateJson(
      { error: added.message, code: added.code },
      added.status,
    );
  }

  return privateJson({ cart: added.data });
}
