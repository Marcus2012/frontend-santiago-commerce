# SEO técnico y contenido

Plan de implementación; no existe todavía un sitemap o metadata ejecutable. Mercado Perú, idioma `es-PE`, moneda PEN, origen de producción propuesto `https://articulosreligiososgarpe.com`.

## URLs e indexación

| Ruta | Indexación | Canonical y tratamiento |
| --- | --- | --- |
| `/` | Sí, con contenido aprobado | Origen HTTPS sin www propuesto |
| `/catalogo` | Sí con catálogo real | Propia |
| `/categorias/[handle]` | Sí con categoría publicada | Propia; título y texto únicos |
| `/productos/[handle]` | Sí con producto publicado | Propia; variantes con query consolidan en producto |
| `/catalogo?page=n` y categorías paginadas | Sí cuando contienen productos | Propia por página, enlaces HTML anterior/siguiente; no canonicalizar todas a página 1 |
| Filtros, sort y búsqueda | No inicialmente | `noindex,follow`; canonical a listado limpio pertinente; no sitemap |
| `/promociones` | Solo con ofertas reales y contenido útil | Propia; ocultar sección si no hay campañas |
| Institucionales | Sí cuando hay contenido aprobado | Propia; legales pueden quedar fuera de sitemap editorial |
| Carrito, checkout, cuenta, auth, seguimiento, confirmación | No | Metadata noindex y cabecera donde aplique; autenticación real para privados |
| Staging/preview | No | Protección de acceso + `X-Robots-Tag: noindex, nofollow` |

Canonical construido desde configuración validada, nunca desde un Host arbitrario. El origen canónico final y la variante www se confirman antes de lanzamiento; redirigir alias y HTTP al mismo HTTPS con 301/308. No redirigir rutas inexistentes a home. Un producto desconocido devuelve 404; uno agotado conserva su página; retiro permanente evalúa 410 o redirección a equivalente real. Cambios de handle requieren un mapa explícito sin cadenas ni bucles.

Facetas con valor editorial pueden convertirse después en landing pages curadas con URL propia, contenido y demanda demostrada. No generar combinaciones infinitas. Parámetros permitidos y paginación validada; páginas fuera de rango devuelven 404 si no hay contenido.

## Metadata API

Layout con `metadataBase`, idioma `<html lang="es-PE">`, título por plantilla y descripción editorial real. `generateMetadata` por categoría/producto reutiliza la misma lectura pública que la página. Definir canonical y Open Graph con `es_PE`, URL canónica y foto real autorizada; si falta imagen, omitirla. No fabricar imágenes sociales de productos inexistentes. Formularios de recuperación y rutas privadas no deben exponer tokens en metadata.

Una H1 clara por página, breadcrumbs visibles, HTML semántico, navegación enlazada, alt factual y textos únicos. No repetir palabras clave artificialmente. Hreflang solo si se publican equivalentes reales en otros idiomas/mercados.

Referencia técnica: [Metadata de Next.js](https://nextjs.org/docs/app/getting-started/metadata-and-og-images).

## Sitemap y robots

`src/app/sitemap.ts` incluirá URLs canónicas indexables, categorías y productos publicados del canal GARPE. Recorrer todas las páginas de Store API, no solo los primeros resultados; dividir en sitemaps y un índice si se alcanzan límites del protocolo. `lastModified` proviene del cambio real del contenido, nunca de la hora de cada solicitud. Invalidar tras publicar/despublicar; ante fallo del backend no reemplazar el sitemap válido por uno vacío presentado como éxito.

`src/app/robots.ts` referencia el sitemap absoluto. Permitir rastrear páginas públicas, mantener assets necesarios y bloquear endpoints técnicos. No usar `Disallow` como privacidad. Las páginas que necesitan que el robot lea `noindex` no se bloquean simultáneamente por robots; las privadas se protegen con sesión además de directivas. Staging requiere control de acceso: robots por sí solo no lo protege.

## Datos estructurados

| Tipo | Datos permitidos | Exclusiones |
| --- | --- | --- |
| Organization | Nombre informado y URL confirmada; logo/contacto/redes solo cuando GARPE los entregue | Dirección, RUC, horarios o redes inventadas |
| BreadcrumbList | Jerarquía real visible con enlaces canónicos | Categorías que no correspondan al producto |
| Product | Nombre, descripción factual, imágenes y SKU reales | Reseñas, ratings, GTIN, marca o características sin fuente |
| Offer | Precio y moneda PEN del mismo contexto público mostrado, URL y disponibilidad respaldada | Ofertas ficticias, caducidad inventada o precio 0 para «consultar» |

La descripción base `Product` puede existir sin Offer cuando no hay precio publicable; no prometer elegibilidad de resultados enriquecidos. Variantes: elegir una representación coherente con lo visible; ProductGroup/hasVariant solo al tener variantes identificables y consistentes. No publicar un precio de una variante con stock de otra. No usar precios personalizados en schema cacheado.

Serializar JSON-LD con escape de `<` y sin HTML sin sanear. Validar con Rich Results Test y Schema.org sobre URLs staging autorizadas o snippets; comparar el schema con la pantalla. No se incluyen ejemplos con productos o importes ficticios.

## Entrega y medición

Antes de indexar: HTTPS, redirects, títulos/canonical, HTML sin depender de interacción, 404 reales, sitemap completo, schema válido y fotos optimizadas. Registrar Search Console y enviar sitemap con acceso autorizado. Tras lanzamiento revisar cobertura, CWV, errores y duplicados. LCP ≤ 2.5 s, INP ≤ 200 ms y CLS ≤ 0.1 son objetivos p75, no resultados ya alcanzados.
