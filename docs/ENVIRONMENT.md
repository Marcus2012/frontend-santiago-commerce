# Contrato de variables de entorno

Plantilla: [../.env.example](../.env.example). Los valores vacíos son pendientes, no credenciales operativas. La base visual valida origen del storefront, URL backend y formato de key publicable en `src/config/env.server.ts`, host de imágenes en `next.config.ts` y formato de WhatsApp en la configuración pública. Las variables de funciones comerciales todavía no implementadas se validarán al incorporarlas.

Configuración proporcionada por el usuario: se conserva en `.env.local`, excluido de Git. `.env.example` sigue siendo una plantilla sin valores operativos de Medusa. El resultado de las consultas de lectura está en [CONNECTION_STATUS.md](CONNECTION_STATUS.md); la key real nunca se copia al informe.

## Separación

Servidor: `server-only`, acceso desde Server Components, acciones o handlers; Workers vars/secrets en runtime según integración OpenNext. Navegador: únicamente allowlist `NEXT_PUBLIC_*`, incorporada en build. CI: solo jobs de infraestructura autorizados; no accesible al navegador ni necesario en runtime comercial. No copiar todo `process.env` al cliente ni usar `next.config.env` para secretos.

| Variable | Ámbito | Requisito y uso |
| --- | --- | --- |
| `APP_ENV` | Servidor/config build | `local`, `staging`, `production`; obligatorio; no reutilizar NODE_ENV para ambientes comerciales |
| `STOREFRONT_DEMO_HOME` | Servidor, preview | `true` muestra 12 productos ficticios con ilustraciones y precios DEMO en inicio, y habilita `/demo/compra`, una simulación en memoria del navegador sin cobros, datos personales ni pedidos Medusa. Solo funciona con `APP_ENV=local`; desactivado por defecto e ignorado en producción, donde el simulador devuelve 404. Reiniciar Next tras cambiarlo; reconstruir OpenNext antes de su preview. |
| `STOREFRONT_DEMO_CATALOG` | Servidor, preview | `true`, solo con `APP_ENV=local`, permite una imagen ilustrativa marcada DEMO cuando un artículo de la categoría destacada carece de foto válida. Conserva producto, precio y acciones de Medusa. Junto con `STOREFRONT_DEMO_HOME=true`, muestra seis categorías y doce productos de ejemplo en la primera página del catálogo general, con enlaces a la simulación. Se ocultan con búsqueda o filtro por categoría/colección. Desactivado por defecto e ignorado en producción. |
| `STOREFRONT_ORIGIN` | Servidor/config build | URL absoluta; localhost:3000 en local; HTTPS por ambiente; origen confiable para canonical/CSRF |
| `MEDUSA_BACKEND_URL` | Servidor | Requerida para comercio; origen Medusa sin `/store`; HTTPS fuera de local |
| `MEDUSA_PUBLISHABLE_KEY` | Servidor, no administrativa | Requerida para Store API; restringida a canal GARPE en backend; puede ser pública si se habilita navegador |
| `MEDUSA_REGION_ID` | Servidor/config | Región real que incluye Perú y PEN; validar contra API antes de operar |
| `MEDUSA_SALES_CHANNEL_ID` | Servidor/config | Canal acordado; debe pertenecer al scope de key publicable; backend aplica autorización |
| `MEDUSA_REVALIDATE_SECRET` | Secreto servidor | Solo al habilitar endpoint de invalidación; valor aleatorio robusto, comparación segura y rotación |
| `MEDUSA_WEBHOOK_SOURCE_ID` | Servidor/config | Opcional para identificar emisor acordado; no sustituye autenticación ni firma |
| `CONTACT_SERVICE_URL` / `CONTACT_SERVICE_TOKEN` | Servidor/secreto | Opcionales hasta tener destino real; no publicar formulario que finja entrega |
| `FASTAPI_BASE_URL` / `FASTAPI_SERVICE_TOKEN` | Servidor/secreto | Vacías y sin uso por defecto; solo caso de integración documentado |
| `NEXT_PUBLIC_BRAND_ID` | Navegador/build | `garpe`, validado contra marcas compiladas |
| `NEXT_PUBLIC_LOCALE` | Navegador/build | `es-PE` |
| `NEXT_PUBLIC_CURRENCY` | Navegador/build | `PEN`; moneda backend se valida por separado |
| `NEXT_PUBLIC_COUNTRY_CODE` | Navegador/build | `pe`; no implica envío disponible a toda dirección |
| `NEXT_PUBLIC_IMAGE_CDN_ORIGIN` | Navegador/build | Origen HTTPS real Cloudflare de fotos; requerido al habilitar imágenes; construir allowlist de host/path |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | Navegador/build | Opcional; dígitos internacionales confirmados; ocultar enlace si falta |
| `NEXT_PUBLIC_ANALYTICS_MODE` | Navegador/build | `off` por defecto; `ga4` o `gtm`, excluyentes; no equivale a consentimiento |
| `NEXT_PUBLIC_GA4_ID` | Navegador/build | Solo requerido en modo ga4, formato `G-…` |
| `NEXT_PUBLIC_GTM_ID` | Navegador/build | Solo requerido en modo gtm, formato `GTM-…` |
| `NEXT_PUBLIC_MEDUSA_BACKEND_URL` / `NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY` | Navegador/build | Opcionales, solo si lecturas públicas directas lo requieren; coherentes con el ambiente servidor |

