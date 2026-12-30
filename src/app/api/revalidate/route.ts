import { createHash, timingSafeEqual } from "node:crypto";
import { revalidatePath, revalidateTag } from "next/cache";
import { privateJson, readJsonBody } from "@/lib/security/origin";

export const dynamic = "force-dynamic";

const ALLOWED_STATIC_TAGS = new Set([
  "catalog",
  "products",
  "categories",
  "collections",
  "regions",
]);

const ALLOWED_STATIC_PATHS = new Set([
  "/",
  "/catalogo",
  "/promociones",
  "/sitemap.xml",
]);

const MAX_TAGS = 20;
const MAX_PATHS = 10;

function digest(value: string): Buffer {
  return createHash("sha256").update(value, "utf8").digest();
}

function verifySecret(request: Request, expectedSecret: string): boolean {
  const authHeader = request.headers.get("authorization");
  const bearer =
    authHeader && authHeader.toLowerCase().startsWith("bearer ")
      ? authHeader.slice(7).trim()
      : null;
  const headerSecret = request.headers.get("x-revalidate-secret")?.trim() ?? null;
  const candidate = bearer ?? headerSecret;
  if (!candidate) return false;
  return timingSafeEqual(digest(candidate), digest(expectedSecret));
}

function isAllowedTag(tag: string): boolean {
  if (ALLOWED_STATIC_TAGS.has(tag)) return true;
  if (tag.startsWith("product:")) {
    const handle = tag.slice("product:".length);
    return (
      handle.length >= 1 &&
      handle.length <= 120 &&
      !handle.includes("/") &&
      !handle.includes("..") &&
      !/[\u0000-\u001f\u007f]/.test(handle)
    );
  }
  return false;
}

function isAllowedPath(path: string): boolean {
  if (ALLOWED_STATIC_PATHS.has(path)) return true;
  if (path.length > 200 || path.includes("..") || path.includes("//") || /[\u0000-\u001f\u007f]/.test(path)) {
    return false;
  }
  return (
    path.startsWith("/productos/") ||
    path.startsWith("/categorias/")
  );
}

export async function POST(request: Request) {
  const expectedSecret = process.env.MEDUSA_REVALIDATE_SECRET?.trim() ?? "";
  if (expectedSecret.length < 16) {
    return privateJson(
      { error: "MEDUSA_REVALIDATE_SECRET no está configurado." },
      503,
    );
  }

  if (!verifySecret(request, expectedSecret)) {
    return privateJson({ error: "No autorizado." }, 401);
  }

  const parsed = await readJsonBody<{
    tags?: unknown;
    paths?: unknown;
    mode?: unknown;
  }>(request, 4096);
  if (!parsed.ok) {
    return privateJson({ error: parsed.error }, parsed.status);
  }

  const rawTags = Array.isArray(parsed.data.tags) ? parsed.data.tags : [];
  const rawPaths = Array.isArray(parsed.data.paths) ? parsed.data.paths : [];

  if (rawTags.length > MAX_TAGS || rawPaths.length > MAX_PATHS) {
    return privateJson(
      { error: `Límite excedido (máximo ${MAX_TAGS} tags y ${MAX_PATHS} rutas).` },
      400,
    );
  }

  const tags = Array.from(
    new Set(
      rawTags.filter((item): item is string => typeof item === "string").map((t) => t.trim()),
    ),
  );
  const paths = Array.from(
    new Set(
      rawPaths.filter((item): item is string => typeof item === "string").map((p) => p.trim()),
    ),
  );

  if (tags.length === 0 && paths.length === 0) {
    return privateJson(
      { error: "Debes enviar al menos un tag o ruta permitida." },
      400,
    );
  }

  const invalidTag = tags.find((tag) => !isAllowedTag(tag));
  if (invalidTag) {
    return privateJson({ error: `Tag no permitido: ${invalidTag}` }, 400);
  }

  const invalidPath = paths.find((path) => !isAllowedPath(path));
  if (invalidPath) {
    return privateJson({ error: `Ruta no permitida: ${invalidPath}` }, 400);
  }

  const mode = parsed.data.mode === "swr" ? "swr" : "immediate";
  const profile = mode === "swr" ? "max" : { expire: 0 };

  for (const tag of tags) {
    revalidateTag(tag, profile);
  }
  for (const path of paths) {
    revalidatePath(path);
  }

  return privateJson({
    ok: true,
    mode,
    revalidatedTags: tags,
    revalidatedPaths: paths,
  });
}
