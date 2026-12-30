# Catálogo para revisión del cliente

Archivo de datos: [productos-religiosos.demo.json](productos-religiosos.demo.json). Vista visual para el cliente: [vista-previa.html](vista-previa.html). Compartir el paquete `catalogo-religioso-demo.zip`, que incluye los archivos y la carpeta `imagenes/`.

Contiene **12 productos ficticios, 6 categorías y 19 variantes**. Sirve para revisar nombres, organización y opciones de producto. Está aislado en documentación: la aplicación no lo carga y no modifica Medusa.

Los nombres incluyen `[DEMO]`, los productos tienen estado `draft` y el documento declara `production_import_allowed: false`. Estas marcas son informativas, no controles de un importador. No ejecutar una importación automática de este archivo.

Incluye **6 ilustraciones de categoría generadas con IA**, una por categoría, reutilizadas como referencia en los 12 productos. Cada archivo muestra la marca `DEMO`. Son representaciones ilustrativas; no son fotografías reales de GARPE ni corresponden exactamente a cada producto, material o variante. El JSON lo declara en cada imagen mediante `role: category_reference`, `ai_generated: true` y `represents_actual_product: false`. Los prompts utilizados están en [PROMPTS_IMAGENES.md](PROMPTS_IMAGENES.md).

Las rutas de las imágenes son relativas al JSON. Para compartirlo sin perderlas, enviar el ZIP completo. Después de extraerlo, abrir `vista-previa.html` en el navegador; funciona sin servidor, sin conexión externa y sin ejecutar JavaScript.

No incluye precios, promociones, stock ni promesas de entrega. Los campos `prices` están vacíos a propósito. Los IDs `demo_*` y SKU `DEMO-*` son referencias de ejemplo. El formato es propio para revisión, no un contrato Admin API de Medusa.

## Mensaje sugerido para acompañar el archivo

> Compartimos una propuesta de organización del catálogo con productos e ilustraciones de ejemplo. Las imágenes fueron generadas con IA como referencias de categoría; los nombres, materiales, medidas y variantes son ficticios. Por favor confirmen las categorías y envíen el listado real con fotografías autorizadas, descripciones, variantes y precios. Este documento no representa productos disponibles para compra.

## Antes de convertirlo en catálogo real

1. Confirmar con GARPE categorías, productos, materiales, medidas y variantes.
2. Recibir imágenes autorizadas y datos comerciales reales.
3. Crear categorías en el entorno Medusa autorizado y mapear sus IDs reales.
4. Transformar únicamente los productos aprobados al contrato de la versión instalada de Medusa, manteniendo borradores hasta revisar precios PEN, canal de ventas, impuestos e inventario.
5. Probar en staging antes de publicar. El storefront debe seguir leyendo los datos desde Medusa.
