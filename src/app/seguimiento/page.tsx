import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, PackageSearch } from "lucide-react";
import { getSessionTokenCookie } from "@/lib/medusa/cookies";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Seguimiento de pedidos",
  robots: { index: false, follow: false },
};

export default async function Page() {
  const token = await getSessionTokenCookie();

  return (
    <section className="container-shell institutional-page">
      <p className="eyebrow">Atención al cliente</p>
      <h1>Seguimiento de pedidos</h1>
      <div className="contact-card">
        <PackageSearch size={30} strokeWidth={1.3} aria-hidden="true" />
        <h2>Consulta el estado de tus compras de forma segura</h2>
        {token ? (
          <>
            <p>
              Tienes una sesión activa. Revisa el detalle y estado actualizado de
              todos tus pedidos directamente en tu historial.
            </p>
            <Button asChild>
              <Link href="/mi-cuenta/pedidos">
                Ver mis pedidos <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </Button>
          </>
        ) : (
          <>
            <p>
              Por tu privacidad y seguridad, no mostramos pedidos públicamente
              solo con un número de orden. Inicia sesión en tu cuenta para
              consultar tu historial o contáctanos si compraste como invitado.
            </p>
            <div className="flex flex-wrap gap-3">
              <Button asChild>
                <Link href="/ingresar?next=/mi-cuenta/pedidos">
                  Iniciar sesión <ArrowRight size={16} aria-hidden="true" />
                </Link>
              </Button>
              <Button asChild variant="outline">
                <Link href="/contacto">Contactar soporte</Link>
              </Button>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
