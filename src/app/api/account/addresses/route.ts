import { getSessionTokenCookie } from "@/lib/medusa/cookies";
import { addCustomerAddress } from "@/lib/medusa/customer";
import {
  privateJson,
  readJsonBody,
  verifyMutationOrigin,
} from "@/lib/security/origin";

export const dynamic = "force-dynamic";

function clean(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

export async function POST(request: Request) {
  if (!verifyMutationOrigin(request)) {
    return privateJson({ error: "Origen de solicitud no permitido." }, 403);
  }
  const token = await getSessionTokenCookie();
  if (!token) {
    return privateJson({ error: "Debes iniciar sesión para guardar direcciones." }, 401);
  }
  const parsed = await readJsonBody<Record<string, unknown>>(request, 8192);
  if (!parsed.ok) {
    return privateJson({ error: parsed.error }, parsed.status);
  }

  const firstName = clean(parsed.data.firstName, 80);
  const lastName = clean(parsed.data.lastName, 80);
  const address1 = clean(parsed.data.address1, 180);
  const city = clean(parsed.data.city, 100);
  const province = clean(parsed.data.province, 100);

  if (!firstName || !lastName || !address1 || !city || !province) {
    return privateJson(
      { error: "Completa nombre, apellidos, dirección, distrito/ciudad y departamento." },
      400,
    );
  }

  const res = await addCustomerAddress(token, {
    addressName: clean(parsed.data.addressName, 60) || undefined,
    firstName,
    lastName,
    address1,
    address2: clean(parsed.data.address2, 180) || undefined,
    city,
    province,
    postalCode: clean(parsed.data.postalCode, 24) || undefined,
    phone: clean(parsed.data.phone, 32) || undefined,
  });
  if (!res.ok) {
    return privateJson({ error: res.message }, res.status);
  }
  return privateJson({ customer: res.data }, 201);
}
