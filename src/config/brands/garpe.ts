export type AuthorizedImage = {
  src: string;
  alt: string;
  width: number;
  height: number;
};

export type NavigationItem = {
  label: string;
  href: string;
};

export type BrandIconName =
  | "shield"
  | "truck"
  | "award"
  | "card"
  | "headset"
  | "sparkles"
  | "book"
  | "heart-hand"
  | "cross"
  | "medal"
  | "rosary"
  | "statue";

export type Highlight = {
  id: string;
  icon: BrandIconName;
  title: string;
  text: string;
  /**
   * Mensaje comercial (envíos, pagos, garantías...). Solo se publica con
   * `enabled: true` tras confirmación expresa del comercio.
   */
  commercial: boolean;
  enabled: boolean;
  /** Mostrar también en la barra superior, opcionalmente con otro texto. */
  topbar?: boolean;
  topbarLabel?: string;
};

export type CategoryVisual = {
  image: AuthorizedImage | null;
  icon: BrandIconName;
};

export type BrandConfig = {
  id: string;
  name: string;
  shortName: string;
  caption: string;
  tagline: string;
  locationLabel: string;
  canonicalOrigin: string;
  locale: string;
  openGraphLocale: string;
  currency: string;
  currencySymbol: string;
  country: string;
  countryName: string;
  timeZone: string;
  description: string;
  /** Navegación principal de escritorio (las categorías se insertan tras el primer elemento). */
  navigation: readonly NavigationItem[];
  mobileNavigation: readonly NavigationItem[];
  hero: {
    eyebrow: string;
    titleLine1: string;
    titleLine2: string;
    description: string;
    cta: string;
    image: AuthorizedImage | null;
  };
  catalogBanner: {
    left: AuthorizedImage | null;
    right: AuthorizedImage | null;
  };
  footerImage: AuthorizedImage | null;
  highlights: readonly Highlight[];
  categoryVisuals: Readonly<Record<string, CategoryVisual>>;
  defaultCategoryIcon: BrandIconName;
  catalogFeaturedCategoryHandle?: string;
  catalogFeaturedDemoImage?: AuthorizedImage;
};

/*
 * Fotografías provisionales: recortes de los mockups GARPE, declarados por el
 * usuario el 29/12/2026 como propios y autorizados para uso provisional.
 * Se regeneran con scripts/extract-mockup-assets.ps1 y deben reemplazarse por
 * originales en alta resolución cuando GARPE los entregue.
 */
const img = (file: string, alt: string, width: number, height: number): AuthorizedImage => ({
  src: `/brand/garpe/${file}`,
  alt,
  width,
  height,
});

const categoryImages = {
  rosarios: img("categoria-rosarios.jpg", "Rosario de cuentas granate con crucifijo metálico", 253, 126),
  medallas: img("categoria-medallas.jpg", "Medallas religiosas ovaladas de la Virgen y de San José", 247, 126),
  cruces: img("categoria-cruces.jpg", "Crucifijo metálico y crucifijo de madera con Cristo dorado", 247, 126),
  imagenes: img("categoria-imagenes.jpg", "Imágenes del Sagrado Corazón de Jesús y de la Virgen María", 250, 126),
  devocionales: img("categoria-devocionales.jpg", "Vela de la Divina Misericordia, escapulario y libro de oraciones", 253, 126),
};

export const garpeBrand: BrandConfig = {
  id: "garpe",
  name: "Artículos Religiosos GARPE",
  shortName: "Garpe",
  caption: "Artículos Religiosos",
  tagline: "Fe, tradición y devoción",
  locationLabel: "Perú · Precios en soles",
  canonicalOrigin: "https://articulosreligiososgarpe.com",
  locale: "es-PE",
  openGraphLocale: "es_PE",
  currency: "PEN",
  currencySymbol: "S/",
  country: "pe",
  countryName: "Perú",
  timeZone: "America/Lima",
  description:
    "Descubre artículos religiosos para acompañar tu fe. Explora el catálogo de Artículos Religiosos GARPE en Perú.",
  navigation: [
    { label: "Inicio", href: "/" },
    { label: "Novedades", href: "/catalogo" },
    { label: "Nosotros", href: "/nosotros" },
    { label: "Contacto", href: "/contacto" },
  ],
  mobileNavigation: [
    { label: "Inicio", href: "/" },
    { label: "Catálogo", href: "/catalogo" },
    { label: "Nosotros", href: "/nosotros" },
    { label: "Contacto", href: "/contacto" },
  ],
  hero: {
    eyebrow: "Artículos Religiosos GARPE",
    titleLine1: "Artículos Católicos",
    titleLine2: "para tu Fe",
    description: "Rosarios, medallas, cruces, imágenes y mucho más para tu vida espiritual.",
    cta: "Ver catálogo",
    image: img(
      "hero-devocional.jpg",
      "Biblia, rosario granate, crucifijo de madera, medalla, imagen de la Virgen y vela decorada",
      920,
      283,
    ),
  },
  catalogBanner: {
    left: img("banner-virgen.jpg", "", 510, 186),
    right: img("banner-rosario.jpg", "", 705, 186),
  },
  // Imagen decorativa de fondo del footer (se puede reemplazar por fotografía de santo en 1080 px).
  footerImage: img("banner-virgen.jpg", "", 510, 186),
  highlights: [
    { id: "secure", icon: "shield", title: "Compra segura", text: "Tus datos protegidos", commercial: true, enabled: false, topbar: true, topbarLabel: "Compra segura" },
    { id: "shipping", icon: "truck", title: "Envíos a todo el Perú", text: "Rápido y seguro", commercial: true, enabled: false, topbar: true },
    { id: "quality", icon: "award", title: "Calidad garantizada", text: "Productos originales", commercial: true, enabled: false },
    { id: "payments", icon: "card", title: "Pagos confiables", text: "Yape, Plin, tarjetas y más", commercial: true, enabled: false, topbar: true },
    { id: "support", icon: "headset", title: "Atención personalizada", text: "Te asesoramos con gusto", commercial: true, enabled: false },
    { id: "meaning", icon: "sparkles", title: "Detalles con significado", text: "Para acompañar momentos especiales", commercial: false, enabled: true },
    { id: "faith", icon: "book", title: "Un espacio para tu fe", text: "Explora con calma, elige con sentido", commercial: false, enabled: true },
    { id: "talk", icon: "heart-hand", title: "Conversemos", text: "Estamos a un mensaje de distancia", commercial: false, enabled: true },
  ],
  categoryVisuals: {
    rosarios: { image: categoryImages.rosarios, icon: "rosary" },
    medallas: { image: categoryImages.medallas, icon: "medal" },
    cruces: { image: categoryImages.cruces, icon: "cross" },
    "imagenes-y-estatuas": { image: categoryImages.imagenes, icon: "statue" },
    imagenes: { image: categoryImages.imagenes, icon: "statue" },
    "articulos-devocionales": { image: categoryImages.devocionales, icon: "book" },
    devocionales: { image: categoryImages.devocionales, icon: "book" },
  },
  defaultCategoryIcon: "cross",
  catalogFeaturedCategoryHandle: "cruces",
  catalogFeaturedDemoImage: {
    src: "/demo/religiosos/cruces.png",
    alt: "Ilustración DEMO de cruces; no es una fotografía del producto.",
    width: 1254,
    height: 1254,
  },
};
