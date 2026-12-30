import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSessionTokenCookie } from "@/lib/medusa/cookies";
import { getCustomerProfile } from "@/lib/medusa/customer";
import { RegisterForm } from "@/features/customer/auth-forms";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Crear cuenta",
  robots: { index: false, follow: false },
};

export default async function Page() {
  const token = await getSessionTokenCookie();
  if (token) {
    const profile = await getCustomerProfile(token);
    if (profile.ok) {
      redirect("/mi-cuenta");
    }
  }

  return (
    <section className="container-shell institutional-page">
      <div className="auth-shell">
        <p className="eyebrow">Tu espacio personal</p>
        <h1>Crear cuenta</h1>
        <p className="institutional-lead">
          Regístrate para guardar tus direcciones de entrega y seguir cada uno
          de tus pedidos.
        </p>
        <RegisterForm />
      </div>
    </section>
  );
}
