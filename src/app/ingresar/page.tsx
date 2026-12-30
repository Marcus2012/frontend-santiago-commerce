import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSessionTokenCookie } from "@/lib/medusa/cookies";
import { getCustomerProfile } from "@/lib/medusa/customer";
import { LoginForm } from "@/features/customer/auth-forms";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Iniciar sesión",
  robots: { index: false, follow: false },
};

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const token = await getSessionTokenCookie();
  if (token) {
    const profile = await getCustomerProfile(token);
    if (profile.ok) {
      redirect("/mi-cuenta");
    }
  }
  const params = await searchParams;
  const next = typeof params.next === "string" ? params.next : undefined;

  return (
    <section className="container-shell institutional-page">
      <div className="auth-shell">
        <p className="eyebrow">Bienvenido a Garpe</p>
        <h1>Iniciar sesión</h1>
        <p className="institutional-lead">
          Accede a tu cuenta para consultar tus pedidos, guardar direcciones y
          comprar más rápido.
        </p>
        <LoginForm nextPath={next} />
      </div>
    </section>
  );
}
