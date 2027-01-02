# Phase 5 — Payment Integration Readiness

**Project:** Single-Brand D2C Skincare & Beauty E-Commerce Store (`derma-ecom`)
**Decision Reference:** `D-02` (Payment Gateway & COD Policy) — **Deferred by Owner**
**Phase 5 Constraint:** No payment gateway (Razorpay, Cashfree, Stripe, etc.) or third-party payment SDK was added, and no fake online payment flow was implemented.

---

## 1. Audited Provider-Independent Payment Architecture

Inspection of the current backend and storefront verifies clean separation between core cart/order lifecycles and external PSP implementations:

| Layer | File / Module | Verified Current Behavior |
| --- | --- | --- |
| **Backend Config** | [`apps/backend/medusa-config.ts`](file:///Users/aitsmac/brother-store/apps/backend/medusa-config.ts) | Uses Medusa's default `Modules.PAYMENT` configuration (`pp_system_default` manual/system provider enabled on `India` and `Europe` dev regions). |
| **Backend Webhook Pipeline** | `@medusajs/medusa` `hooks/payment/[provider]` + `payment-webhook` subscriber | Core automatically routes signed provider webhooks (`PaymentWebhookEvents.WebhookReceived`) to the registered `AbstractPaymentProvider`. |
| **Storefront Provider Registry** | [`apps/storefront/src/lib/constants.tsx`](file:///Users/aitsmac/brother-store/apps/storefront/src/lib/constants.tsx) | Maps `provider_id` to labels/icons (`getPaymentInfo`) and branches UI capabilities (`isManual`, `isStripeLike`, `isAdyen`, `isMedusaPayments`). |
| **Checkout Payment Step** | [`apps/storefront/src/modules/checkout/components/payment/index.tsx`](file:///Users/aitsmac/brother-store/apps/storefront/src/modules/checkout/components/payment/index.tsx) | Fetches region-enabled providers via `listCartPaymentMethods(region.id)`, looks up an active `"pending"` payment session, calls `initiatePaymentSession(cart, { provider_id })`, and advances to `review`. |
| **Payment Option Container** | [`apps/storefront/src/modules/checkout/components/payment-container/index.tsx`](file:///Users/aitsmac/brother-store/apps/storefront/src/modules/checkout/components/payment-container/index.tsx) | Renders provider radio cards cleanly; shows `<PaymentTest />` dev badge only when `isManual(id)` and `NODE_ENV === "development"`. |
| **Order Submit Boundary** | [`apps/storefront/src/modules/checkout/components/payment-button/index.tsx`](file:///Users/aitsmac/brother-store/apps/storefront/src/modules/checkout/components/payment-button/index.tsx) | Switches cleanly on `paymentSession?.provider_id`: manual provider executes `placeOrder()` (`completeCartWorkflow`) without simulating an external card/UPI charge; redirect return handler exists at `/api/payment-return`. |

---

## 2. How Local Checkout Works Safely Today

1. Cart selects shipping address (`in`) and shipping method (`inr`).
2. `Payment` step queries `/store/payment-providers?region_id=<india_region_id>`, returning `pp_system_default`.
3. `initiatePaymentSession` creates a `PaymentCollection` + `pp_system_default` session on the cart (`pending` status).
4. `Review` renders `<ManualTestPaymentButton />`, which calls `placeOrder()` (`POST /store/carts/:id/complete`).
5. Medusa creates the `Order` in `INR` with payment authorized/pending through the built-in system provider, clears `_medusa_cart_id`, and redirects to `/in/order/:id/confirmed`.
6. **Honesty Boundary:** `pp_system_default` is strictly a Medusa core development/manual placeholder—it does **not** perform real UPI/card/wallet authorization or external webhook settlement.

---

## 3. Clean Future Integration Boundaries (When `D-02` & COD Policy Are Approved)

When the owner selects the payment provider (e.g., Razorpay or Cashfree for India, or Stripe) and decides COD rules:

1. **Online PSP Boundary (Backend-Driven Secrets):**
   - Register the chosen provider module under `Modules.PAYMENT` in `apps/backend/medusa-config.ts`.
   - Keep secret keys and webhook verification secrets strictly in backend `.env` / secrets manager.
   - Verify asynchronous UPI/3DS settlement via Medusa's `/hooks/payment/<provider_id>` endpoint before capture/fulfillment.
2. **Offline COD Boundary (Separate Provider):**
   - Keep COD decoupled from the online gateway as a dedicated offline/manual Medusa provider (e.g., `pp_cod_cod` or configured offline provider) assigned to the `India` region.
   - Apply owner-approved COD business rules (e.g., cart subtotal min/max bounds, COD surcharge if any, non-serviceable pin exclusions, or OTP/WhatsApp confirmation) cleanly via workflow validation before `completeCartWorkflow`.
3. **Storefront Bundle Hygiene:**
   - Remove unused starter SDKs (`@adyen/adyen-web`, and `@stripe/*` if an Indian PSP like Razorpay/Cashfree is chosen) once `D-02` is finalized, and add the single chosen provider card/button branch to `constants.tsx` and `payment-button/index.tsx`.
