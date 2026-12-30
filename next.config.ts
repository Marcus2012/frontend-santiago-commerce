import type { NextConfig } from "next";

const imageOrigin = process.env.NEXT_PUBLIC_IMAGE_CDN_ORIGIN;
const imageUrl = imageOrigin ? new URL(imageOrigin) : null;
if (imageUrl && (imageUrl.protocol !== "https:" || imageUrl.username || imageUrl.password || imageUrl.pathname !== "/")) {
  throw new Error("NEXT_PUBLIC_IMAGE_CDN_ORIGIN debe ser un origen HTTPS sin credenciales ni ruta.");
}

const config: NextConfig = {
  poweredByHeader: false,
  devIndicators: false,
  output: "standalone",
  agentRules: false,
  experimental: { agentUpgrade: false, agentFeedback: false },
  images: {
    remotePatterns: imageUrl ? [{ protocol: "https", hostname: imageUrl.hostname, port: "", pathname: "/**" }] : [],
    formats: ["image/avif", "image/webp"],
  },
  async headers() {
    return [{ source: "/:path*", headers: [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
      { key: "X-Frame-Options", value: "DENY" },
    ] }];
  },
};
export default config;
