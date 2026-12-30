# Plan de implementación

## Estado actual de la implementación visual

El usuario aprobó instalar y probar la base. Se implementaron home, catálogo, búsqueda, categoría, colecciones, ficha de producto completa (galería con miniaturas y zoom en `<dialog>`, selector accesible de variantes con diferenciación entre agotado y combinación inexistente, precios contextuales PEN, relacionados y JSON-LD), configuración por marca en `src/config/brands/garpe.ts`, resolución verificada de región Perú/PEN, navegación móvil, contacto y presentación institucional. Hay pantallas informativas de carrito/cuenta; no checkout ni autenticación. El diseño usa borgoña/marfil/dorado y composiciones tipográficas mientras faltan fotografías originales.

Validación realizada: lint y TypeScript sin errores; build Next y OpenNext exitosos; 7 pruebas de contrato Medusa v2 exitosas; Playwright contra el storefront conectado al backend con 11 pruebas exitosas y 1 caso móvil omitido en escritorio, más 4 pruebas Playwright aisladas sobre fixtures identificados para cubrir galería, variantes, precios PEN, colecciones y relacionados a 320 px y escritorio. No se midieron CWV ni Lighthouse. Capturas y comandos en [README.md](README.md).

Las fases 1–3 tienen una base verificable, pero no se consideran completas: faltan datos comerciales, fotografías, versión backend y capacidades del catálogo. La fase transaccional permanece pendiente. No se desplegó el sitio ni se modificó el backend.

## Resultado de esta primera tarea

Inspección completada: solo existía `main.js` vacío. Node local `24.16.0`, npm `11.13.0` mediante `npm.cmd`; no se detectó pnpm en PATH. No había manifiesto, lockfile, configuración Next, backend, fotografías ni pruebas.

Se crean reglas de trabajo, arquitectura, propuesta visual, SEO, despliegue, variables de entorno, matriz de compatibilidad y contrato Medusa. El árbol del storefront queda definido en arquitectura. No se instalan paquetes, no se inicializa Git, no se ejecuta el storefront ni se despliega infraestructura.

Actualización tras recibir los mockups: se incorpora la referencia de home y categoría, y la dirección visual cambia de verde profundo a borgoña, marfil y dorado. Ver [docs/MOCKUPS.md](docs/MOCKUPS.md). Las referencias son de escritorio; su adaptación móvil queda definida en el sistema visual. Siguen pendientes logo/fotografías originales, datos reales y aprobación de instalación. Favoritos y vista lista se registran como mejoras opcionales, sin ampliar automáticamente la primera implementación.

Actualización de integración: se verificó Store API con la configuración proporcionada por el usuario, conservada en `.env.local`. Respuestas observadas: una categoría «Cruces», cero productos accesibles y ninguna región. CORS permite el origen de producción consultado, pero no `http://localhost:3000`; esto afecta consultas directas desde navegador local. Ver [docs/CONNECTION_STATUS.md](docs/CONNECTION_STATUS.md). La versión exacta backend, región PEN y canal continúan pendientes; no se instaló el SDK ni se modificó el backend.

## Fases y criterios de salida

| Fase | Trabajo | Criterio de aceptación | Dependencias |
| --- | --- | --- | --- |
| 0. Definición — esta entrega | Documentos, compatibilidad documental, rutas y contratos | Plan revisable, incógnitas visibles, cero instalaciones | Ninguna |
| 1. Base técnica | Confirmar publicaciones/peers, aprobar paquetes, scaffold manual App Router/TS estricto/Tailwind/shadcn, lint, env validation, Playwright, OpenNext | Puerto 3000, lint/typecheck, build Next y OpenNext; smoke de Workers en Linux sin secretos de producción | Aprobación de instalación |
| 2. Marca y shell | Tema configurable, header/footer, navegación, banner, páginas base y estados accesibles | Revisión móvil/escritorio/teclado; sin datos comerciales ficticios | Material y contenido GARPE |
| 3. Catálogo | Adaptador Medusa, región PEN, categorías, búsqueda, filtros, paginación, PDP, variantes y relacionados | Contratos contra staging; precios contextuales y orden global correctos; metadata y schema reales | Backend v2 y catálogo publicado |
| 4. Carrito y checkout | Carrito invitado, cantidades, dirección, envío, promociones, proveedor de pago y confirmación | Compra sandbox completa, fallo/retorno de pago, stock cambiante, no duplicar pedido, aislamiento de caché | Región, envío y proveedor habilitados |
| 5. Clientes y servicio | Registro, login, recuperación, perfil, historial, seguimiento, contacto/WhatsApp e institucionales | Solo dueño accede al pedido; recuperación real; contacto entregado; invitado puede consultar de forma segura | Email, reglas de seguimiento, datos aprobados |
| 6. SEO, privacidad y medición | Sitemap/robots, canonical, schema, redirecciones, consentimiento y eventos ecommerce | Validación SEO; eventos consentidos sin duplicación; sin PII en telemetría | Contenido final y decisión GA4/GTM |
| 7. Hardening y entrega | CSP, imágenes Cloudflare, performance, CI, staging, rollback, runbook | Evidencias de pruebas y CWV de laboratorio; runtime Workers validado; checklist de lanzamiento | Accesos Cloudflare/GitHub y autorización de despliegue |

