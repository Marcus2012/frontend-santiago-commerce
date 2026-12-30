import { MessageCircle } from "lucide-react";
import { storefront } from "@/config/storefront";

export function WhatsAppLink() {
  if (!storefront.whatsapp) return null;
  return (
    <a
      href={`https://wa.me/${storefront.whatsapp}`}
      target="_blank"
      rel="noopener noreferrer"
      className="whatsapp-link"
      aria-label={`Contactar a ${storefront.shortName} por WhatsApp (abre una nueva pestaña)`}
    >
      <MessageCircle size={30} aria-hidden="true" />
    </a>
  );
}
