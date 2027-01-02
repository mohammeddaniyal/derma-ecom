import assert from "node:assert/strict"
import test from "node:test"
import {
  getCheckoutStep,
  readAddressFromFormData,
  resolveCheckoutRedirectCountry,
  resolveCheckoutStep,
} from "../checkout"
import { getPricesForVariant } from "../get-product-price"
import { convertToLocale, getDefaultLocaleForCurrency } from "../money"
import { getRegionPolicies } from "../store-policies"
import { indexedCurrency, priceAttribute } from "../search-currency"
import {
  BackendUnavailableError,
  fetchRegionsWithRetry,
  resolveRegionCacheOnError,
} from "../middleware-regions"
import {
  buildLabelFilterHref,
  buildSearchQueryHref,
  getPrimaryConcernLabel,
  groupLabelFacets,
} from "../label-facets"
import { clampQuantity, getMaxOrderQuantity } from "../inventory"
import {
  extractProductDetails,
  formatUnitPrice,
  getProductNetQuantity,
} from "../product-details"
import { formatSafeDate, formatSafeDateTime } from "../date"
import {
  PREPAID_PROVIDER_LABEL,
  getFreeShippingProgress,
  getTaxSummaryLabel,
  resolvePaymentProviderLabel,
} from "../commerce-config"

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

test("convertToLocale formats INR with en-IN grouping and preserves en-US fallback", () => {
  assert.equal(getDefaultLocaleForCurrency("inr"), "en-IN")
  assert.equal(getDefaultLocaleForCurrency("eur"), "en-US")

  assert.equal(
    convertToLocale({ amount: 129900, currency_code: "inr" }),
    "₹1,29,900.00"
  )
  assert.equal(
    convertToLocale({ amount: 499, currency_code: "inr" }),
    "₹499.00"
  )
})

test("search client currency helpers prioritize INR attributes", () => {
  assert.equal(indexedCurrency("inr"), "inr")
  assert.equal(indexedCurrency("INR"), "inr")
  assert.equal(indexedCurrency("unknown"), "inr")
  assert.equal(priceAttribute("min_price", "inr"), "min_price_inr")
  assert.equal(priceAttribute("max_price", "inr"), "max_price_inr")
})

test("fetchRegionsWithRetry returns regions immediately when backend responds 200", async () => {
  let calls = 0
  const mockFetch = (async () => {
    calls++
    return new Response(JSON.stringify({ regions: [{ id: "reg_in" }] }), {
      status: 200,
    })
  }) as typeof fetch

  const data = await fetchRegionsWithRetry<{ regions: { id: string }[] }>(
    mockFetch,
    "http://localhost:9000/store/regions",
    { method: "GET" },
    { backendUrl: "http://localhost:9000", maxAttempts: 2, retryDelayMs: 0 }
  )

  assert.equal(calls, 1)
  assert.deepEqual(data.regions, [{ id: "reg_in" }])
})

test("fetchRegionsWithRetry retries once on transient TypeError and recovers", async () => {
  let calls = 0
  const mockFetch = (async () => {
    calls++
    if (calls === 1) {
      throw new TypeError("fetch failed")
    }
    return new Response(JSON.stringify({ regions: [{ id: "reg_in" }] }), {
      status: 200,
    })
  }) as typeof fetch

  const data = await fetchRegionsWithRetry<{ regions: { id: string }[] }>(
    mockFetch,
    "http://localhost:9000/store/regions",
    { method: "GET" },
    {
      backendUrl: "http://localhost:9000",
      maxAttempts: 2,
      retryDelayMs: 0,
      sleep: async () => {},
    }
  )

  assert.equal(calls, 2)
  assert.equal(data.regions[0].id, "reg_in")
})

test("fetchRegionsWithRetry does not retry 401/403 authorization errors", async () => {
  let calls = 0
  const mockFetch = (async () => {
    calls++
    return new Response("Unauthorized", { status: 401 })
  }) as typeof fetch

  await assert.rejects(
    () =>
      fetchRegionsWithRetry(
        mockFetch,
        "http://localhost:9000/store/regions",
        { method: "GET" },
        {
          backendUrl: "http://localhost:9000",
          maxAttempts: 2,
          retryDelayMs: 0,
          sleep: async () => {},
        }
      ),
    (error: unknown) =>
      error instanceof BackendUnavailableError &&
      error.status === 401 &&
      error.message.includes("HTTP 401")
  )

  assert.equal(calls, 1)
})

