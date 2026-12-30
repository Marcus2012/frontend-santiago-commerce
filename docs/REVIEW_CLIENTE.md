# Revisión antes de compartir con el cliente

Fecha: 30/12/2026. Alcance: documentación oficial del starter, inspección del código local, compilación, pruebas existentes y capturas actuales de inicio y catálogo. No se desplegó el sitio ni se realizaron compras o cambios en el backend real.

## Resultado

La base local permite una revisión de diseño y navegación. **No se acredita que esté lista para ventas reales.** El enlace de documentación del starter es una referencia técnica, no un enlace a la tienda GARPE. El cliente debe recibir un preview de la tienda cuando exista un entorno publicado autorizado, o las capturas locales de esta entrega.

El único enlace de ejecución comprobado aquí es `http://localhost:3000`, accesible en la máquina de desarrollo; no sirve como enlace público para el cliente. No se comprobó una URL pública de staging.

## Qué confirma la documentación de Medusa

Según la [guía oficial del Next.js Starter](https://docs.medusajs.com/resources/nextjs-starter), desde Medusa v2.14.0 el starter forma parte de un monorepo; el repositorio Next.js independiente está deprecado. La guía actual ubica el storefront en `apps/storefront`, requiere una región y configura la URL de backend y una clave publicable. Documenta integración con el proveedor Stripe de Medusa, que requiere configuración específica.

Para este proyecto se recomienda conservar el frontend Next.js existente y usar el starter actual como referencia funcional. La guía no acredita compatibilidad de nuestra implementación con una pasarela ni con Cloudflare/OpenNext. Esas integraciones necesitan sus propias pruebas. No se instalaron dependencias ni se migró el repositorio.

## Evidencia obtenida en esta revisión

| Verificación | Resultado y alcance |
| --- | --- |
| ESLint | Aprobado; repetido tras el cambio del servidor de fixtures. |
| TypeScript | Aprobado. |
| Contratos Medusa | 7 pruebas aprobadas: región Perú/PEN, importes, variantes y escape JSON-LD. |
| Build Next | Aprobado. |
| Build OpenNext | Completado, salida 0 y `.open-next/worker.js` generado. Requirió acceso de lectura adicional para esbuild. Emitió el aviso de soporte limitado de Windows y una aserción nativa `UV_HANDLE_CLOSING` durante la compilación interna de Next; hace falta validarlo en Linux antes de desplegar. |
| Playwright, backend configurado | 13 casos aprobados y 1 omitido por ser específico de móvil. Cubre navegación, búsqueda, filtros, 404, reflow y acceso privado sin sesión; no compra ni autentica usuarios reales. |
| Playwright, backend simulado | 6 casos aprobados en escritorio/móvil. Cubre catálogo, variantes, miniaturas, relacionados, carrito, cupón, checkout invitado simulado y registro; comprueba además que otro contexto no hereda la sesión autenticada. |
| JSON de demostración | Parseo correcto, 6 categorías, 12 productos y 19 variantes. IDs, handles y SKU únicos; referencias a categorías y opciones válidas; productos en borrador con precios ficticios PEN para simulación. La actualización solicitada incorpora seis ilustraciones de categoría generadas con IA, identificadas como DEMO. |
| Revisión visual | Capturas generadas a 1440 px y 320 px. Se inspeccionaron la home de escritorio y el catálogo móvil; no se observó desbordamiento en esas capturas. Las pruebas de reflow también pasan. |

La primera ejecución de fixtures falló porque el servidor standalone no recibía `public/` ni `.next/static/`: devolvía 404 para imágenes, CSS y JavaScript. Se agregó [serve-fixture-storefront.mjs](../scripts/serve-fixture-storefront.mjs) y se actualizó [playwright.fixture.config.ts](../playwright.fixture.config.ts). La segunda ejecución terminó con los seis casos aprobados. En Windows fue necesario cerrar explícitamente los servidores iniciados por las suites para completar su limpieza.

## Estado observado y pendientes antes de vender

- La documentación anterior describía carrito y cuenta como pantallas pendientes. El código actual incluye esos flujos y checkout; se actualizó el README para distinguir implementación de validación comercial.
- El catálogo conectado muestra un artículo, «Cruz comunión», con precio recibido de Medusa y sin fotografía visible. El registro histórico de cero productos ya no describe esta captura. No se verificó que ese artículo ni su precio estén aprobados para producción.
- La configuración visual referencia imágenes provisionales derivadas de mockups. El comentario del código afirma autorización provisional; esta revisión no comprobó su procedencia ni la autorización. Confirmar los recursos con GARPE antes de compartir material comercial.
- Hay textos como «Compra 100% segura» y «Tus datos protegidos». Son afirmaciones comerciales que requieren revisión del cliente y respaldo; las pruebas realizadas no acreditan garantías absolutas.
- El checkout permite seleccionar proveedores e iniciar una sesión, pero no se observó una integración de interfaz específica para capturar o autorizar pagos con tarjeta. La disponibilidad de un proveedor en Medusa por sí sola no completa ese flujo. Probar el proveedor elegido en sandbox, incluidos rechazo, retorno, autenticación adicional y reintentos.
- En `pay_and_complete`, la colección de pago puede llegar en el cuerpo enviado por el navegador. Antes de vender, resolverla desde el carrito en servidor y comprobar la pertenencia; el valor del navegador no debe autorizar la operación.
- La confirmación usa el texto «Total pagado» aunque el modelo conserva un estado de pago independiente. Ajustar el texto según el estado confirmado por Medusa. Para invitado, revisar también cómo acreditar una confirmación válida y mostrar un resumen seguro después de refrescar.
- Aún falta probar aislamiento de carritos y de respuestas HTML/RSC/CDN con dos compradores, autorización de pedidos, inventario cambiante y recuperación de contraseña real. La prueba de sesión aislada existente no cubre todo ese alcance.
- Confirmar datos comerciales, fotografías, políticas, cobertura de envíos y proveedor de pagos antes del lanzamiento. Lighthouse, CWV, lectores de pantalla y zoom no fueron medidos en esta revisión.

Estos pendientes no impiden comentar la propuesta visual con el cliente, siempre que se identifique como preview. Sí impiden presentar esta revisión como aprobación de una tienda transaccional en producción.

## Material para compartir

- Catálogos de ejemplo incorporados a `/catalogo`: [escritorio](previews/catalogos-ejemplo-desktop.png) y [móvil](previews/catalogos-ejemplo-mobile.png). Verificados 12 productos ficticios en seis categorías, con imágenes, precios DEMO y acceso al simulador, además del producto real en «Cruces». Los ejemplos se identifican y cuentan por separado del catálogo comercial.
- Compra demo con precios PEN ficticios, variantes y cantidades: [escritorio](previews/compra-demo-desktop.png) y [móvil](previews/compra-demo-mobile.png). Confirmación simulada: [escritorio](previews/compra-demo-confirmacion-desktop.png) y [móvil](previews/compra-demo-confirmacion-mobile.png). Validación de esta actualización: lint, TypeScript y build Next aprobados; 11 pruebas de contrato, 12 pruebas aisladas y 13 pruebas de navegación aprobadas (1 omitida en escritorio). La suite comprueba que la simulación no emite mutaciones a las API comerciales. Esto no acredita una pasarela ni una compra sandbox con Medusa.
- Catálogo con la sección «Cruces» y el único producto observado, «Cruz comunión», acompañado de una imagen ilustrativa DEMO en el preview local: [escritorio](previews/catalogo-cruces-desktop.png) y [móvil](previews/catalogo-cruces-mobile.png). La imagen no acredita el aspecto del producto real. El precio y las acciones se conservan desde Medusa; no se modificó el backend.
- Muestra local incorporada a «Explora nuestros artículos»: [escritorio](previews/demo-products-desktop.png) y [móvil a 320 px](previews/demo-products-mobile.png). Verificados los 12 ejemplos y todas sus imágenes; lint, TypeScript, build Next, 8 contratos, 8 pruebas aisladas y 13 pruebas de navegación aprobados (1 caso específico de móvil omitido en escritorio). La muestra requiere activación explícita y está bloqueada fuera de `APP_ENV=local`.
- [Inicio, escritorio](previews/review-home-desktop.png)
- [Inicio, móvil a 320 px](previews/review-home-mobile.png)
- [Catálogo, escritorio](previews/review-catalogo-desktop.png)
- [Catálogo, móvil a 320 px](previews/review-catalogo-mobile.png)
- [JSON de productos de ejemplo](demo/productos-religiosos.demo.json)
- [Catálogo visual de ejemplo para abrir sin servidor](demo/vista-previa.html)
- [Instrucciones y mensaje sugerido para el JSON](demo/README.md)

El JSON no se envió al cliente ni se cargó en Medusa. Por solicitud posterior, la home puede mostrarlo exclusivamente como muestra local con `APP_ENV=local` y `STOREFRONT_DEMO_HOME=true`; cada tarjeta enlaza a /demo/compra para una simulación en memoria del navegador, sin cobros, datos personales ni pedidos Medusa. La simulación admite variantes, cantidades, pago aprobado/rechazado y reinicio al recargar; no incluye envíos ni impuestos. Sigue siendo una propuesta de estructura para revisión, no un archivo de importación directa. Todos los productos son ficticios y están identificados con `[DEMO]`. Se incluyen seis ilustraciones originales generadas con la herramienta integrada imagegen, una por categoría, reutilizadas por los productos como referencia. No representan fotografías ni características exactas de artículos reales de GARPE. Los prompts y la procedencia están en [PROMPTS_IMAGENES.md](demo/PROMPTS_IMAGENES.md). El paquete `docs/demo/catalogo-religioso-demo.zip` reúne el JSON, las imágenes, las instrucciones y la vista previa para compartir.

Mensaje sugerido para las capturas:

> Compartimos una vista previa del diseño y la navegación de la tienda para recibir sus comentarios. El catálogo está en preparación. Los productos del archivo adjunto son ejemplos para definir categorías y variantes; las compras y los pagos todavía requieren validación antes del lanzamiento.
