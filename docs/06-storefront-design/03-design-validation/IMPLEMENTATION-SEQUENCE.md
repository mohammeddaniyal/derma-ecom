# Implementation Sequence & Work Packages (Gate C)

**Project:** Single-Brand D2C Skincare & Beauty E-Commerce Store (`brother-store` / `derma-ecom`)
**Branch:** `feature/phase-6-gate-c-validation`
**Date:** 2026-12-30
**Status:** Ready-to-Execute Plan — **Do NOT execute until explicit approval is granted.**

> **Execution Strategy:** Small, independently verifiable Work Packages (`WP-01`–`WP-09`). Foundational tokens and shared accessible primitives come **first** so every downstream page inherits consistent styling, breakpoints, focus rings, and `1:1` cards automatically. Each WP must pass `npm run lint`, `npx tsc --noEmit`, `npm run test:unit`, and targeted Chrome DevTools inspection before moving to the next.

---

## 1. Dependency Flow

```mermaid
flowchart TD
  WP01["WP-01: Tokens, Fonts, Breakpoints & brand.ts"] --> WP02["WP-02: Shared Accessible Primitives (UI, Input, Radio, Accordion, 1:1 Thumb)"]
  WP02 --> WP03["WP-03: Global Shell, Landmarks, Nav, SearchHit & Footer"]
  WP02 --> WP04["WP-04: Homepage + Product Fallback + Category Row"]
  WP02 --> WP05["WP-05: Catalog (/store, /categories, /collections, /search) + MobileFilterDrawer"]
  WP02 --> WP06["WP-06: 2-Col PDP, OptionSelect Fix, Conditional Skincare Tabs & ImageGallery"]
  WP03 --> WP07["WP-07: Cart & Checkout (incl. /in/cart Redirect, address_2, Hidden Country & Copy)"]
  WP03 --> WP08["WP-08: Account, Orders & Policy Styling + Defensive Timestamp Fix"]
  WP04 & WP05 & WP06 & WP07 & WP08 --> WP09["WP-09: Full Prod Build, Valid-Cart Checkout Test & CWV/Responsive QA"]
```

---

## 2. Independently Verifiable Work Packages

### `WP-01` — Design Tokens, Typography, Breakpoints & Client-Safe Brand Config
- **Can Run With Placeholders?** **Yes — 100% unblocked.**
- **Scope:** Establish centralized `:root` CSS variables (`--ds-*` with `#1F4E4A` accent & warm neutrals), `Plus Jakarta Sans` + `Inter` via `next/font/google`, standard `sm/md/lg/xl/2xl` breakpoints (retaining `small`/`medium` aliases temporarily), and client-safe `src/lib/util/brand.ts` re-exported by `site.ts`.
- **Files Affected:** `apps/storefront/src/styles/globals.css`, `apps/storefront/tailwind.config.js`, `apps/storefront/src/app/layout.tsx`, `apps/storefront/src/lib/util/brand.ts` *(new)*, `apps/storefront/src/lib/util/site.ts`.
- **Dependencies:** None.
- **Risks:** Scoped `globals.css:20–27` floating-label selectors could jump if `Input` changes aren't aligned in `WP-02` (keep selector backward-compatible during `WP-01`, clean up in `WP-02`!). Do **not** remove `small`/`medium` aliases yet so zero unrelated files break.
- **Verification Strategy:** `npm run lint`, `npx tsc --noEmit`, `npm run test:unit`, visual verify fonts load in Chrome (`document.fonts`) + CSS vars exist on `:root`.
- **Acceptance Criteria:** Zero broken existing styles; `Plus Jakarta Sans` & `Inter` loaded locally via `next/font/google`; `#1F4E4A` & surface palette centrally swappable in 1 file; `brand.ts` importable from `"use client"` components with zero `server-only` errors.

---