test("fetchRegionsWithRetry throws diagnosable BackendUnavailableError after bounded retries", async () => {
  let calls = 0
  const mockFetch = (async () => {
    calls++
    const err = new TypeError("fetch failed")
    ;(err as { cause?: { code: string } }).cause = { code: "ECONNREFUSED" }
    throw err
  }) as typeof fetch

  await assert.rejects(
    () =>
      fetchRegionsWithRetry(
        mockFetch,
        "http://localhost:9000/store/regions",
        { method: "GET" },
        {
          backendUrl: "http://localhost:9000",
          maxAttempts: 2,
          retryDelayMs: 0,
          sleep: async () => {},
        }
      ),
    (error: unknown) =>
      error instanceof BackendUnavailableError &&
      error.backendUrl === "http://localhost:9000" &&
      error.message.includes("ECONNREFUSED") &&
      error.message.includes("http://localhost:9000/health")
  )

  assert.equal(calls, 2)
})

test("resolveRegionCacheOnError preserves cached regions and never fabricates a fallback", () => {
  const cached = new Map([["in", { id: "reg_in" }]])
  const err = new BackendUnavailableError({
    backendUrl: "http://localhost:9000",
    reason: "ECONNREFUSED",
  })

  assert.equal(resolveRegionCacheOnError(cached, err), cached)
  assert.throws(
    () => resolveRegionCacheOnError(new Map(), err),
    (thrown: unknown) => thrown === err
  )
})

test("groupLabelFacets returns empty array when no product tags exist", () => {
  assert.deepEqual(groupLabelFacets([]), [])
})

test("groupLabelFacets splits prefixed skincare tags and orders them consistently", () => {
  const grouped = groupLabelFacets([
    { label: "Daily", value: "Daily", count: 2, isRefined: false },
    {
      label: "Concern:Hydration",
      value: "Concern:Hydration",
      count: 3,
      isRefined: true,
    },
    {
      label: "Skin Type:Dry",
      value: "Skin Type:Dry",
      count: 4,
      isRefined: false,
    },
    {
      label: "Routine:AM",
      value: "Routine:AM",
      count: 1,
      isRefined: false,
    },
  ])

  assert.deepEqual(
    grouped.map((g) => g.title),
    ["Skin Type", "Concern", "Tags", "Routine"]
  )
  assert.equal(grouped[0].items[0].label, "Dry")
  assert.equal(grouped[0].items[0].value, "Skin Type:Dry")
  assert.equal(grouped[1].items[0].label, "Hydration")
  assert.equal(grouped[1].items[0].isRefined, true)
  assert.equal(grouped[2].items[0].label, "Daily")
  assert.equal(grouped[3].items[0].label, "AM")
})

test("getMaxOrderQuantity and clampQuantity respect inventory and line caps", () => {
  assert.equal(getMaxOrderQuantity(undefined), 0)
  assert.equal(
    getMaxOrderQuantity({
      manage_inventory: true,
      allow_backorder: false,
      inventory_quantity: 0,
    } as never),
    0
  )
  assert.equal(
    getMaxOrderQuantity({
      manage_inventory: true,
      allow_backorder: false,
      inventory_quantity: 3,
    } as never),
    3
  )
  assert.equal(
    getMaxOrderQuantity({
      manage_inventory: true,
      allow_backorder: false,
      inventory_quantity: 50,
    } as never),
    10
  )
  assert.equal(
    getMaxOrderQuantity({
      manage_inventory: false,
      allow_backorder: false,
      inventory_quantity: 0,
    } as never),
    10
  )
  assert.equal(
    getMaxOrderQuantity({
      manage_inventory: true,
      allow_backorder: true,
      inventory_quantity: 0,
    } as never),
    10
  )

  assert.equal(clampQuantity(0, 5), 1)
  assert.equal(clampQuantity(8, 3), 3)
  assert.equal(clampQuantity(Number.NaN, 5), 1)
  assert.equal(clampQuantity(2.9, 5), 2)
})

