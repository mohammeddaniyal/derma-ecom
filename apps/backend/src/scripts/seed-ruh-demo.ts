/**
 * PROVISIONAL DEV DEMO SEED — Ruh (روح) Skincare Catalogue.
 *
 * Non-destructive and idempotent:
 * - Creates 5 skincare categories: Cleansers, Serums, Moisturizers, Sun Protection, Lip Care.
 * - Creates 1 collection: Everyday Essentials.
 * - Creates 5 `concern:*` product tags so storefront label facets activate.
 * - Creates 6 dummy skincare SKUs priced in whole INR rupees (Medusa v2 INR major units)
 *   with metadata fields (`net_quantity`, `skin_type`, `key_ingredients`, `ingredients`,
 *   `how_to_use`) and matching studio product photos under `/demo-products/`.
 * - Moves the 4 original starter apparel products (`t-shirt`, `sweatpants`, `sweatshirt`,
 *   `shorts`) to `draft` and deactivates their 4 apparel categories (`sweatshirts`,
 *   `shirts`, `pants`, `merch`) so the dev storefront displays only Ruh skincare items.
 *   Nothing is deleted, so historical dev order references remain intact.
 *
 * All product names, prices, descriptions, ingredients, and packaging assets are
 * provisional demo data pending final D-04 / D-11 confirmation.
 *
 *   npx medusa exec ./src/scripts/seed-ruh-demo.ts
 */
import type { ExecArgs } from "@medusajs/framework/types"
import {
  ContainerRegistrationKeys,
  MedusaError,
  Modules,
  ProductStatus,
} from "@medusajs/framework/utils"
import {
  createCollectionsWorkflow,
  createInventoryLevelsWorkflow,
  createProductCategoriesWorkflow,
  createProductsWorkflow,
  createProductTagsWorkflow,
  updateProductCategoriesWorkflow,
  updateProductsWorkflow,
} from "@medusajs/medusa/core-flows"

const STOREFRONT_URL = (
  process.env.STOREFRONT_URL || "http://localhost:8000"
).replace(/\/$/, "")

const DEMO_CATEGORIES = [
  { name: "Cleansers", handle: "cleansers" },
  { name: "Serums", handle: "serums" },
  { name: "Moisturizers", handle: "moisturizers" },
  { name: "Sun Protection", handle: "sun-protection" },
  { name: "Lip Care", handle: "lip-care" },
] as const

const DEMO_COLLECTION = {
  title: "Everyday Essentials",
  handle: "everyday-essentials",
} as const

const DEMO_TAGS = [
  "concern:barrier-care",
  "concern:oil-control",
  "concern:blemishes",
  "concern:dryness",
  "concern:sun-protection",
] as const

const STARTER_APPAREL_HANDLES = new Set([
  "t-shirt",
  "sweatpants",
  "sweatshirt",
  "shorts",
])

const STARTER_CATEGORY_HANDLES = new Set([
  "sweatshirts",
  "shirts",
  "pants",
  "merch",
])

type DemoSku = {
  title: string
  handle: string
  sku: string
  categoryHandle: (typeof DEMO_CATEGORIES)[number]["handle"]
  tagValue: (typeof DEMO_TAGS)[number]
  priceInr: number
  netQuantity: string
  thumbnail: string
  subtitle: string
  description: string
  metadata: {
    net_quantity: string
    skin_type: string
    key_ingredients: string
    ingredients: string
    how_to_use: string
    demo_placeholder: boolean
  }
}

