import type { Metadata } from "next";
import { getStoreRegion } from "@/lib/medusa/catalog";
import { CHECKOUT_CART_FIELDS, getCart } from "@/lib/medusa/cart";
import {
  listPaymentProviders,
  listShippingOptions,
} from "@/lib/medusa/checkout";
import {
  getCartIdCookie,
  getSessionTokenCookie,
} from "@/lib/medusa/cookies";
import { getCustomerProfile } from "@/lib/medusa/customer";
import { CheckoutClient } from "@/features/checkout/checkout-client";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Finalizar compra",
  robots: { index: false, follow: false },
};

export default async function Page() {
  const [cartId, token, regionRes] = await Promise.all([
    getCartIdCookie(),
    getSessionTokenCookie(),
    getStoreRegion(),
  ]);

  const fallbackRegionId = regionRes.data.region?.id ?? null;

  const [cartRes, customerRes, shippingRes, providersRes] = await Promise.all([
    cartId ? getCart(cartId, token, CHECKOUT_CART_FIELDS) : Promise.resolve(null),
    token ? getCustomerProfile(token) : Promise.resolve(null),
    cartId ? listShippingOptions(cartId, token) : Promise.resolve(null),
    cartId && fallbackRegionId
      ? listPaymentProviders(fallbackRegionId)
      : Promise.resolve(null),
  ]);

  const cart = cartRes && cartRes.ok ? cartRes.data : null;
  const customer = customerRes && customerRes.ok ? customerRes.data : null;

  const finalProvidersRes =
    cart && cart.regionId && cart.regionId !== fallbackRegionId
      ? await listPaymentProviders(cart.regionId)
      : providersRes;

  return (
    <section className="container-shell institutional-page">
      <p className="eyebrow">Compra segura</p>
      <h1>Finalizar compra</h1>
      <div className="mt-8">
        <CheckoutClient
          initialCart={cart}
          initialShippingOptions={
            shippingRes && shippingRes.ok ? shippingRes.data : []
          }
          initialPaymentProviders={
            finalProvidersRes && finalProvidersRes.ok
              ? finalProvidersRes.data
              : []
          }
          initialCustomer={customer}
        />
      </div>
    </section>
  );
}
