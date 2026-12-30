# Frontend Santiago Nextjs — GARPE

Primera implementación visual del storefront de Artículos Religiosos GARPE, Perú, español `es-PE`, PEN. Next.js App Router, React, TypeScript estricto, Tailwind CSS 4, primitivas shadcn/ui con Radix y OpenNext para Cloudflare Workers.

## Qué está implementado

- Configuración por marca desacoplada (`src/config/brands/garpe.ts`, `src/config/env.public.ts`) para GARPE Perú (`es-PE`, `PEN`).
- Home responsive con identidad borgoña, marfil y dorado, navegación, búsqueda semántica (`<search>`), categorías, colecciones reales cuando existan y footer.
- Resolución verificada de región Perú/PEN contra `/store/regions` (comprobando `pe` y `pen` sin elegir una región arbitraria).
- Catálogo y categoría (24 artículos por página) con filtros por categoría y colección reales, chips removibles de filtros activos, orden por fecha y paginación desde Medusa Store API.
- Ficha de producto (PDP) completa: galería con miniaturas accesibles y ampliación bajo demanda en `<dialog>` nativo, selector de variantes por opciones reales (diferenciando disponible, agotado y combinación inexistente con bloqueo de acción inválida), precio contextual PEN con descuento original real, SKU, taxonomía y artículos relacionados excluyendo el producto actual.
- Datos estructurados JSON-LD (`BreadcrumbList` y `Product`/`Offer` con escape de `<`) y canonical consolidado en ficha de producto.
- Menú y filtros móviles con controles de foco, conteo de filtros y cierre por teclado.
- Estados de catálogo vacío, error y páginas 404; metadata y bloqueo de indexación durante esta fase.
- Lecturas Medusa exclusivamente desde servidor, sin exponer configuración privada al navegador y sin requerir CORS local para estas consultas.

Carrito y cuenta tienen pantallas informativas; todavía no crean carritos, autentican clientes ni procesan pagos. No se ha implementado checkout. Las descripciones editoriales son propuestas para revisión. No se incluyen productos, reseñas, contactos o precios ficticios.

## Ejecutar

Requisitos: Node 24.x y npm. Las versiones exactas están en `package.json` y `package-lock.json`. La instalación inicial fue autorizada por el usuario y ya se completó en este workspace.

```powershell
npm.cmd run dev
```

Abrir `http://localhost:3000`. Para un checkout nuevo del repositorio, instalar con `npm.cmd ci --cache .cache/npm` y crear `.env.local` a partir de `.env.example` con configuración real. No sobrescribir la configuración local existente.

Para probar el artefacto de Cloudflare:

```powershell
npm.cmd run build:worker
npm.cmd run preview
```

Crear `.dev.vars` desde `.dev.vars.example` y completar variables de servidor si no existe. Se usa `NEXTJS_ENV=production` para el preview del artefacto compilado; `APP_ENV=local` mantiene metadata noindex. `.env.local` y `.dev.vars` están excluidos de Git. Al cambiar una variable pública o código, reconstruir antes del preview. Detener cualquier otro servidor que use el puerto 3000.

Los scripts dirigen navegadores Playwright, cachés, temporales y logs a `.cache/` dentro del proyecto y desactivan la telemetría opcional de las herramientas. No hay scripts de despliegue automático. En el entorno restringido de esta sesión, esbuild requirió permiso de lectura adicional para resolver directorios padre; OpenNext compiló y el preview Workers funcionó con ese permiso. Para integración continua se mantiene Linux como destino recomendado del proyecto.

## Verificar

```powershell
npm.cmd run lint
npm.cmd run typecheck
npm.cmd run test:contracts
npm.cmd run test:e2e:install
npm.cmd run test:e2e
npm.cmd run test:e2e:fixtures
```

Las pruebas `test:e2e` reutilizan el servidor en 3000 si está activo; si no, inician Next en desarrollo (11 pruebas exitosas y 1 omitida en escritorio contra el backend configurado). `test:contracts` valida mapeos de región Perú/PEN, unidades monetarias v2, matriz de variantes y escape JSON-LD (7 pruebas). `test:e2e:fixtures` ejecuta una suite Playwright aislada en `tests/fixtures/` contra un servidor local de fixtures identificados para validar galería, selector de variantes, precios PEN, colecciones, chips removibles, relacionados y reflow a 320 px (4 pruebas en escritorio y móvil) mientras el backend real aún no publica productos.

No se ha medido Lighthouse ni CWV de campo. Las pruebas de pago, autenticación, inventario y aislamiento de carritos corresponden a etapas posteriores.

## Cambiar el diseño

- `src/config/storefront.ts`: textos de marca, navegación y referencias a imágenes originales aprobadas.
- `src/styles/globals.css`: tokens, composición editorial y reglas responsive.
- `src/components/ui`: Button, Input y Sheet de la base shadcn, incorporados manualmente; no se ejecutó un generador que sobrescriba el proyecto.
- `src/features/catalog`: composición del catálogo y formularios de filtro.
- `src/lib/medusa/catalog.ts`: lecturas REST de Store API, mapeos y manejo de errores. El SDK se añadirá cuando se confirme la versión exacta backend y el caso de uso lo requiera.

El banner actual es una composición tipográfica decorativa. La categoría sin fotografía usa una inicial, sin presentarla como imagen de un artículo. Para fotografías remotas se requiere `NEXT_PUBLIC_IMAGE_CDN_ORIGIN` HTTPS y un archivo autorizado; en Workers está previsto el binding `IMAGES`. No usar recortes del mockup como fotografías comerciales.

## Estado del comercio

La última consulta al backend devuelve una categoría «Cruces», cero productos accesibles y ninguna región. Faltan región Perú/PEN, productos publicados en el canal correcto, versión backend y originales de logo/fotografías. WhatsApp solo aparece si se proporciona un número comercial válido en la variable pública correspondiente; no se tomó el teléfono del mockup.

Todas las lecturas de esta base usan `no-store`; la caché pública selectiva se habilitará con la estrategia de invalidación validada. `robots.txt` bloquea el rastreo durante la preparación. Antes de publicar se deben completar checkout, datos comerciales, contenido legal, SEO, CSP y validaciones de producción; este preview no es una tienda lista para vender.

## Capturas y documentación

[Home escritorio](docs/previews/home-desktop.png) · [Home móvil](docs/previews/home-mobile.png) · [Catálogo escritorio](docs/previews/catalog-desktop.png) · [Categoría móvil](docs/previews/category-mobile.png).

[Arquitectura](ARCHITECTURE.md) · [Sistema visual](DESIGN_SYSTEM.md) · [Roadmap](ROADMAP.md) · [Compatibilidad](docs/COMPATIBILITY.md) · [Conexión Medusa](docs/CONNECTION_STATUS.md) · [Entornos](docs/ENVIRONMENT.md).
