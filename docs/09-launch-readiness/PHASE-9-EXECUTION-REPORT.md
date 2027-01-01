# Phase 9 Execution Report — Commerce Config, Shipping/Tax Toggle, Payment Boundary & SEO Baseline

- **Branch:** `feature/phase-9-launch-readiness`
- **Base commit:** `f347c4a88f7565121924fc6f63893eb78b171353` (`feature/phase-8-frontend-completion`)
- **Date:** 2027-01-01
- **Status:** Complete and verified via CLI checks (`next typegen`, `tsc --noEmit`, `eslint`, `test:unit`, `next build`).

> **Provisional Defaults Notice:** No real payment SDKs/keys (`D-02`), live GST policies (`D-08`), or unconfirmed shipping thresholds (`D-05`) were activated. All commerce flags live centrally in `apps/storefront/src/lib/util/commerce-config.ts` so they can be flipped cleanly before launch.

---

## 1. Scope Completed

### A. Centralized Commerce Config (`apps/storefront/src/lib/util/commerce-config.ts`)
Client-safe configuration module for India/INR commerce boundaries:
- `FREE_SHIPPING_THRESHOLD_INR`: `null` (disabled by default until `D-05` is confirmed)
- `TAX_DISPLAY_MODE`: `"neutral"` (`"neutral" | "inclusive" | "exclusive"`, pending `D-08`)
- `COD_ENABLED`: `false` (pending `D-02`)
- `PREPAID_PROVIDER_LABEL`: `"Online Payment (Pending Setup)"`
- Pure helpers:
  - `getFreeShippingProgress(subtotalInr, thresholdInr)` → `{ enabled, remainingInr, percent, qualified }`
  - `getTaxSummaryLabel(mode)` → `"Tax"` (`neutral`), `"Inclusive of all taxes"` (`inclusive`), `"Taxes calculated at checkout"` (`exclusive`)
  - `resolvePaymentProviderLabel(providerId, knownTitle)` → clean PSP label boundary for future Razorpay / Cashfree / COD integration without coupling UI components.

### B. Cart & Checkout Wiring
- **Free-shipping progress bar** ([free-shipping-bar/index.tsx](../../apps/storefront/src/modules/cart/components/free-shipping-bar/index.tsx)) — Mounted inside `CartDropdown` ([cart-dropdown/index.tsx](../../apps/storefront/src/modules/layout/components/cart-dropdown/index.tsx)) and `/in/cart` ([summary.tsx](../../apps/storefront/src/modules/cart/templates/summary.tsx)). Renders `null` when `FREE_SHIPPING_THRESHOLD_INR` is `null` or `<= 0`. When enabled, renders Quiet Clinical Everyday bar (`#EAF1F0` track, `#1F4E4A` fill, `role="status"`, `role="progressbar"`).
- **Tax summary label wiring** — Updated [cart-totals/index.tsx](../../apps/storefront/src/modules/common/components/cart-totals/index.tsx) and [order-summary/index.tsx](../../apps/storefront/src/modules/order/components/order-summary/index.tsx) to use `getTaxSummaryLabel(TAX_DISPLAY_MODE)`.
- **Payment label boundary** — Added `getPaymentDisplayLabel()` in [constants.tsx](../../apps/storefront/src/lib/constants.tsx) delegating to `resolvePaymentProviderLabel()`. Wired into [payment/index.tsx](../../apps/storefront/src/modules/checkout/components/payment/index.tsx), [payment-container/index.tsx](../../apps/storefront/src/modules/checkout/components/payment-container/index.tsx), and [payment-details/index.tsx](../../apps/storefront/src/modules/order/components/payment-details/index.tsx). `pp_system_default` remains functional for dev QA.

### C. SEO & Metadata Baseline
- **`apps/storefront/src/app/sitemap.ts`** — Covers `""`, `/store`, `/contact`, `/terms`, `/returns`, `/privacy`, `/shipping` plus dynamic products, categories, and collections. Gracefully falls back to `DEFAULT_COUNTRY_CODE` (`in`) and static routes if the Medusa backend is unreachable during build.
- **`apps/storefront/src/app/robots.ts`** — Allows `/` and disallows `/in/account`, `/in/checkout`, `/in/cart`, `/in/order`, wildcard region equivalents (`/*/account`, `/*/checkout`, `/*/cart`, `/*/order/`), and `/buy/`, pointing to `/sitemap.xml`.
- **`apps/storefront/src/app/layout.tsx`** — Added `title.default` (`BRAND_NAME`), `title.template` (`%s | Ruh`), `description`, and `openGraph` defaults driven by `brand.ts`. `<link rel="ucp">` left untouched (`D-10`).

### D. Unit Tests (`apps/storefront/src/lib/util/__tests__/regression.test.ts`)
Added 3 new test suites covering:
- `getFreeShippingProgress()` (`null` and `0` disabled, partial progress, exact threshold qualified, above-threshold `100%` clamp)
- `getTaxSummaryLabel()` (`neutral`, `inclusive`, `exclusive`)
- `resolvePaymentProviderLabel()` (known title, `pp_razorpay*`, `pp_cashfree*`, `pp_cod*`, undefined fallback)

---

## 2. Automated Verification Results

Executed under Node `v22.24.0` in `apps/storefront/`:

| Check | Result |
| --- | --- |
| `npx next typegen` | **Passed** (`✓ Types generated successfully`) |
| `npx tsc --noEmit` | **Passed** (`0` errors) |
| `npm run lint` | **Passed** (`0` errors, `0` warnings) |
| `npm run test:unit` | **Passed** (`23/23` passed, `0` failed) |
| `npm run build` | **Passed** (`16/16` static routes, compiled in 13.3s, TypeScript finished in 32.9s) |
| Static checks | `<link rel="ucp">` intact; secret scan clean; `git diff --check` clean |

Notes:
- Pre-existing Next.js 16 deprecation warning remains (`middleware` → `proxy`).
- Chrome DevTools MCP, screenshots, and Lighthouse were skipped per owner token-saving direction.
- `apps/storefront/next-env.d.ts` typegen drift is excluded from the commit.
