# Mockups GARPE — referencias de diseño

Se recibieron dos imágenes adjuntas del usuario después de la primera entrega documental. Orientan el diseño; sus textos y cifras no sustituyen los requisitos del proyecto ni confirman datos comerciales. Las copias locales conservan las imágenes completas, sin modificaciones.

## Referencias recibidas

| Referencia | Archivo original | Aplicación |
| --- | --- | --- |
| [Inicio](mockups/garpe-home-reference.jpeg) | `WhatsApp Image 2026-12-23 at 7.47.50 PM (3).jpeg` | Dirección principal para home, header, banner, franja de servicios y categorías |
| [Categoría](mockups/garpe-category-reference.jpeg) | `WhatsApp Image 2026-12-23 at 7.47.50 PM (2).jpeg` | Estructura de catálogo: banner, breadcrumb, sidebar, ordenamiento y grilla |

## Decisiones incorporadas

- Paleta borgoña, marfil y dorado; títulos serif y controles de interfaz sobrios. Los hexadecimales propuestos están en [DESIGN_SYSTEM.md](../DESIGN_SYSTEM.md), sujetos a revisión.
- Home con banner panorámico y tarjetas fotográficas de categorías. Decoración dorada discreta, sin convertir símbolos ornamentales en un nuevo logotipo.
- Categoría con grilla de productos y filtros laterales en escritorio; controles y filtros en panel móvil.
- Fotografías y texto del banner separados: el contenido no queda incrustado en una imagen de toda la pantalla.
- Header, componentes y configuración de marca compartidos entre ambas páginas.

## Adaptaciones para GARPE Perú

| Elemento observado | Tratamiento del storefront |
| --- | --- |
| Europa, España, bandera y precios en euros del segundo mockup | Mantener mercado Perú, español `es-PE` y PEN. No convertir importes de ejemplo a soles |
| Número WhatsApp del primer mockup | No incorporarlo a `.env.example` ni publicarlo hasta confirmar el contacto comercial |
| Carrito con importe/cantidad y favoritos con contador | Mostrar estado real; ningún contador o total fijo de la imagen |
| Nombres, fotos y precios de productos | Obtener catálogo y fotografías reales autorizadas de GARPE; el mockup no acredita existencias ni precios |
| Estrellas, reseñas, «Más vendido», «Nuevo» | Omitir hasta contar con datos verificables y reglas definidas |
| Conteos de resultados, facetas y rango de precio | Obtener del backend/índice y del contexto PEN; no copiar cifras de la referencia |
| Envíos nacionales, calidad garantizada y compra «100% segura» | Mensajes pendientes de validación comercial; no publicarlos automáticamente |
| Yape, Plin y tarjetas | Mostrar únicamente proveedores/métodos habilitados y probados en checkout |
| Dos variantes del logo | Esperar logo oficial en archivo independiente; no calcar ni extraer un logo de baja resolución |
| Flechas e indicadores de banner | Banner estático inicialmente; habilitar navegación si existen varias piezas aprobadas |
| Corazones/favoritos y vista lista | Mejoras opcionales; requieren definir persistencia, accesibilidad y alcance antes de implementación |

Las categorías visibles en la primera imagen son candidatas de navegación, no una taxonomía ya confirmada. Los grupos material/devoción del segundo mockup se implementan solo si existen atributos consultables. No se agregan filtros que no afecten resultados.

## Adaptación móvil y criterios de revisión

Las referencias muestran escritorio; falta una composición móvil aprobada. La implementación deberá proponer header con menú, marca y carrito, búsqueda en fila propia, banner con texto legible y fotografía recortada según su focal point, categorías en grilla y filtros en Sheet. Evitar desplazamiento horizontal a 320 px y mantener controles táctiles de al menos 44 × 44 px como objetivo.

Validar foco, teclado, contraste, orden de lectura, nombres accesibles de iconos, apertura/cierre de paneles y textos completos de producto. Reservar espacio para imágenes, cargar primero solo el recurso LCP y diferir imágenes inferiores. Ajustar layout antes que reproducir cada píxel de una referencia que no cabe en móvil.

Pendientes: archivo oficial del logo elegido, fotos de producto/banner originales con autorización, catálogo y taxonomía Medusa, contacto real, mensajes comerciales y métodos de pago confirmados. Estas imágenes no autorizan instalar dependencias ni desplegar; continúa vigente la aprobación pendiente de la base técnica.
