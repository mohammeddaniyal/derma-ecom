import { Container, clx } from "@modules/common/components/ui"
import Image from "next/image"
import React from "react"

import PlaceholderImage from "@modules/common/icons/placeholder-image"

type ThumbnailProps = {
  thumbnail?: string | null
  images?: { url?: string }[] | null
  size?: "small" | "medium" | "large" | "full" | "square"
  isFeatured?: boolean
  fit?: "cover" | "contain"
  priority?: boolean
  className?: string
  alt?: string
  "data-testid"?: string
}

const getSizesForSize = (size: NonNullable<ThumbnailProps["size"]>) => {
  switch (size) {
    case "square":
    case "small":
      return "96px"
    case "medium":
      return "290px"
    case "large":
      return "440px"
    case "full":
    default:
      return "(max-width: 767px) 46vw, (max-width: 1023px) 30vw, (max-width: 1279px) 24vw, 290px"
  }
}

const Thumbnail: React.FC<ThumbnailProps> = ({
  thumbnail,
  images,
  size = "small",
  isFeatured: _isFeatured,
  fit = "contain",
  priority = false,
  className,
  alt = "",
  "data-testid": dataTestid,
}) => {
  const initialImage = thumbnail || images?.[0]?.url

  return (
    <Container
      className={clx(
        "relative w-full aspect-square overflow-hidden rounded-lg border border-line/70 bg-frame p-0 transition-colors duration-150 motion-reduce:transition-none group-hover:border-line-strong",
        {
          "w-[180px]": size === "small",
          "w-[290px]": size === "medium",
          "w-[440px]": size === "large",
          "w-full": size === "full" || size === "square",
        },
        className
      )}
      data-testid={dataTestid}
    >
      <ImageOrPlaceholder
        image={initialImage}
        size={size}
        alt={alt}
        fit={fit}
        priority={priority}
      />
    </Container>
  )
}

const ImageOrPlaceholder = ({
  image,
  size = "small",
  alt,
  fit = "contain",
  priority = false,
}: Pick<ThumbnailProps, "size" | "alt" | "fit" | "priority"> & {
  image?: string
}) => {
  return image ? (
    <Image
      src={image}
      alt={alt ?? ""}
      className={clx(
        "absolute inset-0 object-center transition-transform duration-300 ease-out motion-reduce:transition-none group-hover:scale-[1.03] motion-reduce:group-hover:scale-100",
        fit === "contain"
          ? "object-contain p-2 sm:p-3 mix-blend-multiply"
          : "object-cover"
      )}
      draggable={false}
      quality={75}
      priority={priority}
      loading={priority ? "eager" : undefined}
      sizes={getSizesForSize(size)}
      fill
    />
  ) : (
    <div className="w-full h-full absolute inset-0 flex items-center justify-center text-ink-muted">
      <PlaceholderImage size={size === "small" ? 16 : 24} />
    </div>
  )
}

export default Thumbnail