### `WP-02` — Foundational Shared Primitives & A11y Fixes
- **Can Run With Placeholders?** **Yes — 100% unblocked.**
- **Scope:** Extract `buttonClassName()`, fix `Input` (`id`, `topLabel htmlFor`, `16px` mobile font, `48px` height, `44×44` password toggle `aria-label`), fix `FilterRadioGroup` (`sr-only`, `name`, `<fieldset>`, `min-h-[44px]`), fix `accordion.tsx` (full-row `>= 52px` button + `<Accordion.Header asChild><h2>`), standardize **`1:1` square** `Thumbnail` (`quality={75}`, optional `priority`, descriptive `alt`) and matching `SkeletonProductPreview` / `SkeletonProductGrid`.
- **Files Affected:** `ui/index.tsx`, `input/index.tsx`, `globals.css` *(floating-label cleanup if static labels chosen)*, `filter-radio-group/index.tsx`, `product-tabs/accordion.tsx`, `thumbnail/index.tsx`, `skeleton-product-preview/index.tsx`, `skeleton-product-grid/index.tsx`.
- **Dependencies:** `WP-01`.
- **Risks:** Changing `Thumbnail` aspect ratio affects every card/order/cart preview — verify `size="square"`, `size="full"`, and `isFeatured` render cleanly without collapsing parent widths. Check `Input` autofill styling in Chrome.
- **Verification Strategy:** `lint`, `tsc`, `test:unit`, Chrome snapshot on `/in/account` (verify `0` orphaned inputs, labeled password button) and `/in/store` (verify `Sort by` exposes native radios).
- **Acceptance Criteria:** `0` orphaned inputs in `Input`; `FilterRadioGroup` radios appear in a11y tree and work via arrow keys; PDP accordion trigger wraps full label text (`>= 52px`) and emits `<h2>`; `Thumbnail` renders `1:1` with `quality={75}` (`0` Next 16 quality warnings!).

---

### `WP-03` — Global Shell, Semantic Landmarks, Search Hit & Footer
- **Can Run With Placeholders?** **Yes — 100% unblocked** *(footer legal entity uses `[Placeholder]` slots until `D-11` / `D-08`)*.
- **Scope:** Move `<main id="main-content">` strictly inside `(main)/layout.tsx` and `(checkout)/layout.tsx` (remove from root `app/layout.tsx`), add `SkipLink`, refine `Nav` (`h-14 lg:h-16`, `Account` visible from `md: 768px`, `44×44` icons), `SideMenu` (opaque `#FFFFFF`, visible `Menu` focus ring, static India/INR indicator), `CartDropdown` (separate link & toggle button, fix `<h3>` -> `<p>`, `buttonClassName()`, `1:1` thumbs), `SearchDrawer`/`SearchHit` (`h-14 w-14` `1:1`, `HitPrice`, `44×44` close, `id="global-search-input"`), `Footer` (`#161615`, `py-12 md:py-16`, remove `MedusaCTA` & starter GitHub/Docs links, apply `BRAND_NAME`).
- **Files Affected:** `app/layout.tsx`, `(main)/layout.tsx`, `(checkout)/layout.tsx`, `nav/index.tsx`, `side-menu/index.tsx`, `cart-dropdown/index.tsx`, `search/drawer.tsx`, `search/hit.tsx`, `search/index.tsx`, `footer/index.tsx`.
- **Dependencies:** `WP-01`, `WP-02`.
- **Risks:** `CartDropdown` hover + click separation must stay ergonomic on both desktop mouse and keyboard (`Escape` closes). Leave `app/layout.tsx:13` `<link rel="ucp">` untouched pending `D-10`.
- **Verification Strategy:** Chrome DOM check (`mainWrapsHeader === false`, `mainWrapsFooter === false`, `nestedInteractive === []`), keyboard `Tab` focus test on `SkipLink` -> `Menu` -> `Nav`, live search `"shirt"` displays `₹` price in `1:1` thumb, `375px` / `768px` / `1440px` nav checks.
- **Acceptance Criteria:** Zero landmark nesting violations; `Menu` focus ring visible; `Account` accessible at `768px`; zero `MedusaCTA` unnamed links; footer compact (`~320–380px` vs `601px`).

---

