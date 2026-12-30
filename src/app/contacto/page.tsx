import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, MessageCircle } from "lucide-react";
import { storefront } from "@/config/storefront";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Contacto", alternates: { canonical: "/contacto" } };
export default function Page() {
  return <section className="container-shell institutional-page"><p className="eyebrow">Estamos para escucharte</p><h1>Conversemos sobre<br /><em>ese detalle especial.</em></h1><p className="institutional-lead">¿Buscas un artículo en particular o quieres saber más sobre nuestras colecciones? Nos encantará conocer lo que tienes en mente.</p><div className="contact-card"><MessageCircle size={30} strokeWidth={1.25} aria-hidden="true" /><h2>Contacto Garpe</h2>{storefront.whatsapp ? <><p>Escríbenos a nuestro WhatsApp comercial.</p><Button asChild><a href={`https://wa.me/${storefront.whatsapp}`} target="_blank" rel="noopener noreferrer">Abrir WhatsApp <ArrowUpRight size={17} aria-hidden="true" /></a></Button></> : <p>Próximamente publicaremos nuestros canales de atención en este espacio.</p>}</div><Link href="/catalogo" className="text-link">Mientras tanto, explora nuestro catálogo <ArrowUpRight size={16} aria-hidden="true" /></Link></section>;
}
