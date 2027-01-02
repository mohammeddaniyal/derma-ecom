/**
 * Local development bootstrap for India / INR market readiness (Phase 5).
 *
 * Non-destructive and idempotent:
 * - Preserves existing Europe/EUR starter data without deleting regions or products.
 * - Sets INR as the default supported store currency while retaining existing currencies.
 * - Creates an India region (`in` / `inr`) with `automatic_taxes: false`, zero tax rates,
 *   `pp_system_default`, and placeholder local-dev shipping + INR variant prices on existing
 *   starter products (no invented skincare catalog or unapproved tax/return policies).
 *
 *   npx medusa exec ./src/scripts/seed-india-dev.ts
 */
import type { ExecArgs } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, MedusaError, Modules } from "@medusajs/framework/utils"
import {
  createInventoryLevelsWorkflow,
  createRegionsWorkflow,
  createShippingOptionsWorkflow,
  createStockLocationsWorkflow,
  createTaxRegionsWorkflow,
  linkSalesChannelsToStockLocationWorkflow,
  updateProductVariantsWorkflow,
  updateStoresWorkflow,
} from "@medusajs/medusa/core-flows"

const DEV_EUR_TO_INR_MULTIPLIER = 100

export default async function seedIndiaDev({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const link = container.resolve(ContainerRegistrationKeys.LINK)
  const fulfillmentService = container.resolve(Modules.FULFILLMENT)

  // 1. Update default store supported currencies: INR default + preserve existing currencies
  const { data: stores } = await query.graph({
    entity: "store",
    fields: [
      "id",
      "name",
      "default_sales_channel_id",
      "supported_currencies.currency_code",
      "supported_currencies.is_default",
    ],
  })
  const store = stores[0]
  if (!store) {
    throw new MedusaError(
      MedusaError.Types.NOT_FOUND,
      "No store record found in database."
    )
  }

  const existingCurrencies = (store.supported_currencies ?? []).filter(
    (c): c is NonNullable<typeof c> => Boolean(c?.currency_code)
  )
  const existingCodes = new Set(
    existingCurrencies.map((c) => c.currency_code.toLowerCase())
  )
  const hasInrDefault = existingCurrencies.some(
    (c) => c.currency_code.toLowerCase() === "inr" && Boolean(c.is_default)
  )

  if (!hasInrDefault) {
    const supportedCurrencies = [
      { currency_code: "inr", is_default: true },
      ...Array.from(existingCodes)
        .filter((code) => code !== "inr")
        .map((code) => ({ currency_code: code, is_default: false })),
    ]

    await updateStoresWorkflow(container).run({
      input: {
        selector: { id: store.id },
        update: {
          supported_currencies: supportedCurrencies,
        },
      },
    })
    logger.info("Updated store currencies with INR as default.")
  }

  // 2. Ensure India region exists with automatic_taxes: false (no fabricated tax policy)
  const { data: regions } = await query.graph({
    entity: "region",
    fields: ["id", "name", "currency_code", "automatic_taxes", "countries.iso_2"],
  })

  const existingIndiaRegion = regions.find((r) =>
    r.countries?.some((c) => c?.iso_2?.toLowerCase() === "in")
  )
  let indiaRegionId = existingIndiaRegion?.id

  if (!indiaRegionId) {
    const { result } = await createRegionsWorkflow(container).run({
      input: {
        regions: [
          {
            name: "India",
            currency_code: "inr",
            countries: ["in"],
            automatic_taxes: false,
            payment_providers: ["pp_system_default"],
          },
        ],
      },
    })
    indiaRegionId = result[0].id
    logger.info(`Created India region (${indiaRegionId}) with automatic_taxes=false.`)
  } else {
    logger.info(`India region already exists (${indiaRegionId}).`)
  }

  // 3. Ensure neutral country-level tax region exists for India (tp_system, zero rates)
  const { data: taxRegions } = await query.graph({
    entity: "tax_region",
    fields: ["id", "country_code", "province_code"],
    filters: { country_code: "in" },
  })

  if (!taxRegions.length) {
    await createTaxRegionsWorkflow(container).run({
      input: [
        {
          country_code: "in",
          provider_id: "tp_system",
        },
      ],
    })
    logger.info("Created neutral tax region for country 'in' with 0 tax rates.")
  }

  // 4. Ensure India local dev stock location and shipping option exist
  const { data: salesChannels } = await query.graph({
    entity: "sales_channel",
    fields: ["id", "name"],
  })
  const defaultSalesChannelId =
    store.default_sales_channel_id ?? salesChannels[0]?.id

  const { data: stockLocations } = await query.graph({
    entity: "stock_location",
    fields: ["id", "name", "address.country_code"],
  })

  const existingIndiaLocation = stockLocations.find(
    (loc) =>
      loc.address?.country_code?.toUpperCase() === "IN" ||
      loc.name === "India Warehouse"
  )
  let indiaLocationId = existingIndiaLocation?.id

  if (!indiaLocationId) {
    const { result } = await createStockLocationsWorkflow(container).run({
      input: {
        locations: [
          {
            name: "India Warehouse",
            address: {
              city: "Mumbai",
              country_code: "IN",
              address_1: "Dev Warehouse",
            },
          },
        ],
      },
    })
    indiaLocationId = result[0].id

    await link.create({
      [Modules.STOCK_LOCATION]: { stock_location_id: indiaLocationId },
      [Modules.FULFILLMENT]: { fulfillment_provider_id: "manual_manual" },
    })

    if (defaultSalesChannelId) {
      await linkSalesChannelsToStockLocationWorkflow(container).run({
        input: {
          id: indiaLocationId,
          add: [defaultSalesChannelId],
        },
      })
    }

    const { data: shippingProfiles } = await query.graph({
      entity: "shipping_profile",
      fields: ["id"],
    })
    const shippingProfile = shippingProfiles[0]

    const fulfillmentSet = await fulfillmentService.createFulfillmentSets({
      name: "India Warehouse delivery",
      type: "shipping",
      service_zones: [
        {
          name: "India",
          geo_zones: [{ country_code: "in", type: "country" }],
        },
      ],
    })

    await link.create({
      [Modules.STOCK_LOCATION]: { stock_location_id: indiaLocationId },
      [Modules.FULFILLMENT]: { fulfillment_set_id: fulfillmentSet.id },
    })

    await createShippingOptionsWorkflow(container).run({
      input: [
        {
          name: "Standard Shipping (IN Dev Placeholder)",
          price_type: "flat",
          provider_id: "manual_manual",
          service_zone_id: fulfillmentSet.service_zones[0].id,
          shipping_profile_id: shippingProfile.id,
          type: {
            label: "Standard",
            description: "Local dev placeholder shipping option for India.",
            code: "standard-in-dev",
          },
          prices: [
            { currency_code: "inr", amount: 0 },
            { region_id: indiaRegionId, amount: 0 },
          ],
          rules: [
            { attribute: "enabled_in_store", value: "true", operator: "eq" },
            { attribute: "is_return", value: "false", operator: "eq" },
          ],
        },
      ],
    })
    logger.info("Created India Warehouse stock location and placeholder IN shipping option.")
  }

  // 5. Ensure existing demo inventory items have stock at India Warehouse
  const { data: inventoryItems } = await query.graph({
    entity: "inventory_item",
    fields: ["id", "location_levels.location_id"],
  })

  const missingInventoryLevels = inventoryItems
    .filter(
      (item) =>
        !item.location_levels?.some((lvl) => lvl?.location_id === indiaLocationId)
    )
    .map((item) => ({
      location_id: indiaLocationId,
      stocked_quantity: 1000000,
      inventory_item_id: item.id,
    }))

  if (missingInventoryLevels.length) {
    await createInventoryLevelsWorkflow(container).run({
      input: { inventory_levels: missingInventoryLevels },
    })
    logger.info(`Added ${missingInventoryLevels.length} India Warehouse inventory levels.`)
  }

  // 6. Add dev INR prices to existing starter variants that lack INR pricing
  const { data: variants } = await query.graph({
    entity: "product_variant",
    fields: [
      "id",
      "price_set.prices.currency_code",
      "price_set.prices.amount",
    ],
  })

  const variantsToUpdate: {
    id: string
    prices: { currency_code: string; amount: number }[]
  }[] = []

  for (const variant of variants) {
    const existingPrices = (variant.price_set?.prices ?? []).filter(
      (p): p is NonNullable<typeof p> & { currency_code: string; amount: number } =>
        Boolean(p?.currency_code) && typeof p?.amount === "number"
    )

    const hasInr = existingPrices.some(
      (p) => p.currency_code.toLowerCase() === "inr"
    )
    if (hasInr) {
      continue
    }

    const eurPrice = existingPrices.find(
      (p) => p.currency_code.toLowerCase() === "eur"
    )
    const usdPrice = existingPrices.find(
      (p) => p.currency_code.toLowerCase() === "usd"
    )
    const baseAmount = eurPrice?.amount ?? usdPrice?.amount ?? 10
    const devInrAmount = Math.max(1, Math.round(baseAmount * DEV_EUR_TO_INR_MULTIPLIER))

    variantsToUpdate.push({
      id: variant.id,
      prices: [
        ...existingPrices.map((p) => ({
          currency_code: p.currency_code,
          amount: p.amount,
        })),
        { currency_code: "inr", amount: devInrAmount },
      ],
    })
  }

  if (variantsToUpdate.length) {
    await updateProductVariantsWorkflow(container).run({
      input: { product_variants: variantsToUpdate },
    })
    logger.info(`Added dev INR pricing to ${variantsToUpdate.length} existing variants.`)
  } else {
    logger.info("All existing variants already carry INR pricing.")
  }
}
