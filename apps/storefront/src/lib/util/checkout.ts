import { HttpTypes } from "@medusajs/types"

export type CheckoutStep = "address" | "delivery" | "payment" | "review"

const VALID_STEPS: readonly CheckoutStep[] = [
  "address",
  "delivery",
  "payment",
  "review",
]

/**
 * Infers the next incomplete checkout step from the current cart state.
 */
export function getCheckoutStep(
  cart?: HttpTypes.StoreCart | null
): CheckoutStep {
  if (!cart?.shipping_address?.address_1 || !cart.email) {
    return "address"
  }
  if (!cart.shipping_methods?.length) {
    return "delivery"
  }
  return "payment"
}

/**
 * Returns the explicit URL `step` when valid, or falls back to `getCheckoutStep(cart)`
 * so direct visits to `/checkout` without `?step=` always open an actionable step.
 */
export function resolveCheckoutStep(
  stepParam: string | null | undefined,
  cart?: HttpTypes.StoreCart | null
): CheckoutStep {
  if (stepParam && VALID_STEPS.includes(stepParam as CheckoutStep)) {
    return stepParam as CheckoutStep
  }
  return getCheckoutStep(cart)
}

/**
 * Parses a shipping or billing address from checkout FormData, preserving
 * optional `address_2` and trimming surrounding whitespace.
 */
export function readAddressFromFormData(
  formData: FormData,
  prefix: "shipping_address" | "billing_address"
) {
  const field = (name: string) =>
    formData.get(`${prefix}.${name}`)?.toString().trim() ?? ""

  return {
    first_name: field("first_name"),
    last_name: field("last_name"),
    address_1: field("address_1"),
    address_2: field("address_2"),
    company: field("company"),
    postal_code: field("postal_code"),
    city: field("city"),
    country_code: field("country_code").toLowerCase(),
    province: field("province"),
    phone: field("phone"),
  }
}

/**
 * Resolves a safe lowercase country code for post-address checkout redirects
 * so missing form fields never route to `/null/checkout`.
 */
export function resolveCheckoutRedirectCountry(
  submittedCountryCode?: string | null,
  fallbackCountryCode?: string | null
): string {
  for (const raw of [submittedCountryCode, fallbackCountryCode]) {
    const candidate = raw?.trim().toLowerCase() ?? ""
    if (/^[a-z]{2}$/.test(candidate)) {
      return candidate
    }
  }
  return "in"
}
