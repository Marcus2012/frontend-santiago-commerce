# Compatibilidad de versiones

Consulta inicial: 29/12/2026. Posteriormente se recibió aprobación del usuario para instalar y probar la base. Se verificaron versiones y peers publicados mediante el registro npm, se instaló con versiones exactas y se generó `package-lock.json`. La matriz candidata se conserva como antecedente; el estado validado se detalla a continuación.

## Base instalada y validada

Next 16.5.3, React/React DOM 19.3.1, TypeScript 5.9.3, Tailwind/PostCSS 4.3.5, OpenNext Cloudflare 1.21.2, Wrangler 4.177.0 y Playwright 1.66.1. Los peers publicados del adaptador admiten Next >=16.5.2 y Wrangler ^4.160.1, que incluyen las versiones elegidas. Types React 19.3.4/DOM 19.3.0 y Node 24.10.1; runtime Node local 24.16.0. ESLint 9.39.1 se mantiene por compatibilidad con el peer de eslint-plugin-react, que todavía no admite ESLint 10.

Primitivas shadcn incorporadas manualmente con Radix Dialog 1.3.8, Slot 1.5.6, CVA 0.7.1, clsx 2.1.1, tailwind-merge 3.7.3 y Lucide React 1.96.0. No se ejecutó el CLI shadcn ni se instaló Medusa SDK: se utiliza REST Store API y la versión exacta del backend sigue pendiente.

Se fijó override `terser: 5.51.4` para corregir avisos transitivos de la cadena de build de OpenNext. `npm audit` posterior al cambio: 0 vulnerabilidades reportadas. No se aplicó el downgrade incompatible sugerido inicialmente por npm audit.

Evidencias locales: lint y typecheck exitosos; build Next y bundle OpenNext exitosos; preview OpenNext/workerd con HTTP 200 de home/catálogo/categoría y `Cache-Control: no-store`; Playwright 9 pruebas exitosas y 1 caso móvil omitido en escritorio. esbuild requirió acceso de lectura adicional del sandbox a directorios padre en Windows. No se interpreta como validación de despliegue productivo, pagos, Medusa SDK o navegadores Firefox/WebKit. El README documenta comandos y límites.

## Inspección local

- Solo `main.js` vacío; no `package.json`, lockfile, Next ni configuración previa.
- Node `24.16.0`; npm `11.13.0` usando `npm.cmd`. PowerShell bloquea `npm.ps1`; no se cambió la política.
- No se encontró pnpm en PATH. Propuesta: npm y un único `package-lock.json` generado tras aprobación.
- Las consultas HTTP directas a npm desde PowerShell fallaron por conexión/TLS. Parte de los metadatos se obtuvo mediante navegación; donde se consultó una rama de repositorio se indica expresamente y no se presume publicación npm.

## Matriz candidata

| Componente | Versión/familia propuesta | Evidencia y límite |
| --- | --- | --- |
| Node | 24 LTS, parche a fijar | Local 24.16.0; satisface mínimo Node 20.9 de Next. Actualizar parche solo con revisión de requisitos SDK/CLI |
| Next.js | 16.5.3 | Publicado según registro npm consultado; peer React admite 19.x |
| React / React DOM | 19.3.1 ambos | React publicado; catálogo e2e de OpenNext lista ambos 19.3.1; confirmar publicación React DOM |
| `@opennextjs/cloudflare` | 1.21.2 candidato | Manifiesto `main` observado, peer Next `>=15.5.31 <16 || >=16.5.2`; 16.5.3 entra. Falta confirmar manifiesto del paquete publicado |
| Wrangler | 4.160.1 candidato | Catálogo del adaptador usa `^4.160.1`; rama actual Wrangler declara 4.177.0. Priorizar par revisado; confirmar peer resuelto y engines del paquete publicado |
| TypeScript | 5.9.3 candidato | Versión usada por catálogo OpenNext; elegir inicialmente esta base conservadora. Registro latest mostró 7.1.2, que no se adopta sin validar tooling y plugin Next |
| Tailwind CSS / plugin PostCSS | 4.3.5 candidato, misma versión | Registro Tailwind muestra 4.3.5; guía Next usa `@tailwindcss/postcss`. Confirmar publicación/engines de plugin antes de fijarlo |
| shadcn/ui | Componentes compatibles con Tailwind 4/React 19 | No es un único runtime monolítico: fijar CLI y dependencias generadas al instalar; versión exacta pendiente |
| Medusa backend | v2, versión GARPE pendiente | Documentación consultada muestra v2.25.7; eso no demuestra la versión del backend GARPE |
| `@medusajs/js-sdk` / `@medusajs/types` | v2 alineados al backend, exactas pendientes | Rama `develop` consultada SDK 2.24.1, Node `>=22.22.0`; no confundir con release publicada ni con backend real. Local Node 24 satisface ese mínimo observado |
| Playwright | 1.66.1 candidato | Registro `@playwright/test` muestra 1.66.1 y Node >=20. Fijar navegadores de esa release y probar CLI/Workers |

