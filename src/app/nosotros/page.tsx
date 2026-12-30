import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Nosotros", alternates: { canonical: "/nosotros" } };
export default function Page() {
  return <section className="container-shell institutional-page"><p className="eyebrow">Artículos Religiosos GARPE · Perú</p><h1>Un espacio para la fe.<br /><em>Un detalle con significado.</em></h1><p className="institutional-lead">En Garpe, este espacio está dedicado a los artículos religiosos y a los símbolos que acompañan la vida espiritual.</p><div className="about-quote"><span aria-hidden="true">✧</span><p>Hay detalles que nos recuerdan<br />lo que llevamos en el corazón.</p></div><Button asChild size="lg"><Link href="/catalogo">Descubre nuestro catálogo <ArrowRight size={18} aria-hidden="true" /></Link></Button></section>;
}
