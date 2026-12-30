import Link from "next/link";
import { storefront } from "@/config/storefront";

export function Brand({ inverse = false }: { inverse?: boolean }) {
  return (
    <Link
      href="/"
      aria-label={`${storefront.name}, inicio`}
      className={`brand ${inverse ? "brand-inverse" : ""}`}
    >
      <span className="brand-caption">{storefront.caption}</span>
      <span className="brand-name">
        {storefront.shortName}
        <span className="brand-period" aria-hidden="true">
          .
        </span>
      </span>
    </Link>
  );
}