const DEMO_SKUS: DemoSku[] = [
  {
    title: "Gentle Gel Cleanser",
    handle: "gentle-gel-cleanser",
    sku: "RUH-CLN-100",
    categoryHandle: "cleansers",
    tagValue: "concern:barrier-care",
    priceInr: 299,
    netQuantity: "100 ml",
    thumbnail: `${STOREFRONT_URL}/demo-products/gentle-gel-cleanser.jpg`,
    subtitle: "Fragrance-free daily gel face wash",
    description:
      "Provisional demo listing: a mild, low-foam everyday gel cleanser designed to remove excess oil and daily buildup while keeping skin feeling comfortable.",
    metadata: {
      net_quantity: "100 ml",
      skin_type: "All skin types, Sensitive",
      key_ingredients: "Glycerin, Coco-Glucoside, Panthenol (demo placeholder)",
      ingredients: "Aqua, Glycerin, Coco-Glucoside, Panthenol (demo placeholder)",
      how_to_use:
        "Massage a small amount onto damp skin morning and evening. Rinse thoroughly with lukewarm water and pat dry.",
      demo_placeholder: true,
    },
  },
  {
    title: "Niacinamide 5% Daily Serum",
    handle: "niacinamide-5-daily-serum",
    sku: "RUH-SRM-NIA-30",
    categoryHandle: "serums",
    tagValue: "concern:oil-control",
    priceInr: 499,
    netQuantity: "30 ml",
    thumbnail: `${STOREFRONT_URL}/demo-products/niacinamide-serum.jpg`,
    subtitle: "Lightweight everyday balancing serum",
    description:
      "Provisional demo listing: a simple water-based serum intended for daily layering to support balanced, calm-looking skin without added fragrance.",
    metadata: {
      net_quantity: "30 ml",
      skin_type: "Oily, Combination, Normal",
      key_ingredients: "Niacinamide 5%, Zinc PCA (demo placeholder)",
      ingredients: "Aqua, Niacinamide, Propanediol, Zinc PCA (demo placeholder)",
      how_to_use:
        "Apply 2 to 3 drops onto clean, slightly damp skin before moisturizer, once or twice daily.",
      demo_placeholder: true,
    },
  },
  {
    title: "Salicylic Acid 2% Serum",
    handle: "salicylic-acid-2-serum",
    sku: "RUH-SRM-SA-30",
    categoryHandle: "serums",
    tagValue: "concern:blemishes",
    priceInr: 549,
    netQuantity: "30 ml",
    thumbnail: `${STOREFRONT_URL}/demo-products/salicylic-acid-serum.jpg`,
    subtitle: "Targeted clarifying daily serum",
    description:
      "Provisional demo listing: a focused exfoliating serum designed for blemish-prone routines with straightforward usage guidance.",
    metadata: {
      net_quantity: "30 ml",
      skin_type: "Oily, Combination, Blemish-prone",
      key_ingredients: "Salicylic Acid 2%, Allantoin (demo placeholder)",
      ingredients: "Aqua, Propanediol, Salicylic Acid, Allantoin (demo placeholder)",
      how_to_use:
        "Apply a thin layer to clean, dry skin in the evening 2 to 3 times per week. Follow with moisturizer and use sunscreen during the day.",
      demo_placeholder: true,
    },
  },
  {
    title: "Ceramide Barrier Moisturizer",
    handle: "ceramide-barrier-moisturizer",
    sku: "RUH-MOI-CER-50",
    categoryHandle: "moisturizers",
    tagValue: "concern:dryness",
    priceInr: 449,
    netQuantity: "50 ml",
    thumbnail: `${STOREFRONT_URL}/demo-products/ceramide-moisturizer.jpg`,
    subtitle: "Comforting everyday barrier cream",
    description:
      "Provisional demo listing: a non-greasy daily moisturizer formulated for dry and balanced skin seeking lasting everyday comfort.",
    metadata: {
      net_quantity: "50 ml",
      skin_type: "Dry, Normal, Sensitive",
      key_ingredients: "Ceramides, Squalane, Glycerin (demo placeholder)",
      ingredients: "Aqua, Glycerin, Squalane, Ceramide NP (demo placeholder)",
      how_to_use:
        "Smooth an even layer over face and neck morning and night after cleansing or serums.",
      demo_placeholder: true,
    },
  },
  {
    title: "Lightweight Fluid Sunscreen SPF 50",
    handle: "lightweight-fluid-sunscreen-spf-50",
    sku: "RUH-SUN-50",
    categoryHandle: "sun-protection",
    tagValue: "concern:sun-protection",
    priceInr: 599,
    netQuantity: "50 ml",
    thumbnail: `${STOREFRONT_URL}/demo-products/fluid-sunscreen-spf50.jpg`,
    subtitle: "Everyday fluid sun protection",
    description:
      "Provisional demo listing: a lightweight daily fluid sunscreen designed to layer comfortably under everyday routines without heavy residue.",
    metadata: {
      net_quantity: "50 ml",
      skin_type: "All skin types",
      key_ingredients: "Broad-spectrum UV filters, Glycerin (demo placeholder)",
      ingredients: "Aqua, Glycerin, UV Filter Complex (demo placeholder)",
      how_to_use:
        "Apply generously to face and neck 15 minutes before sun exposure as the final step of your morning routine. Reapply as needed.",
      demo_placeholder: true,
    },
  },
  {
    title: "Everyday Lip Balm",
    handle: "everyday-lip-balm",
    sku: "RUH-LIP-10",
    categoryHandle: "lip-care",
    tagValue: "concern:dryness",
    priceInr: 249,
    netQuantity: "10 g",
    thumbnail: `${STOREFRONT_URL}/demo-products/everyday-lip-balm.jpg`,
    subtitle: "Simple daily lip care balm",
    description:
      "Provisional demo listing: a compact, fragrance-free balm made to keep lips soft and comfortable throughout the day.",
    metadata: {
      net_quantity: "10 g",
      skin_type: "All skin types, Dry lips",
      key_ingredients: "Shea Butter, Squalane, Vitamin E (demo placeholder)",
      ingredients: "Butyrospermum Parkii Butter, Squalane, Tocopherol (demo placeholder)",
      how_to_use: "Apply a thin layer to lips as needed throughout the day and before bed.",
      demo_placeholder: true,
    },
  },
]

