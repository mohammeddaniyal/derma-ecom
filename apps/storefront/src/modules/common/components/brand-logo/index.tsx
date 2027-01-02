import { BRAND_NAME, BRAND_NAME_ARABIC } from "@lib/util/brand"
import { clx } from "@modules/common/components/ui"

type BrandLogoProps = {
  tone?: "light" | "dark"
  size?: "sm" | "md"
  className?: string
}

/**
 * Client-safe inline SVG/typography lockup pairing the uppercase Latin wordmark
 * with the Arabic mark. Colors respond strictly to the surface tone prop.
 */
const BrandLogo = ({
  tone = "light",
  size = "md",
  className,
}: BrandLogoProps) => {
  const isDark = tone === "dark"

  return (
    <span
      className={clx(
        "inline-flex items-baseline gap-2 whitespace-nowrap select-none",
        className
      )}
    >
      <span
        className={clx(
          "font-display font-bold uppercase tracking-[-0.02em] leading-none",
          size === "sm" ? "text-[15px]" : "text-lg",
          isDark ? "text-on-dark" : "text-ink"
        )}
      >
        {BRAND_NAME.toUpperCase()}
      </span>
      <span
        lang="ar"
        dir="rtl"
        aria-hidden="true"
        className={clx(
          "font-sans font-semibold leading-none -translate-y-[0.08em]",
          size === "sm" ? "text-[13px]" : "text-[15px]",
          isDark ? "text-accent-tint" : "text-accent"
        )}
      >
        {BRAND_NAME_ARABIC}
      </span>
    </span>
  )
}

export default BrandLogo
