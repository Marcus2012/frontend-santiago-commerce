import type { Metadata } from "next";
import { Suspense } from "react";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { PreviewNotice } from "@/components/layout/preview-notice";
import { WhatsAppLink } from "@/components/layout/whatsapp-link";
import { NavigationProgress } from "@/components/layout/navigation-progress";
import { CartDrawer } from "@/components/cart/cart-drawer";
import { StorefrontSessionProvider } from "@/features/cart/cart-context";
import { getStoreOrigin } from "@/config/env.server";
import { storefront } from "@/config/storefront";
import "@/styles/globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(getStoreOrigin()),
  title: {
    default: `${storefront.name} | ${storefront.countryName}`,
    template: `%s | ${storefront.name}`,
  },
  description: storefront.description,
  robots:
    process.env.APP_ENV === "production"
      ? { index: true, follow: true }
      : { index: false, follow: false },
  openGraph: {
    type: "website",
    locale: storefront.openGraphLocale,
    siteName: storefront.name,
    title: storefront.name,
    description: storefront.description,
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang={storefront.locale}>
      <body>
        <StorefrontSessionProvider>
          <Suspense fallback={null}>
            <NavigationProgress />
          </Suspense>
          <a href="#contenido" className="skip-link">
            Saltar al contenido
          </a>
          <Header />
          <PreviewNotice />
          <main id="contenido" tabIndex={-1}>
            {children}
          </main>
          <Footer />
          <WhatsAppLink />
          <CartDrawer />
        </StorefrontSessionProvider>
      </body>
    </html>
  );
}
