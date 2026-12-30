import type { Metadata } from "next";
import { RecoverForm } from "@/features/customer/auth-forms";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Recuperar contraseña",
  robots: { index: false, follow: false },
};

export default function Page() {
  return (
    <section className="container-shell institutional-page">
      <div className="auth-shell">
        <p className="eyebrow">Acceso a tu cuenta</p>
        <h1>Recuperar contraseña</h1>
        <p className="institutional-lead">
          Ingresa el correo asociado a tu cuenta y te enviaremos los pasos para
          restablecer tu acceso.
        </p>
        <RecoverForm />
      </div>
    </section>
  );
}
