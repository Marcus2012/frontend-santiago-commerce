"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown } from "lucide-react";
import type { NavigationItem } from "@/config/brands/garpe";
import type { Category } from "@/types/commerce";

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function MainNav({
  items,
  categories,
}: {
  items: readonly NavigationItem[];
  categories: Pick<Category, "id" | "name" | "handle">[];
}) {
  const pathname = usePathname();
  const detailsRef = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    if (detailsRef.current) detailsRef.current.open = false;
  }, [pathname]);

  useEffect(() => {
    const onPointerDown = (event: PointerEvent) => {
      const details = detailsRef.current;
      if (details?.open && event.target instanceof Node && !details.contains(event.target)) {
        details.open = false;
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      const details = detailsRef.current;
      if (event.key === "Escape" && details?.open) {
        details.open = false;
        details.querySelector("summary")?.focus();
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  const [first, ...rest] = items;
  const categoriesActive = pathname.startsWith("/categorias/");

  const renderLink = (item: NavigationItem) => {
    const active = isActive(pathname, item.href);
    return (
      <li key={item.href}>
        <Link href={item.href} className="main-nav-link" aria-current={active ? "page" : undefined}>
          {item.label}
        </Link>
      </li>
    );
  };

  return (
    <nav aria-label="Navegación principal" className="main-nav">
      <ul role="list">
        {first && renderLink(first)}
        {categories.length > 0 && (
          <li>
            <details ref={detailsRef} className="category-dropdown">
              <summary className="main-nav-link" data-active={categoriesActive || undefined}>
                Categorías <ChevronDown size={14} aria-hidden="true" className="category-dropdown-chevron" />
              </summary>
              <div className="category-dropdown-panel">
                <ul role="list">
                  {categories.map((category) => (
                    <li key={category.id}>
                      <Link
                        href={`/categorias/${encodeURIComponent(category.handle)}`}
                        aria-current={pathname === `/categorias/${category.handle}` ? "page" : undefined}
                      >
                        {category.name}
                      </Link>
                    </li>
                  ))}
                  <li className="category-dropdown-all">
                    <Link href="/catalogo">Ver todo el catálogo</Link>
                  </li>
                </ul>
              </div>
            </details>
          </li>
        )}
        {rest.map(renderLink)}
      </ul>
    </nav>
  );
}