### `WP-04` — Homepage Editorial Structure & Non-Empty Product Fallback
- **Can Run With Placeholders?** **Yes** *(hero copy/photo & brand pillars use neutral slots pending `D-11`)*.
- **Scope:** Redesign `Hero` (2-col `#F7F7F5` split, `buttonClassName()`, remove GitHub link), add `listProducts({ limit: 8 })` fallback when `collections = []` so homepage is never blank below Hero, add compact `CategoryRow` (`listCategories`), conditional `SkinTagRow` slot (hidden until `D-04` tags exist), clean placeholder `StandardsStrip`, and `SupportStrip`. Fix `/` metadata title + canonical/`hreflang` consistency (`ISS-013`).
- **Files Affected:** `app/[countryCode]/(main)/page.tsx`, `home/components/hero/index.tsx`, `home/components/featured-products/index.tsx`, `home/components/category-grid/index.tsx` *(new, small)*.
- **Dependencies:** `WP-02`, `WP-03`.
- **Risks:** Ensure `listProducts` works safely inside `force-static` (`revalidate: 60`) ISR context (already used on PDP!).
- **Verification Strategy:** Chrome check at `375×812`, `768×1024`, `1440×900`; verify products render immediately below Hero even with `0` collections; verify `0` starter copy / `0` `<a><Button>`.
- **Acceptance Criteria:** Zero blank homepage band; `<h1>` -> `<h2>` clean outline; `0` canonical mismatch warnings; hero image slot ready for `D-11`.

---

### `WP-05` — Catalog Pages (`/store`, `/categories/*`, `/collections/*`, `/search`) & `MobileFilterDrawer`
- **Can Run With Placeholders?** **Yes** *(skincare prefix facets auto-activate once `D-04` tags exist)*.
- **Scope:** Create shared `MobileFilterDrawer` (Headless UI `Dialog` bottom sheet `< 1024px` with `safe-area-inset-bottom`), add mobile/tablet toolbar (`Filter [N]` + native `<select>` sort), narrow desktop sidebar (`240px`), add `useId()` `id`+`name` to `RefinementGroup`, `OnSaleToggle`, `StoreSearchBox`; fix Radix `<Accordion.Header asChild><h2>` in **both** `option-refinements.tsx` and `options-picker/index.tsx`; update `StoreHits` (`alt`, `priority={index < 4}`, `1:1` cards, lean layout per `VAL-02`, empty/error states with `"Clear all filters"` button, `HitPrice` `tabular-nums` `#9E2626`); fix `categories/[...category]/page.tsx` absolute canonical & `collections/[handle]/page.tsx` `BRAND_NAME`.
- **Files Affected:** `store/components/mobile-filter-drawer/index.tsx` *(new)*, `store/templates/index.tsx`, `store-refinements/*`, `store-search-box/index.tsx`, `store-hits/*`, `refinement-list/*`, `categories/templates/index.tsx`, `categories/[...category]/page.tsx`, `collections/[handle]/page.tsx`, `search/page.tsx`, `product-preview/index.tsx`, `product-preview/price.tsx`.
- **Dependencies:** `WP-02`, `WP-03`.
- **Risks:** `InstantSearch` `routing` must continue syncing filters smoothly when mounted inside responsive drawer vs desktop rail — **render single `<StoreRefinements>` instance or avoid duplicate unmounted `useRefinementList` hooks colliding** (`preserveSharedStateOnUnmount: true` already enabled, test carefully!).
- **Verification Strategy:** Chrome live filter/clear/sort tests at `375×812`, `768×1024`, `1440×900`; verify `0` `inputsMissingIdOrName`, `0` `heading-order` skips, first product card top `< 260px` on `375px` & `768px`, clean error/empty states.
- **Acceptance Criteria:** Both mobile & tablet show `2`-col / `3`-col product grid immediately above fold; desktop sticky rail works cleanly; category canonical is absolute URL.

---

