# Arquitectura del storefront

Arquitectura objetivo definida el 29/12/2026. Tras la aprobación del usuario, existe una primera base visual ejecutable en Next.js con home, catálogo, búsqueda, categorías, detalle básico y pantallas institucionales. Se validaron compilación OpenNext y preview Workers local; no hay infraestructura desplegada. Los apartados de checkout, clientes, analytics y caché selectiva describen el objetivo pendiente de implementar. Ver [README.md](README.md) para el alcance actual.

## Responsabilidades y flujo

```mermaid
flowchart LR
  B[Navegador] --> C[Cloudflare CDN]
  C --> W[Workers / Next.js con OpenNext]
  W --> M[Medusa Store API y Auth API]
  B --> I[Cloudflare imágenes]
  I --> G[Google Cloud Storage]
  B --> P[Interfaz segura del proveedor de pago]
  M --> P
  W -. Caso específico aprobado .-> F[FastAPI opcional]
```

El navegador recibe HTML del servidor y JavaScript solo para buscador interactivo, variantes, filtros móviles, carrito, formularios y pago. Next consume la Store API sin pasar por FastAPI. Route Handlers y Server Actions se limitan a proteger cookies, validar entradas y traducir transporte; Medusa mantiene las reglas comerciales. No se instala el servidor Medusa en Workers.

Las lecturas públicas pueden usar `fetch` directo a Medusa con campos y contexto explícitos. El SDK se concentra en un adaptador y se usa donde supere las pruebas de Workers; si una operación SDK resulta incompatible se usa el endpoint REST equivalente. El contrato se describe en [docs/MEDUSA_CONTRACT.md](docs/MEDUSA_CONTRACT.md).

## Estructura diseñada

Este árbol es la estructura objetivo. La primera base implementa un subconjunto de rutas sin grupos, con primitivas UI y adaptador REST Medusa; no se crean carpetas vacías. Las rutas de carrito y cuenta indican explícitamente que su funcionalidad estará disponible próximamente.

```text
src/
  app/
    layout.tsx
    (store)/
      page.tsx
      catalogo/page.tsx
      categorias/[handle]/page.tsx
      productos/[handle]/page.tsx
      buscar/page.tsx
      promociones/page.tsx
      contacto/page.tsx
      nosotros/page.tsx
      envios-y-devoluciones/page.tsx
      privacidad/page.tsx
      terminos/page.tsx
      libro-de-reclamaciones/page.tsx
    (transactional)/
      carrito/page.tsx
      checkout/page.tsx
      pedido/confirmacion/page.tsx
      seguimiento/page.tsx
    (customer)/
      ingresar/page.tsx
      registrarse/page.tsx
      recuperar-contrasena/page.tsx
      restablecer-contrasena/page.tsx
      mi-cuenta/page.tsx
      mi-cuenta/pedidos/page.tsx
      mi-cuenta/pedidos/[id]/page.tsx
    api/
      revalidate/route.ts
      # Handlers concretos de sesión/contacto si se necesitan.
    sitemap.ts
    robots.ts
    not-found.tsx
    error.tsx
    loading.tsx
  components/
    ui/
    layout/
    commerce/
    product/
    cart/
    checkout/
  features/
    catalog/
    customer/
    search/
    cart/
    checkout/
    contact/
  lib/
    medusa/
      public-client.ts
      server-client.ts
      catalog.ts
      cart.ts
      customer.ts
      checkout.ts
      mappers.ts
      errors.ts
    analytics/
    seo/
    validation/
    security/
  config/
    env.server.ts
    env.public.ts
    storefront.ts
    brands/garpe.ts
  hooks/
  styles/
    globals.css
    themes/garpe.css
  types/
public/
  brand/
  fonts/
tests/
  e2e/
  contracts/
  fixtures/
docs/
.github/workflows/
```

Primitivas UI no importan SDK ni casos de uso. `features` coordina acciones, estado y validación; `components/product` solo presenta modelos. `types` contiene modelos de vista; los DTO de Medusa se importan desde tipos compatibles, sin copiar sus reglas. Ningún módulo público importa `env.server`. Los grupos de rutas no cambian URLs.

## Superficies y experiencia

Home y categoría siguen las referencias adjuntas, documentadas en [docs/MOCKUPS.md](docs/MOCKUPS.md) y adaptadas en [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md). Se conserva Perú/PEN y se obtienen contenidos comerciales de fuentes confirmadas. Favoritos y alternancia grilla/lista son mejoras opcionales; no forman parte de la base inicial.

| Superficie | Composición y comportamiento |
| --- | --- |
| Header | Marca textual provisional, búsqueda, cuenta, carrito; menú móvil accesible; categorías reales desde Medusa |
| Inicio | Banner editorial estático con foto autorizada, categorías, selección editorial de productos reales, contenido institucional confirmado y contacto |
| Catálogo/categoría | Breadcrumb, título, cantidad, filtros compatibles con API, ordenar, 24 productos por página como punto de partida, URL compartible |
| Producto | Galería, descripción, variantes, precio contextual, disponibilidad, cantidad y agregar; relacionados por categoría/colección real |
| Carrito | Líneas editables, descuentos validados por Medusa, desglose y acceso a checkout; estados vacío, actualizado y error |
| Checkout | Invitado por defecto; datos, dirección, envío, pago y revisión; coste final antes de confirmar; cuenta opcional |
| Cuenta | Registro/login/recuperación, perfil, direcciones e historial; detalles con autorización en servidor |
| Seguimiento | Sesión autenticada o enlace de acceso seguro emitido por backend; nunca consulta pública por número de pedido solamente |
| Contacto | Datos confirmados, WhatsApp configurable, formulario con destino verificado; no simular envío exitoso |
| Institucionales | Contenido aprobado por GARPE; páginas legales y reclamaciones requieren contenido y proceso operativo del comercio |

