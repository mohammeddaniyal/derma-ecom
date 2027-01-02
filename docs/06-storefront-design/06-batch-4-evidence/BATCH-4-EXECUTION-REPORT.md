# Phase 6 — Batch 4 Execution Report (WP-07: Cart & Checkout)

## 1. Baseline & Git

- **Starting commit:** `b32addfa09b0d678d5e63d66c1215c25e584def6` (`feature/phase-6-batch-3-product-detail`)
- **Branch:** `feature/phase-6-batch-4-cart-checkout`
- **Scope:** WP-07 (Cart & Checkout) only. No WP-08 (Account/Orders/Policies), real PSP integration (`D-02`), backend module, DB migration, or production deployment changes.

## 2. WP-07 Implementation Summary

1. **Empty-cart checkout redirect (`ISS-007`):** Updated `apps/storefront/src/app/[countryCode]/(checkout)/checkout/page.tsx` to read `params: Promise<{ countryCode: string }>` and call `redirect(\`/${countryCode}/cart\`)` whenever `!cart || !cart.items?.length` instead of `notFound()`.
2. **Address forms & server parsing (`readAddressFromFormData`, `resolveCheckoutRedirectCountry`):**
   - Added optional `address_2` (`Apartment, suite, landmark (optional)`, `autoComplete="address-line2"`) to both `shipping-address/index.tsx` and `billing_address/index.tsx`.
   - Extracted `readAddressFromFormData()` and `resolveCheckoutRedirectCountry()` in `apps/storefront/src/lib/util/checkout.ts` and wired them into `setAddresses()` in `apps/storefront/src/lib/data/cart.ts` so `address_2` persists cleanly, whitespace is trimmed, and missing/invalid country codes never redirect to `/null/checkout`.
   - Upgraded both address grids from `grid-cols-2` to `grid-cols-1 sm:grid-cols-2`.
   - For single-country regions (domestic India launch `in`), renders a visible read-only country field plus `<input type="hidden" name="...country_code" value="in" />` (never a disabled `<select>`). Multi-country regions use the accessible labeled `<CountrySelect>`.
3. **Interactive semantics:** Replaced nested `<Button>` inside links with `buttonClassName()` in `cart/templates/summary.tsx`, `cart/components/sign-in-prompt/index.tsx`, and `cart/components/empty-cart-message/index.tsx`.
4. **Neutral tax copy (`D-08`):** Replaced `"Subtotal (excl. shipping and taxes)"` with neutral `"Subtotal"` / `"Shipping"` / `"Tax"` / `"Total"` in `cart-totals/index.tsx` with `tabular-nums` (no hardcoded GST rate or inclusive/exclusive claim).
5. **Checkout review legal copy:** Replaced hardcoded `"Medusa Store"` and `"Terms of Sale"` in `checkout/components/review/index.tsx` with `BRAND_NAME` (`brand.ts`) and linked `<LocalizedClientLink>` anchors to `/terms`, `/returns`, and `/privacy`. Verified all three routes return HTTP `200` (template styling remains WP-08 scope).
6. **Collapsible mobile Order Summary:** Upgraded `checkout/templates/checkout-summary/index.tsx` with a `<button aria-expanded aria-controls>` toggle on `< 1024px` showing item count and live INR total while remaining always expanded in a sticky rail on `>= 1024px`.
7. **Quiet Clinical Everyday styling & QA fixes:**
   - Applied design tokens across cart, empty state, checkout steps (`1. Shipping address` → `4. Review & place order`), `Shipping`, `Payment`, `PaymentContainer`, `PaymentButton`, `SubmitButton` (added `"accent"` variant), `DiscountCode`, `ErrorMessage` (`role="alert"`), `NativeSelect` (labeled `48px` height, `16px` mobile font), `DeleteButton` (`44×44px`), and `CartItemSelect` (`44px` height).
   - Fixed three issues caught during live QA: added a stacked mobile card layout (`< 768px`) in `cart/templates/items.tsx` + `cart/components/item/index.tsx` so INR prices never clip horizontally on `390px`; moved `SignInPrompt` below `ItemsTemplate` so headings follow `H1: Shopping bag` → `H2: Already have an account?` → `H2: Order summary`; added explicit `id`/`name` attributes to `CartItemSelect` to clear the DevTools form-field issue.
   - Fixed `Trash` icon prop (`className="h-4 w-4"`) in `discount-code/index.tsx`.

## 3. Verification Results

