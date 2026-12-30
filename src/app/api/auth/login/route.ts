import { associateCartCustomer } from "@/lib/medusa/cart";
import {
  getCartIdCookie,
  setSessionTokenCookie,
} from "@/lib/medusa/cookies";
import { getCustomerProfile, loginCustomer } from "@/lib/medusa/customer";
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
  const parsed = await readJsonBody<{ email?: unknown; password?: unknown }>(
    request,
    4096,
  );
  if (!parsed.ok) {
    return privateJson({ error: parsed.error }, parsed.status);
  }

  const email =
    typeof parsed.data.email === "string"
      ? parsed.data.email.trim().toLowerCase().slice(0, 160)
      : "";
  const password =
    typeof parsed.data.password === "string" ? parsed.data.password : "";

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 1 || password.length > 200) {
    return privateJson(
      { error: "Ingresa un correo electrónico y contraseña válidos." },
      400,
    );
  }

  const loginRes = await loginCustomer(email, password);
  if (!loginRes.ok) {
    return privateJson({ error: loginRes.message }, loginRes.status);
  }

  await setSessionTokenCookie(loginRes.data.token);

  const cartId = await getCartIdCookie();
  if (cartId) {
    await associateCartCustomer(cartId, loginRes.data.token);
  }

  const profileRes = await getCustomerProfile(loginRes.data.token);
  return privateJson({
    customer: profileRes.ok ? profileRes.data : null,
  });
}
