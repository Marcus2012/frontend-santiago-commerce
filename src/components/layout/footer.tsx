import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { isAllowedImageSrc } from "@/config/env.public";
import { storefront } from "@/config/storefront";
import { Brand } from "./brand";

export function Footer() {
  const footerImage =
    storefront.footerImage && isAllowedImageSrc(storefront.footerImage.src)
      ? storefront.footerImage
      : null;

  return (
    <footer className="site-footer">
      {footerImage && (
        <div className="footer-bg-media" aria-hidden="true">
          <Image
            src={footerImage.src}
            alt=""
            fill
            sizes="(max-width: 1080px) 100vw, 1080px"
            className="object-cover object-center"
          />
        </div>
      )}
      <div className="container-shell footer-shell">
        <div className="footer-main">
          <div className="footer-brand">
            <Brand inverse />
            <p>
              Un espacio para la fe.
              <br />
              Un detalle con significado.
            </p>
          </div>
          <nav aria-label={`Explora ${storefront.shortName}`}>
            <h2>Explora</h2>
            <Link href="/catalogo">Nuestro catálogo</Link>
            <Link href="/promociones">Promociones</Link>
            <Link href="/nosotros">Sobre {storefront.shortName}</Link>
            <Link href="/contacto">Contacto</Link>
          </nav>
          <nav aria-label="Ayuda">
            <h2>Tu compra</h2>
            <Link href="/carrito">Mi carrito</Link>
            <Link href="/mi-cuenta">Mi cuenta</Link>
            <Link href="/seguimiento">Seguimiento de pedidos</Link>
            <Link href="/envios-y-devoluciones">Envíos y devoluciones</Link>
          </nav>
          <nav aria-label="Información legal">
            <h2>Legal</h2>
            <Link href="/privacidad">Política de privacidad</Link>
            <Link href="/terminos">Términos y condiciones</Link>
            <Link href="/libro-de-reclamaciones">Libro de Reclamaciones</Link>
          </nav>
          <div className="footer-message">
            <span className="footer-ornament" aria-hidden="true">
              ✧
            </span>
            <p>
              Detalles que acompañan
              <br />
              <em>lo que crees.</em>
            </p>
            {storefront.whatsapp && (
              <a
                href={`https://wa.me/${storefront.whatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                Escríbenos por WhatsApp{" "}
                <ArrowUpRight size={14} aria-hidden="true" />
              </a>
            )}
          </div>
        </div>
        <div className="footer-bottom">
          <span>
            © {new Date().getFullYear()} {storefront.name}
          </span>
          <span>
            {storefront.countryName} <span aria-hidden="true">·</span>{" "}
            {storefront.currency} / {storefront.currencySymbol}
          </span>
        </div>
      </div>
    </footer>
  );
}
