import type { Metadata } from "next";
import { CatalogPage, type SearchParams } from "@/features/catalog/catalog-page";

export const metadata: Metadata = { title: "Buscar", robots: { index: false, follow: true } };
export default async function Page({ searchParams }: { searchParams: Promise<SearchParams> }) { return <CatalogPage searchParams={await searchParams} search />; }
