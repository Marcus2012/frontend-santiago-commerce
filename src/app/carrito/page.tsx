import type { Metadata } from "next";
import { getCart } from "@/lib/medusa/cart";
import {
  getCartIdCookie,
  getSessionTokenCookie,
} from "@/lib/medusa/cookies";
import { CartPageClient } from "@/features/cart/cart-page-client";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Carrito",
  robots: { index: false, follow: false },
};

export default async function Page() {
  const cartId = await getCartIdCookie();
  const token = await getSessionTokenCookie();
  const cartRes = cartId ? await getCart(cartId, token) : null;
  const initialCart = cartRes && cartRes.ok ? cartRes.data : null;

  return (
    <section className="container-shell institutional-page">
      <p className="eyebrow">Tu selección</p>
      <h1>Mi carrito</h1>
      <div className="mt-8">
        <CartPageClient initialCart={initialCart} />
      </div>
    </section>
  );
}
