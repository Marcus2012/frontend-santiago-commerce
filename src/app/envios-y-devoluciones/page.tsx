import type { Metadata } from "next";
import Link from "next/link";
import { storefront } from "@/config/storefront";

export const metadata: Metadata = {
  title: "Envíos y devoluciones",
  alternates: { canonical: "/envios-y-devoluciones" },
};

export default function Page() {
  return (
    <section className="container-shell institutional-page">
      <p className="eyebrow">{storefront.name} · Perú</p>
      <h1>Envíos y devoluciones</h1>
      <p className="institutional-lead">
        Información general sobre el despacho de pedidos, cobertura y cambios en
        nuestra tienda en línea.
      </p>

      <div className="legal-content">
        <div className="legal-section">
          <h2>1. Cobertura y tarifas de envío</h2>
          <p>
            Las modalidades de entrega disponibles y sus costos exactos se
            muestran directamente durante el checkout según la dirección de
            destino registrada. No publicamos tarifas ni plazos fijos hasta que
            el transportista o la opción de entrega sean confirmados en el
            pedido.
          </p>
        </div>

        <div className="legal-section">
          <h2>2. Revisión al recibir tu pedido</h2>
          <p>
            Al recibir tu compra, verifica que el empaque y el artículo se
            encuentren en buenas condiciones. Si notas algún inconveniente o
            daño de transporte, comunícate con nosotros a la brevedad indicando
            el número de tu pedido.
          </p>
        </div>

        <div className="legal-section">
          <h2>3. Cambios y devoluciones</h2>
          <p>
            Las condiciones detalladas de plazos, excepciones y procedimiento de
            devolución serán publicadas íntegramente tras la aprobación final de
            operaciones de {storefront.name}. Para cualquier consulta previa,
            puedes escribirnos desde nuestra{" "}
            <Link href="/contacto" className="auth-inline-link">
              página de contacto
            </Link>
            .
          </p>
        </div>
      </div>
    </section>
  );
}
