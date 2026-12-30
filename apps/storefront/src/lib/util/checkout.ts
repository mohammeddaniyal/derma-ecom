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
