/// <reference types="jest" />
import { medusaIntegrationTestRunner } from "@medusajs/test-utils"
import {
  ContainerRegistrationKeys,
  Modules,
  ProductStatus,
} from "@medusajs/framework/utils"
import {
  createApiKeysWorkflow,
  createProductsWorkflow,
  createRegionsWorkflow,
  createSalesChannelsWorkflow,
  createShippingOptionsWorkflow,
  createShippingProfilesWorkflow,
  createStockLocationsWorkflow,
  linkSalesChannelsToApiKeyWorkflow,
  linkSalesChannelsToStockLocationWorkflow,
} from "@medusajs/medusa/core-flows"

jest.setTimeout(180 * 1000)

medusaIntegrationTestRunner({
  testSuite: ({ api, getContainer }) => {
    describe("Store commerce baseline", () => {
      it("serves /health and completes a cart -> order flow with pp_system_default", async () => {
        const health = await api.get("/health")
        expect(health.status).toEqual(200)

        const container = getContainer()
        const link = container.resolve(ContainerRegistrationKeys.LINK)

        const {
          result: [salesChannel],
        } = await createSalesChannelsWorkflow(container).run({
          input: { salesChannelsData: [{ name: "Test Channel" }] },
        })

        const {
          result: [publishableKey],
        } = await createApiKeysWorkflow(container).run({
          input: {
            api_keys: [
              { title: "Test Key", type: "publishable", created_by: "test" },
            ],
          },
        })

        await linkSalesChannelsToApiKeyWorkflow(container).run({
          input: { id: publishableKey.id, add: [salesChannel.id] },
        })

        const {
          result: [region],
        } = await createRegionsWorkflow(container).run({
          input: {
            regions: [
              {
                name: "Test EU",
                currency_code: "eur",
                countries: ["dk"],
                payment_providers: ["pp_system_default"],
              },
            ],
          },
        })

        const {
          result: [stockLocation],
        } = await createStockLocationsWorkflow(container).run({
          input: {
            locations: [{ name: "Test Warehouse", address: { city: "Copenhagen", country_code: "DK", address_1: "Test 1" } }],
          },
        })

        await linkSalesChannelsToStockLocationWorkflow(container).run({
          input: { id: stockLocation.id, add: [salesChannel.id] },
        })

        await link.create({
          [Modules.STOCK_LOCATION]: { stock_location_id: stockLocation.id },
          [Modules.FULFILLMENT]: { fulfillment_provider_id: "manual_manual" },
        })

        const {
          result: [shippingProfile],
        } = await createShippingProfilesWorkflow(container).run({
          input: { data: [{ name: "Test Profile", type: "default" }] },
        })

        const fulfillmentService = container.resolve(Modules.FULFILLMENT)
        const fulfillmentSet = await fulfillmentService.createFulfillmentSets({
          name: "Test Shipping",
          type: "shipping",
          service_zones: [
            {
              name: "DK Zone",
              geo_zones: [{ country_code: "dk", type: "country" }],
            },
          ],
        })

        await link.create({
          [Modules.STOCK_LOCATION]: { stock_location_id: stockLocation.id },
          [Modules.FULFILLMENT]: { fulfillment_set_id: fulfillmentSet.id },
        })

        const {
          result: [shippingOption],
        } = await createShippingOptionsWorkflow(container).run({
          input: [
            {
              name: "Standard Test",
              price_type: "flat",
              provider_id: "manual_manual",
              service_zone_id: fulfillmentSet.service_zones[0].id,
              shipping_profile_id: shippingProfile.id,
              type: { label: "Standard", description: "2-3 days", code: "standard" },
              prices: [{ currency_code: "eur", amount: 10 }],
              rules: [
                { attribute: "enabled_in_store", value: "true", operator: "eq" },
                { attribute: "is_return", value: "false", operator: "eq" },
              ],
            },
          ],
        })

        const {
          result: [product],
        } = await createProductsWorkflow(container).run({
          input: {
            products: [
              {
                title: "Test Cleanser",
                handle: "test-cleanser",
                status: ProductStatus.PUBLISHED,
                shipping_profile_id: shippingProfile.id,
                sales_channels: [{ id: salesChannel.id }],
                options: [{ title: "Size", values: ["100ml"] }],
                variants: [
                  {
                    title: "100ml",
                    sku: "TEST-CLEANSER-100",
                    manage_inventory: false,
                    options: { Size: "100ml" },
                    prices: [{ amount: 20, currency_code: "eur" }],
                  },
                ],
              },
            ],
          },
        })

        const storeHeaders = { "x-publishable-api-key": publishableKey.token }

        const regionsRes = await api.get("/store/regions", { headers: storeHeaders })
        expect(regionsRes.status).toEqual(200)
        expect(regionsRes.data.regions.some((r: { id: string }) => r.id === region.id)).toBe(true)

        const productsRes = await api.get("/store/products", { headers: storeHeaders })
        expect(productsRes.status).toEqual(200)
        expect(productsRes.data.products.length).toBeGreaterThanOrEqual(1)

        const cartRes = await api.post(
          "/store/carts",
          { region_id: region.id },
          { headers: storeHeaders }
        )
        expect(cartRes.status).toEqual(200)
        const cartId = cartRes.data.cart.id

        const itemRes = await api.post(
          `/store/carts/${cartId}/line-items`,
          { variant_id: product.variants[0].id, quantity: 1 },
          { headers: storeHeaders }
        )
        expect(itemRes.status).toEqual(200)

        const addrRes = await api.post(
          `/store/carts/${cartId}`,
          {
            email: "buyer@example.com",
            shipping_address: {
              first_name: "Test",
              last_name: "Buyer",
              address_1: "Main St 1",
              city: "Copenhagen",
              postal_code: "1000",
              country_code: "dk",
            },
          },
          { headers: storeHeaders }
        )
        expect(addrRes.status).toEqual(200)

        const shipRes = await api.post(
          `/store/carts/${cartId}/shipping-methods`,
          { option_id: shippingOption.id },
          { headers: storeHeaders }
        )
        expect(shipRes.status).toEqual(200)

        const payColRes = await api.post(
          "/store/payment-collections",
          { cart_id: cartId },
          { headers: storeHeaders }
        )
        expect(payColRes.status).toEqual(200)

        const paySessRes = await api.post(
          `/store/payment-collections/${payColRes.data.payment_collection.id}/payment-sessions`,
          { provider_id: "pp_system_default" },
          { headers: storeHeaders }
        )
        expect(paySessRes.status).toEqual(200)

        const completeRes = await api.post(
          `/store/carts/${cartId}/complete`,
          {},
          { headers: storeHeaders }
        )
        expect(completeRes.status).toEqual(200)
        expect(completeRes.data.type).toEqual("order")
        expect(completeRes.data.order.email).toEqual("buyer@example.com")
      })
    })
  },
})
