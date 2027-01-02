"use client"

import { ChevronLeftMini, ChevronRightMini } from "@medusajs/icons"
import { HttpTypes } from "@medusajs/types"
import { clx } from "@modules/common/components/ui"
import PlaceholderImage from "@modules/common/icons/placeholder-image"
import Image from "next/image"
import { useState } from "react"

type ImageGalleryProps = {
  images: HttpTypes.StoreProductImage[]
  productTitle?: string | null
}

const ImageGallery = ({ images, productTitle }: ImageGalleryProps) => {
  const validImages = images.filter((image) => Boolean(image.url))
  const [selectedIndex, setSelectedIndex] = useState(0)

  const safeIndex =
    validImages.length > 0
      ? Math.min(selectedIndex, validImages.length - 1)
      : 0
  const activeImage = validImages[safeIndex]
  const labelBase = productTitle?.trim() || "Product"

  const goPrev = () => {
    if (validImages.length <= 1) return
    setSelectedIndex((prev) =>
      prev === 0 ? validImages.length - 1 : prev - 1
    )
  }

  const goNext = () => {
    if (validImages.length <= 1) return
    setSelectedIndex((prev) =>
      prev === validImages.length - 1 ? 0 : prev + 1
    )
  }

  return (
    <div className="flex flex-col gap-3 sm:gap-4" data-testid="image-gallery">
      <div className="relative aspect-square w-full overflow-hidden rounded-xl border border-line/70 bg-frame">
        {activeImage?.url ? (
          <Image
            key={activeImage.id || activeImage.url}
            src={activeImage.url}
            alt={
              validImages.length > 1
                ? `${labelBase} image ${safeIndex + 1} of ${validImages.length}`
                : labelBase
            }
            fill
            priority={safeIndex === 0}
            quality={80}
            sizes="(max-width: 1023px) 100vw, 55vw"
            className="object-contain object-center p-4 sm:p-8 mix-blend-multiply"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-ink-muted">
            <PlaceholderImage size={32} />
          </div>
        )}

        {validImages.length > 1 && (
          <>
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous image"
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-line bg-canvas/90 text-ink shadow-sm transition-colors hover:bg-canvas focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent absolute left-3 top-1/2 -translate-y-1/2"
              data-testid="gallery-prev"
            >
              <ChevronLeftMini aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Next image"
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-line bg-canvas/90 text-ink shadow-sm transition-colors hover:bg-canvas focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent absolute right-3 top-1/2 -translate-y-1/2"
              data-testid="gallery-next"
            >
              <ChevronRightMini aria-hidden="true" />
            </button>
          </>
        )}
      </div>

      {validImages.length > 1 && (
        <div
          className="flex gap-2.5 overflow-x-auto pb-1 no-scrollbar"
          role="group"
          aria-label="Product image thumbnails"
        >
          {validImages.map((image, index) => {
            const isSelected = index === safeIndex
            return (
              <button
                key={image.id || `${image.url}-${index}`}
                type="button"
                onClick={() => setSelectedIndex(index)}
                aria-label={`View image ${index + 1} of ${validImages.length}`}
                aria-current={isSelected ? "true" : undefined}
                className={clx(
                  "relative h-[72px] w-[72px] shrink-0 overflow-hidden rounded-lg border bg-frame transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:h-20 sm:w-20",
                  isSelected
                    ? "border-accent ring-1 ring-accent"
                    : "border-line hover:border-line-strong"
                )}
                data-testid="gallery-thumbnail"
              >
                <Image
                  src={image.url}
                  alt=""
                  fill
                  quality={65}
                  sizes="80px"
                  className="object-contain object-center p-1.5 mix-blend-multiply"
                />
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default ImageGallery
