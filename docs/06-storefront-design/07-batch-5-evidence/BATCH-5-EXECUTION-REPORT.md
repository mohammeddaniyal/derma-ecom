# Phase 6 — Batch 5 Execution Report (WP-08: Account, Orders & Policy Templates)

## 1. Baseline & Git

- **Starting commit:** `39f22f5be8317c97b5e7ed51c06fb0e813f36006` (`feature/phase-6-batch-4-cart-checkout`)
- **Branch:** `feature/phase-6-batch-5-account-orders-policies`
- **Scope:** WP-08 (Account, Orders & Policy Templates) only. No WP-09 benchmarks, backend modules, DB migrations, or PSP integrations.

## 2. WP-08 Implementation Summary

1. **Defensive `PaymentDetails` timestamp guard (`src/lib/util/date.ts`):**
   - Added `formatSafeDate()` and `formatSafeDateTime()` returning `null` for `null`, `undefined`, empty, or unparseable timestamps (`en-IN` formatted when valid).
   - Wired into `PaymentDetails`, `OrderDetails`, `Overview`, and `OrderCard` so orders created via `pp_system_default` or with missing `created_at` never render `"Invalid Date"` or throw.
   - Added unit tests in `src/lib/util/__tests__/regression.test.ts` (18/18 passing).
2. **Order confirmation & detail cleanup:**
   - Replaced `"Returns & Exchanges"` in `order/components/help/index.tsx` with neutral links to `/contact`, `/returns`, `/terms`, and `/privacy`.
   - Upgraded `order-completed-template.tsx`, `order-details-template.tsx`, `order-details/index.tsx`, `shipping-details/index.tsx` (responsive `grid-cols-1 sm:grid-cols-3`, caught & fixed during visual QA), `payment-details/index.tsx`, and `order-summary/index.tsx` (neutral `"Tax"`, `tabular-nums`, tokenized surfaces).
3. **Account & Orders templates (`/in/account/*`):**
   - Removed all hardcoded `"Medusa Store"` references in `register/index.tsx`, `account/@login/page.tsx`, and `account/@dashboard/profile/page.tsx`, replacing with `BRAND_NAME` / `STORE_NAME`.
   - Neutralized starter copy in `account/@dashboard/orders/page.tsx` (removed `"returns or exchanges"` claim).
   - Styled `account-layout.tsx`, `login-template.tsx`, `login/index.tsx`, `register/index.tsx`, `verify-account/index.tsx`, `account-nav/index.tsx` (horizontal tabs `< 1024px`, sticky sidebar `>= 1024px`), `overview/index.tsx`, `order-card/index.tsx`, `order-overview/index.tsx`, and `account-info/index.tsx` (fixed `"updated succesfully"` typo, `role="status"` / `role="alert"` banners).
   - Replaced nested `<Button>` inside links with `buttonClassName()` (`verify-account`, `order-card`, `order-overview`) and removed nested `<button>` inside `<LocalizedClientLink>` in `overview/index.tsx`.
   - Normalized heading hierarchy (`<h3>` → `<h2>`) in `account-layout.tsx`, `account-nav/index.tsx`, and `overview/index.tsx`.
   - Matched WP-07 address parity (`address_2` optional, `grid-cols-1 sm:grid-cols-2`, hidden `country_code="in"` + read-only display on single-country regions) in `add-address.tsx`, `edit-address-modal.tsx`, and `profile-billing-address/index.tsx`.
   - Kept `ProfilePassword` deferred pending `D-06` / `D-09`.
4. **Policy template pages (`/in/terms`, `/in/returns`, `/in/privacy`):**
   - Upgraded `PolicyPage` (`max-w-[720px]`, `font-display` `<h1>`, clean `border-b border-line` header, readable `Inter` measure), `PoliciesUnavailable`, `ShippingSummary`, and `PlaceholderNotice` (`"Draft template — final store policies require owner review and confirmation before launch."`).
   - Kept all policy copy strictly neutral without inventing legal clauses, return windows, or company addresses.

## 3. Verification Results

- `npx next typegen`: Passed.
- `npx tsc --noEmit`: Passed (0 errors).
- `npm run lint`: Passed (0 errors, 0 warnings).
- `npm run test:unit`: **18/18 passed** (including new `formatSafeDate` / `formatSafeDateTime` tests).
- `npm run build`: Passed (only pre-existing Next.js 16 `middleware` deprecation warning).

## 4. Live Production Browser QA (`next start -p 8000` + Medusa `:9000`)

| Viewport | Route | Result |
| --- | --- | --- |
| `1440×900` | `/in/account` (Login) | `H1: Welcome back` → `H2: Need assistance?`, `0/6` missing `id`/`name`, `hasMedusaStore: false`, `0` overflow, `0` console errors |
| `1440×900` | `/in/account` (Register) | `H1: Create an account` → `H2: Need assistance?`, `0/5` missing `id`/`name`, `hasMedusaStore: false`, `0` overflow |
| `768×1024` | `/in/account` (Login) | `0` overflow (`768/768`) |
| `390×844` | `/in/account` (Login) | `0` overflow (`390/390`), clean card layout |
| `1440×900` | `/in/order/order_01MB68BW3ETPWKEARYD27WARF8/confirmed` | `H1 → H2` outline clean, `₹1,000.00 recorded on 31 Dec 2026, 8:04 pm`, `hasInvalidDate: false`, `hasReturnsExchanges: false`, links `/in/contact`, `/in/returns`, `/in/terms`, `/in/privacy`, `0` errors |
| `390×844` | `/in/order/order_01MB68BW3ETPWKEARYD27WARF8/confirmed` | `deliveryCols: "308px"` (single-column stack), `0` overflow, `hasInvalidDate: false` |
| `1440×900` | `/in/terms`, `/in/returns`, `/in/privacy` | All HTTP `200`, neutral draft/unavailable notices, `0` overflow |
| `390×844` | `/in/terms` | Clean editorial measure, `0` overflow |

## 5. Screenshots

- [account-login-desktop-1440.png](./account-login-desktop-1440.png)
- [account-register-desktop-1440.png](./account-register-desktop-1440.png)
- [account-login-tablet-768.png](./account-login-tablet-768.png)
- [account-login-mobile-390.png](./account-login-mobile-390.png)
- [order-confirmed-desktop-1440.png](./order-confirmed-desktop-1440.png)
- [order-confirmed-mobile-390.png](./order-confirmed-mobile-390.png)
- [policy-terms-desktop-1440.png](./policy-terms-desktop-1440.png)
- [policy-terms-mobile-390.png](./policy-terms-mobile-390.png)
- [policy-returns-desktop-1440.png](./policy-returns-desktop-1440.png)
- [policy-privacy-desktop-1440.png](./policy-privacy-desktop-1440.png)

## 6. Known Limitations

- Authenticated dashboard routes (`/in/account` overview, `/profile`, `/addresses`, `/orders`, `/orders/details/[id]`) were implemented and statically/type/lint/build verified, but **not** browser-QA'd signed in because no seeded dev customer account exists (and email verification is unconfigured pending `D-06` / `D-09`).
- Policy pages remain neutral draft/unavailable templates pending `D-05` (shipping SLA/rates), `D-08` (returns/GST), and `D-11` (final brand/legal entity/contact details).
- Pre-existing Next.js 16 `middleware` → `proxy` deprecation warning remains intentionally deferred.
