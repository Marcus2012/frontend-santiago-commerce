import Link from "next/link";
import { isLocalDemoEnabled } from "@/config/demo";

export function PreviewNotice() {
  if (process.env.APP_ENV === "production") return null;
  const demo = isLocalDemoEnabled(process.env.APP_ENV, process.env.STOREFRONT_DEMO_HOME);
  return (
    <aside className="preview-notice" aria-label="Vista previa para revisión">
      <div className="container-shell preview-notice-inner">
        <p><strong>Vista previa para revisión.</strong> Contenido y compras reales pendientes de validación.</p>
        {demo && <Link href="/demo/compra">Probar compra demo sin cobros</Link>}
      </div>
    </aside>
  );
}
