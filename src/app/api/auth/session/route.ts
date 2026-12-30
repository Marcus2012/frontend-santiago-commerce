import {
  clearSessionTokenCookie,
  getSessionTokenCookie,
} from "@/lib/medusa/cookies";
import { getCustomerProfile } from "@/lib/medusa/customer";
import { privateJson } from "@/lib/security/origin";

export const dynamic = "force-dynamic";

export async function GET() {
  const token = await getSessionTokenCookie();
  if (!token) {
    return privateJson({ customer: null });
  }
  const res = await getCustomerProfile(token);
  if (!res.ok) {
    if (res.status === 401 || res.status === 403) {
      await clearSessionTokenCookie();
      return privateJson({ customer: null });
    }
    return privateJson({ customer: null }, res.status);
  }
  return privateJson({ customer: res.data });
}
