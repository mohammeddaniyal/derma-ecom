import { Text, clx } from "@modules/common/components/ui"
import { VariantPrice } from "types/global"

export default async function PreviewPrice({ price }: { price: VariantPrice }) {
  if (!price) {
    return null
  }

  return (
    <>
      {price.price_type === "sale" && (
        <Text
          as="span"
          className="text-xs leading-5 text-ink-muted line-through tabular-nums"
          data-testid="original-price"
        >
          {price.original_price}
        </Text>
      )}
      <Text
        as="span"
        className={clx("text-sm leading-5 tabular-nums", {
          "font-medium text-status-error-fg": price.price_type === "sale",
          "text-ink-secondary": price.price_type !== "sale",
        })}
        data-testid="price"
      >
        {price.calculated_price}
      </Text>
    </>
  )
}
