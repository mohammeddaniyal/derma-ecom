"use client"

import { XMarkMini } from "@medusajs/icons"
import { useClearRefinements, useCurrentRefinements } from "react-instantsearch"

import { indexedCurrency, priceAttribute } from "@lib/search-client"
import { convertToLocale } from "@lib/util/money"
import {
  CATEGORY_ATTRIBUTE,
  LABELS_ATTRIBUTE,
  OPTION_VALUES_ATTRIBUTE,
} from "./attributes"

type Refinement = ReturnType<
  typeof useCurrentRefinements
>["items"][number]["refinements"][number]

function refinementLabel(refinement: Refinement, currencyCode: string) {
  const { attribute, label, value, operator } = refinement

  if (attribute === OPTION_VALUES_ATTRIBUTE) {
    const separator = String(value).indexOf(":")

    return separator < 1
      ? label
      : `${String(value).slice(0, separator)}: ${String(value).slice(
          separator + 1
        )}`
  }

  if (attribute === priceAttribute("on_sale", currencyCode)) {
    return "On sale"
  }

  if (attribute === priceAttribute("min_price", currencyCode)) {
    const amount = convertToLocale({
      amount: Number(value),
      currency_code: indexedCurrency(currencyCode),
      maximumFractionDigits: 0,
    })

    return operator === "<=" || operator === "<"
      ? `Up to ${amount}`
      : `From ${amount}`
  }

  if (attribute === CATEGORY_ATTRIBUTE) {
    return `Category: ${label}`
  }

  if (attribute === LABELS_ATTRIBUTE) {
    const text = String(label)
    const separator = text.indexOf(":")
    if (separator > 0 && separator < text.length - 1) {
      return `${text.slice(0, separator).trim()}: ${text
        .slice(separator + 1)
        .trim()}`
    }
    return `Tag: ${text}`
  }

  return label
}

const CurrentRefinements = ({ currencyCode }: { currencyCode: string }) => {
  const { items, refine } = useCurrentRefinements()
  const { canRefine: canClearAll, refine: clearAll } = useClearRefinements()

  const refinements = items.flatMap((item) => item.refinements)

  if (!refinements.length) {
    return null
  }

  return (
    <div className="flex flex-col gap-y-2.5" data-testid="current-refinements">
      <div className="flex items-center justify-between gap-x-2">
        <span className="text-xs font-semibold uppercase tracking-[0.06em] text-ink-muted">
          Applied filters
        </span>
        {canClearAll && (
          <button
            type="button"
            onClick={clearAll}
            className="inline-flex min-h-[36px] items-center text-xs font-medium text-accent hover:text-accent-hover underline-offset-4 hover:underline"
            data-testid="clear-refinements"
          >
            Clear all
          </button>
        )}
      </div>

      <ul className="flex flex-wrap gap-2">
        {refinements.map((refinement) => {
          const label = refinementLabel(refinement, currencyCode)

          return (
            <li
              key={`${refinement.attribute}:${refinement.operator ?? ""}:${
                refinement.value
              }`}
            >
              <button
                type="button"
                onClick={() => refine(refinement)}
                aria-label={`Remove filter ${label}`}
                className="inline-flex min-h-[36px] items-center gap-x-1.5 rounded-full border border-accent/30 bg-accent-tint px-3 text-xs font-medium text-accent-ink transition-colors hover:border-accent hover:bg-accent-tint/80"
                data-testid="remove-refinement"
              >
                <span>{label}</span>
                <XMarkMini aria-hidden="true" className="h-3.5 w-3.5" />
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

export default CurrentRefinements
