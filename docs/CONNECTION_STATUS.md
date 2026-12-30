# Verificación de conexión Medusa GARPE

Fecha: 29/12/2026. Comprobación desde el entorno local con Node incorporado, sin instalar dependencias. Solo solicitudes GET y OPTIONS; no se modificó configuración ni contenido del backend.

## Configuración local

El usuario proporcionó URL y key publicable en `.env.example`. Se conservaron íntegramente sus valores en `.env.local`, excluido por `.gitignore`, y se restauraron valores de plantilla en `.env.example`. Ninguna clave se imprime en este informe. El storefront todavía no está implementado.

Backend verificado: `https://commerce.articulosreligiososgarpe.com`. El panel `/app` no se usa como API. La versión exacta instalada de Medusa sigue pendiente: no se deduce de la interfaz administrativa ni de la versión actual de su documentación.

## Evidencias de lectura

| Comprobación | Resultado observado |
| --- | --- |
| `GET /store/regions?limit=100` con key publicable | HTTP 200 JSON; `regions: []` |
| `GET /store/products?limit=1&fields=id,title,handle,status` con key publicable | HTTP 200 JSON; `count: 0`, lista vacía |
| `GET /store/product-categories?limit=1` con key publicable | HTTP 200 JSON; `count: 1`, categoría «Cruces», handle `cruces` |
| `GET /store/products?limit=1` sin key | HTTP 400; contrasta con aceptación de solicitudes con key |
| Preflight productos desde `https://articulosreligiososgarpe.com` | HTTP 204, origen permitido exacto, header `x-publishable-api-key` permitido |
| Preflight productos desde `http://localhost:3000` | HTTP 204, pero sin `Access-Control-Allow-Origin`: navegador local no autorizado por CORS |

La aceptación de la key y estas lecturas confirma acceso básico a Store API; no confirma checkout, autenticación de clientes ni compatibilidad del SDK. El listado vacío representa productos accesibles con esta key/canal y consulta, no una auditoría de todos los productos administrativos. Las categorías no prueban la asociación de productos al canal.

No se encontró ninguna región en esta respuesta; no se inventó un `MEDUSA_REGION_ID`. Tampoco se dedujo un canal desde el contenido opaco de la key ni se consultó Admin API para obtenerlo.

## Pendientes para continuar

1. En Medusa, configurar una región que incluya Perú (`pe`) con moneda PEN (`pen`), impuestos y proveedores correspondientes. Después consultar Store API y registrar su ID real en `.env.local`.
2. Publicar al menos un producto real con variante, precio PEN y disponibilidad; asociarlo al canal de ventas de la key publicable y, si corresponde, a «Cruces». Si ya existe, revisar su publicación/asociación al canal.
3. Confirmar versión exacta de `@medusajs/medusa` instalada en el backend y el canal asociado a la key. El canal explícito sigue pendiente para la configuración propuesta.
4. Si habrá acceso directo desde navegador local, añadir exactamente `http://localhost:3000` a la configuración Store CORS del backend y repetir preflight. Las lecturas servidor-a-servidor de Next no están sujetas a CORS del navegador, por lo que esta observación no impide empezar esa integración. Auth CORS se verificará al implementar autenticación si su flujo lo requiere.
5. Configurar envío y proveedor de pago sandbox para la prueba posterior de checkout. No crear carritos ni iniciar pagos como parte de esta comprobación de lectura.

La autorización para instalar dependencias continúa pendiente. Estas comprobaciones no equivalen a un build Next/OpenNext o una prueba de Workers.
