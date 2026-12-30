# Frontend Santiago Nextjs — instrucciones de trabajo

## Alcance y estado

Storefront reutilizable de Cognitive Commerce. Primer cliente: Artículos Religiosos GARPE; dominio `articulosreligiososgarpe.com`, Perú, `es-PE`, PEN, zona horaria `America/Lima`.

La inspección del 29/12/2026 encontró solamente `main.js`, vacío. Posteriormente el usuario aprobó instalar y probar la base Next.js, React, TypeScript, Tailwind, shadcn/ui, OpenNext y Playwright. Existe una primera implementación visual con lectura de catálogo Medusa; carrito, cuenta y checkout todavía no son flujos comerciales implementados. `main.js` permanece intacto.

## Reglas obligatorias

- Modificar archivos únicamente dentro de `Frontend_Santiago_Nextjs`.
- El usuario autorizó la instalación y prueba de la base indicada arriba, incluyendo navegadores de Playwright. Esta autorización persiste para completar esa implementación; no requiere volver a pedirse. No presupone autorización de despliegue ni de servicios externos de pago.
- Antes de instalar, revisar `docs/COMPATIBILITY.md`, comprobar versiones publicadas y peer dependencies, y fijar versiones exactas con un solo lockfile. Evitar `latest` en el manifiesto final.
- Stack: Next.js App Router, React, TypeScript estricto, Tailwind CSS, shadcn/ui, Medusa Store API, SDK cuando sea compatible, OpenNext, Cloudflare Workers/CDN y Playwright.
- Server Components por defecto; Client Components para interacción delimitada. No convertir el layout completo en cliente.
- Usar runtime Node.js de Next compatible con OpenNext y `nodejs_compat` en Workers. No agregar `runtime = 'edge'` por asumir que Workers lo requiere.
- Consumir Medusa directamente desde el servidor Next o desde el navegador cuando corresponda. FastAPI requiere un caso documentado que Medusa no cubra; no crear un proxy comercial universal.
- Medusa es autoridad de precios, impuestos, promociones, disponibilidad, pagos y pedidos. No duplicar cálculos ni conectar PostgreSQL.
- Nunca incorporar claves administrativas, secretos de pagos ni credenciales de GCS al storefront. Separar configuración pública, servidor y CI.
- No cachear datos privados, autenticación, carritos, checkout ni confirmaciones en Next, OpenNext o CDN. Probar aislamiento entre dos usuarios.
- No crear productos, precios, logos, opiniones, stock, promociones, certificaciones ni compromisos de entrega ficticios. Los fixtures de pruebas deben estar identificados y aislados de producción.
- Usar solo fotografías reales proporcionadas y autorizadas por GARPE. Mantener estados vacíos honestos cuando falte contenido.
- Mantener marca, navegación, contacto y tokens visuales en configuración por cliente. No dispersar condiciones `if GARPE` por componentes.
- No registrar JWT, identificadores de carrito, contraseñas, direcciones, correos ni payloads de pago. Evitar PII también en URLs y analytics.
- Formularios con validación servidor, errores accesibles, verificación de origen en mutaciones y límites de tamaño. Los datos del navegador no autorizan operaciones.

## Organización

`src/app` compone rutas; `src/components/ui` contiene primitivas shadcn; `src/components/*` contiene presentación; `src/features/*` contiene casos de uso; `src/lib/medusa` concentra transporte y mapeos; `src/config` define cada marca. Ver árbol y límites en [ARCHITECTURE.md](ARCHITECTURE.md).

TypeScript: `strict`, `noUncheckedIndexedAccess`, sin `any` sin justificación; validar respuestas en los límites. Importaciones de secretos y cookies en módulos `server-only`. Mantener clientes SDK autenticados por solicitud, nunca globales compartidos.

## Calidad requerida al implementar

- `npm.cmd` en PowerShell si la política bloquea `npm.ps1`; no cambiar la política global del sistema.
- Puerto de desarrollo 3000. Build de Workers y pruebas en Linux CI; Windows tiene limitaciones documentadas por OpenNext.
- Ejecutar lint, typecheck, build Next, build OpenNext y pruebas Playwright relevantes al cambio cuando existan las dependencias autorizadas.
- Validar teclado, foco, lectores de pantalla, 320 px, zoom, variantes, errores de red, inventario cambiante, pago rechazado y aislamiento de caché.
- Objetivos: LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1 en p75 móvil; Lighthouse Performance > 90 cuando sea viable. No presentar objetivos como mediciones realizadas.
- No publicar ni desplegar sin autorización de despliegue. Para cambios documentales basta verificar consistencia, enlaces locales y ausencia de secretos; no inventar resultados de pruebas.

## Documentación de referencia

[Arquitectura](ARCHITECTURE.md) · [Diseño](DESIGN_SYSTEM.md) · [Roadmap](ROADMAP.md) · [SEO](SEO.md) · [Despliegue](DEPLOYMENT.md) · [Compatibilidad](docs/COMPATIBILITY.md) · [Contrato Medusa](docs/MEDUSA_CONTRACT.md) · [Entornos](docs/ENVIRONMENT.md).

La documentación local de la versión instalada está en `node_modules/next/dist/docs/`; consultarla para APIs de Next en cambios posteriores. La generación automática de reglas y recordatorios queda desactivada para conservar estas instrucciones del proyecto.
