import { medusaRequest } from "@/lib/medusa/server-client";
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
  const parsed = await readJsonBody<{
    email?: unknown;
    token?: unknown;
    password?: unknown;
  }>(request, 4096);
  if (!parsed.ok) {
    return privateJson({ error: parsed.error }, parsed.status);
  }

  const email =
    typeof parsed.data.email === "string"
      ? parsed.data.email.trim().toLowerCase().slice(0, 160)
      : "";
  const token =
    typeof parsed.data.token === "string" ? parsed.data.token.trim() : "";
  const password =
    typeof parsed.data.password === "string" ? parsed.data.password : "";

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return privateJson({ error: "Ingresa un correo electrónico válido." }, 400);
  }
  if (token.length < 10 || token.length > 4096) {
    return privateJson(
      { error: "El enlace de recuperación no es válido o ha expirado." },
      400,
    );
  }
  if (password.length < 8 || password.length > 200) {
    return privateJson(
      { error: "La nueva contraseña debe tener al menos 8 caracteres." },
      400,
    );
  }

  const res = await medusaRequest("/auth/customer/emailpass/update", {
    method: "POST",
    includePublishableKey: false,
    token,
    body: { email, password },
  });
  if (!res.ok) {
    return privateJson(
      {
        error:
          res.status === 401
            ? "El enlace de recuperación venció o ya fue utilizado. Solicita uno nuevo."
            : res.message,
      },
      res.status,
    );
  }

  return privateJson({
    ok: true,
    message: "Tu contraseña fue actualizada. Ya puedes iniciar sesión.",
  });
}
