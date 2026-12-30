import { clearCartIdCookie, getCartIdCookie, getSessionTokenCookie } from "@/lib/medusa/cookies";
import { getCart } from "@/lib/medusa/cart";
import { privateJson } from "@/lib/security/origin";

export const dynamic = "force-dynamic";

export async function GET() {
  const cartId = await getCartIdCookie();
  if (!cartId) {
    return privateJson({ cart: null });
  }
  const token = await getSessionTokenCookie();
  const res = await getCart(cartId, token);
  if (!res.ok) {
    if (res.status === 404) {
      await clearCartIdCookie();
      return privateJson({ cart: null });
    }
    return privateJson({ cart: null, error: res.message }, res.status);
  }
  return privateJson({ cart: res.data });
}
