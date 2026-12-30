# Sistema visual GARPE

Propuesta para revisión de GARPE, ajustada a los dos mockups adjuntos por el usuario. No representa un manual de marca existente ni una identidad aprobada. Los componentes y tokens serán reutilizables por cliente. Ver [referencias y adaptación de mockups](docs/MOCKUPS.md).

## Dirección

Una tienda cálida, serena y clara: espacio generoso, fondos marfil, borgoña para acciones y títulos, dorado discreto para detalles y fotografía de producto protagonista. Esta dirección sustituye la propuesta inicial de verde profundo a partir de los mockups recibidos. Evitar ornamentación que dificulte lectura o compra. El nombre «Artículos Religiosos GARPE» puede mostrarse como texto mientras se recibe el logotipo oficial; no diseñar un símbolo sustituto ni reconstruir el logo a partir de la captura. Los dos mockups muestran variantes de la marca: el archivo oficial y su composición final siguen pendientes.

## Tokens propuestos

| Token semántico | Valor inicial | Uso |
| --- | --- | --- |
| background | `#FBF7F1` | Fondo marfil cálido |
| surface | `#FFFFFF` | Tarjetas y formularios |
| foreground | `#30221E` | Texto principal cálido |
| muted-foreground | `#6C5D53` | Texto secundario sobre fondos claros |
| primary | `#780D25` | Borgoña: botones principales, enlaces, títulos y barra superior |
| primary-hover | `#5C0A1B` | Hover de acciones principales |
| primary-foreground | `#FFFFFF` | Texto sobre primary |
| accent | `#A8813A` | Detalles decorativos; evitar texto pequeño en blanco sobre este color |
| border | `#DCD7CA` | Separación de superficies |
| input-border | `#767B73` | Límite visible de campos |
| destructive | `#9F3030` | Error junto con texto/icono |
| success | `#28613E` | Confirmación junto con texto/icono |

Los valores son una aproximación de diseño inspirada en las imágenes, no colores oficiales extraídos de un manual GARPE. Los pares de color deben medirse en componentes terminados: mínimo 4.5:1 para texto normal y 3:1 para texto grande y elementos de interfaz cuando aplique. El borde decorativo no sustituye un límite de input accesible. Estado disabled y focus requieren tokens propios y revisión de contraste.

Definir variables CSS por tema y mapearlas a tokens shadcn/Tailwind. `src/config/brands/garpe.ts` contendrá nombre, origen canónico, locale, moneda, assets autorizados, contacto, navegación editorial y flags. La URL de backend, canal y región se suministran por despliegue. Inicialmente un cliente por despliegue; no inferir marca desde un Host sin validar.

## Tipografía y geometría

Candidatas: Source Serif 4 para títulos editoriales y Source Sans 3 para interfaz, sujetas a licencia y archivos aprobados. Empezar con una sola sans de sistema si no hay fuentes locales. Usar `next/font/local` cuando se incorporen WOFF2, `display: swap`, subsets necesarios y como máximo dos pesos por familia; no solicitar fuentes externas en runtime.

Base 16 px/1.5; títulos fluidos con límites: H1 32–48 px, H2 26–36 px, H3 20–24 px. Precios con cifras tabulares; texto legal legible sin reducirlo artificialmente. Formatear con `Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' })`; mantener PEN en datos y `pen` en parámetros Medusa.

Escala de espacio: 4, 8, 12, 16, 24, 32, 48, 64 px. Contenedor máximo 1280 px; gutters 16 móvil, 24 tableta y 32 escritorio. Radios 8 px en controles y 12 px en tarjetas; sombras suaves y pocas capas. Objetivo táctil 44 × 44 px. Breakpoints orientativos 640/768/1024/1280; validar desde 320 px. Grilla de dos columnas móvil cuando el contenido quepa, una a tamaños estrechos, tres en tableta y cuatro en escritorio.

## Composición de inicio

```text
Barra borgoña: mensajes y contacto comercial confirmados (opcional)
Header marfil: marca | navegación | buscar | mi cuenta | carrito
Banner panorámico: foto GARPE + título editorial + «Ver catálogo»
Franja de servicios confirmados (opcional)
Encabezado serif borgoña + detalle dorado discreto
Tarjetas de categorías confirmadas con foto y «Ver colección»
Selección editorial conectada a productos reales
Bloque institucional y ayuda con contenido aprobado
Footer: contacto, políticas, privacidad y reclamaciones
```

La primera referencia orienta la home: banner con contenido a la izquierda y fotografía a la derecha; la sección de categorías puede usar cinco tarjetas en escritorio si existen esas categorías en Medusa. En móvil, reorganizar header, texto e imagen sin comprimir la captura completa. El texto del banner se implementa en HTML, separado de la fotografía, para conservar accesibilidad y adaptación responsive.