## Decisiones

Mantener Next 16 + OpenNext y runtime Node de Next en Workers. La documentación OpenNext admite Next 16 e indica revisar el peer exacto del adaptador por actualizaciones de seguridad. No usar Next 14, `@cloudflare/next-on-pages` ni `runtime = 'edge'`. Evitar proxy/middleware experimental como requisito de autenticación: verificar sesión en páginas y handlers del servidor. Build definitivo en Linux CI por limitaciones de Windows.

La guía actual de Cloudflare recomienda vinext como opción general. El requisito del proyecto es OpenNext, por lo que se conserva y se valida explícitamente; no se ejecuta un scaffold genérico que pueda elegir otro adaptador.

La guía actual de Medusa mantiene List Products y recomienda su adaptador InstantSearch cuando hay Search Module configurado (desde v2.21.1). Confirmar capacidades del backend antes de seleccionar dependencias de búsqueda; no asumirlas por la versión de documentación.

## Gate previo a la instalación

Después de obtener aprobación de paquetes:

1. Consultar metadatos **publicados de cada versión exacta**: `version`, `engines`, `peerDependencies`, dependencias y avisos de seguridad; no usar solo ramas `main`/`develop`.
2. Confirmar versión backend Medusa, contrato OpenAPI, SDK/tipos y APIs usadas. Si el backend no está disponible, instalar la base UI sin presumir integración comercial validada.
3. Resolver intersección Next/React/OpenNext/Wrangler, TS/ESLint/types y Tailwind/PostCSS/shadcn; no ignorar conflictos con `--force` ni `--legacy-peer-deps`.
4. Fijar versiones exactas y lockfile. Registrar versión Node/npm y resultado de revisión de vulnerabilidades; no instalar globalmente.
5. Ejecutar lint, typecheck, build Next/OpenNext, preview workerd, pruebas de SDK y compra sandbox. Solo entonces elevar la matriz a «validada en runtime».

## Fuentes consultadas

- [Next: registro publicado y peers](https://registry.npmjs.org/next/latest) y [requisitos de instalación](https://nextjs.org/docs/app/getting-started/installation).
- [React: registro publicado](https://registry.npmjs.org/react/latest).
- [OpenNext: soporte de Next y runtime](https://opennext.js.org/cloudflare).
- [OpenNext: manifiesto de rama main](https://raw.githubusercontent.com/opennextjs/opennextjs-cloudflare/main/packages/cloudflare/package.json) y [catálogo de versiones](https://raw.githubusercontent.com/opennextjs/opennextjs-cloudflare/main/pnpm-workspace.yaml).
- [Wrangler: manifiesto de rama main](https://raw.githubusercontent.com/cloudflare/workers-sdk/main/packages/wrangler/package.json).
- [Cloudflare: guía Next vigente](https://developers.cloudflare.com/workers/framework-guides/web-apps/nextjs/).
- [TypeScript: registro latest observado, no seleccionado](https://registry.npmjs.org/typescript/latest).
- [Tailwind: registro](https://registry.npmjs.org/tailwindcss/latest) y [integración Next](https://tailwindcss.com/docs/installation/framework-guides/nextjs).
- [shadcn: Tailwind v4](https://ui.shadcn.com/docs/tailwind-v4).
- [Medusa: SDK](https://docs.medusajs.com/resources/js-sdk) y [manifiesto develop observado](https://raw.githubusercontent.com/medusajs/medusa/develop/packages/core/js-sdk/package.json).
- [Playwright: registro publicado](https://registry.npmjs.org/@playwright/test/latest).
