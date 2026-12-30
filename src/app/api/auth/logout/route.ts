import {
  clearLastOrderCookie,
  clearSessionTokenCookie,
} from "@/lib/medusa/cookies";
import { privateJson, verifyMutationOrigin } from "@/lib/security/origin";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!verifyMutationOrigin(request)) {
    return privateJson({ error: "Origen de solicitud no permitido." }, 403);
  }
  await clearSessionTokenCookie();
  await clearLastOrderCookie();
  return privateJson({ ok: true });
}