const toSkinTypeTags = (skinTypeCsv: string): string[] =>
  skinTypeCsv
    .split(",")
    .map((part) => part.trim().toLowerCase().replace(/\s+/g, "-"))
    .filter(Boolean)
    .map((slug) => `skin type:${slug}`)

export default async function seedRuhDemo({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const query = container.resolve(ContainerRegistrationKeys.QUERY)

  // 1. Prerequisites
  const { data: salesChannels } = await query.graph({
    entity: "sales_channel",
    fields: ["id", "name"],
  })
  const { data: shippingProfiles } = await query.graph({
    entity: "shipping_profile",
    fields: ["id"],
  })
  const { data: stockLocations } = await query.graph({
    entity: "stock_location",
    fields: ["id", "name", "address.country_code"],
  })

  const salesChannel = salesChannels[0]
  const shippingProfile = shippingProfiles[0]
  const indiaLocation = stockLocations.find(
    (loc) =>
      loc.address?.country_code?.toUpperCase() === "IN" ||
      loc.name === "India Warehouse"
  )

  if (!salesChannel || !shippingProfile) {
    throw new MedusaError(
      MedusaError.Types.NOT_FOUND,
      "Missing sales channel or shipping profile. Run initial data seed first."
    )
  }

  // 2. Ensure the 5 skincare categories exist and stay active
  const { data: existingCategories } = await query.graph({
    entity: "product_category",
    fields: ["id", "name", "handle", "is_active"],
  })

  const missingCategories = DEMO_CATEGORIES.filter(
    (cat) => !existingCategories.some((existing) => existing.handle === cat.handle)
  )

  if (missingCategories.length) {
    await createProductCategoriesWorkflow(container).run({
      input: {
        product_categories: missingCategories.map((cat, idx) => ({
          name: cat.name,
          handle: cat.handle,
          is_active: true,
          is_internal: false,
          rank: idx,
        })),
      },
    })
    logger.info(`Created ${missingCategories.length} skincare category(s).`)
  }

  // Non-destructively deactivate starter apparel categories so CategoryGrid stays clean
  const starterCategoriesToHide = existingCategories.filter(
    (cat) => cat.handle && STARTER_CATEGORY_HANDLES.has(cat.handle) && cat.is_active
  )

  for (const cat of starterCategoriesToHide) {
    await updateProductCategoriesWorkflow(container).run({
      input: {
        selector: { id: cat.id },
        update: { is_active: false },
      },
    })
  }
  if (starterCategoriesToHide.length) {
    logger.info(
      `Deactivated ${starterCategoriesToHide.length} starter apparel category(s) (non-destructive).`
    )
  }

  const { data: allCategories } = await query.graph({
    entity: "product_category",
    fields: ["id", "name", "handle"],
  })
  const categoryIdByHandle = new Map(
    allCategories.map((cat) => [cat.handle as string, cat.id as string])
  )

  // 3. Ensure `Everyday Essentials` collection exists
  const { data: existingCollections } = await query.graph({
    entity: "product_collection",
    fields: ["id", "title", "handle"],
  })
  let collectionId = existingCollections.find(
    (col) => col.handle === DEMO_COLLECTION.handle
  )?.id

  if (!collectionId) {
    const { result } = await createCollectionsWorkflow(container).run({
      input: {
        collections: [
          {
            title: DEMO_COLLECTION.title,
            handle: DEMO_COLLECTION.handle,
          },
        ],
      },
    })
    collectionId = result[0].id
    logger.info(`Created collection "${DEMO_COLLECTION.title}" (${collectionId}).`)
  }

  // 4. Ensure `concern:*` and derived `skin type:*` tags exist
  const derivedSkinTypeTags = Array.from(
    new Set(DEMO_SKUS.flatMap((sku) => toSkinTypeTags(sku.metadata.skin_type)))
  )
  const requiredTagValues = [...DEMO_TAGS, ...derivedSkinTypeTags]

  const { data: existingTags } = await query.graph({
    entity: "product_tag",
    fields: ["id", "value"],
  })
  const missingTags = requiredTagValues.filter(
    (value) => !existingTags.some((tag) => tag.value === value)
  )

  if (missingTags.length) {
    await createProductTagsWorkflow(container).run({
      input: {
        product_tags: missingTags.map((value) => ({ value })),
      },
    })
    logger.info(`Created ${missingTags.length} concern/skin-type tag(s).`)
  }

  const { data: allTags } = await query.graph({
    entity: "product_tag",
    fields: ["id", "value"],
  })
  const tagIdByValue = new Map(
    allTags.map((tag) => [tag.value as string, tag.id as string])
  )

  // 5. Move original starter apparel products to `draft` (non-destructive)
  const { data: existingProducts } = await query.graph({
    entity: "product",
    fields: ["id", "handle", "status", "thumbnail", "tags.id", "tags.value"],
  })

  const starterProductsToDraft = existingProducts.filter(
    (product) =>
      product.handle &&
      STARTER_APPAREL_HANDLES.has(product.handle) &&
      product.status !== ProductStatus.DRAFT
  )

  if (starterProductsToDraft.length) {
    await updateProductsWorkflow(container).run({
      input: {
        products: starterProductsToDraft.map((product) => ({
          id: product.id,
          status: ProductStatus.DRAFT,
        })),
      },
    })
    logger.info(
      `Moved ${starterProductsToDraft.length} starter apparel product(s) to draft (non-destructive).`
    )
  }

  // 6. Create missing Ruh demo SKUs (idempotent by handle)
  const takenHandles = new Set(
    existingProducts.map((product) => product.handle).filter(Boolean)
  )
  const toCreate = DEMO_SKUS.filter((sku) => !takenHandles.has(sku.handle))

  if (toCreate.length) {
    await createProductsWorkflow(container).run({
      input: {
        products: toCreate.map((sku) => {
          const skuTagIds = [
            sku.tagValue,
            ...toSkinTypeTags(sku.metadata.skin_type),
          ]
            .map((value) => tagIdByValue.get(value))
            .filter((id): id is string => Boolean(id))

          return {
            title: sku.title,
            handle: sku.handle,
            subtitle: sku.subtitle,
            description: sku.description,
            status: ProductStatus.PUBLISHED,
            thumbnail: sku.thumbnail,
            images: [{ url: sku.thumbnail }],
            origin_country: "IN",
            shipping_profile_id: shippingProfile.id,
            collection_id: collectionId,
            category_ids: [categoryIdByHandle.get(sku.categoryHandle)!].filter(Boolean),
            tag_ids: Array.from(new Set(skuTagIds)),
            sales_channels: [{ id: salesChannel.id }],
            metadata: sku.metadata,
            options: [
              {
                title: "Pack Size",
                values: [sku.netQuantity],
              },
            ],
            variants: [
              {
                title: sku.netQuantity,
                sku: sku.sku,
                manage_inventory: true,
                allow_backorder: false,
                options: {
                  "Pack Size": sku.netQuantity,
                },
                prices: [
                  {
                    currency_code: "inr",
                    amount: sku.priceInr,
                  },
                ],
              },
            ],
          }
        }),
      },
    })
    logger.info(`Created ${toCreate.length} Ruh demo skincare product(s).`)
  } else {
    logger.info("All 6 Ruh demo skincare products already exist.")
  }

  // 6b. Ensure existing Ruh products carry their derived tags and current image paths
  const productUpdates: {
    id: string
    tag_ids?: string[]
    thumbnail?: string
    images?: { url: string }[]
  }[] = []

  for (const sku of DEMO_SKUS) {
    const existing = existingProducts.find((p) => p.handle === sku.handle)
    if (!existing) {
      continue
    }
    const currentTagIds = new Set(
      (existing.tags ?? [])
        .map((t) => t?.id)
        .filter((id): id is string => Boolean(id))
    )
    const desiredValues = [
      sku.tagValue,
      ...toSkinTypeTags(sku.metadata.skin_type),
    ]
    const desiredIds = desiredValues
      .map((value) => tagIdByValue.get(value))
      .filter((id): id is string => Boolean(id))
    const missingForProduct = desiredIds.filter((id) => !currentTagIds.has(id))
    const needsImageUpdate = existing.thumbnail !== sku.thumbnail

    if (missingForProduct.length || needsImageUpdate) {
      const update: {
        id: string
        tag_ids?: string[]
        thumbnail?: string
        images?: { url: string }[]
      } = { id: existing.id }
      if (missingForProduct.length) {
        update.tag_ids = Array.from(new Set([...currentTagIds, ...desiredIds]))
      }
      if (needsImageUpdate) {
        update.thumbnail = sku.thumbnail
        update.images = [{ url: sku.thumbnail }]
      }
      productUpdates.push(update)
    }
  }

  if (productUpdates.length) {
    await updateProductsWorkflow(container).run({
      input: { products: productUpdates },
    })
    logger.info(
      `Updated tags/images on ${productUpdates.length} existing Ruh product(s).`
    )
  }

  // 7. Ensure stock levels exist at India Warehouse for all inventory items
  if (indiaLocation?.id) {
    const { data: inventoryItems } = await query.graph({
      entity: "inventory_item",
      fields: ["id", "location_levels.location_id"],
    })

    const missingLevels = inventoryItems
      .filter(
        (item) =>
          !item.location_levels?.some(
            (level) => level?.location_id === indiaLocation.id
          )
      )
      .map((item) => ({
        location_id: indiaLocation.id,
        stocked_quantity: 500,
        inventory_item_id: item.id,
      }))

    if (missingLevels.length) {
      await createInventoryLevelsWorkflow(container).run({
        input: { inventory_levels: missingLevels },
      })
      logger.info(
        `Added ${missingLevels.length} India Warehouse inventory level(s).`
      )
    }
  }

  // 8. Refresh the search index synchronously so `/store/search` keeps only published
  // products and prunes draft starter apparel rows (without deleting DB records).
  const search = container.resolve(Modules.SEARCH)
  const { data: allProducts } = await query.graph({
    entity: "product",
    fields: ["id", "status"],
  })

  const publishedCount = allProducts.filter(
    (product) => product.status === ProductStatus.PUBLISHED
  ).length
  const prunedCount = allProducts.length - publishedCount

  await search.ingest({
    name: "product.updated",
    data: allProducts.map((product) => ({ id: product.id })),
  } as never)

  logger.info(
    `Search index synced: ${publishedCount} published product(s) indexed, ${prunedCount} non-published product(s) pruned.`
  )
}
