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

El código actual incluye carrito, autenticación, cuenta, direcciones, historial y checkout invitado. La compra y el registro se verificaron contra un backend simulado aislado; esto no acredita pagos ni compras contra el backend real. Las descripciones editoriales son propuestas para revisión. El catálogo ficticio solicitado para el cliente está en `docs/demo/`. Con `APP_ENV=local` y `STOREFRONT_DEMO_HOME=true`, la sección «Explora nuestros artículos» muestra los 12 ejemplos con sus ilustraciones, identificados como DEMO, con precios ficticios PEN y enlaces a /demo/compra para simular una compra sin cobros, datos personales ni pedidos reales. El simulador se reinicia al recargar y no incluye envíos ni impuestos. Esa opción se ignora en producción; no cambia los productos de Medusa ni el catálogo real. La muestra local no se prerenderiza ni se guarda en caché de ruta. Reiniciar Next después de cambiar la variable.

Revisión actual y límites antes de compartir: [REVIEW_CLIENTE.md](docs/REVIEW_CLIENTE.md). Archivo de ejemplo para el cliente: [productos-religiosos.demo.json](docs/demo/productos-religiosos.demo.json).

El catálogo agrupa los artículos de la categoría destacada definida por marca; GARPE usa «Cruces». Mantiene los resultados y precios de Medusa, sin duplicar productos. En local, `STOREFRONT_DEMO_CATALOG=true` agrega una ilustración identificada como «Imagen DEMO» cuando falta una foto válida, conservando el enlace y las acciones del producto real. La muestra no modifica Medusa ni reemplaza fotografías válidas. La imagen ilustrativa se configura por marca y se ignora en producción.

Con ambos indicadores de demo activos, `/catalogo` muestra además **Catálogos de ejemplo**: los 12 productos del JSON agrupados en seis categorías con imágenes, precios ficticios PEN y acceso a la compra simulada. La sección se muestra en la primera página del catálogo general; se oculta al buscar o filtrar por categoría o colección. Los filtros y conteos comerciales siguen usando Medusa. La presentación de las tarjetas demo se comparte entre inicio y catálogo.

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

Las pruebas `test:e2e` reutilizan el servidor en 3000 si está activo; si no, inician Next en desarrollo (13 pruebas exitosas y 1 omitida en escritorio en la revisión del 30/12/2026). `test:contracts` valida mapeos de región Perú/PEN, unidades monetarias v2, matriz de variantes, escape JSON-LD y bloqueo del modo demo fuera de local, precios del JSON y totales del simulador (11 pruebas). Antes de `test:e2e:fixtures`, ejecutar `npm.cmd run build`: la suite utiliza el build standalone y prepara sus archivos `public/` y `.next/static/` automáticamente. Los fixtures identificados y aislados validan los 12 ejemplos de la home con imágenes, precios ficticios y compra simulada aislada (cantidades, variantes, rechazo, confirmación y reinicio), galería, variantes, precios PEN, colecciones, filtros, reflow, carrito, cupón, compra invitada simulada y registro con una comprobación de aislamiento de sesión (14 pruebas en escritorio y móvil, incluyendo agrupación de Cruces e identificación de imágenes demo). Esto no valida una pasarela real ni el aislamiento completo de caché entre compradores.

No se ha medido Lighthouse ni CWV de campo. Las pruebas de pago, autenticación, inventario y aislamiento de carritos corresponden a etapas posteriores.

## Cambiar el diseño

- `src/config/storefront.ts`: textos de marca, navegación y referencias a imágenes originales aprobadas.
- `src/styles/globals.css`: tokens, composición editorial y reglas responsive.
- `src/components/ui`: Button, Input y Sheet de la base shadcn, incorporados manualmente; no se ejecutó un generador que sobrescriba el proyecto.
- `src/features/catalog`: composición del catálogo y formularios de filtro.
- `src/lib/medusa/catalog.ts`: lecturas REST de Store API, mapeos y manejo de errores. El SDK se añadirá cuando se confirme la versión exacta backend y el caso de uso lo requiera.

La configuración actual referencia imágenes provisionales en `public/brand/garpe/`, descritas en el código como recortes de mockups autorizados provisionalmente. La revisión de esta entrega no verifica esa autorización; antes de compartir material comercial debe confirmarse su procedencia y sustituirse por originales cuando corresponda. La categoría sin fotografía usa una inicial. Para fotografías remotas se requiere `NEXT_PUBLIC_IMAGE_CDN_ORIGIN` HTTPS y un archivo autorizado; en Workers está previsto el binding `IMAGES`.

## Estado del comercio

La revisión visual del 30/12/2026 muestra la categoría «Cruces» y un producto, «Cruz comunión», con precio contextual PEN y sin fotografía visible. La consulta histórica de cero productos y ninguna región está documentada en `docs/CONNECTION_STATUS.md`; no debe interpretarse como el estado actual. Falta confirmar la versión backend, el catálogo aprobado, los datos comerciales y los originales de marca/fotografías. WhatsApp solo aparece si se proporciona un número comercial válido en la variable pública correspondiente.

El catálogo público utiliza revalidación de 60–300 segundos y tags; las solicitudes de carrito, autenticación y checkout usan `no-store`. Existe un endpoint protegido de invalidación; ver [integración middleware](docs/MIDDLEWARE_INTEGRATION.md). El entorno de preparación mantiene `noindex`. Antes de publicar se deben validar pagos, aislamiento de datos privados, datos comerciales, contenido legal, SEO, CSP y ejecución en Workers; este preview no es una tienda lista para vender.

## Capturas y documentación

[Home escritorio](docs/previews/home-desktop.png) · [Home móvil](docs/previews/home-mobile.png) · [Catálogo escritorio](docs/previews/catalog-desktop.png) · [Categoría móvil](docs/previews/category-mobile.png).

[Arquitectura](ARCHITECTURE.md) · [Sistema visual](DESIGN_SYSTEM.md) · [Roadmap](ROADMAP.md) · [Compatibilidad](docs/COMPATIBILITY.md) · [Conexión Medusa](docs/CONNECTION_STATUS.md) · [Entornos](docs/ENVIRONMENT.md).
