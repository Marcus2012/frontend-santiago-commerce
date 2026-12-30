import {
  getCartIdCookie,
  getSessionTokenCookie,
} from "@/lib/medusa/cookies";
import { getCart, updateCartDetails } from "@/lib/medusa/cart";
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
  const cartId = await getCartIdCookie();
  if (!cartId) {
    return privateJson({ error: "No encontramos un carrito activo." }, 404);
  }

  const parsed = await readJsonBody<{ code?: unknown; removeCode?: unknown }>(
    request,
    2048,
  );
  if (!parsed.ok) {
    return privateJson({ error: parsed.error }, parsed.status);
  }

  const token = await getSessionTokenCookie();
  const current = await getCart(cartId, token);
  if (!current.ok) {
    return privateJson({ error: current.message }, current.status);
  }

  const existingCodes = current.data.promotions.map((p) => p.code);
  let nextCodes: string[];

  if (typeof parsed.data.removeCode === "string" && parsed.data.removeCode.trim()) {
    const target = parsed.data.removeCode.trim().toLowerCase();
    nextCodes = existingCodes.filter((c) => c.toLowerCase() !== target);
  } else {
    const rawCode =
      typeof parsed.data.code === "string" ? parsed.data.code.trim() : "";
    if (!rawCode || rawCode.length > 64) {
      return privateJson(
        { error: "Ingresa un código promocional válido." },
        400,
      );
    }
    nextCodes = Array.from(new Set([...existingCodes, rawCode]));
  }

  const updated = await updateCartDetails(
    cartId,
    { promo_codes: nextCodes },
    token,
  );
  if (!updated.ok) {
    return privateJson(
      { error: updated.message, code: updated.code },
      updated.status,
    );
  }
  return privateJson({ cart: updated.data });
}
