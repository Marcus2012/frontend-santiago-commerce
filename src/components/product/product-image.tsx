import Image from "next/image";
import { ImageIcon } from "lucide-react";
import { isAllowedImageSrc } from "@/config/env.public";

export function ProductImage({
  src,
  alt,
  priority = false,
  sizes = "(max-width: 480px) 90vw, (max-width: 767px) 45vw, (max-width: 1023px) 30vw, 23vw",
  className,
}: {
  src: string | null;
  alt: string;
  priority?: boolean;
  sizes?: string;
  className?: string;
}) {
  const allowed = isAllowedImageSrc(src);
  return (
    <div className={`product-image ${className ?? ""}`.trim()}>
      {allowed ? (
        <Image
          src={src}
          alt={alt}
          fill
          sizes={sizes}
          priority={priority}
          fetchPriority={priority ? "high" : undefined}
          className="object-contain p-5"
        />
      ) : (
        <div className="image-unavailable">
          <ImageIcon size={30} strokeWidth={1} aria-hidden="true" />
          <span>Imagen no disponible</span>
        </div>
      )}
    </div>
  );
}
