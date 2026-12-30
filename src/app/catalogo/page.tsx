import type { Metadata } from "next";
import {
  CatalogPage,
  hasCatalogFilters,
  pageNumber,
  type SearchParams,
} from "@/features/catalog/catalog-page";

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}): Promise<Metadata> {
  const params = await searchParams;
  const page = pageNumber(params) ?? 1;
  const filtered = hasCatalogFilters(params);
  return {
    title: "Catálogo",
    alternates: {
      canonical: page > 1 && !filtered ? `/catalogo?page=${page}` : "/catalogo",
    },
    ...(filtered ? { robots: { index: false, follow: true } } : {}),
  };
}

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  return <CatalogPage searchParams={await searchParams} />;
}
