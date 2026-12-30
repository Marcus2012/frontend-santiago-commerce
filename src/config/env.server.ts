import "server-only";

export function getStoreOrigin() {
  const raw = process.env.STOREFRONT_ORIGIN || "http://localhost:3000";
  const url = new URL(raw);
  if (
    url.username ||
    url.password ||
    url.pathname !== "/" ||
    url.search ||
    url.hash ||
    !["http:", "https:"].includes(url.protocol)
  ) {
    throw new Error("STOREFRONT_ORIGIN inválido.");
  }
  if (process.env.APP_ENV === "production" && url.protocol !== "https:") {
    throw new Error("Producción requiere HTTPS.");
  }
  return url.origin;
}

export function getMedusaConfig() {
  const raw = process.env.MEDUSA_BACKEND_URL;
  const key = process.env.MEDUSA_PUBLISHABLE_KEY;
  if (!raw || !key) return null;
  const url = new URL(raw);
  const local = url.hostname === "localhost" || url.hostname === "127.0.0.1";
  if (
    url.username ||
    url.password ||
    url.search ||
    url.hash ||
    url.pathname !== "/" ||
    (url.protocol !== "https:" && !(local && url.protocol === "http:")) ||
    !key.startsWith("pk_")
  ) {
    throw new Error("Configuración Medusa inválida.");
  }
  const rawRegionId = process.env.MEDUSA_REGION_ID?.trim() ?? "";
  if (rawRegionId && !/^[A-Za-z0-9_-]{3,120}$/.test(rawRegionId)) {
    throw new Error("MEDUSA_REGION_ID inválido.");
  }
  return {
    origin: url.origin,
    key,
    regionId: rawRegionId || null,
  };
}
