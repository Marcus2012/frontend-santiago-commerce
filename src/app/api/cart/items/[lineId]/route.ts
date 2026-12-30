import {
  getCartIdCookie,
  getSessionTokenCookie,
} from "@/lib/medusa/cookies";
import { removeCartLineItem, updateCartLineItem } from "@/lib/medusa/cart";
import {
  privateJson,
  readJsonBody,
  verifyMutationOrigin,
} from "@/lib/security/origin";

export const dynamic = "force-dynamic";

type Context = { params: Promise<{ lineId: string }> };

export async function POST(request: Request, context: Context) {
  if (!verifyMutationOrigin(request)) {
    return privateJson({ error: "Origen de solicitud no permitido." }, 403);
  }
  const cartId = await getCartIdCookie();
  if (!cartId) {
    return privateJson({ error: "No encontramos un carrito activo." }, 404);
  }
  const { lineId } = await context.params;
  if (!/^[A-Za-z0-9_-]{3,120}$/.test(lineId)) {
    return privateJson({ error: "Artículo de carrito inválido." }, 400);
  }

  const parsed = await readJsonBody<{ quantity?: unknown }>(request, 2048);
  if (!parsed.ok) {
    return privateJson({ error: parsed.error }, parsed.status);
  }
  const quantity = parsed.data.quantity;
  if (
    typeof quantity !== "number" ||
    !Number.isInteger(quantity) ||
    quantity < 1 ||
    quantity > 99
  ) {
    return privateJson(
      { error: "La cantidad debe ser un número entero entre 1 y 99." },
      400,
    );
  }

  const token = await getSessionTokenCookie();
  const updated = await updateCartLineItem(cartId, lineId, quantity, token);
  if (!updated.ok) {
    return privateJson(
      { error: updated.message, code: updated.code },
      updated.status,
    );
  }
  return privateJson({ cart: updated.data });
}

export async function DELETE(request: Request, context: Context) {
  if (!verifyMutationOrigin(request)) {
    return privateJson({ error: "Origen de solicitud no permitido." }, 403);
  }
  const cartId = await getCartIdCookie();
  if (!cartId) {
    return privateJson({ error: "No encontramos un carrito activo." }, 404);
  }
  const { lineId } = await context.params;
  if (!/^[A-Za-z0-9_-]{3,120}$/.test(lineId)) {
    return privateJson({ error: "Artículo de carrito inválido." }, 400);
  }

  const token = await getSessionTokenCookie();
  const removed = await removeCartLineItem(cartId, lineId, token);
  if (!removed.ok) {
    return privateJson(
      { error: removed.message, code: removed.code },
      removed.status,
    );
  }
  return privateJson({ cart: removed.data });
}
