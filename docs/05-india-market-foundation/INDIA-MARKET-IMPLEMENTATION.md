# Phase 5 — India Market Implementation (`D-01`)

**Project:** Single-Brand D2C Skincare & Beauty E-Commerce Store (`derma-ecom`)
**Approved Decision:** `D-01` — Primary launch market: **India (`IN`)**; domestic India only; primary currency: **`INR`**; international selling deferred.
**Scope Rule:** Only the **local development environment** and repository application/seed code were updated; no production database or infrastructure was touched, no existing Europe/EUR starter records were deleted, and zero unapproved skincare products, tax rates, or payment gateways were invented.

---

## 1. Environment Distinction (Development vs. Local DB vs. Production)

| Environment Layer | Action Taken in Phase 5 | Notes |
| --- | --- | --- |
| **Development Seed Code** | Added idempotent [`apps/backend/src/scripts/seed-india-dev.ts`](file:///Users/aitsmac/brother-store/apps/backend/src/scripts/seed-india-dev.ts) (`npx medusa exec ./src/scripts/seed-india-dev.ts`); kept starter [`initial-data-seed.ts`](file:///Users/aitsmac/brother-store/apps/backend/src/migration-scripts/initial-data-seed.ts) untouched. | Separating on-demand `medusa exec` dev seeding from `migration-scripts/` guarantees `medusa db:migrate` on a future fresh production DB will never insert dev-only apparel test pricing or placeholder shipping options. |
| **Local Database (`medusa-brother-store`)** | Executed `seed-india-dev.ts` and `npx medusa db:migrate:search` locally. | Added `INR` as default store currency, created `India` region (`reg_01MB2Y77RFE4QQXHXZG7324SB4`, `in`, `inr`, `automatic_taxes: false`, `pp_system_default`, empty `metadata`), neutral `in` tax region (`tp_system`, 0 tax rates), `India Warehouse` (`sloc_...`), dev placeholder IN shipping option (`0 INR`), inventory levels (20 items), and dev `INR` prices (20 variants on existing 4 starter products). Preserved `Europe` (`eur`) non-destructively. |
| **Local Storefront Config (`apps/storefront/.env.local`)** | Updated gitignored non-secret `NEXT_PUBLIC_DEFAULT_REGION=dk` -> `in` (alongside tracked [`apps/storefront/.env.template`](file:///Users/aitsmac/brother-store/apps/storefront/.env.template)). | Aligns local `/` routing and region fallback with India without exposing or committing `.env.local`. |
| **Production Environment & Database** | **Untouched.** | Before launch cutover (`D-01` domestic-only), production DB must seed only `India` (`in` / `inr`), omit `Europe`/`eur`/`usd` demo records, and apply verified GST (`D-08`), real shipping rates (`D-05`), and real PSP/email/S3 providers. |

---

## 2. Code Changes Implemented

### Backend (`apps/backend`)
1. **[`apps/backend/src/search/helpers/pricing.ts`](file:///Users/aitsmac/brother-store/apps/backend/src/search/helpers/pricing.ts):** Updated `PRICE_CURRENCIES` from `["eur", "usd"]` to `["inr", "eur", "usd"]` (`"inr"` prioritized first; keeps `eur`/`usd` columns intact while adding `min_price_inr`, `max_price_inr`, `original_price_inr`, `on_sale_inr`). Rebuilt `product` search index (`product_v1 -> product_v2`) via `medusa db:migrate:search`.
2. **[`apps/backend/src/scripts/seed-india-dev.ts`](file:///Users/aitsmac/brother-store/apps/backend/src/scripts/seed-india-dev.ts):** Non-destructive, idempotent local dev India bootstrap script (verified safe on repeated runs).
3. **Tests Updated:**
   - [`apps/backend/src/lib/__tests__/search-helpers.unit.spec.ts`](file:///Users/aitsmac/brother-store/apps/backend/src/lib/__tests__/search-helpers.unit.spec.ts): Added INR assertions to `toProductPricing`.
   - [`apps/backend/integration-tests/http/store-commerce.spec.ts`](file:///Users/aitsmac/brother-store/apps/backend/integration-tests/http/store-commerce.spec.ts): Added HTTP integration suite verifying `India` region (`inr`, `in`, `automatic_taxes: false`), INR `/store/products` calculated price (`499 inr`), INR cart creation, address validation (`in`), INR shipping selection, `pp_system_default` checkout completion (`total: 998`, `tax_total: 0`).

### Storefront (`apps/storefront`)
1. **Default Region Routing & Country Resolution:**
   - [`apps/storefront/src/middleware.ts`](file:///Users/aitsmac/brother-store/apps/storefront/src/middleware.ts): Default fallback `DEFAULT_REGION` changed from `"dk"` to `"in"` (normalized `.toLowerCase()`).
   - [`apps/storefront/src/lib/util/site.ts`](file:///Users/aitsmac/brother-store/apps/storefront/src/lib/util/site.ts): Default fallback `DEFAULT_COUNTRY_CODE` changed from `"dk"` to `"in"`.
   - [`apps/storefront/src/lib/data/regions.ts`](file:///Users/aitsmac/brother-store/apps/storefront/src/lib/data/regions.ts): Updated default fallback to `"in"` when `countryCode` is omitted, and fixed explicit `countryCode` lookup so unmatched country codes return `null` cleanly instead of silently falling back to `Europe` (`regions[0]`).
2. **INR Display, Grouping & Search Compatibility:**
   - [`apps/storefront/src/lib/util/money.ts`](file:///Users/aitsmac/brother-store/apps/storefront/src/lib/util/money.ts): Added `getDefaultLocaleForCurrency` returning `"en-IN"` for `"inr"` (producing Indian digit grouping e.g. `₹1,29,900.00` and `₹1,000.00`) and preserving `"en-US"` fallback for other currencies unless caller overrides `locale`.
   - [`apps/storefront/src/modules/store/components/store-refinements/price-range.tsx`](file:///Users/aitsmac/brother-store/apps/storefront/src/modules/store/components/store-refinements/price-range.tsx): Uses `getDefaultLocaleForCurrency(currency)` in `Intl.NumberFormat` to keep SSR/client `₹` rendering consistent.
   - [`apps/storefront/src/lib/util/search-currency.ts`](file:///Users/aitsmac/brother-store/apps/storefront/src/lib/util/search-currency.ts) & [`apps/storefront/src/lib/search-client.ts`](file:///Users/aitsmac/brother-store/apps/storefront/src/lib/search-client.ts): Extracted pure search currency helpers (`SEARCH_PRICE_CURRENCIES = ["inr", "eur", "usd"]`) so `inr` is primary and unit-testable without `@lib/config` alias imports.
3. **Regression Tests Added ([`apps/storefront/src/lib/util/__tests__/regression.test.ts`](file:///Users/aitsmac/brother-store/apps/storefront/src/lib/util/__tests__/regression.test.ts)):** Verified INR `en-IN` formatting (`₹1,29,900.00`, `₹499.00`) and `indexedCurrency` / `priceAttribute` prioritization for `"inr"`.

---

## 3. Existing Starter Data Dependencies & Cutover Notes

Because `Europe` (`eur`) was preserved non-destructively in local dev:
- `GET /store/regions` currently returns both `Europe` (`dk, de, se, fr, es, it, gb`) and `India` (`in`), so the starter footer `CountrySelect` renders those countries during local dev.
- `/` rewrites cleanly to `/in` because `NEXT_PUBLIC_DEFAULT_REGION=in`.
- **Pre-Launch Cutover Requirement:** Before production launch (or once ready to retire starter EU demo records), archive/remove the `Europe` region, `"European Warehouse"`, EU shipping options, EU tax regions, and starter apparel demo products in the target environment, and trim `PRICE_CURRENCIES` / `SEARCH_PRICE_CURRENCIES` to `["inr"]` if international multi-currency remains out of scope.
