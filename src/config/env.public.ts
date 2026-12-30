function parseHttpsOrigin(raw: string | undefined): string | null {
  if (!raw) return null;
  try {
    const url = new URL(raw);
    if (
      url.protocol !== "https:" ||
      url.username ||
      url.password ||
      url.pathname !== "/" ||
      url.search ||
      url.hash
    ) {
      return null;
    }
    return url.origin;
  } catch {
    return null;
  }
}

const rawWhatsapp = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "";

export const publicEnv = {
  brandId: process.env.NEXT_PUBLIC_BRAND_ID?.trim() || "garpe",
  imageCdnOrigin: parseHttpsOrigin(process.env.NEXT_PUBLIC_IMAGE_CDN_ORIGIN),
  whatsappNumber: /^\d{8,15}$/.test(rawWhatsapp) ? rawWhatsapp : null,
} as const;

export function isAllowedImageSrc(src: string | null | undefined): src is string {
  if (!src) return false;
  if (src.startsWith("/") && !src.startsWith("//")) return true;
  if (!publicEnv.imageCdnOrigin) return false;
  try {
    return new URL(src).origin === publicEnv.imageCdnOrigin;
  } catch {
    return false;
  }
}
