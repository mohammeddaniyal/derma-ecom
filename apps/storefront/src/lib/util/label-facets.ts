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
      ? item.label.slice(separator + 1).trim()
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
