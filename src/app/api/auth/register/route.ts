import { associateCartCustomer } from "@/lib/medusa/cart";
import {
  getCartIdCookie,
  setSessionTokenCookie,
} from "@/lib/medusa/cookies";
import { registerCustomer } from "@/lib/medusa/customer";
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
  const email =
    typeof parsed.data.email === "string"
      ? parsed.data.email.trim().toLowerCase().slice(0, 160)
      : "";
  const phone =
    typeof parsed.data.phone === "string"
      ? parsed.data.phone.trim().slice(0, 32)
      : "";
  const password =
    typeof parsed.data.password === "string" ? parsed.data.password : "";

  if (!firstName || !lastName) {
    return privateJson({ error: "Ingresa tu nombre y apellidos." }, 400);
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return privateJson({ error: "Ingresa un correo electrónico válido." }, 400);
  }
  if (password.length < 8 || password.length > 200) {
    return privateJson(
      { error: "La contraseña debe tener al menos 8 caracteres." },
      400,
    );
  }

  const regRes = await registerCustomer({
    email,
    password,
    firstName,
    lastName,
    phone: phone || undefined,
  });
  if (!regRes.ok) {
    return privateJson({ error: regRes.message }, regRes.status);
  }

  await setSessionTokenCookie(regRes.data.token);

  const cartId = await getCartIdCookie();
  if (cartId) {
    await associateCartCustomer(cartId, regRes.data.token);
  }

  return privateJson({ customer: regRes.data.customer }, 201);
}
