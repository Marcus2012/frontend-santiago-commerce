"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Menu } from "lucide-react";
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { storefront } from "@/config/storefront";
import type { Category } from "@/types/commerce";

export function MobileMenu({ categories }: { categories: Pick<Category, "id" | "name" | "handle">[] }) {
  const [open, setOpen] = useState(false);
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" aria-label="Abrir menú">
          <Menu size={24} aria-hidden="true" />
        </Button>
      </SheetTrigger>
      <SheetContent>
        <SheetTitle className="mt-7 font-serif text-3xl text-primary">Explora {storefront.shortName}</SheetTitle>
        <SheetDescription className="mt-2 text-sm text-muted-foreground">Un espacio para acompañar tu fe.</SheetDescription>
        <nav aria-label="Navegación móvil" className="mt-8 flex flex-col">
          {storefront.mobileNavigation.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              className="flex min-h-13 items-center justify-between border-b border-border py-3 text-base"
            >
              {link.label}
              <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          ))}
        </nav>
        {categories.length > 0 && (
          <div className="mt-9">
            <p className="eyebrow mb-3">Categorías</p>
            {categories.map((category) => (
              <Link
                key={category.id}
                href={`/categorias/${encodeURIComponent(category.handle)}`}
                onClick={() => setOpen(false)}
                className="flex min-h-11 items-center text-primary"
              >
                {category.name}
              </Link>
            ))}
          </div>
        )}
        <div className="mt-auto flex flex-col gap-3 border-t border-border pt-6">
          <Link href="/mi-cuenta" onClick={() => setOpen(false)} className="text-sm font-medium text-primary">
            Mi cuenta
          </Link>
          <Link href="/seguimiento" onClick={() => setOpen(false)} className="text-sm text-muted-foreground">
            Seguimiento de pedidos
          </Link>
        </div>
      </SheetContent>
    </Sheet>
  );
}
