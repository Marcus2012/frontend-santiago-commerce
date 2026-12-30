import "server-only";
import { getMedusaConfig } from "@/config/env.server";
import { isRecord } from "@/lib/medusa/mappers";

export type MedusaResponse<T = Record<string, unknown>> =
  | { ok: true; status: number; data: T }
  | { ok: false; status: number; code: string; message: string };

export async function medusaRequest<T = Record<string, unknown>>(
  path: string,
  options: {
    method?: "GET" | "POST" | "DELETE";
    body?: unknown;
    token?: string | null;
    includePublishableKey?: boolean;
    query?: URLSearchParams;
  } = {},
): Promise<MedusaResponse<T>> {
  let config;
  try {
    config = getMedusaConfig();
  } catch {
    return {
      ok: false,
      status: 503,
      code: "invalid_config",
      message: "La conexión con la tienda no está configurada correctamente.",
    };
  }
  if (!config) {
    return {
      ok: false,
      status: 503,
      code: "unconfigured",
      message: "La tienda aún no tiene conexión configurada.",
    };
  }

  const url = new URL(path, config.origin);
  if (options.query) {
    url.search = options.query.toString();
  }

  const headers: Record<string, string> = {
    Accept: "application/json",
  };
  if (options.includePublishableKey !== false) {
    headers["x-publishable-api-key"] = config.key;
  }
  if (options.token) {
    headers.Authorization = `Bearer ${options.token}`;
  }
  if (options.body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  try {
    const response = await fetch(url, {
      method: options.method ?? "GET",
      headers,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(10000),
    });

    const text = await response.text();
    let parsed: unknown = null;
    if (text) {
      try {
        parsed = JSON.parse(text);
      } catch {
        parsed = null;
      }
    }

    if (!response.ok) {
      const apiMsg =
        isRecord(parsed) && typeof parsed.message === "string"
          ? parsed.message
          : null;
      return {
        ok: false,
        status: response.status,
        code: mapStatusCode(response.status, apiMsg),
        message: mapFriendlyError(response.status, apiMsg),
      };
    }

    return {
      ok: true,
      status: response.status,
      data: (parsed ?? {}) as T,
    };
  } catch {
    return {
      ok: false,
      status: 503,
      code: "network_error",
      message: "No pudimos comunicarnos con el servidor de la tienda. Intenta nuevamente.",
    };
  }
}

function mapStatusCode(status: number, apiMessage: string | null): string {
  const lower = (apiMessage ?? "").toLowerCase();
  if (status === 401) return "unauthorized";
  if (status === 403) return "forbidden";
  if (status === 404) return "not_found";
  if (status === 429) return "rate_limited";
  if (lower.includes("inventory") || lower.includes("stock") || lower.includes("insufficient")) {
    return "insufficient_stock";
  }
  if (lower.includes("promo") || lower.includes("coupon") || lower.includes("code")) {
    return "invalid_promo";
  }
  if (lower.includes("already exists") || lower.includes("duplicate")) {
    return "already_exists";
  }
  return status >= 500 ? "server_error" : "bad_request";
}

function mapFriendlyError(status: number, apiMessage: string | null): string {
  const code = mapStatusCode(status, apiMessage);
  switch (code) {
    case "unauthorized":
      return "Tus credenciales no son válidas o tu sesión expiró.";
    case "forbidden":
      return "No tienes permiso para realizar esta operación.";
    case "not_found":
      return "No encontramos el recurso solicitado.";
    case "rate_limited":
      return "Has realizado demasiados intentos. Espera un momento antes de volver a intentar.";
    case "insufficient_stock":
      return "No hay suficiente stock disponible para la cantidad solicitada.";
    case "invalid_promo":
      return "El código promocional no es válido o no aplica a este carrito.";
    case "already_exists":
      return "Ya existe una cuenta registrada con ese correo electrónico.";
    case "server_error":
      return "El servicio de la tienda no está disponible en este momento. Intenta nuevamente.";
    default:
      return "No pudimos completar la operación. Verifica los datos e intenta nuevamente.";
  }
}
