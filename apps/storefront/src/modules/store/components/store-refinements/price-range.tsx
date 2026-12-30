"use client"

import * as Slider from "@radix-ui/react-slider"
import { useState } from "react"
import { useRange } from "react-instantsearch"

import { indexedCurrency, priceAttribute } from "@lib/search-client"
import { getDefaultLocaleForCurrency } from "@lib/util/money"

function formatAmount(amount: number, currency: string) {
  try {
    return new Intl.NumberFormat(getDefaultLocaleForCurrency(currency), {
      style: "currency",
      currency: currency.toUpperCase(),
      maximumFractionDigits: 0,
    }).format(amount)
  } catch {
    return `${Math.round(amount)} ${currency.toUpperCase()}`
  }
}

const PriceRange = ({ currencyCode }: { currencyCode: string }) => {
  const { start, range, canRefine, refine } = useRange({
    attribute: priceAttribute("min_price", currencyCode),
  })
  const currency = indexedCurrency(currencyCode)
  const format = (amount: number) => formatAmount(amount, currency)

  const min = Math.floor(range.min ?? 0)
  const max = Math.ceil(range.max ?? 0)

  const from = Number.isFinite(start[0]) ? (start[0] as number) : min
  const to = Number.isFinite(start[1]) ? (start[1] as number) : max

  const [draftValue, setDraftValue] = useState<number[] | null>(null)
  const value = draftValue ?? [from, to]

  if (!canRefine || min >= max) {
    return null
  }

  return (
    <div className="flex flex-col gap-y-3">
      <span className="text-xs font-semibold uppercase tracking-[0.06em] text-ink-muted">
        Price
      </span>

      <div className="flex flex-col gap-y-3 px-1">
        <Slider.Root
          className="relative flex h-6 w-full touch-none select-none items-center"
          value={value}
          min={min}
          max={max}
          step={1}
          minStepsBetweenThumbs={0}
          onValueChange={setDraftValue}
          onValueCommit={(committed) => {
            setDraftValue(null)
            refine([committed[0], committed[1]])
          }}
          aria-label="Price range"
          data-testid="price-range"
        >
          <Slider.Track className="relative h-1 w-full grow rounded-full bg-line">
            <Slider.Range className="absolute h-full rounded-full bg-accent" />
          </Slider.Track>
          {value.map((_, index) => (
            <Slider.Thumb
              key={index}
              className="block h-5 w-5 rounded-full border-2 border-accent bg-canvas shadow-sm outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              aria-label={index === 0 ? "Minimum price" : "Maximum price"}
            />
          ))}
        </Slider.Root>

        <div className="flex items-center justify-between text-xs text-ink-secondary tabular-nums">
          <span>{format(value[0])}</span>
          <span>{format(value[1])}</span>
        </div>
      </div>
    </div>
  )
}

export default PriceRange
