import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() { return <section className="container-shell institutional-page"><p className="eyebrow">Página no encontrada</p><h1>Este camino no está disponible.</h1><p className="institutional-lead">La página que buscas pudo cambiar de dirección o ya no está disponible.</p><Button asChild><Link href="/catalogo">Volver al catálogo</Link></Button></section>; }
