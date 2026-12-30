import type { Metadata } from "next";
import { isAllowedImageSrc } from "@/config/env.public";
import { storefront } from "@/config/storefront";
import { getCategories } from "@/lib/medusa/catalog";
import {
  CatalogPage,
  hasCatalogFilters,
  pageNumber,
  type SearchParams,
} from "@/features/catalog/catalog-page";

type Props = {
  params: Promise<{ handle: string }>;
  searchParams: Promise<SearchParams>;
};

function decodeHandle(raw: string): string {
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
}

export async function generateMetadata({
  params,
  searchParams,
}: Props): Promise<Metadata> {
  const handle = decodeHandle((await params).handle);
  const categories = await getCategories();
  const category = categories.data.find((c) => c.handle === handle);
  const title = category?.name ?? "Colección";
  const search = await searchParams;
  const page = pageNumber(search) ?? 1;
  const filtered = hasCatalogFilters(search, { fixedCategory: true });
  const base = `/categorias/${encodeURIComponent(handle)}`;
  const canonical = page > 1 && !filtered ? `${base}?page=${page}` : base;
  const categoryImage = storefront.categoryVisuals[handle]?.image;
  const ogImages =
    categoryImage && isAllowedImageSrc(categoryImage.src)
      ? [{ url: categoryImage.src, alt: categoryImage.alt }]
      : undefined;

  return {
    title,
    ...(category?.description ? { description: category.description } : {}),
    alternates: { canonical },
    openGraph: {
      type: "website",
      locale: storefront.openGraphLocale,
      url: canonical,
      title,
      ...(category?.description ? { description: category.description } : {}),
      ...(ogImages ? { images: ogImages } : {}),
    },
    ...(filtered ? { robots: { index: false, follow: true } } : {}),
  };
}

export default async function Page({ params, searchParams }: Props) {
  return (
    <CatalogPage
      categoryHandle={decodeHandle((await params).handle)}
      searchParams={await searchParams}
    />
  );
}
