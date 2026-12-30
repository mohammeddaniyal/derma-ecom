# Phase 2 — Technical Remediation Roadmap

**Project:** `derma-ecom` (`apps/backend` + `apps/storefront`)  
**Source of Truth:** [REPOSITORY-AUDIT.md](file:///Users/aitsmac/brother-store/docs/01-discovery/REPOSITORY-AUDIT.md)  
**Policy:** Fix every issue at its root cause. **Never** hide build failures via `ignoreBuildErrors`, remove ESLint rules, or silence warnings without explicit architectural justification.

---

## Priority Matrix Overview

| Priority | Theme | Timing | Phase 3 Status |
| --- | --- | --- | --- |
| **P0 (Blocker)** | Node.js alignment, TypeScript failures + removing `ignoreBuildErrors: true`, ESLint errors, broken cart/checkout/auth-link defects | **Phase 3 (Before commerce config & redesign)** | **Completed** (node `v22.24.0` via `.nvmrc` for nvm/scripts; see PATH note) |
| **P1 (High)** | React Hook warnings (`set-state-in-effect`, `refs`, `exhaustive-deps`), account profile stubs (`ProfileEmail`, `ProfilePassword`), order/cart edge cases, critical-flow tests, image optimization, region cache | **Phase 3–4 (Before feature/UI launch)** | **Mostly Completed** (`ProfilePassword`/confirmation email/Redis wiring deferred to `D-04`/`D-06`/`D-09`) |
| **P2 (Medium)** | Legacy Medusa v1 onboarding references, unused `pg` dependency, missing `apps/storefront/.env.template`, browser-side Server Action call in `sdk.client.fetch`, Redis wiring for multi-worker production, UCP/payment-SDK pruning | **Phase 4–5 (Infrastructure & polish)** | **Partially Completed** (`7001` links, `pg` removal, `.env.template` done; UCP/SDKs deferred to `D-02`/`D-10`) |

---

## 1. Node.js Version Standardization

- **Observed State:** Root [package.json](file:///Users/aitsmac/brother-store/package.json) and [apps/backend/package.json](file:///Users/aitsmac/brother-store/apps/backend/package.json) require `"engines": { "node": ">=22.23.4" }`. However, the environment has Node `v22.14.0` on default shell PATH (`/Users/aitsmac/.local/node/bin/node`) and `v22.22.0` under `~/.nvm/versions/node/` (currently running `medusa develop`). No `.nvmrc` or `.node-version` file exists.
- **Root Cause:** Local Node installations predate the `>=22.23.4` requirement set by the Medusa v2.25.7 starter, and no repo-level version pin file enforces consistency across shells/CI.
- **Recommended Solution (Priority: P0):**
  1. Install Node `>=22.23.4` (e.g., latest Node 22 LTS `>=22.23.4`) and ensure both interactive shells and background runners use it.
  2. Add a root `.nvmrc` (or `.node-version`) pinned to the verified Node 22 version and configure CI workflows to read it.
- **Verification Criteria:** `node -v` outputs `>=22.23.4` in project root, `apps/backend`, and `apps/storefront`; `npm ci` / `npm run lint` / `npm run build` emit zero engine mismatch warnings.
- **Phase 3 Status:** **Completed for repo/nvm toolchain** — Installed Node `v22.24.0` (`npm 10.9.9`) via `nvm`, set nvm default to `22.24.0`, and added root [.nvmrc](file:///Users/aitsmac/brother-store/.nvmrc). Non-nvm shells with `/Users/aitsmac/.local/node/bin/node` (`v22.14.0`) earlier on PATH must run `nvm use` (or update that local binary outside the repo).

---

## 2. Storefront TypeScript Failures

- **Observed State:** `cd apps/backend && npx tsc --noEmit` passes (`0` errors). `cd apps/storefront && npx tsc --noEmit` **fails** with 2 `TS2322` errors:
  - `src/modules/layout/components/search/index.tsx:141:11` (`InstantSearch searchClient={searchClient as unknown as SearchClient}`)
  - `src/modules/store/templates/index.tsx:23:11` (`InstantSearch searchClient={searchClient as unknown as SearchClient}`)
  - Meanwhile, [next.config.js](file:///Users/aitsmac/brother-store/apps/storefront/next.config.js) sets `typescript: { ignoreBuildErrors: true }`.
- **Root Cause:** `instantsearch.js@4.113.0` and `react-instantsearch@7.46.0` (`react-instantsearch-core`) resolve two distinct nested copies of `algoliasearch-helper` (`node_modules/instantsearch.js/node_modules/algoliasearch-helper` vs. `node_modules/react-instantsearch-core/node_modules/algoliasearch-helper`) with incompatible `SearchClient.getRecommendations` types. In addition, `apps/storefront/next-env.d.ts` imports `./.next/dev/types/*.ts`, which requires Next typegen on clean checkouts.
- **Recommended Solution (Priority: P0):**
  1. Align the `searchClient` prop type with `react-instantsearch`'s expected `SearchClient` type (import `ComponentProps<typeof InstantSearch>["searchClient"]` or align `@medusajs/instantsearch-adapter` / `instantsearch.js` single-version resolution in `package-lock.json` cleanly—do not suppress via `@ts-ignore`).
  2. Remove `typescript: { ignoreBuildErrors: true }` from [next.config.js](file:///Users/aitsmac/brother-store/apps/storefront/next.config.js) so Next.js builds enforce type safety.
  3. Run `npx next typegen && npx tsc --noEmit` as the storefront CI typecheck command so `.next` type definitions always exist cleanly.
- **Verification Criteria:** `cd apps/storefront && npx next typegen && npx tsc --noEmit` exits `0` with `0` errors; `next build` succeeds with `ignoreBuildErrors` removed.
- **Phase 3 Status:** **Completed** — Typed `searchClient` as `InstantSearchProps["searchClient"]` at the boundary in `apps/storefront/src/lib/search-client.ts`, removed the incompatible `SearchClient` casts in `search/index.tsx` and `store/templates/index.tsx`, added the missing `HttpTypes` import in `transfer-request-form/index.tsx`, and removed `typescript: { ignoreBuildErrors: true }` from [next.config.js](file:///Users/aitsmac/brother-store/apps/storefront/next.config.js). Verified via `npx next typegen && npx tsc --noEmit` and `npm run build`.

---

## 3. Storefront ESLint Errors & React Hook Warnings

- **Observed State:** `cd apps/backend && npm run lint` passes (`0` issues). `cd apps/storefront && npm run lint` **fails** with **10 errors and 28 warnings**.

### 3.1 Blocking ESLint Errors (Priority: P0)

| File | Lines | Rule | Root Cause & Recommended Fix |
| --- | --- | --- | --- |
| `src/lib/data/cart.ts` | `281, 293, 305, 306` | `@typescript-eslint/no-unused-vars` (4) | `applyGiftCard`, `removeDiscount`, `removeGiftCard` are unused commented-out stubs. Remove dead stubs (or implement cleanly with Medusa v2 Promotions/Store Credit APIs if actually needed). |
| `src/lib/data/cart.ts` | `306, 331, 361, 380` | `@typescript-eslint/no-explicit-any` (4) | `giftCards: any[]`, `setAddresses` `data` object typed `as any`, `catch (e: any)` blocks. Replace with `HttpTypes.StoreUpdateCart`, narrow `unknown` catches (`e instanceof Error`), and remove dead `giftCards` arg. |
| `src/modules/layout/components/language-select/index.tsx` | `135, 169` | `@typescript-eslint/ban-ts-comment` (2) | Uses `@ts-ignore` above `<ReactCountryFlag />`. Replace with proper JSX prop typing / wrapper component or remove unnecessary comment if error-free (only use `@ts-expect-error` with concrete reason if type package is genuinely broken). |

### 3.2 React Hook Warnings (Priority: P1)

Total: **28 warnings** (`21 × react-hooks/set-state-in-effect`, `4 × react-hooks/refs`, `3 × react-hooks/exhaustive-deps`):

- **`react-hooks/set-state-in-effect` (21 warnings):**
  - *Prop/state sync anti-pattern (14):* `address-card/add-address.tsx` (36, 43), `address-card/edit-address-modal.tsx` (45, 52), `profile-billing-address/index.tsx` (61), `profile-email/index.tsx` (41), `profile-name/index.tsx` (45), `profile-phone/index.tsx` (44), `transfer-request-form/index.tsx` (21), `checkout/components/payment/index.tsx` (110), `shipping-address/index.tsx` (78), `country-select/index.tsx` (54), `language-select/index.tsx` (101), `store-refinements/price-range.tsx` (46), `store-search-box/index.tsx` (33).
    - *Root cause:* Deriving/resetting local state inside `useEffect` after server action state changes or prop updates instead of computing derived state, resetting via `key`, or handling in event/action callbacks.
    - *Fix:* Derive values directly during render, move resets into action callbacks/`useActionState` transitions, or reset controlled subtrees with React `key`.
  - *Mount/async fetch effects (7):* `verify-account/index.tsx` (26), `shipping/index.tsx` (83, 151), `variant-image-gallery.tsx` (37), `product-actions/index.tsx` (82), `options-picker/index.tsx` (49).
    - *Root cause:* Synchronous `setState` before async work or setting `isMounted` / URL params inside `useEffect`.
    - *Fix:* Move initial loading flags to derived state or async `.then()` callbacks; use `useSyncExternalStore` or Next's `useSearchParams()` inside `<Suspense>` instead of `isMounted` effects where appropriate.
- **`react-hooks/refs` (4 warnings):**
  - `cart-dropdown/index.tsx` (`102:19` ×2): Reads `itemRef.current` in the `useEffect` dependency array (`[totalItems, itemRef.current]`). *Fix:* Track previous item count cleanly inside the effect without passing `ref.current` into the dependency array.
  - `store-hits/index.tsx` (`46:23`, `47:21`): Reads `settled.current` during render to compute `isPagingOnly`. *Fix:* Store settled state in React state updated when search settles, or track via memoized transition state rather than reading a mutable ref during render.
- **`react-hooks/exhaustive-deps` (3 warnings):**
  - `shipping-address/index.tsx` (`84:6`): Missing `customer.email` dependency.
  - `shipping/index.tsx` (`110:6`): Missing `_pickupMethods`, `_shippingMethods`, `cart.id`, `shippingMethodId` dependencies.
  - `product-actions/index.tsx` (`106:6`): Missing `pathname`, `router` dependencies.
  - *Fix:* Stabilize derived arrays with `useMemo` or narrow effect inputs rather than disabling `exhaustive-deps`.

- **Verification Criteria:** `cd apps/storefront && npm run lint` exits `0` with `0 errors` and `0 warnings` (or any justified React-19 transition pattern documented inline, never blind rule disables).
- **Phase 3 Status:** **Completed** — Removed dead stubs and `any` types in `src/lib/data/cart.ts`, removed `@ts-ignore` directives and `useEffect` sync in `language-select/index.tsx`, and eliminated all 28 React Hook warnings across storefront components. Verified `cd apps/storefront && npm run lint` passes with `0 errors` and `0 warnings`.

---

## 4. Cart & Checkout Defects

| Defect | Location | Root Cause | Recommended Solution | Priority |
| --- | --- | --- | --- | --- |
| **Checkout renders frozen spinner when `?step=` is omitted** | `src/modules/checkout/components/{addresses,shipping,payment,review}/index.tsx` | Each step strictly requires `searchParams.get("step") === "..."`. Direct visits to `/[countryCode]/checkout` (including redirects from `/buy/[items]` and `/cart/resume/[cartId]`) have no `?step=`, leaving all 4 steps closed and `Addresses` showing a spinner with no Edit button. | Default `step` dynamically from cart completion state when `step` query param is missing (`address` if missing email/shipping address -> `delivery` if missing shipping method -> `payment` if no active session -> `review`). | **P0** |
| **Missing `await` on async cookie helpers** | `src/lib/data/cart.ts:336` & `429` | `setAddresses` calls `const cartId = getCartId()` (Promise is always truthy, bypassing the guard); `placeOrder` calls `removeCartId()` without `await` right before `redirect()`. | `await getCartId()` and `await removeCartId()` before redirecting. | **P0** |
| **No-JS `/cart/add` ignores auth & locale** | `src/app/[countryCode]/(main)/cart/add/route.ts` | Creates/updates cart via `sdk.store.cart` without `getAuthHeaders()` or `getLocale()`. | Pass `getAuthHeaders()` and `getLocale()` consistently (reuse shared helper logic with `getOrSetCart`). | **P1** |
| **Cart quantity selector hardcodes cap 10 & duplicates option `1`** | `src/modules/cart/components/item/index.tsx:43, 83-94` | `maxQtyFromInventory = 10` regardless of `manage_inventory`/`inventory_quantity`, and renders an extra `<option value={1}>1</option>` below the loop. | Remove duplicate `<option value={1}>` and respect variant `manage_inventory` / `allow_backorder` / `inventory_quantity` (with a sensible max cap like 10–20). | **P1** |
| **Flat-only shipping leaves `isLoadingPrices` true** | `src/modules/checkout/components/shipping/index.tsx:83-110` | `useEffect` only calls `setIsLoadingPrices(false)` inside `if (promises.length)` for `price_type === "calculated"`; flat-rate stores never clear `isLoadingPrices`. | Clear `setIsLoadingPrices(false)` when `promises.length === 0`. | **P1** |
| **Zero-amount variant price renders empty** | `src/lib/util/get-product-price.ts:18` | `if (!variant?.calculated_price?.calculated_amount)` treats `0` as falsy (affects free samples/0-cost variants). | Check `variant?.calculated_price?.calculated_amount == null`. | **P1** |
| **Unsafe optional chaining in `PaymentDetails`** | `src/modules/order/components/payment-details/index.tsx:13` | `order.payment_collections?.[0].payments?.[0]` throws if `payment_collections` is empty (`[]`). | Use `order.payment_collections?.[0]?.payments?.[0]`. | **P1** |
| **`OrderDetails` attribute typo & unconfigured email claim** | `src/modules/order/components/order-details/index.tsx:18, 50` | `sata-testid="order-payment-status"` typo; claims confirmation email was sent even before an email provider is configured. | Fix `data-testid` typo; ensure email provider is configured before launch (or align copy). | **P1** |

- **Verification Criteria:** Automated checkout flow check covers `/checkout` with and without `?step=`, guest address submission, flat shipping selection, manual payment completion, cookie clearing, and order confirmation rendering with 0 runtime errors.
- **Phase 3 Status:** **Completed for code defects & unit/API coverage; Deferred for confirmation-email copy** — Fixed missing `await` on `getCartId()`/`removeCartId()`, added `getCheckoutStep`/`resolveCheckoutStep` fallback in `src/lib/util/checkout.ts`, forwarded auth/locale in `/cart/add`, bounded quantity + removed duplicate option `1`, cleared `isLoadingPrices` for flat-only shipping, fixed `0`-amount handling in `getPricesForVariant`/`cheapestPrice`, fixed `PaymentDetails` optional chaining, and fixed `OrderDetails` `data-testid`. Order confirmation copy remains deferred until `D-04` (transactional email) is configured; full browser E2E checkout remains for Phase 4/5 once `D-01`/`D-02` are decided.

---

## 5. Customer Account Functionality Gaps

| Gap | Location | Root Cause | Recommended Solution | Priority |
| --- | --- | --- | --- | --- |
| **`ProfileEmail` silently fakes success** | `src/modules/account/components/profile-email/index.tsx` | Form action returns `{ success: true, error: null }` with `// TODO: It seems we don't support updating emails now?` without calling Medusa API. | Either remove the editable form (render email as read-only until an email-change verification flow is explicitly designed) or implement verified email update via backend auth identity workflow. Never pretend to save. | **P1** |
| **`ProfilePassword` is a stub & commented out** | `src/modules/account/components/profile-password/index.tsx` & `account/@dashboard/profile/page.tsx` | Logs `"Password update is not implemented"` and is commented out of the Profile page. | Implement real password update/reset using Medusa's `@medusajs/auth-emailpass` reset/update token flow (`sdk.auth.resetPassword` / `updateProvider`), or expose a clean "Reset Password" flow. | **P1** |
| **Mobile Account Overview hidden** | `src/modules/account/components/overview/index.tsx:17` | Outer wrapper uses `hidden small:block`, hiding profile completion and recent orders on viewports `< 1024px`. | Remove `hidden small:block` or adapt layout responsively for mobile viewports. | **P1** |
| **Unbounded in-memory `regionMap` cache** | `src/lib/data/regions.ts:32` | Module-level `Map` caches regions forever without TTL, unlike `middleware.ts` (1-hour TTL), causing stale region/policy metadata until process restart. | Rely on Next.js `fetch` cache tags (`regions-${cacheId}` + `revalidate: 3600`) instead of an uninvalidated module-level `Map`. | **P1** |

- **Verification Criteria:** Account profile actions either perform real persisted updates or are accurately read-only; mobile `< 1024px` renders account overview cleanly; region metadata updates reflect after cache revalidation.
- **Phase 3 Status:** **Partially Completed (`ProfilePassword` & email edit blocked on `D-09`/`D-04`)** — Converted `ProfileEmail` from fake success to read-only display, made mobile `Overview` responsive by removing `hidden small:block`, and replaced `regionMap` in `src/lib/data/regions.ts` with cached `listRegions()` fetches. Real email-change and password-reset flows remain blocked on business/auth policy `D-09` and transactional email provider `D-04`.

---

## 6. Missing or Broken Links & Legacy Starter Copy

| Issue | Location | Recommended Solution | Priority |
| --- | --- | --- | --- |
| Broken `/content/privacy-policy` & `/content/terms-of-use` links | `src/modules/account/components/register/index.tsx:86, 93` | Update to actual App Router routes `/privacy` and `/terms`. | **P0** |
| Broken `/customer-service` link | `src/modules/account/templates/account-layout.tsx:33` | Update to `/contact`. | **P0** |
| Order `Help` "Returns & Exchanges" links to `/contact` | `src/modules/order/components/help/index.tsx:15` | Update to `/returns`. | **P1** |
| Duplicated title suffix `"\| Medusa Store \| Medusa Store"` | `src/app/[countryCode]/(main)/categories/[...category]/page.tsx:25, 30` | Remove duplicate `" \| Medusa Store"` concatenation and pull from `STORE_NAME` config. | **P1** |
| Legacy Medusa v1 `localhost:7001` onboarding links | `src/modules/products/components/product-onboarding-cta/index.tsx:22`, `src/lib/data/onboarding.ts:8` | Remove Medusa v1 onboarding CTA/cookie helper or point to `/app` if retained. | **P2** |
| Hardcoded `"Medusa Store"` branding & starter policy notices | `site.ts`, `nav`, `footer`, `checkout/layout`, `review`, `register`, `policies/templates` | Centralize brand config (`STORE_NAME`) and replace copy during Phase 4/5 once brand name & policies are decided. | **P1/P2** |

- **Verification Criteria:** Crawl/grep of all internal `href` targets confirms every link resolves to a valid App Router route returning HTTP 200 (for public routes) or authenticated dashboard routes.
- **Phase 3 Status:** **Completed for broken links & starter copy bugs; Branding copy deferred** — Fixed `/privacy`, `/terms`, `/contact`, `/returns`, duplicated category title suffix, and `7001` onboarding URLs. Hardcoded `"Medusa Store"` brand copy and placeholder policy text remain deferred to Phase 4/5 (`D-07`/brand identity).

---

## 7. Critical Commerce-Flow Test Coverage

- **Observed State:** `apps/backend/jest.config.js` and `integration-tests/setup.js` are configured for `unit`, `integration:modules`, and `integration:http`, but **0 test files (`*.spec.*` / `*.test.*`) exist** in `apps/backend` or `apps/storefront`.
- **Root Cause:** Official Medusa starter scaffolds Jest config without default test cases; storefront has no unit or E2E test runner configured.
- **Recommended Solution (Priority: P1):**
  1. **Backend Integration Tests (`apps/backend/integration-tests/http/`):** Add `medusaIntegrationTestRunner` specs verifying:
     - Store catalog & `POST /store/search` filtering (`status = published`, sales-channel scoping, currency pricing).
     - Complete Store API commerce flow: create cart -> add line item -> set address -> select shipping option -> initiate payment -> complete cart -> order created & inventory decremented.
     - Customer registration/login & cart transfer.
  2. **Storefront Verification (`apps/storefront`):** Add lightweight unit tests (or Playwright smoke E2E script in Phase 4/5) verifying checkout step resolution, price formatting (including `0`), and critical routes (`/` -> `/store` -> `/products/[handle]` -> `/cart` -> `/checkout` -> `/order/[id]/confirmed`).
- **Verification Criteria:** `cd apps/backend && npm run test:integration:http` passes against test Postgres DB; smoke checkout path passes end-to-end.
- **Phase 3 Status:** **Completed baseline suites; Browser E2E deferred** — Added backend unit tests (`src/lib/__tests__/search-helpers.unit.spec.ts`, `2/2` passed), backend HTTP integration test (`integration-tests/http/store-commerce.spec.ts`, `1/1` passed covering `/health`, regions, products, cart, shipping, `pp_system_default` payment, order completion), and storefront unit regression suite (`src/lib/util/__tests__/regression.test.ts`, `4/4` passed). Browser E2E (Playwright) and real third-party payment webhook tests remain deferred until `D-02` / Phase 4–5.

---

## 8. Build Configuration & Production-Readiness Risks

| Risk | Location | Root Cause & Impact | Recommended Solution | Priority |
| --- | --- | --- | --- | --- |
| **`ignoreBuildErrors: true`** | `apps/storefront/next.config.js:47` | Masks TypeScript errors during `next build`, letting broken types ship to production. | Remove option once InstantSearch TS error is fixed. | **P0** |
| **`images: { unoptimized: true }`** | `apps/storefront/next.config.js:50` | Disables Next.js responsive image resizing and WebP/AVIF negotiation; hurts LCP and mobile bandwidth for skincare photography. | Set `unoptimized: false` (or remove override) and add configured storage hostnames to `images.remotePatterns`. | **P1** |
| **Unused `pg` dependency in storefront** | `apps/storefront/package.json` (`"pg": "^8.11.3"`, `"@types/pg"`) | `pg` is never imported in `apps/storefront/src/`; adds unused Postgres client dependency to storefront workspace. | Remove `pg` and `@types/pg` from `apps/storefront/package.json` during dependency cleanup phase. | **P2** |
| **Browser SDK calls trigger Server Action (`getLocale`)** | `apps/storefront/src/lib/config.ts:24-28` | `sdk.client.fetch` awaits `getLocaleHeader()` (`"use server"` `getLocale()`) on every request, including browser-side InstantSearch keystrokes. | Read `_medusa_locale` from `document.cookie` when `typeof window !== "undefined"`, using `next/headers` only on the server. | **P1** |
| **Redis not wired for non-Cloud deployments** | `apps/backend/medusa-config.ts` vs `.env` `REDIS_URL` | Self-hosted `defineConfig` defaults to in-memory event bus, workflow engine, caching, and locking unless Redis modules are explicitly registered (or running on Medusa Cloud). | If self-hosting in production, wire Redis modules conditionally when `REDIS_URL` is set in `medusa-config.ts`. | **P1** |
| **Missing `apps/storefront/.env.template`** | `README.md` step 8 vs `apps/storefront/` | `README.md` instructs `cp apps/storefront/.env.template apps/storefront/.env.local`, but the template file does not exist. | Add `apps/storefront/.env.template` with safe non-secret defaults/placeholders. | **P2** |
| **Empty `collections` leaves homepage blank** | `src/app/[countryCode]/(main)/page.tsx` | Homepage only lists `FeaturedProducts` per collection; `collections = 0` yields an empty homepage below Hero. | Redesign homepage (Phase 5) to query featured products/bestsellers gracefully even without collections, and seed real collections in Phase 4. | **P1** |
| **Unauthenticated UCP/agentic endpoints & in-memory idempotency** | `src/app/ucp/*`, `src/app/buy/[items]`, `src/lib/ucp/operations.ts` | Publicly exposed cart creation endpoints bypass country middleware and store idempotency keys in process memory. | Implement Decision `D-10`: either retain with rate limiting/monitoring or cleanly remove/disable if unwanted. | **P2** |
| **Search currency & sync coupling** | `apps/backend/src/search/product.ts`, `helpers/pricing.ts`, `apps/storefront/src/lib/search-client.ts` | Hardcoded `["eur", "usd"]` arrays in two apps + documented `TODO`s where price lists and batch links don't emit search events. | Sync currencies to target region in Phase 4; add scheduled/hooked re-index or admin reindex check if price lists are used. | **P1** |

- **Verification Criteria:** `npm run build` succeeds cleanly with `ignoreBuildErrors` removed, Next.js Image Optimization enabled for configured image hosts, and zero unnecessary Server Action calls during InstantSearch queries.
- **Phase 3 Status:** **Partially Completed (Hosting/Decision items deferred)** — Removed `ignoreBuildErrors: true` and `images.unoptimized: true` (configured `dangerouslyAllowLocalIP` only in development), removed unused `pg`/`@types/pg` from storefront, fixed browser `getLocaleHeader()` to read `document.cookie`, and added `apps/storefront/.env.template`. Production image `remotePatterns` (`D-05`), Redis module wiring (`D-06`), UCP route pruning (`D-10`), empty collections homepage redesign (Phase 5), and region currency sync (`D-01`) remain deferred until those decisions are resolved.
