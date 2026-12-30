"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { ImageIcon, X, ZoomIn } from "lucide-react";
import { isAllowedImageSrc } from "@/config/env.public";
import type { ProductImageItem } from "@/types/commerce";
import { ProductImage } from "./product-image";

export function ProductGallery({
  images,
  productTitle,
}: {
  images: ProductImageItem[];
  productTitle: string;
}) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const dialogRef = useRef<HTMLDialogElement>(null);

  const safeIndex =
    selectedIndex >= 0 && selectedIndex < images.length ? selectedIndex : 0;
  const activeImage = images[safeIndex] ?? null;
  const canRenderZoom = Boolean(
    activeImage && isAllowedImageSrc(activeImage.url),
  );

  const mainAlt =
    images.length > 1
      ? `${productTitle} — imagen ${safeIndex + 1} de ${images.length}`
      : productTitle;

  return (
    <div className="product-gallery">
      <div className="product-gallery-stage">
        <ProductImage
          src={activeImage?.url ?? null}
          alt={mainAlt}
          priority={safeIndex === 0}
          sizes="(max-width: 767px) 92vw, 45vw"
        />
        {canRenderZoom && (
          <button
            type="button"
            className="gallery-zoom-trigger"
            onClick={() => dialogRef.current?.showModal()}
            aria-label={`Ampliar imagen de ${productTitle}`}
          >
            <ZoomIn size={16} aria-hidden="true" />
            <span>Ampliar</span>
          </button>
        )}
      </div>

      {images.length > 1 && (
        <div
          className="product-gallery-thumbs"
          role="group"
          aria-label="Miniaturas del artículo"
        >
          {images.map((img, index) => {
            const allowed = isAllowedImageSrc(img.url);
            const active = index === safeIndex;
            return (
              <button
                key={img.id}
                type="button"
                className="gallery-thumb"
                aria-pressed={active}
                aria-label={`Ver imagen ${index + 1} de ${images.length}: ${productTitle}`}
                onClick={() => setSelectedIndex(index)}
              >
                {allowed ? (
                  <Image
                    src={img.url}
                    alt=""
                    fill
                    sizes="80px"
                    className="object-contain p-1.5"
                  />
                ) : (
                  <span className="gallery-thumb-fallback" aria-hidden="true">
                    <ImageIcon size={16} strokeWidth={1.25} />
                    <span>{index + 1}</span>
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}

      {canRenderZoom && activeImage && (
        <dialog
          ref={dialogRef}
          className="gallery-zoom-dialog"
          aria-label={`Vista ampliada de ${productTitle}`}
          onClick={(event) => {
            if (event.target === dialogRef.current) {
              dialogRef.current?.close();
            }
          }}
          {...({ closedby: "any" } as Record<string, unknown>)}
        >
          <div className="gallery-zoom-shell">
            <div className="gallery-zoom-header">
              <p>{mainAlt}</p>
              <form method="dialog">
                <button
                  type="submit"
                  className="gallery-zoom-close"
                  aria-label="Cerrar vista ampliada"
                >
                  <X size={18} aria-hidden="true" />
                  <span>Cerrar</span>
                </button>
              </form>
            </div>
            <div className="gallery-zoom-canvas">
              <Image
                src={activeImage.url}
                alt={mainAlt}
                fill
                sizes="95vw"
                className="object-contain p-4"
              />
            </div>
          </div>
        </dialog>
      )}
    </div>
  );
}
