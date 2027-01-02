"use client"

import { HttpTypes } from "@medusajs/types"
import { useSearchParams } from "next/navigation"
import { useMemo, useSyncExternalStore } from "react"
import ImageGallery from "."

const emptySubscribe = () => () => {}

const getImagesForVariant = (
  product: HttpTypes.StoreProduct,
  selectedVariantId?: string
) => {
  if (!selectedVariantId || !product.variants) {
    return product.images
  }

  const variant = product.variants.find((v) => v.id === selectedVariantId)
  if (!variant || !variant.images?.length) {
    return product.images
  }

  const imageIdsMap = new Map(variant.images.map((i) => [i.id, true]))
  const matched = product.images?.filter((i) => imageIdsMap.has(i.id)) ?? []
  return matched.length ? matched : product.images
}

/**
 * Shows the images of the variant selected with `?v_id=`. Product pages are
 * statically rendered, so the filter is only applied after hydration.
 */
const VariantImageGallery = ({
  product,
}: {
  product: HttpTypes.StoreProduct
}) => {
  const searchParams = useSearchParams()
  const isMounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  )

  const variantId = isMounted
    ? (searchParams.get("v_id") ?? undefined)
    : undefined
  const images = useMemo(
    () => getImagesForVariant(product, variantId) ?? [],
    [product, variantId]
  )

  const galleryKey = images.map((img) => img.id || img.url).join("|")

  return (
    <ImageGallery
      key={galleryKey || "empty"}
      images={images}
      productTitle={product.title}
    />
  )
}

export default VariantImageGallery