SEO, accesibilidad y seguridad se implementan desde cada fase; la fase 6 completa y audita la integración. Primero construir una navegación vertical verificable: categoría → producto → carrito → checkout invitado → pedido sandbox. Incorporar cuenta y funcionalidades complementarias después sin perder el alcance solicitado.

## Validación prevista

- Contratos: campos, unidades monetarias v2, paginación, regiones, key/canal, errores y SDK en Workers contra staging.
- Playwright: móvil y escritorio; Chromium como smoke por cambio, Firefox/WebKit en integración; navegación por teclado, búsqueda vacía, variante inválida, carrito persistente, invitado, cliente e historial autorizado.
- Transacciones: envío no disponible, cupón rechazado, inventario/precio cambiante, pago rechazado o pendiente, autenticación adicional, doble clic y retorno tras timeout. No efectuar cargos reales en pruebas.
- Privacidad: dos contextos independientes no comparten carrito, cuenta, respuesta HTML/RSC ni confirmaciones; revisar encabezados Next/OpenNext/CDN y logs.
- SEO: canonical, sitemap paginado, robots, status 404/redirect, schema coherente y escape de contenido.
- Analytics: sin solicitudes antes de consentimiento, revocación, cantidades correctas, navegación/refresh y compra emitida una sola vez por pedido en el flujo probado.
- Rendimiento: Lighthouse CI móvil con contenido representativo en home/categoría/PDP; p75 real solo después del lanzamiento y volumen suficiente. No equiparar Lighthouse con INP de campo.

## Información pendiente por responsable

| Responsable | Información requerida | Efecto |
| --- | --- | --- |
| GARPE | Logo oficial, fotos con derechos, categorías, descripciones y selección editorial | Publicación del diseño y catálogo real |
| Backend | URL por ambiente, versión exacta Medusa, OpenAPI, key publicable, canal, región Perú/PEN, stock | Confirmar SDK/tipos y contrato |
| Operaciones GARPE/backend | Cobertura, tarifas, impuestos, comprobantes, proveedor de pagos y ciclo de confirmación | Checkout y total correctos |
| GARPE | WhatsApp, correo, dirección/horarios si aplican, políticas y proceso de reclamaciones | Contacto y páginas institucionales |
| Backend | Acceso seguro invitado a seguimiento, email transaccional, estado logístico disponible | Seguimiento sin exponer pedidos |
| Infraestructura | Host Cloudflare de fotos GCS, plan/bindings, cuenta/zona, repositorio y ambientes | Optimización y despliegue |
| GARPE | Uso de GA4 o GTM y política de consentimiento aprobada | Medición opcional |

Si faltan insumos, avanzar en estructura y estados vacíos; no simular que existen integraciones. La base técnica puede comenzar al aprobar instalación; checkout operativo requiere la configuración comercial y sandbox.

## Decisión siguiente

La instalación de la base ya fue aprobada y ejecutada con lockfile. Siguiente paso: revisar el diseño local, incorporar originales autorizados de marca/fotos y configurar región Perú/PEN y productos reales. Después se continúa con variantes, carrito y checkout sandbox. La aprobación de dependencias no implica autorización de despliegue ni de cobros reales.
