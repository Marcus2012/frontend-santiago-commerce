import { Suspense, type CSSProperties } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ArrowUpRight, ChevronRight, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BrandIcon } from "@/components/brand-icon";
import { SectionHeading } from "@/components/commerce/section-heading";
import { CategoryCard } from "@/components/commerce/category-card";
import { EmptyState } from "@/components/commerce/empty-state";
import { ProductCard } from "@/components/product/product-card";
import { isAllowedImageSrc } from "@/config/env.public";
import { storefront } from "@/config/storefront";
import { isLocalDemoEnabled } from "@/config/demo";
import { HomeDemoProducts } from "@/features/demo/home-demo-products";
import { getCategories, getCollections, getProducts } from "@/lib/medusa/catalog";

export const metadata: Metadata = { alternates: { canonical: "/" } };

function CategoriesSkeleton() {
  return (
    <div className="category-grid" style={{ "--category-cols": 3 } as CSSProperties} aria-busy="true">
      {Array.from({ length: 3 }).map((_, idx) => (
        <div key={idx} className="skeleton-block h-64 w-full" />
      ))}
    </div>
  );
}

function ProductsSkeleton() {
  return (
    <div className="product-grid" aria-busy="true">
      {Array.from({ length: 4 }).map((_, idx) => (
        <div key={idx} className="flex flex-col gap-3">
          <div className="skeleton-block aspect-square w-full" />
          <div className="skeleton-block h-5 w-3/4" />
          <div className="skeleton-block h-6 w-1/2" />
        </div>
      ))}
    </div>
  );
}

async function HomeCategoriesSection() {
  const [categories, collections] = await Promise.all([
    getCategories(),
    getCollections(),
  ]);
  const categoryCount = categories.data.length;

  return (
    <>
      {categoryCount > 0 ? (
        categoryCount === 1 ? (
          <div className="category-feature">
            {categories.data.map((c) => (
              <CategoryCard key={c.id} category={c} />
            ))}
            <div className="category-editorial">
              <p className="eyebrow">Para cada momento de fe</p>
              <h3>
                Hay detalles que
                <br />
                <em>dicen mucho más.</em>
              </h3>
              <p>
                Un símbolo que acompaña. Un recuerdo que permanece. Descubre
                nuestro catálogo y dale un significado especial a tu elección.
              </p>
              <Link href="/catalogo" className="text-link">
                Ver todo el catálogo <ArrowRight size={17} aria-hidden="true" />
              </Link>
            </div>
          </div>
        ) : (
          <div
            className="category-grid"
            style={{ "--category-cols": Math.min(categoryCount, 5) } as CSSProperties}
          >
            {categories.data.map((c) => (
              <CategoryCard key={c.id} category={c} />
            ))}
          </div>
        )
      ) : (
        <EmptyState
          title={
            categories.state === "ready"
              ? "Nuestras colecciones, próximamente"
              : "No pudimos cargar las categorías"
          }
          description={
            categories.state === "ready"
              ? "Estamos preparando este espacio. Vuelve a visitarnos para descubrir el catálogo."
              : "Intenta nuevamente en unos momentos."
          }
          action={false}
        />
      )}

      {collections.data.length > 0 && (
        <div className="collections-strip">
          <span className="eyebrow">Selecciones editoriales</span>
          <div className="collections-pills">
            {collections.data.map((col) => (
              <Link
                key={col.id}
                href={`/catalogo?coleccion=${encodeURIComponent(col.handle)}`}
                className="collection-pill"
              >
                {col.title} <ArrowUpRight size={14} aria-hidden="true" />
              </Link>
            ))}
          </div>
        </div>
      )}
    </>
  );
}

