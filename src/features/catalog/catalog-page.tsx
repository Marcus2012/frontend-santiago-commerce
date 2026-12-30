import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ChevronRight, Home, SlidersHorizontal, X } from "lucide-react";
import { isAllowedImageSrc } from "@/config/env.public";
import { getStoreOrigin } from "@/config/env.server";
import { storefront } from "@/config/storefront";
import { isLocalDemoEnabled } from "@/config/demo";
import { CatalogDemoProducts } from "@/features/demo/catalog-demo-products";
import {
  getCategories,
  getCollections,
  getProducts,
} from "@/lib/medusa/catalog";
import { buildBreadcrumbJsonLd, serializeJsonLd } from "@/lib/seo/json-ld";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/commerce/empty-state";
import { MobileFilters } from "@/components/commerce/mobile-filters";
import { ProductCard } from "@/components/product/product-card";
import { SearchForm } from "@/components/layout/search-form";
import type { Category, Collection } from "@/types/commerce";

export type SearchParams = Record<string, string | string[] | undefined>;

export function param(params: SearchParams, key: string) {
  const value = params[key];
  return typeof value === "string" ? value : "";
}

export function pageNumber(params: SearchParams) {
  const raw = param(params, "page");
  if (!raw) return 1;
  if (!/^[1-9]\d{0,3}$/.test(raw)) return null;
  return Number(raw);
}

export function hasCatalogFilters(
  params: SearchParams,
  options: { fixedCategory?: boolean } = {},
): boolean {
  return Boolean(
    param(params, "q") ||
      (!options.fixedCategory && param(params, "categoria")) ||
      param(params, "coleccion") ||
      param(params, "orden"),
  );
}

function buildCatalogUrl(
  basePath: string,
  state: {
    query?: string;
    category?: string;
    collection?: string;
    order?: "created_at" | "-created_at";
    page?: number;
  },
): string {
  const p = new URLSearchParams();
  if (state.query) p.set("q", state.query);
  if (state.category) p.set("categoria", state.category);
  if (state.collection) p.set("coleccion", state.collection);
  if (state.order === "created_at") p.set("orden", "antiguos");
  if (state.page && state.page > 1) p.set("page", String(state.page));
  return basePath + (p.size ? `?${p}` : "");
}

function Filters({
  categories,
  collections,
  selectedCategory,
  selectedCollection,
  query,
  order,
  basePath,
  fixedCategory,
  suffix,
  clearHref,
}: {
  categories: Category[];
  collections: Collection[];
  selectedCategory: string;
  selectedCollection: string;
  query: string;
  order: "created_at" | "-created_at";
  basePath: string;
  fixedCategory: boolean;
  suffix: string;
  clearHref: string | null;
}) {
  return (
    <form
      method="get"
      action={basePath}
      className="catalog-filter-form"
      aria-label={`Filtros del catálogo (${suffix})`}
    >
      {query && <input type="hidden" name="q" value={query} />}
      {order === "created_at" && (
        <input type="hidden" name="orden" value="antiguos" />
      )}
      {categories.length > 0 && (
        <fieldset>
          <legend>Categorías</legend>
          {!fixedCategory && (
            <label htmlFor={`cat-all-${suffix}`} className="filter-option">
              <input
                id={`cat-all-${suffix}`}
                type="radio"
                name="categoria"
                value=""
                defaultChecked={!selectedCategory}
              />
              Todos los artículos
            </label>
          )}
          {categories
            .filter((c) => !fixedCategory || c.handle === selectedCategory)
            .map((c) => (
              <label
                className="filter-option"
                key={c.id}
                htmlFor={`cat-${c.id}-${suffix}`}
              >
                <input
                  id={`cat-${c.id}-${suffix}`}
                  type="radio"
                  name={fixedCategory ? undefined : "categoria"}
                  value={c.handle}
                  defaultChecked={c.handle === selectedCategory}
                  disabled={fixedCategory}
                />
                {c.name}
              </label>
            ))}
          {fixedCategory && categories.length > 1 && (
            <Link href="/catalogo" className="filter-all-categories">
              Ver todas las categorías
            </Link>
          )}
        </fieldset>
      )}

      {collections.length > 0 && (
        <fieldset>
          <legend>Colecciones</legend>
          <label htmlFor={`col-all-${suffix}`} className="filter-option">
            <input
              id={`col-all-${suffix}`}
              type="radio"
              name="coleccion"
              value=""
              defaultChecked={!selectedCollection}
            />
            Todas las colecciones
          </label>
          {collections.map((col) => (
            <label
              className="filter-option"
              key={col.id}
              htmlFor={`col-${col.id}-${suffix}`}
            >
              <input
                id={`col-${col.id}-${suffix}`}
                type="radio"
                name="coleccion"
                value={col.handle}
                defaultChecked={col.handle === selectedCollection}
              />
              {col.title}
            </label>
          ))}
        </fieldset>
      )}

      <Button type="submit" variant="outline" className="mt-5 w-full">
        Aplicar filtros
      </Button>
      {clearHref && (
        <Link className="filter-clear" href={clearHref}>
          Limpiar filtros
        </Link>
      )}
    </form>
  );
}

