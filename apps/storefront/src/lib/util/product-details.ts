import { HttpTypes } from "@medusajs/types"

export type SpecRow = {
  label: string
  value: string
}

export type ExtractedProductDetails = {
  skinTypes: string[]
  skinConcerns: string[]
  ingredients: string | null
  howToUse: string | null
  benefits: string[]
  warnings: string | null
  specifications: SpecRow[]
}

const asNonEmptyString = (value: unknown): string | null => {
  if (typeof value !== "string") {
    return null
  }
  const trimmed = value.trim()
  return trimmed.length > 0 ? trimmed : null
}

const asStringList = (value: unknown): string[] => {
  if (Array.isArray(value)) {
    return value
      .map((item) => asNonEmptyString(item))
      .filter((item): item is string => item !== null)
  }

  const single = asNonEmptyString(value)
  if (!single) {
    return []
  }

  // Allow comma/newline separated values in admin metadata strings.
  return single
    .split(/[\n,]/)
    .map((item) => item.trim())
    .filter(Boolean)
}

const extractPrefixedTags = (
  tags: HttpTypes.StoreProductTag[] | null | undefined,
  prefixes: string[]
): string[] => {
  if (!tags?.length) {
    return []
  }

  const normalized = prefixes.map((p) => p.toLowerCase())
  const results: string[] = []

  for (const tag of tags) {
    const raw = asNonEmptyString(tag.value)
    if (!raw) {
      continue
    }
    const separator = raw.indexOf(":")
    if (separator < 1 || separator >= raw.length - 1) {
      continue
    }
    const prefix = raw.slice(0, separator).trim().toLowerCase()
    const val = raw.slice(separator + 1).trim()
    if (normalized.includes(prefix) && val) {
      results.push(val)
    }
  }

  return results
}

const uniqueList = (values: string[]): string[] =>
  Array.from(new Set(values))

/**
 * Extracts verified product metadata and standard specifications for the PDP.
 * Empty or missing fields are omitted so no fabricated placeholders render.
 */
export const extractProductDetails = (
  product: HttpTypes.StoreProduct
): ExtractedProductDetails => {
  const metadata = (product.metadata ?? {}) as Record<string, unknown>

  const skinTypes = uniqueList([
    ...asStringList(metadata.skin_type ?? metadata.skin_types),
    ...extractPrefixedTags(product.tags, ["skin type", "skin types"]),
  ])

  const skinConcerns = uniqueList([
    ...asStringList(metadata.skin_concerns ?? metadata.concerns),
    ...extractPrefixedTags(product.tags, [
      "concern",
      "concerns",
      "skin concern",
      "skin concerns",
    ]),
  ])

  const ingredients =
    asNonEmptyString(metadata.ingredients) ??
    asNonEmptyString(metadata.key_ingredients) ??
    asNonEmptyString(metadata.inci)

  const howToUse =
    asNonEmptyString(metadata.how_to_use) ??
    asNonEmptyString(metadata.usage_instructions)

  const benefits = uniqueList(asStringList(metadata.benefits))

  const warnings =
    asNonEmptyString(metadata.warnings) ??
    asNonEmptyString(metadata.precautions)

  const specifications: SpecRow[] = []

  const netQuantity = asNonEmptyString(metadata.net_quantity)
  if (netQuantity) {
    specifications.push({ label: "Net quantity", value: netQuantity })
  }

  const shelfLife = asNonEmptyString(metadata.shelf_life)
  if (shelfLife) {
    specifications.push({ label: "Shelf life", value: shelfLife })
  }

  const material = asNonEmptyString(product.material)
  if (material) {
    specifications.push({ label: "Material", value: material })
  }

  const originCountry = asNonEmptyString(product.origin_country)
  if (originCountry) {
    specifications.push({ label: "Country of origin", value: originCountry })
  }

  const productType = asNonEmptyString(product.type?.value)
  if (productType) {
    specifications.push({ label: "Type", value: productType })
  }

  if (typeof product.weight === "number" && product.weight > 0) {
    specifications.push({ label: "Weight", value: `${product.weight} g` })
  }

  if (
    typeof product.length === "number" &&
    product.length > 0 &&
    typeof product.width === "number" &&
    product.width > 0 &&
    typeof product.height === "number" &&
    product.height > 0
  ) {
    specifications.push({
      label: "Dimensions",
      value: `${product.length} × ${product.width} × ${product.height}`,
    })
  }

  return {
    skinTypes,
    skinConcerns,
    ingredients,
    howToUse,
    benefits,
    warnings,
    specifications,
  }
}