- `npx next typegen`: Passed.
- `npx tsc --noEmit`: Passed (0 errors).
- `npm run lint`: Passed (0 errors, 0 warnings).
- `npm run test:unit`: **17/17 passed** (including new tests for `readAddressFromFormData` and `resolveCheckoutRedirectCountry`, which caught and fixed an invalid-candidate fallback bug).
- `npm run build`: Passed (only pre-existing Next.js 16 `middleware` deprecation warning).

## 4. Live Production Browser QA (`next start -p 8000` + Medusa `:9000`)

| Check / Viewport | Route | Result |
| --- | --- | --- |
| HTTP redirect | `/in/checkout` (no cart) | `307 Temporary Redirect` → `location: /in/cart` (no 404, no loop) |
| Policy routes | `/in/terms`, `/in/returns`, `/in/privacy` | All returned HTTP `200` |
| `1440×900` desktop | `/in/cart` (empty) | `H1: Your bag is empty`, `0` nested buttons, `0` overflow, `0` console errors |
| `1440×900` desktop | `/in/cart` (populated) | `₹1,000.00`, neutral copy (`hasHardcodedExclTax: false`), `0` nested buttons, `0` overflow |
| `1440×900` desktop | `/in/checkout?step=address` | `H1 → H2` outline clean, `0/17` inputs missing `id`/`name`, `hasAddress2: true`, `hiddenCountryVal: "in"`, `0` console errors |
| `1440×900` desktop | Address → Delivery → Payment → Review | Redirected to `?step=delivery` (not `/null/`), `Apt 4B, Near Metro` persisted in summary, `Standard Shipping (IN Dev Placeholder) ₹0.00` selected, `Manual Payment` (`pp_system_default`) selected, Review has `0` `"Medusa Store"` / `0` `"Terms of Sale"` and links `/in/terms`, `/in/returns`, `/in/privacy` |
| `768×1024` tablet | `/in/checkout?step=review` | `0` overflow, collapsible summary toggle visible (`aria-expanded="false"`) |
| `390×844` mobile | `/in/checkout?step=address` | Single-column (`358px`), `address_2` persisted, summary collapsed, `0` overflow |
| `390×844` mobile | `/in/checkout?step=review` | Collapsible toggle expands (`aria-expanded: false → true`), `0` overflow |
| `390×844` mobile | `/in/cart` (populated) | Card layout displays unclipped `₹1,000.00`, `H1 → H2 → H2`, `0` missing `id`/`name`, `0` console errors, `0` overflow |
| End-to-end order | `Place order` → confirmed | Created dev order `#1` (`order_01MB68BW3ETPWKEARYD27WARF8`), `Apt 4B, Near Metro` displayed on confirmation page, header reset to `Bag (0)` |

## 5. Screenshots

- [cart-empty-desktop-1440.png](./cart-empty-desktop-1440.png)
- [cart-desktop-1440.png](./cart-desktop-1440.png)
- [cart-mobile-390.png](./cart-mobile-390.png)
- [checkout-address-desktop-1440.png](./checkout-address-desktop-1440.png)
- [checkout-delivery-desktop-1440.png](./checkout-delivery-desktop-1440.png)
- [checkout-review-desktop-1440.png](./checkout-review-desktop-1440.png)
- [checkout-tablet-768.png](./checkout-tablet-768.png)
- [checkout-address-mobile-390.png](./checkout-address-mobile-390.png)
- [checkout-review-mobile-390.png](./checkout-review-mobile-390.png)
- [order-confirmed-mobile-390.png](./order-confirmed-mobile-390.png)

## 6. Known Limitations & Pending Decisions

- Local dev DB only has `pp_system_default` (`Manual Payment`) and `Standard Shipping (IN Dev Placeholder)` (`₹0.00`). Real PSP (`D-02`) and shipping rates (`D-05`) remain deferred.
- Tax wording is intentionally neutral until `D-08` (GST-inclusive vs. tax-exclusive MRP display) is approved.
- Policy template pages (`/in/terms`, `/in/returns`, `/in/privacy`) return HTTP `200`, and their visual/copy polish remains in **WP-08**.
- Order confirmation page (`order/templates/order-completed-template.tsx`) is WP-08 scope; notice it currently shows `"Returns & Exchanges"` link wording from starter template (to address in WP-08).
- Pre-existing Next.js 16 `middleware` → `proxy` deprecation warning remains intentionally deferred.
