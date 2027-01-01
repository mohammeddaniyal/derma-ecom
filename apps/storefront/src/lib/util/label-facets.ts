import { PRODUCT_INDEX_NAME } from "./search-currency"

export type LabelFacetItem = {
  label: string
  value: string
  count: number
  isRefined: boolean
}

export type LabelFacetGroup = {
  key: string
  title: string
  items: LabelFacetItem[]
}

const PREFERRED_GROUP_ORDER = ["skin type", "concern", "skin concern", "tags"]

const toTitleCase = (value: string) =>
  value
    .replace(/[-_]+/g, " ")
    .trim()
    .replace(/\b\w/g, (char) => char.toUpperCase())

/**
 * Extracts the first `concern:*` product tag or indexed label string and
 * formats it for subtle product-card display. Returns `null` when absent.
 */
export function getPrimaryConcernLabel(
  tags:
    | ReadonlyArray<string | { value?: string | null } | null | undefined>
    | null
    | undefined
): string | null {
  if (!tags?.length) {
    return null
  }

  for (const tag of tags) {
    const raw = typeof tag === "string" ? tag : tag?.value
    if (typeof raw !== "string") {
      continue
    }
    const trimmed = raw.trim()
    const separator = trimmed.indexOf(":")
    if (separator < 1 || separator >= trimmed.length - 1) {
      continue
    }
    const prefix = trimmed.slice(0, separator).trim().toLowerCase()
    if (
      prefix === "concern" ||
      prefix === "concerns" ||
      prefix === "skin concern" ||
      prefix === "skin concerns"
    ) {
      const formatted = toTitleCase(trimmed.slice(separator + 1))
      return formatted || null
    }
  }

  return null
}

/**
 * Builds the InstantSearch default-routing URL for filtering `/store` by a
 * single indexed product label/tag value (e.g. `concern:barrier-care`).
 */
export function buildLabelFilterHref(labelValue: string): string {
  const key = encodeURIComponent(
    `${PRODUCT_INDEX_NAME}[refinementList][labels][0]`
  )
  return `/store?${key}=${encodeURIComponent(labelValue)}`
}

/**
 * Builds the InstantSearch default-routing URL for pre-filling `/store` with a
 * search query (e.g. `Niacinamide` or `Salicylic`).
 */
export function buildSearchQueryHref(query: string): string {
  const key = encodeURIComponent(`${PRODUCT_INDEX_NAME}[query]`)
  return `/store?${key}=${encodeURIComponent(query.trim())}`
}

/**
 * Groups indexed product tags (`labels[]`) by an optional `Group:Value` prefix
 * so skincare facets such as `Skin Type:Oily` or `Concern:Hydration` appear in
 * dedicated sections once real D-04 product tags exist. Returns an empty array
 * when there are no tags, avoiding empty or misleading filter groups.
 */
export function groupLabelFacets(items: LabelFacetItem[]): LabelFacetGroup[] {
  if (!items.length) {
    return []
  }

  const groups = new Map<string, LabelFacetGroup>()

  for (const item of items) {
    const separator = item.label.indexOf(":")
    const hasPrefix = separator > 0 && separator < item.label.length - 1
    const title = hasPrefix ? item.label.slice(0, separator).trim() : "Tags"
    const displayLabel = hasPrefix
      ? toTitleCase(item.label.slice(separator + 1))
      : item.label
    const key = title.toLowerCase()

    if (!groups.has(key)) {
      groups.set(key, { key, title, items: [] })
    }

    groups.get(key)!.items.push({
      ...item,
      label: displayLabel,
    })
  }

  return Array.from(groups.values()).sort((a, b) => {
    const aIdx = PREFERRED_GROUP_ORDER.indexOf(a.key)
    const bIdx = PREFERRED_GROUP_ORDER.indexOf(b.key)
    if (aIdx !== -1 && bIdx !== -1) {
      return aIdx - bIdx
    }
    if (aIdx !== -1) {
      return -1
    }
    if (bIdx !== -1) {
      return 1
    }
    return a.title.localeCompare(b.title)
  })
}
