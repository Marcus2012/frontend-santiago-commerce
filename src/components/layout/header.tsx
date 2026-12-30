import { MapPin, MessageCircle } from "lucide-react";
import { storefront } from "@/config/storefront";
import { getCategories } from "@/lib/medusa/catalog";
import { BrandIcon } from "@/components/brand-icon";
import { HeaderCartButton } from "@/components/cart/header-cart-button";
import { HeaderAccountLink } from "@/components/layout/header-account-link";
import { Brand } from "./brand";
import { MainNav } from "./main-nav";
import { MobileMenu } from "./mobile-menu";
import { SearchForm } from "./search-form";

export async function Header() {
  const categories = await getCategories();
  const navCategories = categories.data.map(({ id, name, handle }) => ({
    id,
    name,
    handle,
  }));
  const topbarHighlights = storefront.activeHighlights.filter(
    (h) => h.commercial && h.topbar,
  );

  return (
    <>
      <div className="announcement">
        <div className="container-shell announcement-inner">
          <ul role="list" className="announcement-claims">
            {topbarHighlights.length > 0 ? (
              topbarHighlights.map((h) => (
                <li key={h.id}>
                  <BrandIcon name={h.icon} size={16} />
                  <span>{h.topbarLabel ?? h.title}</span>
                </li>
              ))
            ) : (
              <li>{storefront.tagline}</li>
            )}
          </ul>
          {storefront.whatsapp && storefront.whatsappLabel ? (
            <a
              className="announcement-contact"
              href={`https://wa.me/${storefront.whatsapp}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <MessageCircle size={15} aria-hidden="true" /> Atención al cliente:{" "}
              {storefront.whatsappLabel}
            </a>
          ) : (
            <span className="announcement-contact">
              <MapPin size={14} aria-hidden="true" /> {storefront.locationLabel}
            </span>
          )}
        </div>
      </div>
      <header className="site-header">
        <div className="container-shell header-main">
          <div className="mobile-menu">
            <MobileMenu categories={navCategories} />
          </div>
          <Brand />
          <MainNav items={storefront.navigation} categories={navCategories} />
          <SearchForm className="header-search" />
          <div className="header-actions">
            <HeaderAccountLink />
            <HeaderCartButton />
          </div>
        </div>
      </header>
    </>
  );
}