test("extractProductDetails omits missing fields and parses verified skincare metadata and tags", () => {
  const empty = extractProductDetails({
    id: "prod_empty",
    metadata: {},
    tags: [],
    material: null,
    origin_country: null,
    weight: null,
  } as never)

  assert.deepEqual(empty, {
    skinTypes: [],
    skinConcerns: [],
    ingredients: null,
    howToUse: null,
    benefits: [],
    warnings: null,
    specifications: [],
  })

  const populated = extractProductDetails({
    id: "prod_skin",
    metadata: {
      skin_type: "Oily, Combination",
      inci: "Aqua, Glycerin",
      how_to_use: "Apply twice daily.",
      benefits: ["Hydration", "Gentle cleansing"],
      warnings: "For external use only.",
      net_quantity: "100 ml",
      shelf_life: "24 months",
    },
    tags: [
      { value: "Skin Type:Sensitive" },
      { value: "Concern:Dryness" },
    ],
    origin_country: "India",
    weight: 120,
  } as never)

  assert.deepEqual(populated.skinTypes, ["Oily", "Combination", "Sensitive"])
  assert.deepEqual(populated.skinConcerns, ["Dryness"])
  assert.equal(populated.ingredients, "Aqua, Glycerin")
  assert.equal(populated.howToUse, "Apply twice daily.")
  assert.deepEqual(populated.benefits, ["Hydration", "Gentle cleansing"])
  assert.equal(populated.warnings, "For external use only.")
  assert.deepEqual(populated.specifications, [
    { label: "Net quantity", value: "100 ml" },
    { label: "Shelf life", value: "24 months" },
    { label: "Country of origin", value: "India" },
    { label: "Weight", value: "120 g" },
  ])

  const withKeyIngredients = extractProductDetails({
    id: "prod_key_ing",
    metadata: {
      key_ingredients: "Niacinamide 5%, Zinc PCA",
      how_to_use: "Apply 2–3 drops onto clean skin.",
    },
  } as never)
  assert.equal(withKeyIngredients.ingredients, "Niacinamide 5%, Zinc PCA")
  assert.equal(
    withKeyIngredients.howToUse,
    "Apply 2–3 drops onto clean skin."
  )
})

test("readAddressFromFormData preserves optional address_2 and trims fields", () => {
  const formData = new FormData()
  formData.set("shipping_address.first_name", "  Aarav ")
  formData.set("shipping_address.last_name", " Mehta ")
  formData.set("shipping_address.address_1", "12 MG Road")
  formData.set("shipping_address.address_2", " Apt 4B, Near Metro ")
  formData.set("shipping_address.postal_code", "560001")
  formData.set("shipping_address.city", "Bengaluru")
  formData.set("shipping_address.province", "Karnataka")
  formData.set("shipping_address.country_code", "IN")
  formData.set("shipping_address.phone", "9876543210")

  const parsed = readAddressFromFormData(formData, "shipping_address")
  assert.deepEqual(parsed, {
    first_name: "Aarav",
    last_name: "Mehta",
    address_1: "12 MG Road",
    address_2: "Apt 4B, Near Metro",
    company: "",
    postal_code: "560001",
    city: "Bengaluru",
    country_code: "in",
    province: "Karnataka",
    phone: "9876543210",
  })
})

test("resolveCheckoutRedirectCountry never emits null or invalid country codes", () => {
  assert.equal(resolveCheckoutRedirectCountry("IN", "us"), "in")
  assert.equal(resolveCheckoutRedirectCountry("", "in"), "in")
  assert.equal(resolveCheckoutRedirectCountry(null, null), "in")
  assert.equal(resolveCheckoutRedirectCountry("null", "in"), "in")
  assert.equal(resolveCheckoutRedirectCountry("invalid", "de"), "de")
})

test("formatSafeDate and formatSafeDateTime handle null, empty, and invalid timestamps safely", () => {
  assert.equal(formatSafeDate(null), null)
  assert.equal(formatSafeDate(undefined), null)
  assert.equal(formatSafeDate(""), null)
  assert.equal(formatSafeDate("not-a-date"), null)

  assert.equal(formatSafeDateTime(null), null)
  assert.equal(formatSafeDateTime(undefined), null)
  assert.equal(formatSafeDateTime(""), null)
  assert.equal(formatSafeDateTime("invalid-timestamp"), null)

  const validDate = formatSafeDate("2026-12-31T14:30:00Z")
  assert.ok(validDate && validDate.includes("2026") && !validDate.includes("Invalid"))

  const validDateTime = formatSafeDateTime("2026-12-31T14:30:00Z")
  assert.ok(
    validDateTime &&
      validDateTime.includes("2026") &&
      !validDateTime.includes("Invalid")
  )
})

test("getPrimaryConcernLabel formats concern tags and omits missing or non-concern tags", () => {
  assert.equal(getPrimaryConcernLabel(undefined), null)
  assert.equal(getPrimaryConcernLabel([]), null)
  assert.equal(getPrimaryConcernLabel(["skin type:dry", "daily"]), null)
  assert.equal(getPrimaryConcernLabel(["concern:barrier-care"]), "Barrier Care")
  assert.equal(
    getPrimaryConcernLabel([{ value: "Concern:oil-control" }]),
    "Oil Control"
  )
  assert.equal(
    getPrimaryConcernLabel(["skin type:oily", { value: "concern:sun-protection" }]),
    "Sun Protection"
  )
})