Filtros iniciales: categoría, colección y variantes que el backend exponga. Buscar con `q` y paginación en servidor; sugerencias con debounce de 250–300 ms, mínimo dos caracteres y cancelación de solicitudes antiguas. Ordenar por fecha y opciones soportadas; habilitar precio ascendente/descendente únicamente cuando el backend garantice orden global contextual. Nunca ordenar solo la página visible.

## Renderizado y caché propuesta

| Datos/ruta | Renderizado | Política inicial |
| --- | --- | --- |
| Institucionales y contenido editorial aprobado | SSG | Rebuild o revalidación editorial |
| Categorías y descripciones públicas | SSG/ISR | TTL inicial 300 s; invalidación por etiqueta |
| Catálogo/PDP anónimos | SSR con lecturas públicas selectivas cacheadas | Clave por marca, canal, región, moneda, idioma, query y página; TTL inicial 60 s |
| Precio con contexto cliente o promoción privada | SSR | `no-store`; nunca introducir credenciales en una función cacheada |
| Buscador | SSR | Sin caché compartida inicialmente; entradas acotadas |
| Sesión, cuenta, carrito, checkout, pedido | SSR dinámico | `no-store` y respuesta `private, no-store`; bypass CDN |
| Assets con hash | Estático | Immutable; assets sin hash con TTL moderado |

La configuración inicial evita cachear HTML/RSC completo del catálogo si muestra estado personalizado. Leer cookies en una frontera dinámica independiente; hidratar contador y sesión después cuando se use shell público. Probar encabezados, variantes RSC y comportamiento OpenNext antes de activar ISR. Invalidar etiquetas por cambios de catálogo y región mediante endpoint autenticado con allowlist; TTL como respaldo. La confirmación de inventario y precio siempre ocurre en la mutación Medusa.

## Seguridad y sesión

JWT de cliente en cookie first-party `HttpOnly`, `Secure` en HTTPS y `SameSite=Lax`; duración alineada con expiración de Medusa. Cookies privadas sin `Domain`, con `Path=/`; prefijo `__Host-` en HTTPS y nombres de desarrollo diferentes en localhost. El servidor las traduce a Bearer; no persiste tokens en localStorage. Cart ID también se conserva en cookie HttpOnly y se trata como capacidad privada. Rotar/limpiar estado al autenticar, cerrar sesión o expirar; probar asociación segura de carrito.

Clientes SDK con autenticación se crean por solicitud con almacenamiento `nostore` y headers explícitos. Nunca guardar tokens en una instancia global reutilizada por Workers. Para mutaciones: comparar Origin con el origen configurado, validar CSRF cuando corresponda, validar esquema/tamaño y evitar redirects externos. Rate limit para login, recuperación, contacto y seguimiento; errores públicos sin detalles internos.

HTML editorial se renderiza como texto o se sanea en origen con allowlist compatible con Workers. Serializar JSON-LD escapando `<`; evitar HTML arbitrario. CSP específica por ruta: `object-src 'none'`, `base-uri 'self'`, `frame-ancestors 'none'`, orígenes de imágenes y pago explícitos. Diseñar hashes de scripts estáticos para superficies cacheadas y nonce por respuesta para transaccionales dinámicas; no añadir nonce a HTML compartido. Validar hidratación Next y proveedor en Report-Only antes de aplicar. Complementar con `nosniff`, Referrer-Policy y Permissions-Policy; HSTS al confirmar HTTPS de producción.

## Rendimiento y accesibilidad

Objetivos CWV en p75 móvil: LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1; Lighthouse móvil > 90 cuando sea viable. Medir en staging con contenido real y luego RUM con consentimiento. Reservar espacio de imágenes/banners, priorizar solo imagen LCP, diferir galería secundaria, usar fuentes locales y cargar SDK de pago únicamente en checkout.

Diseñar para WCAG 2.2 AA: navegación por teclado, landmarks, skip link, foco visible, errores asociados al campo, avisos de carrito con live region moderada, reflow y movimiento reducido. Validación con Playwright y revisión manual, incluyendo pago y diálogos.

## Analytics

Contrato único de eventos en `lib/analytics`; consentimiento por defecto desactivado para medición opcional. `ANALYTICS_MODE` elige `off`, `ga4` o `gtm`: nunca cargar GA4 directo y mediante GTM a la vez. Sin scripts de medición ni cola con datos antes de consentimiento; al revocar, detener nuevos envíos y gestionar cookies.

`view_item` una vez por producto/contexto/navegación; `add_to_cart` tras respuesta exitosa usando cantidad agregada; `begin_checkout` una vez por entrada efectiva al checkout; `purchase` solo con pedido confirmado por Medusa y `transaction_id`, tras el criterio de pago acordado. Deduplicar refrescos/retornos por pedido con persistencia autorizada y pruebas de proveedor; la garantía entre dispositivos requerirá deduplicación en un emisor backend único si se incorpora. Enviar moneda, importes e items reales, sin PII, tokens ni direcciones. No emitir compra por visitar una URL de éxito.
