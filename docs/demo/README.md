# Catálogo para revisión del cliente

Archivo de datos: [productos-religiosos.demo.json](productos-religiosos.demo.json). Vista visual para el cliente: [vista-previa.html](vista-previa.html). Compartir el paquete `catalogo-religioso-demo.zip`, que incluye los archivos y la carpeta `imagenes/`.

Contiene **12 productos ficticios, 6 categorías y 19 variantes con precios DEMO en soles**. Sirve para revisar nombres, organización, variantes y una compra simulada. No modifica Medusa. El JSON alimenta una muestra opcional en «Explora nuestros artículos» cuando se activa `STOREFRONT_DEMO_HOME=true` junto con `APP_ENV=local`. Cada tarjeta enlaza a `/demo/compra?producto=<id-demo>`. En producción se ignora esa opción y la ruta de simulación devuelve 404. Las imágenes de la muestra local están en `public/demo/religiosos/`; el paquete para enviar conserva sus propias copias en `imagenes/`.

Los nombres incluyen `[DEMO]`, los productos tienen estado `draft` y el documento declara `production_import_allowed: false`. Estas marcas son informativas, no controles de un importador. No ejecutar una importación automática de este archivo.

En `/catalogo`, activar además `STOREFRONT_DEMO_CATALOG=true` muestra la sección **Catálogos de ejemplo**, debajo del catálogo real: seis categorías con navegación por anclas, doce productos, imágenes, precios DEMO y enlaces al simulador. Los ejemplos aparecen en la primera página del catálogo general y se ocultan al buscar o filtrar por categoría/colección. Los conteos, filtros y orden del comercio siguen correspondiendo únicamente a Medusa; los ejemplos tienen su propio conteo e identificación. Ambos indicadores de demo se ignoran fuera de `APP_ENV=local`.

Incluye **6 ilustraciones de categoría generadas con IA**, una por categoría, reutilizadas como referencia en los 12 productos. Cada archivo muestra la marca `DEMO`. Son representaciones ilustrativas; no son fotografías reales de GARPE ni corresponden exactamente a cada producto, material o variante. El JSON lo declara en cada imagen mediante `role: category_reference`, `ai_generated: true` y `represents_actual_product: false`. Los prompts utilizados están en [PROMPTS_IMAGENES.md](PROMPTS_IMAGENES.md).

Las rutas de las imágenes son relativas al JSON. Para compartirlo sin perderlas, enviar el ZIP completo. Después de extraerlo, abrir `vista-previa.html` en el navegador; funciona sin servidor, sin conexión externa y sin ejecutar JavaScript.

Los campos `variants[].prices[]` incluyen `currency_code: pen`, `amount` en unidades de soles (por ejemplo, `25` significa S/ 25.00) y `demo_only: true`. Son importes inventados exclusivamente para esta prueba; no son precios aprobados por GARPE. No incluye promociones, stock ni promesas de entrega. Los IDs `demo_*` y SKU `DEMO-*` son referencias de ejemplo. El formato es propio para revisión, no un contrato Admin API de Medusa.

## Probar una compra demo

1. Ejecutar el frontend con `APP_ENV=local` y `STOREFRONT_DEMO_HOME=true`.
2. En la home, pulsar **Probar compra demo**, o abrir `http://localhost:3000/demo/compra`.
3. Elegir producto y variante, agregar al carrito demo y ajustar cantidades (1–10 por variante). Se pueden combinar distintos artículos.
4. Elegir un resultado de pago **Aprobado** o **Rechazado** y pulsar **Confirmar compra demo**. Un rechazo conserva el carrito para reintentar; una aprobación muestra el resumen simulado.

La simulación vive únicamente en la memoria de esa pestaña y se reinicia al recargar. No cobra, no crea pedidos ni modifica carritos reales, no solicita datos personales y no simula envíos ni impuestos. Sus cálculos usan solo los precios ficticios del JSON; las operaciones comerciales reales siguen dependiendo de Medusa. El ZIP incluye la vista estática con precios, pero para usar el simulador hace falta ejecutar la aplicación local. No contiene una pasarela ni acredita una compra sandbox con Medusa.

## Mensaje sugerido para acompañar el archivo

> Compartimos una propuesta de catálogo con productos, imágenes y precios de ejemplo. Las imágenes fueron generadas con IA como referencias de categoría; los nombres, materiales, medidas, variantes y precios son ficticios. La aplicación local permite simular una compra sin cobros ni pedidos reales. Por favor confirmen las categorías y envíen el listado comercial aprobado con fotografías autorizadas, descripciones, variantes y precios.

## Antes de convertirlo en catálogo real

1. Confirmar con GARPE categorías, productos, materiales, medidas y variantes.
2. Recibir imágenes autorizadas y datos comerciales reales.
3. Crear categorías en el entorno Medusa autorizado y mapear sus IDs reales.
4. Transformar únicamente los productos aprobados al contrato de la versión instalada de Medusa, manteniendo borradores hasta revisar precios PEN, canal de ventas, impuestos e inventario.
5. Probar en staging antes de publicar. El storefront debe seguir leyendo los datos desde Medusa.
