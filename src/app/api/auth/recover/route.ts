import { requestPasswordReset } from "@/lib/medusa/customer";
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
  const parsed = await readJsonBody<{ email?: unknown }>(request, 2048);
  if (!parsed.ok) {
    return privateJson({ error: parsed.error }, parsed.status);
  }

  const email =
    typeof parsed.data.email === "string"
      ? parsed.data.email.trim().toLowerCase().slice(0, 160)
      : "";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return privateJson({ error: "Ingresa un correo electrónico válido." }, 400);
  }

  await requestPasswordReset(email);
  return privateJson({
    ok: true,
    message:
      "Si existe una cuenta registrada con ese correo, recibirás instrucciones para restablecer tu contraseña.",
  });
}
