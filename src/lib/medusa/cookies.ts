import "server-only";
import { cookies } from "next/headers";
import { getStoreOrigin } from "@/config/env.server";

function isHttpsOrigin(): boolean {
  try {
    return getStoreOrigin().startsWith("https://");
  } catch {
    return false;
  }
}

function cookieName(base: string): string {
  return isHttpsOrigin() ? `__Host-${base}` : base;
}

export const CART_COOKIE_KEY = () => cookieName("garpe_cart_id");
export const SESSION_COOKIE_KEY = () => cookieName("garpe_session");
export const LAST_ORDER_COOKIE_KEY = () => cookieName("garpe_last_order");

function baseCookieOptions(maxAge: number) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: isHttpsOrigin(),
    path: "/",
    maxAge,
  };
}

export async function getCartIdCookie(): Promise<string | null> {
  const store = await cookies();
  const value = store.get(CART_COOKIE_KEY())?.value?.trim() ?? "";
  return /^[A-Za-z0-9_-]{4,120}$/.test(value) ? value : null;
}

export async function setCartIdCookie(cartId: string): Promise<void> {
  const store = await cookies();
  store.set(CART_COOKIE_KEY(), cartId, baseCookieOptions(60 * 60 * 24 * 30));
}

export async function clearCartIdCookie(): Promise<void> {
  const store = await cookies();
  store.set(CART_COOKIE_KEY(), "", baseCookieOptions(0));
}

export async function getSessionTokenCookie(): Promise<string | null> {
  const store = await cookies();
  const value = store.get(SESSION_COOKIE_KEY())?.value?.trim() ?? "";
  return value.length >= 16 && value.length <= 4096 ? value : null;
}

export async function setSessionTokenCookie(token: string): Promise<void> {
  const store = await cookies();
  store.set(SESSION_COOKIE_KEY(), token, baseCookieOptions(60 * 60 * 24 * 7));
}

export async function clearSessionTokenCookie(): Promise<void> {
  const store = await cookies();
  store.set(SESSION_COOKIE_KEY(), "", baseCookieOptions(0));
}

export async function getLastOrderCookie(): Promise<string | null> {
  const store = await cookies();
  const value = store.get(LAST_ORDER_COOKIE_KEY())?.value?.trim() ?? "";
  return /^[A-Za-z0-9_-]{4,120}$/.test(value) ? value : null;
}

export async function setLastOrderCookie(orderId: string): Promise<void> {
  const store = await cookies();
  store.set(LAST_ORDER_COOKIE_KEY(), orderId, baseCookieOptions(60 * 20));
}

export async function clearLastOrderCookie(): Promise<void> {
  const store = await cookies();
  store.set(LAST_ORDER_COOKIE_KEY(), "", baseCookieOptions(0));
}
