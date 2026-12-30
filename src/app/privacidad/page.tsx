import type { Metadata } from "next";
import Link from "next/link";
import { storefront } from "@/config/storefront";

export const metadata: Metadata = {
  title: "Política de privacidad",
  alternates: { canonical: "/privacidad" },
};

export default function Page() {
  return (
    <section className="container-shell institutional-page">
      <p className="eyebrow">Protección de datos · Perú</p>
      <h1>Política de privacidad</h1>
      <p className="institutional-lead">
        En {storefront.name} protegemos tus datos personales conforme a la Ley
        N.° 29733 (Ley de Protección de Datos Personales del Perú) y su
        reglamento.
      </p>

      <div className="legal-content">
        <div className="legal-section">
          <h2>1. Datos que recopilamos</h2>
          <p>
            Recopilamos únicamente la información necesaria para gestionar tu
            cuenta, procesar tus compras y coordinar la entrega de tus pedidos:
            nombre, apellidos, correo electrónico, teléfono y dirección de
            envío.
          </p>
        </div>

        <div className="legal-section">
          <h2>2. Cookies de sesión y carrito</h2>
          <p>
            Utilizamos cookies estrictamente necesarias y seguras (`HttpOnly`)
            para mantener tu carrito de compras y tu sesión autenticada sin
            exponer credenciales en el navegador. No activamos medición
            analítica opcional sin tu consentimiento previo.
          </p>
        </div>

        <div className="legal-section">
          <h2>3. Seguridad en los pagos</h2>
          <p>
            El sitio no almacena datos de tarjetas ni credenciales bancarias.
            Los pagos se procesan mediante los proveedores autorizados
            integrados en el checkout.
          </p>
        </div>

        <div className="legal-section">
          <h2>4. Derechos ARCO</h2>
          <p>
            Puedes solicitar el acceso, rectificación, cancelación u oposición
            al tratamiento de tus datos personales comunicándote a través de{" "}
            <Link href="/contacto" className="auth-inline-link">
              nuestros canales de contacto
            </Link>
            .
          </p>
        </div>
      </div>
    </section>
  );
}