export async function CatalogPage({
  searchParams,
  categoryHandle,
  search = false,
}: {
  searchParams: SearchParams;
  categoryHandle?: string;
  search?: boolean;
}) {
  const selectedCategoryHandle =
    categoryHandle ?? param(searchParams, "categoria");
  const selectedCollectionHandle = param(searchParams, "coleccion");
  const query = param(searchParams, "q").trim().slice(0, 120);
  const page = pageNumber(searchParams);
  if (!page) notFound();
  const order: "created_at" | "-created_at" =
    param(searchParams, "orden") === "antiguos" ? "created_at" : "-created_at";

  const needsTaxonomyFilter = Boolean(
    selectedCategoryHandle || selectedCollectionHandle,
  );

  const [categoryResult, collectionResult, unfilteredProductsResult] =
    await Promise.all([
      getCategories(),
      getCollections(),
      needsTaxonomyFilter
        ? Promise.resolve(null)
        : getProducts({ query, page, order }),
    ]);

  const category = categoryResult.data.find(
    (c) => c.handle === selectedCategoryHandle,
  );
  if (categoryHandle && !category && categoryResult.state === "ready") {
    notFound();
  }

  const collection = collectionResult.data.find(
    (col) => col.handle === selectedCollectionHandle,
  );

  const result =
    unfilteredProductsResult ??
    (await getProducts({
      categoryId: category?.id,
      collectionId: collection?.id,
      query,
      page,
      order,
    }));

  if (
    page > 1 &&
    result.state === "ready" &&
    result.data.offset >= result.data.count
  ) {
    notFound();
  }

  const title = search
    ? "Encuentra un detalle especial"
    : categoryHandle
      ? (category?.name ?? "Colección")
      : collection
        ? collection.title
        : "Nuestro catálogo";

  const bannerSubtitle = categoryHandle
    ? (category?.description ?? "Símbolos que acompañan tu vida espiritual.")
    : "Explora con calma. Encuentra algo con significado.";

  const basePath = search
    ? "/buscar"
    : categoryHandle
      ? `/categorias/${encodeURIComponent(categoryHandle)}`
      : "/catalogo";

  const pages = Math.ceil(result.data.count / result.data.limit);
  const dynamicCategory = !categoryHandle ? category?.handle : undefined;
  const dynamicCollection = collection?.handle;

  const href = (nextPage: number) =>
    buildCatalogUrl(basePath, {
      query,
      category: dynamicCategory,
      collection: dynamicCollection,
      order,
      page: nextPage,
    });

  const activeChips: { key: string; label: string; removeHref: string }[] = [];
  if (query && !search) {
    activeChips.push({
      key: "q",
      label: `Búsqueda: “${query}”`,
      removeHref: buildCatalogUrl(basePath, {
        category: dynamicCategory,
        collection: dynamicCollection,
        order,
      }),
    });
  }
  if (dynamicCategory && category) {
    activeChips.push({
      key: "categoria",
      label: `Categoría: ${category.name}`,
      removeHref: buildCatalogUrl(basePath, {
        query,
        collection: dynamicCollection,
        order,
      }),
    });
  }
  if (dynamicCollection && collection) {
    activeChips.push({
      key: "coleccion",
      label: `Colección: ${collection.title}`,
      removeHref: buildCatalogUrl(basePath, {
        query,
        category: dynamicCategory,
        order,
      }),
    });
  }
  if (order === "created_at") {
    activeChips.push({
      key: "orden",
      label: "Orden: Menos recientes",
      removeHref: buildCatalogUrl(basePath, {
        query,
        category: dynamicCategory,
        collection: dynamicCollection,
      }),
    });
  }

  const sidebarFilterCount =
    (dynamicCategory ? 1 : 0) + (dynamicCollection ? 1 : 0);
  const clearFiltersHref =
    sidebarFilterCount > 0
      ? buildCatalogUrl(basePath, { query, order })
      : null;
  const clearAllChipsHref =
    activeChips.length > 0
      ? buildCatalogUrl(basePath, { query: search ? query : undefined })
      : null;

  const filterProps = {
    categories: categoryResult.data,
    collections: collectionResult.data,
    selectedCategory: category?.handle ?? "",
    selectedCollection: collection?.handle ?? "",
    query,
    order,
    basePath,
    fixedCategory: Boolean(categoryHandle),
    clearHref: clearFiltersHref,
  };

  const breadcrumbSchema = !search
    ? buildBreadcrumbJsonLd(
        getStoreOrigin(),
        categoryHandle && category
          ? [
              { name: "Inicio", path: "/" },
              { name: "Catálogo", path: "/catalogo" },
              {
                name: category.name,
                path: `/categorias/${encodeURIComponent(category.handle)}`,
              },
            ]
          : [
              { name: "Inicio", path: "/" },
              { name: "Catálogo", path: "/catalogo" },
            ],
      )
    : null;

  const hasAnyFilter = Boolean(query || category || collection);
  const bannerLeft =
    storefront.catalogBanner.left && isAllowedImageSrc(storefront.catalogBanner.left.src)
      ? storefront.catalogBanner.left
      : null;
  const bannerRight =
    storefront.catalogBanner.right && isAllowedImageSrc(storefront.catalogBanner.right.src)
      ? storefront.catalogBanner.right
      : null;
  const hasBannerMedia = Boolean(bannerLeft || bannerRight);

  // Group only products present in this result page; filters and totals stay in Medusa.
  const featuredCategory = !search && !query && !selectedCollectionHandle
    ? categoryResult.data.find((item) =>
        item.handle === storefront.catalogFeaturedCategoryHandle &&
        (!selectedCategoryHandle || item.handle === selectedCategoryHandle),
      )
    : undefined;
  const featuredResult = featuredCategory && !selectedCategoryHandle
    ? await getProducts({ categoryId: featuredCategory.id, page, order })
    : null;
  const featuredIds = new Set(
    (featuredResult?.data.products ?? (featuredCategory ? result.data.products : []))
      .map((product) => product.id),
  );
  const featuredProducts = result.data.products.filter((product) => featuredIds.has(product.id));
  const remainingProducts = result.data.products.filter((product) => !featuredIds.has(product.id));
  const showDemoImage = isLocalDemoEnabled(process.env.APP_ENV, process.env.STOREFRONT_DEMO_CATALOG);
  const showDemoCatalog = showDemoImage &&
    isLocalDemoEnabled(process.env.APP_ENV, process.env.STOREFRONT_DEMO_HOME) &&
    !search && !categoryHandle && !selectedCategoryHandle &&
    !selectedCollectionHandle && !query && page === 1;

  return (
    <>
      {breadcrumbSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: serializeJsonLd(breadcrumbSchema),
          }}
        />
      )}
      <section className={`catalog-banner ${hasBannerMedia ? "catalog-banner-has-media" : ""}`}>
        {bannerLeft && (
          <div className="catalog-banner-media catalog-banner-media-left" aria-hidden="true">
            <Image
              src={bannerLeft.src}
              alt=""
              fill
              priority
              sizes="(max-width: 767px) 50vw, 34vw"
              className="object-cover"
            />
          </div>
        )}
        {bannerRight && (
          <div className="catalog-banner-media catalog-banner-media-right" aria-hidden="true">
            <Image
              src={bannerRight.src}
              alt=""
              fill
              priority
              sizes="(max-width: 767px) 50vw, 44vw"
              className="object-cover"
            />
          </div>
        )}
        <div className="container-shell catalog-banner-inner">
          <p className="eyebrow catalog-banner-eyebrow">
            <span aria-hidden="true" />
            {categoryHandle ? "Colección devocional" : `${storefront.shortName} · Perú`}
            <span aria-hidden="true" />
          </p>
          <h1>{title}</h1>
          <p className="catalog-banner-subtitle">{bannerSubtitle}</p>
          <span className="catalog-banner-cross" aria-hidden="true">
            <span />
            <svg width="12" height="17" viewBox="0 0 14 20" fill="currentColor">
              <path d="M5.6 0h2.8v5.6H14v2.8H8.4V20H5.6V8.4H0V5.6h5.6z" />
            </svg>
            <span />
          </span>
        </div>
      </section>
      <div className="container-shell">
        <nav aria-label="Ruta de navegación" className="breadcrumbs">
          <Link href="/" className="breadcrumb-home">
            <Home size={14} aria-hidden="true" />
            <span>Inicio</span>
          </Link>
          <ChevronRight size={13} aria-hidden="true" />
          {categoryHandle ? (
            <>
              <Link href="/catalogo">Catálogo</Link>
              <ChevronRight size={13} aria-hidden="true" />
              <span aria-current="page">{category?.name ?? "Colección"}</span>
            </>
          ) : (
            <span aria-current="page">{search ? "Buscar" : "Catálogo"}</span>
          )}
        </nav>

        {search && (
          <div className="catalog-search">
            <SearchForm query={query} id="catalog-search" />
            {query && (
              <p>
                Resultados para <strong>“{query}”</strong>
              </p>
            )}
          </div>
        )}

        <div className="catalog-layout">
          <aside className="catalog-sidebar">
            <div className="filter-heading">
              <SlidersHorizontal size={18} aria-hidden="true" />
              <h2>Filtrar artículos</h2>
            </div>
            <Filters {...filterProps} suffix="desktop" />
            <div className="filter-note">
              <span aria-hidden="true">✧</span>
              <p>
                Cada detalle tiene
                <br />
                <em>un significado.</em>
              </p>
              <Link href="/contacto">¿Te ayudamos a elegir?</Link>
            </div>
          </aside>

          <section
            className="catalog-results"
            aria-label="Artículos del catálogo"
          >
            <div className="catalog-toolbar">
              <p aria-live="polite">
                {result.state === "ready"
                  ? `${result.data.count} ${
                      result.data.count === 1 ? "artículo" : "artículos"
                    }${query ? " encontrados" : ""}`
                  : "Catálogo no disponible"}
              </p>
              <div className="catalog-toolbar-controls">
                <div className="mobile-filter-trigger">
                  <MobileFilters activeCount={sidebarFilterCount}>
                    <Filters {...filterProps} suffix="mobile" />
                  </MobileFilters>
                </div>
                <form method="get" action={basePath} className="sort-form">
                  {query && <input type="hidden" name="q" value={query} />}
                  {dynamicCategory && (
                    <input
                      type="hidden"
                      name="categoria"
                      value={dynamicCategory}
                    />
                  )}
                  {dynamicCollection && (
                    <input
                      type="hidden"
                      name="coleccion"
                      value={dynamicCollection}
                    />
                  )}
                  <label htmlFor="catalog-order" className="sr-only">
                    Ordenar productos
                  </label>
                  <select
                    id="catalog-order"
                    name="orden"
                    defaultValue={
                      order === "created_at" ? "antiguos" : "recientes"
                    }
                  >
                    <option value="recientes">Más recientes</option>
                    <option value="antiguos">Menos recientes</option>
                  </select>
                  <button type="submit">Ordenar</button>
                </form>
              </div>
            </div>

            {activeChips.length > 0 && (
              <div className="active-filters" aria-label="Filtros aplicados">
                {activeChips.map((chip) => (
                  <Link
                    key={chip.key}
                    href={chip.removeHref}
                    className="filter-chip"
                    aria-label={`Quitar filtro: ${chip.label}`}
                  >
                    <span>{chip.label}</span>
                    <X size={13} aria-hidden="true" />
                  </Link>
                ))}
                {activeChips.length > 1 && clearAllChipsHref && (
                  <Link href={clearAllChipsHref} className="filter-chips-clear">
                    Limpiar todo
                  </Link>
                )}
              </div>
            )}

            {result.data.products.length > 0 ? (
              <>
                {featuredCategory && featuredProducts.length > 0 && (
                  <section className="catalog-category-section" aria-labelledby="featured-category-title">
                    <div className="catalog-category-heading">
                      <h2 id="featured-category-title">{featuredCategory.name}</h2>
                      <p>Artículos del catálogo del comercio</p>
                    </div>
                    <div className="product-grid catalog-product-grid">
                      {featuredProducts.map((product) => (
                        <ProductCard
                          key={product.id}
                          product={product}
                          demoImage={showDemoImage ? storefront.catalogFeaturedDemoImage : undefined}
                        />
                      ))}
                    </div>
                  </section>
                )}
                {remainingProducts.length > 0 && (
                  <div className="product-grid catalog-product-grid">
                    {remainingProducts.map((product) => (
                      <ProductCard key={product.id} product={product} />
                    ))}
                  </div>
                )}
              </>
            ) : (
              <EmptyState
                search={Boolean(query)}
                title={
                  result.state !== "ready"
                    ? "No pudimos cargar los artículos"
                    : hasAnyFilter
                      ? "No encontramos artículos por ahora"
                      : "Nuestro catálogo está en preparación"
                }
                description={
                  result.state !== "ready"
                    ? "Intenta nuevamente en unos momentos. Si necesitas ayuda, puedes contactarnos."
                    : query
                      ? "Prueba con otra palabra o explora las categorías disponibles."
                      : "Estamos preparando los artículos de esta colección. Si buscas algo especial, ponte en contacto con nosotros."
                }
                action={hasAnyFilter}
              />
            )}

            {showDemoCatalog && <CatalogDemoProducts />}

            {pages > 1 && (
              <nav aria-label="Paginación del catálogo" className="pagination">
                {page > 1 ? (
                  <Button asChild variant="outline">
                    <Link href={href(page - 1)} rel="prev">
                      Anterior
                    </Link>
                  </Button>
                ) : (
                  <span />
                )}
                <span aria-current="page">
                  Página {page} de {pages}
                </span>
                {page < pages ? (
                  <Button asChild variant="outline">
                    <Link href={href(page + 1)} rel="next">
                      Siguiente
                    </Link>
                  </Button>
                ) : (
                  <span />
                )}
              </nav>
            )}
          </section>
        </div>
      </div>
      <section className="container-shell catalog-help">
        <p>¿No encuentras lo que buscas?</p>
        <Link href="/contacto" className="text-link">
          Conversemos sobre ese detalle especial{" "}
          <ChevronRight size={16} aria-hidden="true" />
        </Link>
      </section>
    </>
  );
}