Sin foto aprobada, el banner usa fondo de color y texto; no se reemplaza con fotografías inventadas ni con recortes de productos del mockup presentados como fotos reales. Banner estático inicial: las flechas y los indicadores de la referencia solo se incorporan cuando haya varias piezas aprobadas, con controles accesibles y sin reproducción automática. No publicar «envío gratis», «100% segura», cobertura nacional, medios de pago, garantías, valoraciones, años de experiencia o urgencia sin confirmación.

## Composición de categoría

La segunda referencia orienta la página de categoría, adaptada a Perú y PEN:

```text
Header compartido con la home
Banner de categoría con fotografía autorizada y título HTML
Breadcrumb
Sidebar de filtros | H1 + cantidad real | ordenar
                  | Grilla de productos reales
                  | Paginación enlazada
```

En escritorio, sidebar aproximada de 240–260 px y hasta cuatro columnas de productos cuando el ancho permita tarjetas legibles; reducir columnas antes de comprimir contenido. En móvil, título, cantidad, botones Filtrar/Ordenar y Sheet de filtros; grilla de una o dos columnas según espacio. La duplicación visual del nombre de categoría en banner y encabezado no crea dos H1.

Tarjetas con imagen protagonista, nombre, precio PEN y CTA borgoña. «Agregar al carrito» solo con variante inequívoca y disponible; si hay opciones por elegir, usar «Elegir opciones». No mostrar estrellas, cantidades de reseñas, «Más vendido», conteos de categorías o rangos de precios fijos provenientes de la referencia. Los filtros por material/devoción y el orden por ventas dependen de datos y soporte real del backend. Grilla inicial única; vista lista y favoritos se registran como posibles mejoras, fuera del alcance inicial hasta definir su comportamiento.

## Componentes y estados

| Componente | Reglas |
| --- | --- |
| Botón | Primary para la acción principal; secondary/outline para alternativas; loading mantiene ancho y evita doble envío |
| Tarjeta producto | Foto real 1:1 o 4:5 según material, nombre sin información perdida, precio real; sin reseñas ni descuentos ficticios |
| Galería | Espacio reservado, alt descriptivo factual, miniaturas con nombre accesible, zoom opcional bajo demanda |
| Selector de variante | Opciones con texto, seleccionada visible, combinación inexistente diferenciada de agotada; acción bloqueada sin selección válida |
| Filtros | Sidebar escritorio y Sheet móvil; aplicar/limpiar, conteo, chips removibles y estado en URL |
| Buscador | Label accesible, Enter funciona sin sugerencias; foco y resultados anunciados sin interrumpir |
| Carrito | Drawer opcional y página completa accesible; feedback solo tras mutación confirmada |
| Checkout | Un flujo lineal claro, resumen persistente en escritorio y accesible en móvil; total actualizado por backend |
| WhatsApp | Solo número comercial confirmado en formato internacional; no tapar CTA, teclado ni preferencias; enlace normal sin SDK |
| Formularios | Labels persistentes, autocomplete semántico, errores concretos junto al campo y resumen con foco |

Usar shadcn/ui solo para primitivas necesarias: Button, Input, Select, Sheet, Dialog, Checkbox, RadioGroup, Accordion, Skeleton y Breadcrumb, entre otras justificadas. Verificar accesibilidad también después de personalizarlas. El código de componentes se mantiene en el proyecto; registrar versión del generador y dependencias al aprobar instalación.

Todos los módulos contemplan carga, vacío, éxito, error y reintento. Si Medusa no responde: «No pudimos cargar el catálogo. Intenta nuevamente»; sin precios de relleno. Si no hay foto: marcador tipográfico «Imagen no disponible». Si cambia precio o stock en checkout, mostrar el cambio y pedir revisar antes de continuar.

Transiciones de 120–180 ms, desactivables con `prefers-reduced-motion`. Diálogos con foco inicial, cierre por teclado y retorno al disparador. El header sticky y la barra de compra no deben ocultar contenido ni foco. No crear animaciones pesadas para transmitir espiritualidad.

## Imágenes

Origen GCS y distribución Cloudflare, host pendiente de GARPE. Registrar autoría/permiso, dimensiones, alt y focal point. Restringir `remotePatterns` a HTTPS, host y path reales; no permitir cualquier bucket o URL introducida por usuarios. `sizes` según grilla, dimensiones reservadas y carga lazy salvo LCP. WebP/AVIF mediante binding IMAGES o loader Cloudflare validado; Cloudflare CDN por sí solo no convierte imágenes. No instalar Sharp como servicio runtime en Workers. Referencia: [optimización de imágenes OpenNext](https://opennext.js.org/cloudflare/howtos/image).
