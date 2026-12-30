# Technical Dependencies, Contracts & Risk Register (Gate C)

**Project:** Single-Brand D2C Skincare & Beauty E-Commerce Store (`brother-store` / `derma-ecom`)
**Branch:** `feature/phase-6-gate-c-validation`
**Date:** 2026-12-30
**Status:** Validation & Risk Baseline — Zero dependencies added or removed.

---

## 1. Existing Technology & Data Contract Verification

| Dependency / Contract | Current Status (Verified in Repo) | Gate C / Implementation Impact |
| --- | --- | --- |
| **Next.js `16.5.1` + React `19.3.1`** | App Router, `force-static` + `revalidate: 60` on `/` & PDP, `next/font/google` built in | Reuse natively; no extra font packages or router changes |
| **Tailwind CSS `v3` + `@medusajs/ui-preset` `2.25.7`** | `small: 1024px` custom screen map in `tailwind.config.js` | Add `sm/md/lg/xl/2xl` alongside temporary `small`/`medium` aliases until migration completes |
| **UI Primitives** (`@headlessui/react`, `@radix-ui/react-accordion`, `@radix-ui/react-slider`, `@medusajs/icons`) | All already installed in `apps/storefront/package.json` | Covers Drawers, Modals, Popovers, Accordions, Price Slider, Icons — **zero new UI packages needed** |
| **Medusa Search Contract (`POST /store/search`)** | Indexes `id`, `title`, `description`, `handle`, `thumbnail`, `created_at`, `category[]`, `labels[]`, `option_values[]`, `min_price_*`/`max_price_*`/`original_price_*`/`on_sale_*` (`apps/backend/src/search/product.ts`) | **Gap caught (`VAL-02`/`VAL-03`):** Does NOT return `subtitle`, `metadata`, or `variants` (no unit price on `/in/store` cards unless index extended later). Supports `Skin Type:*` / `Concern:*` prefix grouping on `labels[]` with **zero backend edit**! |
| **Medusa Product API (`/store/products`)** | `listProducts` already requests `+metadata,+tags,*variants.images,*variants.options,*variants.calculated_price,+variants.inventory_quantity` | Fully supports conditional skincare PDP tabs & unit-price calculation when `D-04` metadata is seeded — **zero backend edit** |
| **Medusa Cart `readFormAddress`** | [`apps/storefront/src/lib/data/cart.ts:300`](file:///Users/aitsmac/brother-store/apps/storefront/src/lib/data/cart.ts) hardcodes `address_2: ""` | **Must update** alongside `shipping-address/index.tsx` so Landmark / Address Line 2 saves (`VAL-05`) |
| **Medusa `setAddresses` Redirect** | [`cart.ts:338`](file:///Users/aitsmac/brother-store/apps/storefront/src/lib/data/cart.ts) redirects using `formData.get("shipping_address.country_code")` | **Must keep** `country_code="in"` submitted via hidden input (`VAL-06`) — never `disabled` `<select>` |
| **Storefront `site.ts` (`import "server-only"`)** | Blocks client component imports of `STORE_NAME` | Introduce client-safe `src/lib/util/brand.ts` (`VAL-11`) |
| **Images (`next.config.js`)** | `dangerouslyAllowLocalIP` in dev; `remotePatterns` allows `localhost` + `*.s3*.amazonaws.com` + `MEDUSA_CLOUD_S3_*`; `qualities` defaults to `[75]` | Add CDN host (e.g. R2 public domain) once `D-07` chosen; switch `Thumbnail` to `quality={75}` |
| **Live Build Dependency on Backend** | `next build` statically generates `/` & PDP against running Medusa API (`Phase 5` ran with live `:9000`) | Keep local backend running during `WP-09` `npm run build` |
| **Unused PSP SDKs & UCP Surface (`D-02`, `D-10`)** | `@stripe/*`, `@adyen/adyen-web`, `app/ucp/*`, `app/buy/*`, `app/layout.tsx:13`, `next.config.js:19–22` still present | Leave untouched during UI implementation; clean up strictly after `D-02` / `D-10` sign-off |

---

## 2. Technical Risk Register

| ID | Risk | Likelihood | Impact | Mitigation Built Into Sequence |
| --- | --- | --- | --- | --- |
| **RSK-01** | **InstantSearch Duplicate Widget Conflict:** Rendering two separate `<StoreRefinements>` trees (mobile drawer + desktop rail) simultaneously can double-subscribe facets or conflict on `routing` state. | Medium | High | Mount **one** responsive `<StoreRefinements>` inside a single container switched via media-aware state (`useMediaQuery` or Headless UI `Dialog` only mounted when open on `< 1024px`, or CSS-positioned drawer shell reusing a single hook tree), and test URL query persistence across resize! |
| **RSK-02** | **Dual Filter Architectures Drifting:** `/in/store` (InstantSearch) vs. `/in/categories/*` & `/collections/*` (SSR `RefinementList` + `OptionsPicker`) diverge in UX or a11y fixes. | Medium | Medium | Explicitly include **both** `option-refinements.tsx` and `options-picker/index.tsx` in `WP-05`, sharing `MobileFilterDrawer`, `FilterRadioGroup`, and `ProductCard` styling tokens. |
| **RSK-03** | **Floating-Label CSS Regression (`globals.css:20–27`):** Modifying `Input` markup while leaving global `input:focus ~ label` rules active breaks alignment or autofill across Login/Register/Address forms. | Medium | Medium | Audit all `<input>` + `<label>` siblings during `WP-02`; test Chrome autofill and password toggle on Login, Register, Add Address, and Checkout Address. |
| **RSK-04** | **`country_code` Missing From Checkout `FormData` (`VAL-06`):** Marking `CountrySelect` `disabled` silently drops `shipping_address.country_code` and redirects checkout to `/null/checkout?step=delivery`. | Low *(now known)* | High | Always emit `<input type="hidden" name="shipping_address.country_code" value="in" />` when displaying India read-only; verify in `WP-07` live test! |
| **RSK-05** | **Card `1:1` Cropping on Tall Skincare Bottles (`D-11`):** `object-cover` looks fine for `4:5` apparel (`10%` crop) but can slice off dropper tips or pump caps on narrow tall skincare bottles once real photos arrive. | Medium | Medium | Build `Thumbnail` with `object-contain p-3` option inside `#EFECE7` frame so `D-11` packshots never lose tops/labels, and verify with real photography before launch. |
| **RSK-06** | **Premature Claims About Taxes / Emails / Payments:** Leaving starter `"Subtotal (excl. shipping and taxes)"`, `"We have sent the order confirmation email"`, or fake card placeholders misleads Indian buyers if `D-02`, `D-06`, or `D-08` aren't finalized. | Medium | High | Neutralize `CartTotals` (`WP-07`), adjust `OrderDetails` email line until `D-06` configured, keep `Payment` strictly tied to active Medusa providers, and retain `<PlaceholderNotice />` on unapproved legal pages. |
| **RSK-07** | **Dev-Mode vs. Production CWV Misinterpretation:** Acting solely on Gate A `next dev` numbers (`5,401 ms` LCP / `CLS 0.67–1.014`) could trigger unnecessary SSR InstantSearch complexity. | Low *(qualified)* | Medium | Fix the obvious structural flaws first (`aspect-square` skeleton matching, `priority` on first row, `quality={75}`, `priority={index === 0}` PDP), then **benchmark `next build` + `next start` in `WP-09`** before adding complex InstantSearch SSR hydration! |
| **RSK-08** | **`next build` Fails When Backend Offline or Env Missing:** Static routes (`/` & `/products/[handle]`) fetch Medusa API during build. | Low | Low | Documented pre-check: ensure local `:9000` is healthy (`GET /health -> 200`) before `WP-09` `npm run build`, and verify `.env.local` publishable key. |
| **RSK-09** | **Unverified Valid-Cart Checkout Edge Cases:** Checkout step transitions (`address -> delivery -> payment -> review -> order confirmed`) have not been clicked through live in Chrome yet (only HTTP integration-tested in Phase 5). | Medium | Medium | Run one complete end-to-end disposable valid-cart browser walkthrough in `WP-07`/`WP-09` (cleaning up any test cart/order or using dedicated test session) **plus** no-cart `/in/checkout -> /in/cart` redirect check. |

---

## 3. Open Business Decisions Mapped to Implementation

| ID | Status | What It Blocks | Can UI Shell Proceed? |
| --- | --- | --- | --- |
| **`D-01`** | **Approved** (`India` / `INR`) | None — implemented Phase 5 | Yes |
| **`D-02`** | **Deferred** (PSP & COD) | Razorpay/Cashfree/COD integration, Stripe/Adyen removal | Yes (provider-independent boundary) |
| **`D-03`** | **Direction Approved** (Lean managed) | Cloud/PaaS deploy & Redis wiring | Yes (local dev unaffected) |
| **`D-04`** | **Pending** (Final Catalogue) | Real SKUs, categories, `Skin Type:*`/`Concern:*` tags, INCI/actives | Yes (conditional metadata slots) |
| **`D-05`** | **Pending** (Shipping & SLA) | Shipping fee tiers, free-shipping threshold, real SLA text | Yes (`FreeShippingPriceNudge` auto-activates) |
| **`D-06`** | **Pending** (Email Provider) | Live emails, Forgot Password, verification | Yes (Forgot Password slot deferred) |
| **`D-07`** | **Pending** (Media Storage) | R2/S3 `remotePatterns` hostname & uploads | Yes (`localhost` + S3 starter works) |
| **`D-08`** | **Pending** (Tax Mode & Legal) | GST inclusive/exclusive copy, tax rates, final policy copy | Yes (neutral copy + `<PlaceholderNotice />`) |
| **`D-09`** | **Pending** (Auth Scope) | Forgot Password, `ProfilePassword`, OTP/Google login | Yes (Login/Register/Orders/Addresses) |
| **`D-10`** | **Pending** (UCP / Agentic) | Removing or hardening `/ucp/*`, `/buy/*`, `Link` header | Yes (untouched during UI phase) |
| **`D-11`** | **Pending** (Brand Assets) | Final brand name, logo SVG, hex override, photos, legal entity | Yes (neutral `brand.ts` placeholders) |

---

## 4. Production Performance Verification Plan (Executed in `WP-09`)

Gate A `next dev` numbers are **not** production benchmarks. During `WP-09`, run against `cd apps/storefront && rm -rf .next && npm run build && npm run start` (with `:9000` healthy):
1. Lighthouse (mobile & desktop) on `/in`, `/in/store`, `/in/products/t-shirt`, `/in/cart`, `/in/account`.
2. Verify `/robots.txt -> 200` and `/sitemap.xml -> 200` directly and inside Lighthouse.
3. Capture Chrome Performance trace LCP/CLS on `/in/store` & `/in/products/t-shirt` — only pursue server-hydrated InstantSearch if **production** LCP > `2.5s` or CLS > `0.05`!
4. Confirm `0` `quality="50"` warnings, `0` console errors, `0` `inputsMissingIdOrName`, `0` nested interactive controls, `0` `heading-order` skips, and `0` horizontal overflow at `375×812`, `390×844`, `768×1024`, `1024×768`, `1440×900`.
