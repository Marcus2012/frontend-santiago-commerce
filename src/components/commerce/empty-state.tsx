import Link from "next/link";
import { ArrowRight, PackageOpen, SearchX } from "lucide-react";
import { Button } from "@/components/ui/button";

export function EmptyState({ title, description, search = false, action = true }: { title: string; description: string; search?: boolean; action?: boolean }) {
  const Icon = search ? SearchX : PackageOpen;
  return <div className="empty-state"><span className="empty-icon"><Icon size={31} strokeWidth={1.25} aria-hidden="true" /></span><h2>{title}</h2><p>{description}</p>{action && <Button asChild variant="outline"><Link href="/catalogo">Explorar catálogo <ArrowRight size={16} aria-hidden="true" /></Link></Button>}</div>;
}
