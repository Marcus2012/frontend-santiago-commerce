import "server-only";
import { cache } from "react";
import { getMedusaConfig } from "@/config/env.server";
import { storefront } from "@/config/storefront";
import {
  isRecord,
  mapCategory,
  mapCollection,
  mapProductDetail,
  mapProductSummary,
  resolveRegion,
} from "@/lib/medusa/mappers";
import type {
  Category,
  Collection,
  Product,
  ProductDetail,
  ProductPage,
  RegionResolution,
  StoreResult,
} from "@/types/commerce";

type RecordValue = Record<string, unknown>;
type StoreFetchOutcome = StoreResult<RecordValue | null> & { status?: number };

export const CATALOG_PAGE_LIMIT = 24;
const PUBLIC_PRODUCT_REVALIDATE = 60;
const PUBLIC_TAXONOMY_REVALIDATE = 300;
let inventoryFieldBlockedUntil = 0;

async function storeFetch(
  path: string,
  params: URLSearchParams,
  revalidateSeconds?: number,
  tags?: string[],
): Promise<StoreFetchOutcome> {
  try {
    const config = getMedusaConfig();
    if (!config) return { data: null, state: "unconfigured" };
    const url = new URL(path, config.origin);
    url.search = params.toString();
    const response = await fetch(url, {
      headers: {
        "x-publishable-api-key": config.key,
        Accept: "application/json",
      },
      ...(revalidateSeconds
        ? {
            next: {
              revalidate: revalidateSeconds,
              ...(tags && tags.length > 0 ? { tags } : {}),
            },
          }
        : { cache: "no-store" as const }),
      redirect: "error",
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) {
      return { data: null, state: "unavailable", status: response.status };
    }
    const data: unknown = await response.json();
    return isRecord(data)
      ? { data, state: "ready", status: response.status }
      : { data: null, state: "unavailable", status: response.status };
  } catch {
    return { data: null, state: "unavailable" };
  }
}

export const getStoreRegion = cache(
  async (): Promise<StoreResult<RegionResolution>> => {
    let configuredRegionId: string | null = null;
    try {
      const config = getMedusaConfig();
      if (!config) {
        return {
          data: { region: null, status: "missing" },
          state: "unconfigured",
        };
      }
      configuredRegionId = config.regionId;
    } catch {
      return {
        data: { region: null, status: "missing" },
        state: "unavailable",
      };
    }

    const result = await storeFetch(
      "/store/regions",
      new URLSearchParams({ limit: "100" }),
      PUBLIC_TAXONOMY_REVALIDATE,
      ["regions"],
    );
    if (result.state !== "ready" || !Array.isArray(result.data?.regions)) {
      return {
        data: { region: null, status: "missing" },
        state: result.state === "ready" ? "unavailable" : result.state,
      };
    }

    const resolution = resolveRegion(result.data.regions, {
      configuredRegionId,
      expectedCurrency: storefront.currency,
      expectedCountry: storefront.country,
    });
    return { data: resolution, state: "ready" };
  },
);

export const getCategories = cache(async (): Promise<StoreResult<Category[]>> => {
  const categories: Category[] = [];
  for (let offset = 0; offset < 1000; offset += 100) {
    const result = await storeFetch(
      "/store/product-categories",
      new URLSearchParams({ limit: "100", offset: String(offset) }),
      PUBLIC_TAXONOMY_REVALIDATE,
      ["categories", "catalog"],
    );
    if (
      result.state !== "ready" ||
      !Array.isArray(result.data?.product_categories)
    ) {
      return {
        data: [],
        state: result.state === "ready" ? "unavailable" : result.state,
      };
    }
    const raw = result.data.product_categories;
    for (const item of raw) {
      const mapped = mapCategory(item);
      if (mapped) categories.push(mapped);
    }
    if (raw.length < 100) return { data: categories, state: "ready" };
  }
  return { data: categories, state: "ready" };
});

export const getCollections = cache(
  async (): Promise<StoreResult<Collection[]>> => {
    const collections: Collection[] = [];
    for (let offset = 0; offset < 500; offset += 100) {
      const result = await storeFetch(
        "/store/collections",
        new URLSearchParams({ limit: "100", offset: String(offset) }),
        PUBLIC_TAXONOMY_REVALIDATE,
        ["collections", "catalog"],
      );
      if (
        result.state !== "ready" ||
        !Array.isArray(result.data?.collections)
      ) {
        return {
          data: [],
          state: result.state === "ready" ? "unavailable" : result.state,
        };
      }
      const raw = result.data.collections;
      for (const item of raw) {
        const mapped = mapCollection(item);
        if (mapped) collections.push(mapped);
      }
      if (raw.length < 100) return { data: collections, state: "ready" };
    }
    return { data: collections, state: "ready" };
  },
);

export async function getProducts(
  options: {
    page?: number;
    categoryId?: string;
    categoryIds?: string[];
    collectionId?: string;
    query?: string;
    order?: string;
    handle?: string;
    limit?: number;
  } = {},
): Promise<StoreResult<ProductPage>> {
  const limit = options.limit ?? CATALOG_PAGE_LIMIT;
  const offset = ((options.page ?? 1) - 1) * limit;
  const regionResult = await getStoreRegion();
  const regionId = regionResult.data.region?.id ?? null;
  const empty: ProductPage = {
    products: [],
    count: 0,
    limit,
    offset,
    regionResolved: regionId !== null,
  };

  if (regionResult.state === "unconfigured") {
    return { data: empty, state: "unconfigured" };
  }

  const baseFields =
    "id,title,handle,thumbnail,*variants.id,*variants.manage_inventory,*variants.allow_backorder";
  const params = new URLSearchParams({
    limit: String(limit),
    offset: String(offset),
    order: options.order === "created_at" ? "created_at" : "-created_at",
    fields: regionId ? `${baseFields},*variants.calculated_price` : baseFields,
  });

  if (regionId) params.set("region_id", regionId);
  const categoryIds = options.categoryIds?.length
    ? options.categoryIds
    : options.categoryId
      ? [options.categoryId]
      : [];
  for (const id of categoryIds) {
    params.append("category_id[]", id);
  }
  if (options.collectionId) {
    params.append("collection_id[]", options.collectionId);
  }
  if (options.query) {
    params.set("q", options.query.slice(0, 120));
  }
  if (options.handle) {
    params.set("handle", options.handle);
  }

  const productTags = options.query
    ? undefined
    : [
        "catalog",
        "products",
        ...(options.handle ? [`product:${options.handle}`] : []),
      ];

  const result = await storeFetch(
    "/store/products",
    params,
    options.query ? undefined : PUBLIC_PRODUCT_REVALIDATE,
    productTags,
  );
  if (result.state !== "ready") return { data: empty, state: result.state };
  if (
    !Array.isArray(result.data?.products) ||
    typeof result.data.count !== "number"
  ) {
    return { data: empty, state: "unavailable" };
  }
  const products = result.data.products
    .map((item) => mapProductSummary(item, storefront.currency))
    .filter((product): product is Product => product !== null);

  return {
    data: { ...empty, products, count: result.data.count },
    state: "ready",
  };
}

export const getProductByHandle = cache(
  async (handle: string): Promise<StoreResult<ProductDetail | null>> => {
    const regionResult = await getStoreRegion();
    if (regionResult.state === "unconfigured") {
      return { data: null, state: "unconfigured" };
    }
    const regionId = regionResult.data.region?.id ?? null;
    const baseFields =
      "id,title,handle,description,thumbnail,*images,*options,*options.values,*categories,*collection,*variants,*variants.options";

    const buildParams = (includeInventoryQuantity: boolean) => {
      const fields = regionId
        ? `${baseFields},*variants.calculated_price${
            includeInventoryQuantity ? ",+variants.inventory_quantity" : ""
          }`
        : baseFields;
      const params = new URLSearchParams({
        handle,
        limit: "1",
        fields,
      });
      if (regionId) params.set("region_id", regionId);
      return params;
    };

    const productTags = ["catalog", "products", `product:${handle}`];
    const tryInventoryField =
      Boolean(regionId) && Date.now() >= inventoryFieldBlockedUntil;
    let result = await storeFetch(
      "/store/products",
      buildParams(tryInventoryField),
      PUBLIC_PRODUCT_REVALIDATE,
      productTags,
    );
    if (result.state !== "ready" && result.status === 400 && tryInventoryField) {
      inventoryFieldBlockedUntil = Date.now() + 5 * 60 * 1000;
      result = await storeFetch(
        "/store/products",
        buildParams(false),
        PUBLIC_PRODUCT_REVALIDATE,
        productTags,
      );
    }

    if (result.state !== "ready") {
      return { data: null, state: result.state };
    }
    if (!Array.isArray(result.data?.products)) {
      return { data: null, state: "unavailable" };
    }
    const first = result.data.products[0];
    if (!first) {
      return { data: null, state: "ready" };
    }
    const mapped = mapProductDetail(first, storefront.currency);
    return mapped
      ? { data: mapped, state: "ready" }
      : { data: null, state: "unavailable" };
  },
);

export async function getRelatedProducts(
  product: ProductDetail,
  limit: number = 4,
): Promise<Product[]> {
  const categoryIds = product.categories.map((category) => category.id);
  const collectionId =
    categoryIds.length === 0 ? (product.collection?.id ?? undefined) : undefined;
  if (categoryIds.length === 0 && !collectionId) {
    return [];
  }

  const result = await getProducts({
    categoryIds: categoryIds.length > 0 ? categoryIds : undefined,
    collectionId,
    limit: limit + 2,
  });
  if (result.state !== "ready") return [];
  return result.data.products
    .filter((candidate) => candidate.id !== product.id)
    .slice(0, limit);
}
