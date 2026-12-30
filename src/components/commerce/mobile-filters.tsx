"use client";

import { SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

export function MobileFilters({
  children,
  activeCount = 0,
}: {
  children: React.ReactNode;
  activeCount?: number;
}) {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="outline">
          <SlidersHorizontal size={17} aria-hidden="true" />
          {activeCount > 0 ? `Filtrar (${activeCount})` : "Filtrar"}
        </Button>
      </SheetTrigger>
      <SheetContent>
        <SheetTitle className="mt-8 font-serif text-3xl text-primary">
          Filtrar artículos
        </SheetTitle>
        <SheetDescription className="mb-7 mt-2 text-sm text-muted-foreground">
          Ajusta las opciones disponibles para explorar el catálogo.
        </SheetDescription>
        {children}
      </SheetContent>
    </Sheet>
  );
}
