import { getSessionTokenCookie } from "@/lib/medusa/cookies";
import { updateCustomerProfile } from "@/lib/medusa/customer";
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
  const token = await getSessionTokenCookie();
  if (!token) {
    return privateJson({ error: "Debes iniciar sesión para actualizar tu perfil." }, 401);
  }
  const parsed = await readJsonBody<Record<string, unknown>>(request, 4096);
  if (!parsed.ok) {
    return privateJson({ error: parsed.error }, parsed.status);
  }

  const firstName =
    typeof parsed.data.firstName === "string"
      ? parsed.data.firstName.trim().slice(0, 80)
      : "";
  const lastName =
    typeof parsed.data.lastName === "string"
      ? parsed.data.lastName.trim().slice(0, 80)
      : "";
  const phone =
    typeof parsed.data.phone === "string"
      ? parsed.data.phone.trim().slice(0, 32)
      : "";

  if (!firstName || !lastName) {
    return privateJson({ error: "Nombre y apellidos son obligatorios." }, 400);
  }

  const res = await updateCustomerProfile(token, { firstName, lastName, phone });
  if (!res.ok) {
    return privateJson({ error: res.message }, res.status);
  }
  return privateJson({ customer: res.data });
}
