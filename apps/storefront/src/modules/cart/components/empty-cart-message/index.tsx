import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { buttonClassName } from "@modules/common/components/ui"

const EmptyCartMessage = () => {
  return (
    <div
      className="mx-auto flex max-w-lg flex-col items-start gap-4 rounded-xl border border-line bg-surface px-6 py-12 my-8 sm:px-8 sm:py-16"
      data-testid="empty-cart-message"
    >
      <h1 className="font-display text-2xl font-semibold tracking-[-0.015em] text-ink md:text-[32px]">
        Your bag is empty
      </h1>
      <p className="text-sm leading-6 text-ink-secondary sm:text-base">
        Browse the catalogue to add products to your bag.
      </p>
      <LocalizedClientLink
        href="/store"
        className={buttonClassName({
          variant: "accent",
          size: "large",
          className: "mt-2",
        })}
      >
        Explore products
      </LocalizedClientLink>
    </div>
  )
}

export default EmptyCartMessage