La key publicable no es un secreto administrativo ni autentica clientes. Las variables públicas se minimizan aunque su información pueda verse en la red. Ningún JWT está en variables de entorno: cada cliente tiene su cookie privada.

## Variables de infraestructura, fuera de la plantilla de aplicación

| Nombre | Dónde | Uso |
| --- | --- | --- |
| `CLOUDFLARE_API_TOKEN` | GitHub Environment Secret o sesión local autorizada | Deploy; mínimo privilegio; nunca NEXT_PUBLIC |
| `CLOUDFLARE_ACCOUNT_ID` | GitHub Environment/config infraestructura | Selección de cuenta; no es un secreto de cliente |
| `NEXTJS_ENV` | `.dev.vars` local según OpenNext | `production` en el preview del artefacto compilado; `APP_ENV=local` mantiene configuración de ambiente y noindex; no versionar valores privados |
| `ASSETS` | Binding Wrangler | Assets generados |
| `IMAGES` | Binding Wrangler si se usa | Optimización de imágenes |
| `NEXT_INC_CACHE_R2_BUCKET` | Binding Wrangler si se usa ISR | Caché incremental pública aislada por ambiente |
| `WORKER_SELF_REFERENCE` | Binding de servicio según adaptador | Referencia al Worker del mismo ambiente |

Otros bindings de tag cache/colas se agregarán solo si la estrategia ISR los requiere. Credenciales GCS, claves secretas del proveedor de pagos, JWT de administración y DATABASE_URL pertenecen al backend/infraestructura responsable; no se definen en el storefront.

## Validación y fallos

Validar URL, enum, formato y presencia según función habilitada; mensajes con nombre de variable, sin imprimir valor. Fuera de local exigir HTTPS y hosts allowlisted. En producción, fallar build por configuración canónica/pública inválida y fallar de forma explícita una función comercial sin backend/region/key válidos. No hacer fallback a precios falsos, región aleatoria, key de otro ambiente ni localhost.

No exigir secretos runtime que solo existirán en Workers durante un build público, salvo si ese build accede realmente al backend. Las rutas privadas se validan al atender la solicitud. Staging y producción requieren builds separados por variables públicas y bindings propios. `.gitignore` excluye `.env*` y `.dev.vars*` salvo plantillas. Nunca subir archivos con credenciales ni adjuntar logs con valores.
