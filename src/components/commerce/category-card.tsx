import Link from "next/link";
import Image from "next/image";
import { ChevronRight } from "lucide-react";
import { BrandIcon } from "@/components/brand-icon";
import { storefront } from "@/config/storefront";
import type { Category } from "@/types/commerce";

export function CategoryCard({ category }: { category: Category }) {
  const visual = storefront.categoryVisuals[category.handle];
  const image = visual?.image ?? null;
  const icon = visual?.icon ?? storefront.defaultCategoryIcon;

  return (
    <Link href={`/categorias/${encodeURIComponent(category.handle)}`} className="category-card">
      <div className="category-visual">
        {image ? (
          <Image
            src={image.src}
            alt=""
            fill
            sizes="(max-width: 639px) 92vw, (max-width: 1023px) 45vw, 260px"
            className="object-cover"
          />
        ) : (
          <div className="category-typography" aria-hidden="true">
            <span className="category-initial">{category.name.charAt(0)}</span>
          </div>
        )}
      </div>
      <div className="category-card-bottom">
        <div className="category-card-name">
          <span className="category-card-icon">
            <BrandIcon name={icon} size={26} strokeWidth={1.4} />
          </span>
          <h3>{category.name}</h3>
        </div>
        <span className="category-card-cta">
          Ver colección <ChevronRight size={15} aria-hidden="true" />
        </span>
      </div>
    </Link>
  );
}