test("buildLabelFilterHref generates InstantSearch routing URL for store label filters", () => {
  const href = buildLabelFilterHref("concern:barrier-care")
  assert.equal(
    href,
    "/store?product%5BrefinementList%5D%5Blabels%5D%5B0%5D=concern%3Abarrier-care"
  )
})

test("getFreeShippingProgress handles disabled thresholds, partial progress, and clamping", () => {
  assert.deepEqual(getFreeShippingProgress(500, null), {
    enabled: false,
    remainingInr: 0,
    percent: 0,
    qualified: false,
  })
  assert.deepEqual(getFreeShippingProgress(500, 0), {
    enabled: false,
    remainingInr: 0,
    percent: 0,
    qualified: false,
  })
  assert.deepEqual(getFreeShippingProgress(250, 1000), {
    enabled: true,
    remainingInr: 750,
    percent: 25,
    qualified: false,
  })
  assert.deepEqual(getFreeShippingProgress(1000, 1000), {
    enabled: true,
    remainingInr: 0,
    percent: 100,
    qualified: true,
  })
  assert.deepEqual(getFreeShippingProgress(1450, 1000), {
    enabled: true,
    remainingInr: 0,
    percent: 100,
    qualified: true,
  })
})

test("getTaxSummaryLabel returns expected copy for each D-08 tax display mode", () => {
  assert.equal(getTaxSummaryLabel("neutral"), "Tax")
  assert.equal(getTaxSummaryLabel("inclusive"), "Inclusive of all taxes")
  assert.equal(getTaxSummaryLabel("exclusive"), "Taxes calculated at checkout")
})

test("resolvePaymentProviderLabel decouples PSP placeholders from UI components", () => {
  assert.equal(
    resolvePaymentProviderLabel("pp_system_default", "Manual Payment"),
    "Manual Payment"
  )
  assert.equal(
    resolvePaymentProviderLabel("pp_razorpay_default"),
    PREPAID_PROVIDER_LABEL
  )
  assert.equal(
    resolvePaymentProviderLabel("pp_cashfree_india"),
    PREPAID_PROVIDER_LABEL
  )
  assert.equal(
    resolvePaymentProviderLabel("pp_cod_manual"),
    "Cash on Delivery (Unavailable)"
  )
  assert.equal(resolvePaymentProviderLabel(undefined), PREPAID_PROVIDER_LABEL)
})

test("formatUnitPrice parses ml and g quantities and returns null on invalid inputs", () => {
  assert.equal(formatUnitPrice(299, "100 ml"), "₹2.99 / ml")
  assert.equal(formatUnitPrice(249, "10 g"), "₹24.90 / g")
  assert.equal(formatUnitPrice(499, "30ml"), "₹16.63 / ml")
  assert.equal(formatUnitPrice(null, "100 ml"), null)
  assert.equal(formatUnitPrice(299, null), null)
  assert.equal(formatUnitPrice(299, "Pack of 2"), null)
  assert.equal(formatUnitPrice(299, "0 ml"), null)
})

test("getProductNetQuantity reads metadata or single non-default variant title", () => {
  assert.equal(
    getProductNetQuantity({ metadata: { net_quantity: "50 ml" }, variants: [] }),
    "50 ml"
  )
  assert.equal(
    getProductNetQuantity({
      metadata: {},
      variants: [{ title: "30 ml" } as never],
    }),
    "30 ml"
  )
  assert.equal(
    getProductNetQuantity({
      metadata: {},
      variants: [{ title: "Default Variant" } as never],
    }),
    null
  )
})

test("buildSearchQueryHref encodes InstantSearch pre-filled query parameter", () => {
  assert.equal(
    buildSearchQueryHref("Salicylic Acid"),
    "/store?product%5Bquery%5D=Salicylic%20Acid"
  )
})

test("groupLabelFacets title-cases hyphenated slug values cleanly", () => {
  const grouped = groupLabelFacets([
    {
      label: "skin type:all-skin-types",
      value: "skin type:all-skin-types",
      count: 2,
      isRefined: false,
    },
    {
      label: "concern:barrier-care",
      value: "concern:barrier-care",
      count: 1,
      isRefined: false,
    },
  ])
  assert.deepEqual(
    grouped.map((g) => [g.title, g.items[0].label]),
    [
      ["skin type", "All Skin Types"],
      ["concern", "Barrier Care"],
    ]
  )
})