async function HomeLatestProducts() {
  if (isLocalDemoEnabled(process.env.APP_ENV, process.env.STOREFRONT_DEMO_HOME)) {
    // Keep examples out of prerendered HTML and shared route caches.
    await connection();
    return <HomeDemoProducts />;
  }

  const products = await getProducts({ limit: 4 });

  if (products.data.products.length > 0) {
    return (
      <div className="product-grid">
        {products.data.products.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
    );
  }

  return (
    <EmptyState
      title={
        products.state === "ready"
          ? "Estamos preparando nuestro catálogo"
          : "El catálogo no está disponible en este momento"
      }
      description={
        products.state === "ready"
          ? "Pronto podrás descubrir nuestros artículos aquí. Si buscas algo en particular, conversemos."
          : "Vuelve a intentarlo en unos momentos o ponte en contacto con nosotros."
      }
      action={false}
    />
  );
}

export default function HomePage() {
  const { hero } = storefront;
  const heroImage =
    hero.image && isAllowedImageSrc(hero.image.src) ? hero.image : null;
  const highlights = storefront.activeHighlights;

  return (
    <>
      <section
        className={`hero ${heroImage ? "hero-has-image" : ""}`}
        aria-labelledby="hero-title"
      >
        {heroImage && (
          <div className="hero-media">
            <Image
              src={heroImage.src}
              alt={heroImage.alt}
              fill
              priority
              fetchPriority="high"
              sizes="(max-width: 767px) 100vw, 64vw"
              className="hero-image"
            />
          </div>
        )}
        <div className="container-shell hero-inner">
          <div className="hero-copy">
            <p className="eyebrow hero-eyebrow">
              <span aria-hidden="true" />
              {hero.eyebrow}
              <span aria-hidden="true" />
            </p>
            <h1 id="hero-title">
              <span className="hero-title-line1">{hero.titleLine1}</span>
              <span className="hero-title-line2">{hero.titleLine2}</span>
            </h1>
            <p className="hero-description">{hero.description}</p>
            <div className="hero-actions">
              <Button asChild size="lg" className="hero-cta">
                <Link href="/catalogo">
                  <ShoppingBag size={21} strokeWidth={1.6} aria-hidden="true" />
                  {hero.cta}
                  <ChevronRight size={19} aria-hidden="true" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {highlights.length > 0 && (
        <section
          className="values-strip"
          aria-label={`Por qué elegir ${storefront.shortName}`}
        >
          <ul
            role="list"
            className="container-shell values-inner"
            style={{ "--values-cols": highlights.length } as CSSProperties}
          >
            {highlights.map((h) => (
              <li key={h.id}>
                <BrandIcon name={h.icon} size={30} strokeWidth={1.3} />
                <p>
                  <strong>{h.title}</strong>
                  <span>{h.text}</span>
                </p>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section id="colecciones" className="section-space container-shell">
        <SectionHeading
          eyebrow="Nuestras categorías"
          title="Descubre nuestra colección"
        />
        <Suspense fallback={<CategoriesSkeleton />}>
          <HomeCategoriesSection />
        </Suspense>
      </section>

      <section className="latest-section" aria-labelledby="latest-products-title">
        <div className="container-shell section-space">
          <div className="section-heading-row">
            <div>
              <p className="eyebrow">Novedades</p>
              <h2 id="latest-products-title">Explora nuestros artículos</h2>
            </div>
            <Link href="/catalogo" className="text-link">
              Ver catálogo <ArrowRight size={17} aria-hidden="true" />
            </Link>
          </div>
          <Suspense fallback={<ProductsSkeleton />}>
            <HomeLatestProducts />
          </Suspense>
        </div>
      </section>

      <section className="container-shell section-space">
        <div className="contact-banner">
          <div>
            <p className="eyebrow">Cada elección tiene una historia</p>
            <h2>¿Buscas un detalle especial?</h2>
            <p>Cuéntanos qué tienes en mente. Nos encantará escucharte.</p>
          </div>
          <Button asChild variant="outline" size="lg">
            <Link href="/contacto">
              Conversemos <ArrowUpRight size={18} aria-hidden="true" />
            </Link>
          </Button>
        </div>
      </section>
    </>
  );
}
