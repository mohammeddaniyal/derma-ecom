import assert from "node:assert/strict"
import test from "node:test"
import { getCheckoutStep, resolveCheckoutStep } from "../checkout"
import { getPricesForVariant } from "../get-product-price"
import { getRegionPolicies } from "../store-policies"

test("getCheckoutStep infers address, delivery, or payment from cart state", () => {
  assert.equal(getCheckoutStep(null), "address")
  assert.equal(
    getCheckoutStep({
      email: "user@example.com",
      shipping_address: { address_1: "123 Main St" },
      shipping_methods: [],
    } as never),
    "delivery"
  )
  assert.equal(
    getCheckoutStep({
      email: "user@example.com",
      shipping_address: { address_1: "123 Main St" },
      shipping_methods: [{ id: "sm_1" }],
    } as never),
    "payment"
  )
})

test("resolveCheckoutStep honors valid URL steps and falls back when missing or invalid", () => {
  const readyForDelivery = {
    email: "user@example.com",
    shipping_address: { address_1: "123 Main St" },
    shipping_methods: [],
  } as never

  assert.equal(resolveCheckoutStep(null, readyForDelivery), "delivery")
  assert.equal(resolveCheckoutStep("unknown", readyForDelivery), "delivery")
  assert.equal(resolveCheckoutStep("address", readyForDelivery), "address")
  assert.equal(resolveCheckoutStep("review", readyForDelivery), "review")
})

test("getPricesForVariant preserves zero-amount prices instead of treating 0 as missing", () => {
  const zeroVariant = {
    calculated_price: {
      calculated_amount: 0,
      original_amount: 10,
      currency_code: "eur",
      calculated_price: { price_list_type: "sale" },
    },
  } as never

  const priced = getPricesForVariant(zeroVariant)
  assert.ok(priced)
  assert.equal(priced.calculated_price_number, 0)
  assert.equal(priced.original_price_number, 10)
  assert.equal(priced.percentage_diff, "100")

  assert.equal(getPricesForVariant({} as never), null)
})

test("getRegionPolicies parses valid region metadata and rejects incomplete values", () => {
  assert.equal(getRegionPolicies({ metadata: {} }), null)
  assert.deepEqual(
    getRegionPolicies({
      metadata: {
        return_window_days: 30,
        free_returns: true,
        shipping_rate: 0,
        handling_days_min: 0,
        handling_days_max: 1,
        transit_days_min: 2,
        transit_days_max: 4,
      },
    }),
    {
      returnWindowDays: 30,
      freeReturns: true,
      shippingRate: 0,
      handlingDays: { min: 0, max: 1 },
      transitDays: { min: 2, max: 4 },
    }
  )
})
