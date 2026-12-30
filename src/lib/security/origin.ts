import "server-only";
import { NextResponse } from "next/server";
import { getStoreOrigin } from "@/config/env.server";

export const NO_STORE_HEADERS = {
  "Cache-Control": "private, no-store, max-age=0",
} as const;

export function privateJson(data: unknown, status = 200): NextResponse {
  return NextResponse.json(data, {
    status,
    headers: NO_STORE_HEADERS,
  });
}

export function verifyMutationOrigin(request: Request): boolean {
  const allowedOrigin = getStoreOrigin();
  const originHeader = request.headers.get("origin");
  if (originHeader) {
    return originHeader === allowedOrigin;
  }
  const referer = request.headers.get("referer");
  if (referer) {
    try {
      return new URL(referer).origin === allowedOrigin;
    } catch {
      return false;
    }
  }
  return false;
}

export async function readJsonBody<T = Record<string, unknown>>(
  request: Request,
  maxBytes = 16384,
): Promise<{ ok: true; data: T } | { ok: false; status: number; error: string }> {
  const contentLength = request.headers.get("content-length");
  if (contentLength && Number(contentLength) > maxBytes) {
    return { ok: false, status: 413, error: "La solicitud excede el tamaño permitido." };
  }
  try {
    const chunks: Uint8Array[] = [];
    let totalBytes = 0;
    const reader = request.body?.getReader();
    if (reader) {
      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          totalBytes += value.byteLength;
          if (totalBytes > maxBytes) {
            await reader.cancel();
            return { ok: false, status: 413, error: "La solicitud excede el tamaño permitido." };
          }
          chunks.push(value);
        }
      } finally {
        reader.releaseLock();
      }
    }
    const raw = Buffer.concat(chunks, totalBytes).toString("utf8");
    if (!raw.trim()) {
      return { ok: true, data: {} as T };
    }
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
      return { ok: false, status: 400, error: "Formato de datos inválido." };
    }
    return { ok: true, data: parsed as T };
  } catch {
    return { ok: false, status: 400, error: "No pudimos leer los datos enviados." };
  }
}
