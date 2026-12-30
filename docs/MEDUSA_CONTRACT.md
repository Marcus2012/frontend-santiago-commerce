# Contrato de integración con Medusa

Estado: contrato propuesto para Medusa v2, pendiente de validar contra la versión/OpenAPI del backend GARPE. No hay acceso al backend, key ni proveedor de pago; los endpoints no se han probado. Base sin sufijo `/store`, key publicable en `x-publishable-api-key`; el SDK encapsula transporte compatible. Fuente general: [Store API v2](https://docs.medusajs.com/api/store).

## Propiedad de los datos

Medusa define productos publicados, variantes, categorías, regiones, canal, precio calculado, impuestos, promociones, stock, envío, sesiones de pago y pedido. El storefront presenta y solicita operaciones. La publishable key debe estar asociada solo al canal autorizado. Ningún endpoint Admin ni acceso PostgreSQL.

El contrato mínimo del backend entrega: versión exacta, OpenAPI correspondiente, URL local/staging/producción, origen CORS si se habilita navegador, canal, key publicable, región Perú/PEN, proveedores de envío/pago y comportamiento de autorización/errores. Probar backend TLS público accesible desde Workers.

## Contexto, modelos y moneda

Toda lectura de precio usa `region_id` real y moneda PEN; parámetros monetarios Medusa en minúsculas `pen`. Cliente autenticado o grupos con precios personalizados se leen sin caché compartida. La selección pública no envía un customer_id arbitrario desde el navegador para obtener condiciones privadas.

| Modelo de vista | Campos mínimos de origen | Invariantes |
| --- | --- | --- |
| Producto | `id`, `handle`, `title`, `description`, `thumbnail`, `images`, `options`, `variants`, categorías/colecciones solicitadas | Publicado en canal; no completar datos comerciales ausentes |
| Variante | `id`, `title`, opciones, `sku` cuando existe, `calculated_price`, flags de inventario/backorder y datos autorizados | Selección por IDs reales; una combinación válida antes de agregar |
| Precio | `calculated_amount`, `original_amount` cuando exista, `currency_code` y flags/impuestos disponibles | Precio calculado por backend; original solo para descuento real y visible |
| Listado | productos, `count`, `limit`, `offset` | Paginación y orden global coherentes; no deducir total por longitud de página |
| Carrito | `id`, `region_id`, `currency_code`, items, direcciones, envío, promociones, subtotales/impuestos/totales y payment collection | Totales devueltos por Medusa; no reconstruirlos para cobrar |
| Pedido | `id`, referencia visible, items/totales, estado pago, fulfillment y tracking permitido | Acceso del titular; ocultar datos ajenos y secretos de proveedor |

En Medusa v2 los importes se tratan según la unidad monetaria del contrato v2, sin dividir automáticamente entre 100 como en integraciones v1. Confirmar con un producto y carrito de prueba del backend, incluyendo impuestos y redondeos, antes de renderizar precios. Mantener la precisión recibida y usar `Intl.NumberFormat` solo para presentación; no aplicar aritmética flotante para calcular importes cobrables. Referencia: [precios en Medusa](https://docs.medusajs.com/resources/commerce-modules/pricing/price-rules).

Solicitar campos explícitos y expansiones soportadas; no asumir que `calculated_price` o inventario llegan por defecto. Adaptar mapeos al OpenAPI fijado; datos opcionales ausentes se muestran como ausentes.

## Lecturas públicas previstas

| Operación | Método y endpoint | Consulta/resultado esperado |
| --- | --- | --- |
| Resolver región | `GET /store/regions` | Elegir ID configurado, comprobar `pe` y `pen`; no primera región arbitraria |
| Categorías | `GET /store/product-categories` | Árbol publicado; handle/ID y paginación según versión |
| Colecciones | `GET /store/collections` | Selecciones editoriales reales, no rankings inventados |
| Catálogo/búsqueda | `GET /store/products` | `region_id`, `limit`, `offset`, `q`, filtros soportados y `order` permitido |
| Producto por handle | `GET /store/products?handle=…` | Cardinalidad esperada de uno; 404 si vacío; incluir variantes/precios |
| Producto por ID | `GET /store/products/{id}` | Producto accesible al canal con contexto región |
| Relacionados | `GET /store/products` | Categoría/colección real, excluir producto actual, limitar resultado |

Referencias: [catálogo storefront](https://docs.medusajs.com/resources/storefront-development/products/list) y [referencia de productos](https://docs.medusajs.com/api/store/products).

Página pública inicial de 24 items; offset = (página − 1) × límite con máximos validados. `q` con longitud acotada. Filtros por material/tamaño/precio y orden por precio solo si API/servicio backend lo soporta globalmente con región; no fingir facetas, buscar en todo el inventario desde cliente ni ordenar una página aislada. Si hace falta búsqueda avanzada, documentar extensión backend o índice público seguro; FastAPI no se agrega por defecto.

La guía vigente recomienda el adaptador InstantSearch de Medusa desde v2.21.1 cuando el backend tiene Search Module configurado. Confirmar esa capacidad con GARPE: usarla para facetas y orden avanzado si está disponible, previa revisión de dependencia/Workers; conservar List Products para la base soportada cuando no lo esté. No instalar un buscador externo ni asumir Search Module habilitado. Referencia: [guía vigente de listado y búsqueda](https://docs.medusajs.com/resources/storefront-development/products/list).

## Carrito y checkout previstos

| Paso | Método y endpoint v2 a validar | Entrada mínima |
| --- | --- | --- |
| Crear carrito | `POST /store/carts` | `region_id`, canal acordado cuando aplique |
| Recuperar | `GET /store/carts/{id}` | ID obtenido de cookie privada |
| Agregar | `POST /store/carts/{id}/line-items` | `variant_id`, cantidad entera positiva |
| Actualizar línea | `POST /store/carts/{id}/line-items/{line_id}` | Cantidad validada |
| Eliminar línea | `DELETE /store/carts/{id}/line-items/{line_id}` | ID perteneciente al carrito |
| Datos y descuentos | `POST /store/carts/{id}` | Email, direcciones y `promo_codes` según esquema real |
| Opciones de envío | `GET /store/shipping-options?cart_id=…` | Carrito con dirección y contexto |
| Seleccionar envío | `POST /store/carts/{id}/shipping-methods` | `option_id` y datos requeridos por proveedor |
| Proveedores pago | `GET /store/payment-providers?region_id=…` | Región activa |
| Payment collection | `POST /store/payment-collections` | `cart_id`, si no existe colección utilizable |
| Sesión de pago | `POST /store/payment-collections/{id}/payment-sessions` | `provider_id`, datos públicos necesarios |
| Completar | `POST /store/carts/{id}/complete` | Carrito válido tras flujo proveedor |

Referencias: [carritos](https://docs.medusajs.com/api/store/carts), [payment collections](https://docs.medusajs.com/api/store/payment-collections) y [checkout storefront](https://docs.medusajs.com/resources/storefront-development/checkout).

Flujo invitado: crear carrito al primer agregado, persistir ID en cookie HttpOnly, recopilar email/dirección, cotizar envío, aplicar promociones mediante Medusa, iniciar pago y completar. Registro no obligatorio. Campos de dirección Perú se mapean a esquema soportado; distrito/provincia/ubigeo y requisitos de comprobantes deben acordarse con backend y transportista. No inferir soporte nacional de envíos.

Tarjetas solo en interfaz alojada/tokenizada del proveedor; no atraviesan handlers Next. Credenciales secretas, callbacks de pago y conciliación en Medusa/proveedor. El usuario puede volver con pago pendiente: consultar estado autorizado, sin asumir éxito por query string. El resultado de `complete` debe discriminar pedido o carrito/error conforme a versión; recuperar tras timeout antes de repetir. Deshabilitar doble envío; idempotencia solo mediante garantías verificadas del backend, sin inventar headers soportados. Webhooks del proveedor se procesan en backend.

## Autenticación y clientes

Operaciones propuestas: registro `POST /auth/customer/emailpass/register`, login `POST /auth/customer/emailpass`, creación de cliente `POST /store/customers`, perfil `GET/POST /store/customers/me`, direcciones bajo `/store/customers/me/addresses`. Validar registro de identidad → creación de cliente → renovación de sesión con la versión real. Logout limpia cookies y estado privado; invalidación backend según soporte. Recuperación/restablecimiento usa el flujo oficial y email transaccional del backend, con respuesta que no permita enumerar cuentas.

El servidor Next maneja Bearer por solicitud desde cookie HttpOnly; SDK configurado sin localStorage. Las rutas `/auth` son Auth API, no un `/store/auth` inventado. Referencias: [login storefront](https://docs.medusajs.com/resources/storefront-development/customers/login) y [configuración SDK](https://docs.medusajs.com/resources/js-sdk).

Pedidos de cliente: `GET /store/orders` y `GET /store/orders/{id}` con autorización real y alcance del titular según versión. No confiar en ID para autorización. Confirmar en contrato pruebas de acceso ajeno. El seguimiento usa estados/fulfillments/etiquetas autorizadas y tracking del transportista cuando exista; no se inventa una ruta estándar `/store/tracking`. Invitados requieren mecanismo seguro acordado (enlace firmado con caducidad u otro flujo backend); email + número de pedido no bastan como diseño por defecto. Las transferencias de pedidos usan el flujo oficial si se habilita.

## Errores, privacidad e invalidación

Mapear errores estables a mensajes de usuario: entrada inválida, sesión expirada, no encontrado, stock insuficiente, cambio de precio/envío, proveedor pendiente, límite de solicitudes y servicio no disponible. Conservar referencia técnica saneada sin cuerpos sensibles. Reintentar GET transitorios con límites/backoff; no reintentar mutaciones de pago/completado ciegamente.

Caché pública solo sin sesión y con clave completa de marca/canal/región/moneda/query. `no-store` para toda operación privada, incluyendo SDK y respuestas de handlers. Probar dos clientes simultáneos. Para invalidación, backend emite evento a `/api/revalidate` con secreto/firma acordado, timestamp y protección contra replay; frontend valida payload, permite etiquetas específicas y limita frecuencia. El webhook no contiene claves administrativas. TTL público respalda eventos perdidos.

## Pruebas de aceptación del contrato

1. Key/canal no muestran productos ajenos; región Perú retorna PEN y precio contextual correcto.
2. Listado paginado conserva count, orden y filtros; variante seleccionada y stock se validan al agregar.
3. Carrito invitado persistente, descuentos/totales emitidos por Medusa y checkout sandbox sin registrar información de pago.
4. Registro/login/recuperación funcionan en Workers; no hay token global compartido ni datos de otro usuario.
5. Pago rechazado/pendiente, stock cambiante, timeout y doble clic no producen confirmación falsa ni compra duplicada en el flujo probado.
6. Historial/detalle exigen titular; acceso invitado y seguimiento no permiten enumeración.
7. SDK y fetch equivalentes para operaciones implementadas; metadatos y schema usan los mismos datos visibles.

FastAPI solo se considera para un caso concreto, como integración logística existente sin equivalente Medusa, con contrato, autenticación y alcance propios. No realiza recálculo de precios, duplicación de pedidos ni acceso directo a tablas desde el storefront.
