import type { Metadata } from "next";
import Link from "next/link";
import { BookOpenCheck } from "lucide-react";
import { storefront } from "@/config/storefront";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Libro de Reclamaciones",
  alternates: { canonical: "/libro-de-reclamaciones" },
};

export default function Page() {
  return (
    <section className="container-shell institutional-page">
      <p className="eyebrow">INDECOPI · Código de Protección al Consumidor</p>
      <h1>Libro de Reclamaciones Virtual</h1>
      <p className="institutional-lead">
        Conforme a lo establecido en el Código de Protección y Defensa del
        Consumidor (Ley N.° 29571), este espacio está destinado al registro de
        quejas y reclamos de los clientes de {storefront.name}.
      </p>

      <div className="reclamaciones-card">
        <div className="flex items-center gap-3 text-primary">
          <BookOpenCheck size={28} strokeWidth={1.4} aria-hidden="true" />
          <h2 className="font-serif text-2xl font-bold">
            Estado de habilitación del registro en línea
          </h2>
        </div>
        <p className="detail-note mt-4">
          El formulario oficial de registro con numeración correlativa y envío
          automático de constancia se habilitará en cuanto {storefront.name}{" "}
          confirme su razón social, RUC, dirección comercial y casilla oficial
          de recepción de reclamos. No simulamos el envío de hojas de
          reclamación sin respaldo real.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button asChild>
            <Link href="/contacto">Ir a Contacto</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/catalogo">Volver al catálogo</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
