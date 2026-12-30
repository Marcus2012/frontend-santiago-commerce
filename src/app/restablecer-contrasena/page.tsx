import type { Metadata } from "next";
import { ResetPasswordForm } from "@/features/customer/reset-password-form";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Restablecer contraseña",
  robots: { index: false, follow: false },
};

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const token = typeof params.token === "string" ? params.token : "";
  const email = typeof params.email === "string" ? params.email : "";

  return (
    <section className="container-shell institutional-page">
      <div className="auth-shell">
        <p className="eyebrow">Seguridad de tu cuenta</p>
        <h1>Restablecer contraseña</h1>
        <p className="institutional-lead">
          Define una nueva contraseña para volver a acceder a tu cuenta.
        </p>
        <ResetPasswordForm initialToken={token} initialEmail={email} />
      </div>
    </section>
  );
}
