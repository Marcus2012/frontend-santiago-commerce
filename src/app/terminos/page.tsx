import type { Metadata } from "next";
import Link from "next/link";
import { storefront } from "@/config/storefront";

export const metadata: Metadata = {
  title: "Términos y condiciones",
  alternates: { canonical: "/terminos" },
};

export default function Page() {
  return (
    <section className="container-shell institutional-page">
      <p className="eyebrow">Condiciones de uso</p>
      <h1>Términos y condiciones</h1>
      <p className="institutional-lead">
        Condiciones generales aplicables a la navegación y compras realizadas en{" "}
        {storefront.name} ({storefront.countryName}).
      </p>

      <div className="legal-content">
        <div className="legal-section">
          <h2>1. Precios y moneda</h2>
          <p>
            Todos los precios mostrados en el catálogo corresponden a soles
            peruanos ({storefront.currency} / {storefront.currencySymbol}) y son
            calculados por el sistema comercial vigente al momento de la
            consulta y del checkout.
          </p>
        </div>

        <div className="legal-section">
          <h2>2. Disponibilidad y confirmación</h2>
          <p>
            La disponibilidad de cada variante se valida al momento de confirmar
            el pedido. Si algún artículo cambia de stock o precio antes del
            cierre de compra, se informará oportunamente para tu revisión antes
            de efectuar cualquier cobro.
          </p>
        </div>

        <div className="legal-section">
          <h2>3. Atención y reclamos</h2>
          <p>
            Ante cualquier consulta sobre tu pedido o experiencia de compra,
            tienes a disposición nuestra sección de{" "}
            <Link href="/contacto" className="auth-inline-link">
              Contacto
            </Link>{" "}
            y el{" "}
            <Link href="/libro-de-reclamaciones" className="auth-inline-link">
              Libro de Reclamaciones Virtual
            </Link>
            .
          </p>
        </div>
      </div>
    </section>
  );
}
