import { getSessionTokenCookie } from "@/lib/medusa/cookies";
import { deleteCustomerAddress } from "@/lib/medusa/customer";
import { privateJson, verifyMutationOrigin } from "@/lib/security/origin";

export const dynamic = "force-dynamic";

type Context = { params: Promise<{ addressId: string }> };

export async function DELETE(request: Request, context: Context) {
  if (!verifyMutationOrigin(request)) {
    return privateJson({ error: "Origen de solicitud no permitido." }, 403);
  }
  const token = await getSessionTokenCookie();
  if (!token) {
    return privateJson({ error: "Debes iniciar sesión para eliminar direcciones." }, 401);
  }
  const { addressId } = await context.params;
  if (!/^[A-Za-z0-9_-]{3,120}$/.test(addressId)) {
    return privateJson({ error: "Dirección inválida." }, 400);
  }
  const res = await deleteCustomerAddress(token, addressId);
  if (!res.ok) {
    return privateJson({ error: res.message }, res.status);
  }
  return privateJson({ customer: res.data });
}
