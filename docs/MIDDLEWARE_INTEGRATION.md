# Integración `Backend_Santiago_Middleware` ↔ Medusa ↔ `Frontend_Santiago_Nextjs`

Este documento define el contrato listo para conectar tu middleware MCP (`Backend_Santiago_Middleware`) con Medusa y con este storefront Next.js sin duplicar precios, stock ni reglas comerciales.

## 1. Arquitectura recomendada

```text
Chat / MCP
   │
   ▼
Backend_Santiago_Middleware (FastAPI)
   ├──► Medusa Admin API (crear/editar productos, precios, stock, categorías, pedidos)
   └──► POST /api/revalidate  ──► Frontend_Santiago_Nextjs (invalida caché en milisegundos)

Navegador del cliente
   │
   ▼
Frontend_Santiago_Nextjs (Storefront)
   ├──► Lecturas públicas (catálogo/PDP/categorías): cacheadas (60–300 s) + tags
   └──► Carrito, checkout, cuenta y pedidos: directo a Medusa Store/Auth API (no-store)
```

- **Nunca** envíes la clave administrativa de Medusa (`MEDUSA_ADMIN_API_KEY`) ni `MEDUSA_REVALIDATE_SECRET` al navegador ni a variables `NEXT_PUBLIC_*`.
- **No** enrutes carrito, checkout ni pagos a través del middleware salvo un caso puntual que Medusa no cubra.

## 2. Variables de entorno

### En `Frontend_Santiago_Nextjs/.env.local` (y en Cloudflare Workers/staging)
```env
APP_ENV=local
STOREFRONT_ORIGIN=http://localhost:3000
MEDUSA_BACKEND_URL=https://commerce.articulosreligiososgarpe.com
MEDUSA_PUBLISHABLE_KEY=pk_...
MEDUSA_REGION_ID=reg_01MB2Q43C5SWSJ26TWJYEY3VW4
NEXT_PUBLIC_IMAGE_CDN_ORIGIN=https://commerce.articulosreligiososgarpe.com
MEDUSA_REVALIDATE_SECRET=<genera-un-secreto-aleatorio-de-minimo-32-caracteres>
```

### En `Backend_Santiago_Middleware/.env`
```env
MEDUSA_BACKEND_URL=https://commerce.articulosreligiososgarpe.com
MEDUSA_ADMIN_API_KEY=<tu-secret-api-key-de-medusa-admin>
STOREFRONT_REVALIDATE_URL=http://localhost:3000/api/revalidate
STOREFRONT_REVALIDATE_SECRET=<exactamente-el-mismo-MEDUSA_REVALIDATE_SECRET>
```

## 3. Contrato del endpoint `POST /api/revalidate`

Ya implementado en [route.ts](../src/app/api/revalidate/route.ts).

- **Headers aceptados:**
  - `Content-Type: application/json`
  - `Authorization: Bearer <MEDUSA_REVALIDATE_SECRET>` *(o `x-revalidate-secret: <MEDUSA_REVALIDATE_SECRET>`)*
- **Cuerpo JSON (máx. 4 KB):**
  ```json
  {
    "tags": ["catalog", "products", "product:cruz-comunión"],
    "paths": ["/", "/catalogo", "/productos/cruz-comunión"],
    "mode": "immediate"
  }
  ```
  - `mode`: `"immediate"` (por defecto, `{ expire: 0 }`) para que el cambio se vea en la siguiente visita, o `"swr"` para `revalidateTag(tag, "max")`.
- **Tags permitidos (allowlist):**
  - `catalog`, `products`, `categories`, `collections`, `regions`
  - `product:<handle>` (ej. `product:cruz-comunión`)
- **Rutas permitidas (allowlist):**
  - `/`, `/catalogo`, `/promociones`, `/sitemap.xml`
  - `/productos/<handle>`, `/categorias/<handle>`
- **Límites:** máximo 20 `tags` y 10 `paths` por solicitud.

## 4. Qué invalidar desde tu middleware MCP

| Acción ejecutada en Medusa Admin | `tags` recomendados | `paths` opcionales |
| --- | --- | --- |
| Crear / editar / borrar producto, precio o stock | `["catalog", "products", "product:<handle>"]` | `["/", "/catalogo", "/promociones", "/productos/<handle>"]` |
| Crear / editar / borrar categoría | `["categories", "catalog"]` | `["/", "/catalogo", "/categorias/<handle>"]` |
| Crear / editar / borrar colección | `["collections", "catalog"]` | `["/", "/catalogo"]` |
| Cambiar región / moneda | `["regions", "catalog"]` | `["/", "/catalogo"]` |

## 5. Ejemplo en Python (FastAPI / `httpx`) para `Backend_Santiago_Middleware`

```python
import os
import httpx

async def revalidate_storefront(
    tags: list[str],
    paths: list[str] | None = None,
    mode: str = "immediate",
) -> None:
    url = os.getenv("STOREFRONT_REVALIDATE_URL")
    secret = os.getenv("STOREFRONT_REVALIDATE_SECRET")
    if not url or not secret:
        return

    payload = {"tags": tags, "paths": paths or [], "mode": mode}
    async with httpx.AsyncClient(timeout=5.0) as client:
        response = await client.post(
            url,
            json=payload,
            headers={"Authorization": f"Bearer {secret}"},
        )
        response.raise_for_status()
```

Llamar `await revalidate_storefront(...)` justo después de que tu herramienta MCP complete una escritura en Medusa Admin API.

## 6. Prueba rápida en PowerShell

```powershell
$headers = @{ Authorization = "Bearer TU_SECRETO_AQUI"; "Content-Type" = "application/json" }
$body = '{"tags":["catalog","products","product:cruz-comunión"],"paths":["/","/catalogo"],"mode":"immediate"}'
Invoke-RestMethod -Method Post -Uri "http://localhost:3000/api/revalidate" -Headers $headers -Body $body
```