### `WP-06` — 2-Column PDP, Variant Race Fix, Conditional Skincare Tabs & Gallery
- **Can Run With Placeholders?** **Yes** *(conditional metadata slots stay hidden until `D-04` data exists!)*.
- **Scope:** Switch `ProductTemplate` to 2-column desktop (`~58% / 42%`, `pb-28 lg:pb-0` mobile clearance); update `ImageGallery` (`aspect-square`, `priority={index === 0}`, `alt="${productTitle} — image ${i+1}"`, mobile snap-scroll carousel `1 / N`, accurate `sizes`); fix `ProductActions` functional state updater (`VAL-08`) + `try/catch` inline error + mobile `"Added to bag"` live feedback (`VAL-07`) + `44×44` qty stepper; refine `OptionSelect` (`role="radiogroup"` buttons `min-h-[44px]`, optional `unitPrice` slot); update `ProductPrice` (`tabular-nums`, conditional `D-08` tax note); refactor `ProductTabs` to conditional metadata-driven skincare accordions + `RegionStorePolicies`-backed `Shipping & Returns` (removing apparel `"Simple exchanges"` copy!). Fix `ProductOnboardingCta` nested `<a><Button>`.
- **Files Affected:** `products/templates/index.tsx`, `image-gallery/index.tsx`, `image-gallery/variant-image-gallery.tsx`, `product-actions/index.tsx`, `product-actions/option-select.tsx`, `product-actions/mobile-actions.tsx`, `product-price/index.tsx`, `product-tabs/index.tsx`, `product-onboarding-cta/index.tsx`, `related-products/index.tsx`.
- **Dependencies:** `WP-02`, `WP-03`.
- **Risks:** Progressive `<form action="/cart/add">` fallback **must** stay intact when JS disabled; test rapid clicking `Size` + `Color` together and `?v_id=` deep-link reload!
- **Verification Strategy:** Chrome checks at `390×844` (`dpr: 2`) & `1440×900`; verify only image `0` loads eagerly; verify dual-option click sets valid `?v_id=`; verify full-row accordion clicks & `<h2>` outline; verify desktop `CartDropdown` auto-open & mobile inline confirmation on add-to-cart (in disposable test cart session, cleaned up!).
- **Acceptance Criteria:** Zero unnamed `32×32` buttons; `0` `heading-order` skips; dual-option clicks never drop a selection; metadata tabs never show empty `"-"` placeholders.

---

### `WP-07` — Cart & Checkout Polish + Locked `/in/cart` Redirect & Address Fixes
- **Can Run With Placeholders?** **Yes** *(PSP panel stays provider-independent until `D-02`; rates until `D-05`; tax copy neutral until `D-08`)*.
- **Scope:**
  - **Locked `ISS-007` task:** Update `checkout/page.tsx` to read `params: Promise<{ countryCode: string }>` and call `redirect("/" + countryCode + "/cart")` when `!cart` (instead of `notFound()`).
  - **Verified `VAL-05` + `VAL-06` fixes:** Add `address_2` field to `shipping-address/index.tsx` **and** parse it in `src/lib/data/cart.ts:300` (`readFormAddress`); change `grid-cols-2` -> `grid-cols-1 sm:grid-cols-2`; ensure `country_code="in"` submits via `<input type="hidden">` (never `disabled` `<select>`!).
  - **Verified `VAL-09` + `VAL-12` fixes:** Use `buttonClassName()` in `cart/summary.tsx` & `sign-in-prompt/index.tsx`; neutralize hardcoded `"Subtotal (excl. shipping and taxes)"` / `"Taxes ₹0.00"` in `cart-totals/index.tsx` pending `D-08`; replace `"Medusa Store"` & `"Terms of Sale"` in `checkout/components/review/index.tsx` with linked `/terms`, `/returns`, `/privacy`; add collapsible mobile `OrderSummary` on `< 1024px`.
  - Apply Quiet Clinical Everyday tokens across `cart/*`, `(checkout)/layout.tsx`, `checkout/*` (reuse `resolveCheckoutStep`, `FreeShippingPriceNudge`, `DiscountCode`, `Payment`).
- **Files Affected:** `app/[countryCode]/(checkout)/checkout/page.tsx`, `(checkout)/layout.tsx`, `src/lib/data/cart.ts` (`readFormAddress` line 300 only!), `cart/templates/*`, `cart/components/*`, `common/components/cart-totals/index.tsx`, `checkout/templates/*`, `checkout/components/{addresses,shipping-address,shipping,payment,review}/*`.
- **Dependencies:** `WP-02`, `WP-03`.
- **Risks:** `src/lib/data/cart.ts` is critical commerce logic — keep diff strictly to `readFormAddress` (`address_2`) and run full regression tests! Do not fabricate payment forms (`D-02`).
- **Verification Strategy:** Backend HTTP integration tests + Storefront unit tests + live browser test: (1) `/in/checkout` without cart -> redirects cleanly to `/in/cart` (`0` loops, `0` `404`), (2) valid-cart end-to-end checkout walkthrough using local `pp_system_default` including `address_2` persistence & `/in/checkout?step=delivery` redirect!
- **Acceptance Criteria:** No-cart `/in/checkout` redirects to `/in/cart`; `address_2` saved on cart; `country_code` never redirects to `/null/`; `0` nested `<a><Button>`; neutral tax copy until `D-08`.

