export type Category = {
  id: string;
  name: string;
  handle: string;
  description: string | null;
  parentId: string | null;
};

export type Collection = {
  id: string;
  title: string;
  handle: string;
};

export type StoreRegion = {
  id: string;
  name: string;
  currency: string;
  countries: string[];
};

export type RegionResolutionStatus =
  | "resolved"
  | "missing"
  | "ambiguous"
  | "not_found"
  | "mismatch";

export type RegionResolution = {
  region: StoreRegion | null;
  status: RegionResolutionStatus;
};

export type VariantAvailability = "in_stock" | "out_of_stock" | "unknown";

export type MoneyPrice = {
  amount: number;
  originalAmount: number | null;
  currency: string;
};

export type ProductImageItem = {
  id: string;
  url: string;
};

export type ProductOptionValue = {
  id: string;
  value: string;
};

export type ProductOption = {
  id: string;
  title: string;
  values: ProductOptionValue[];
};

export type ProductVariant = {
  id: string;
  title: string;
  sku: string | null;
  optionValues: Record<string, string>;
  price: MoneyPrice | null;
  availability: VariantAvailability;
  inventoryQuantity: number | null;
  manageInventory: boolean | null;
  allowBackorder: boolean | null;
};

export type Product = {
  id: string;
  title: string;
  handle: string;
  description: string | null;
  thumbnail: string | null;
  price: MoneyPrice | null;
  hasMultiplePrices: boolean;
  variantCount: number;
  hasOptions: boolean;
  defaultVariantId: string | null;
  availability: VariantAvailability;
};

export type ProductDetail = Product & {
  images: ProductImageItem[];
  options: ProductOption[];
  variants: ProductVariant[];
  categories: Category[];
  collection: Collection | null;
};

export type StoreResult<T> = {
  data: T;
  state: "ready" | "unavailable" | "unconfigured";
};

export type ProductPage = {
  products: Product[];
  count: number;
  limit: number;
  offset: number;
  regionResolved: boolean;
};

export type CartAddress = {
  firstName: string;
  lastName: string;
  address1: string;
  address2: string;
  city: string;
  province: string;
  postalCode: string;
  countryCode: string;
  phone: string;
};

export type CartLineItem = {
  id: string;
  title: string;
  variantId: string | null;
  variantTitle: string | null;
  productHandle: string | null;
  thumbnail: string | null;
  quantity: number;
  unitPrice: number;
  total: number;
};

export type CartShippingMethod = {
  id: string;
  shippingOptionId: string | null;
  name: string;
  amount: number;
};

export type CartPromotion = {
  code: string;
};

export type Cart = {
  id: string;
  regionId: string | null;
  currency: string;
  email: string | null;
  items: CartLineItem[];
  itemCount: number;
  subtotal: number;
  discountTotal: number;
  shippingTotal: number;
  taxTotal: number;
  total: number;
  shippingAddress: CartAddress | null;
  shippingMethods: CartShippingMethod[];
  promotions: CartPromotion[];
  paymentCollectionId: string | null;
  paymentSessionProviderId: string | null;
};

export type ShippingOption = {
  id: string;
  name: string;
  amount: number | null;
  priceType: string;
};

export type PaymentProvider = {
  id: string;
};

export type CustomerAddress = {
  id: string;
  addressName: string | null;
  firstName: string;
  lastName: string;
  address1: string;
  address2: string;
  city: string;
  province: string;
  postalCode: string;
  countryCode: string;
  phone: string;
};

export type CustomerProfile = {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone: string;
  addresses: CustomerAddress[];
};

export type OrderLineItem = {
  id: string;
  title: string;
  variantTitle: string | null;
  thumbnail: string | null;
  quantity: number;
  unitPrice: number;
  total: number;
};

export type OrderSummary = {
  id: string;
  displayId: number | null;
  createdAt: string;
  status: string;
  paymentStatus: string;
  fulfillmentStatus: string;
  currency: string;
  subtotal: number;
  shippingTotal: number;
  discountTotal: number;
  taxTotal: number;
  total: number;
  email: string | null;
  shippingAddress: CartAddress | null;
  items: OrderLineItem[];
};
