# Despliegue y operación

Plan de despliegue, con una base local ya instalada tras aprobación del usuario. Se generó un bundle OpenNext y se validó el preview workerd en el puerto 3000; no se crearon recursos remotos ni se desplegó infraestructura. Destino obligatorio: Next.js App Router adaptado por OpenNext a Cloudflare Workers, con CDN para estáticos. Ver [compatibilidad](docs/COMPATIBILITY.md) y [README.md](README.md) para las evidencias y comandos actuales.

## Entornos

| Entorno | Aplicación | Comercio y pagos | Indexación |
| --- | --- | --- | --- |
| Local | `http://localhost:3000` | Medusa local/staging, sandbox | Desactivada |
| Staging/preview | Host pendiente con acceso restringido | Medusa y key/canal de pruebas; proveedor sandbox | Noindex y protección de acceso |
| Producción | `https://articulosreligiososgarpe.com` propuesto | Medusa productivo y proveedor validado | Solo tras checklist |

Usar Workers, bindings, cachés R2 y secretos separados por ambiente. No hacer preview contra datos de clientes ni pagos reales. La configuración de un ambiente no debe heredar inadvertidamente bindings de otro. La plantilla [.env.example](.env.example) y [docs/ENVIRONMENT.md](docs/ENVIRONMENT.md) separan servidor, navegador y CI.

## Configuración prevista al aprobar dependencias

- `next.config.ts`: hosts de imágenes explícitos, cabeceras por superficie, sin export estático global porque existen sesiones/checkout.
- `open-next.config.ts`: adaptador Cloudflare, caché incremental R2 solo si se activa ISR público; configurar invalidación/tag store y cola según la versión elegida.
- `wrangler.jsonc`: entrada `.open-next/worker.js`, assets `.open-next/assets`, binding `ASSETS`, `nodejs_compat`, fecha de compatibilidad fijada y revisada. Configurar self-reference y otros bindings requeridos por la versión usada.
- `IMAGES` para optimización compatible, o loader hacia el dominio Cloudflare de imágenes; confirmar disponibilidad y coste del servicio antes de activarlo.
- R2 para caché incremental, si corresponde, no reemplaza Google Cloud Storage como repositorio de fotografías de GARPE. No guardar sesiones/carritos en esa caché.
- No depender de disco persistente, binarios nativos en runtime, conexiones PostgreSQL ni de todas las APIs Node de un servidor convencional. `nodejs_compat` no garantiza cualquier paquete.

Se crearon `next.config.ts`, `open-next.config.ts` y `wrangler.jsonc`: output standalone, bindings ASSETS/IMAGES/self-reference y compatibilidad Node. La caché incremental todavía no está activada. Los apartados de ISR, colas, entornos remotos y hardening siguen pendientes. Referencia: [guía de configuración OpenNext](https://opennext.js.org/cloudflare/get-started).

## Flujo local y validación runtime

Propuesta de scripts: `dev` → Next en 3000; `lint` → ESLint; `typecheck` → TypeScript sin emitir; `build` → Next; `build:worker` → OpenNext; `preview` → preview OpenNext/Workers en 3000 con la opción de puerto de su versión; `test:e2e` → Playwright. Confirmar CLI real al fijar paquetes. No ejecutar estos comandos en esta entrega.

Usar `npm.cmd` en PowerShell sin cambiar ExecutionPolicy. Para build/preview definitivo usar Linux CI o WSL, dado el soporte limitado de Windows de OpenNext. Probar Workers real o workerd: un build Next exitoso no demuestra compatibilidad Cloudflare. Probar fetch externo, cookies, SDK, login, checkout sandbox, imágenes, CSP e invalidación.

## GitHub Actions previsto

1. PR: checkout, Node fijado compatible, `npm ci`, lint, typecheck y verificaciones de contrato sin credenciales productivas.
2. Construir Next/OpenNext, ejecutar Playwright contra preview Workers en puerto 3000; instalar navegadores solo tras aprobar dependencias. Artefactos de fallo con trazas saneadas y retención limitada.
3. Ejecutar Lighthouse móvil en home/categoría/PDP representativas. Registrar condiciones y presupuestos; no prometer CWV de campo por este resultado.
4. Rama protegida: construir artefacto con configuración pública del ambiente destino, pruebas staging y comprobaciones operativas.
5. Despliegue mediante environment de GitHub con autorización correspondiente. Secretos solo en jobs confiables; no entregarlos a código de forks ni usar `pull_request_target` para ejecutarlo.
6. Smoke posterior: HTML, assets, imágenes, catálogo, cabeceras privadas y noindex según entorno. Compra sandbox en staging; en producción, no realizar cobros como smoke automático.

Fijar acciones por SHA revisado, permisos mínimos (`contents: read` por defecto), concurrencia de despliegue, timeout, y token Cloudflare limitado al Worker/recursos necesarios. No publicar workflows que aparenten funcionar sin repositorio/bindings reales.

## CDN y privacidad

Cachear assets con hash a largo plazo. Excluir de caché compartida cuenta, auth, carrito, checkout, seguimiento, pedidos y confirmaciones tanto en Next como en reglas Cloudflare. No activar «Cache Everything» global. Respuestas con sesión/Set-Cookie o Authorization no entran a caché pública. Probar también solicitudes RSC y navegación cliente; respetar los headers y claves que genera el adaptador. No guardar respuestas Medusa privadas en R2.

GCS entrega originales autorizados a Cloudflare con política de acceso definida; el storefront no contiene credenciales del bucket. Usar rutas de imagen versionadas e invalidación cuando cambie el archivo. Limitar transformaciones y orígenes para impedir proxy abierto.

## Operación, secretos y rollback

Guardar secretos runtime en Workers Secrets, configuración no sensible en vars y valores públicos de Next en build. `NEXT_PUBLIC_*` queda compilado: requiere rebuild por ambiente. Validar env antes de build y al iniciar solicitudes de funciones dependientes. No incluir `.env.local`/`.dev.vars` en bundles ni repositorio.

Observar errores y latencia sin PII; redactar headers y cuerpos sensibles. Alertas iniciales: Store API inaccesible, errores checkout, fallos de pago y crecimiento de errores Workers. La conciliación comercial/pago pertenece a Medusa y al proveedor, no a un log del navegador.

Conservar versión Worker anterior, artefacto y configuración asociada. Antes de rollback, revisar compatibilidad de API, assets y datos de carrito; volver al artefacto/configuración anterior y validar smoke, evitando borrar secretos o recursos compartidos. Rotación de claves y recuperación se documentarán con los identificadores de infraestructura reales.

## Checklist de lanzamiento

- Dominio/DNS/HTTPS confirmados, origen canónico y redirecciones verificados.
- Catálogo y fotos GARPE reales; región PEN, inventario, impuestos, envío y pagos validados por responsables.
- Checkout invitado y cuenta funcionales; seguimiento autorizado; recuperación/email y contacto operativos.
- Privados sin caché en todas las capas; cookies, CSP y aislamiento de usuarios probados.
- Analytics consentido, eventos revisados, sin duplicidad ni PII; políticas aprobadas.
- Sitemap, robots y metadata correctos para producción; retirar noindex solo de rutas públicas autorizadas.
- Evidencia de Playwright, accesibilidad manual, build Workers, presupuesto de rendimiento y plan de rollback.