---

### `WP-08` — Account, Orders & Policy Templates + Defensive Guard
- **Can Run With Placeholders?** **Yes** *(Forgot Password flow & email verification stay gated on `D-06` + `D-09`; legal text on `D-08` + `D-11`)*.
- **Scope:** Apply design tokens & `BRAND_NAME` (`brand.ts`) to `@login`, `@dashboard`, `OrderCompletedTemplate`, `OrderDetailsTemplate`, and policy templates (`/shipping`, `/returns`, `/terms`, `/privacy`, `/contact`). Normalize `<h3>` -> `<h2>` (`account-layout.tsx`, `account-nav/index.tsx`, `overview/index.tsx`). Replace `<Link><Button>` with `buttonClassName()` (`verify-account`, `order-card`, `order-overview`). Guard `payment.created_at` date formatting in `payment-details/index.tsx` (`ISS-019`). Keep `ProfilePassword` commented out (`VAL-10`). Add responsive horizontal tabs on `< 1024px` inside `account-nav/index.tsx`.
- **Files Affected:** `account/@login/page.tsx`, `account/@dashboard/profile/page.tsx`, `account/templates/account-layout.tsx`, `account/components/{account-nav,overview,login,register,verify-account,order-card,order-overview}/*`, `order/components/payment-details/index.tsx`, `order/templates/*`, `policies/templates/index.tsx`.
- **Dependencies:** `WP-02`, `WP-03`.
- **Risks:** Retain `<PlaceholderNotice />` and `"policy details haven't been published yet"` copy honestly until real legal/tax copy arrives.
- **Verification Strategy:** Chrome snapshot on Login/Register/Policy pages (`0` orphaned inputs, labeled password toggle, `h1 -> h2`), unit test / defensive check on `PaymentDetails` with missing `created_at`.
- **Acceptance Criteria:** `0` `"Medusa Store"` strings remaining in rendered pages; `0` orphaned inputs; `0` `"Invalid Date"` risk; policies formatted cleanly at `max-w-[720px]`.

---

### `WP-09` — Production Build, Valid-Cart E2E QA & Real CWV Benchmarks
- **Can Run With Placeholders?** **Yes** *(final pre-launch QA repeats once `D-02`, `D-04`, `D-05`, `D-06`, `D-08`, `D-11` land)*.
- **Scope:** Clean `rm -rf .next && npm run build && npm run start`, run root `npm run lint`, `tsc --noEmit`, storefront `test:unit`, backend `test:unit` + `test:integration:http`, live Chrome QA across `375×812`, `390×844`, `768×1024`, `1024×768`, `1440×900`, **capture production Lighthouse & LCP/CLS benchmarks** (replacing Gate A dev-mode figures!), full screenshot gallery comparison, verify valid-cart checkout + no-cart redirect + `robots.txt`.
- **Dependencies:** `WP-01` through `WP-08`.
- **Acceptance Criteria:** Zero lint/TS/build errors; zero console errors/Next Image warnings; production Lighthouse Accessibility `>= 98`, Best Practices `100`, SEO `>= 95`; CLS `< 0.05` on `/in/store`; `0` horizontal overflow across all 5 viewports.

---

## 3. Ready Now vs. Blocked on Business Inputs

| Can Execute Immediately (With Neutral Placeholders) | Must Wait for Business Owner Inputs |
| --- | --- |
| `WP-01` – `WP-09` layout, tokens, typography, breakpoints, `1:1` cards, a11y fixes, `<main>` fix, `MobileFilterDrawer`, 2-col PDP shell, conditional skincare accordions, `ISS-007` `/in/cart` redirect, `address_2` fix, `CartTotals` neutralization, `PaymentDetails` guard, prod build & CWV QA | **Final brand name, logo, hex override, hero/product photos, support info & pillars (`D-11`)**; **Real SKUs, categories, `Skin Type:*`/`Concern:*` tags, INCI/actives/usage/warnings (`D-04`)**; **Razorpay/Cashfree/COD integration & Stripe/Adyen SDK removal (`D-02`)**; **Shipping rates, free-shipping threshold, warehouse & SLA (`D-05`)**; **Transactional email & Forgot Password (`D-06` + `D-09`)**; **GST inclusive/exclusive MRP copy & final legal policy wording (`D-08`)**; **UCP route pruning (`D-10`)** |
