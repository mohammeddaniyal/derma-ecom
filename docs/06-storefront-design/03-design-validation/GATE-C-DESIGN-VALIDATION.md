# Gate C — Design & Architecture Validation

**Project:** Single-Brand D2C Skincare & Beauty E-Commerce Store (`brother-store` / `derma-ecom`)
**Branch:** `feature/phase-6-gate-c-validation` (branched from `feature/phase-6-gate-b-design-specs` @ `9cb0eedd6c898a7f00d17c42294912878bae0e11`)
**Date:** 2026-12-30
**Scope:** Reconcile Gate A + Gate B documentation against actual Next.js 16 / Medusa v2 source code and live read-only Chrome DevTools inspection. **Zero code, CSS, dependency, or database modifications.**

---

## 1. Locked Design Decisions (Baseline — Do Not Reopen)

The following owner-approved decisions are locked for implementation:

| # | Decision Area | Locked Value | Architectural Note |
| --- | --- | --- | --- |
| **1** | Visual Direction | **Quiet Clinical Everyday** | Warm calm neutral hierarchy, zero promo clutter |
| **2** | Provisional Accent | **`#1F4E4A`** *(hover `#163936`, tint `#EAF1F0`, text `#183E3A`)* | Centrally configured via `:root` CSS variables in `globals.css` (`tailwind.config.js` references vars) |
| **3** | Surface Palette | **Warm white & neutral tones** (`#FFFFFF`, `#F7F7F5`, `#EFECE7`, ink `#141413` / `#4A4A48` / `#636360`, dark footer `#161615`) | Single light theme; WCAG AA+ contrast verified (`>= 5.62:1` lowest text pair) |
| **4** | Typography | **`Plus Jakarta Sans`** (headings) + **`Inter`** (body/UI) | Loaded via `next/font/google` (`--font-display`, `--font-body`); swappable centrally in `app/layout.tsx` |
| **5** | Brand Identity | **Neutral placeholders** until real assets arrive (`D-11`) | Centralize in client-safe `src/lib/util/brand.ts` (avoiding `server-only` boundary in `site.ts`) |
| **6** | Product Card Aspect Ratio | **`1:1` square** | Applied consistently to `Thumbnail`, `SkeletonProductPreview`, `SearchHit`, and `ImageGallery` |
| **7** | Empty-Cart Checkout | **Redirect to `/in/cart`** (`/${countryCode}/cart`) | Recorded as implementation task in `checkout/page.tsx` (no code edited in Gate C) |

> **Zero-Invention Commitment:** No brand name, logo, SKU, formulation, ingredient percentage, clinical claim, testimonial, or unverified policy copy is invented in Gate C.

---

## 2. Source-Verified Validation Findings & Spec Corrections

Comparing Gate A & Gate B documents directly against `apps/storefront/src/`, `apps/backend/src/`, and live Chrome inspection surfaced **14 concrete discrepancies / hidden bugs** that would have caused surprises during implementation:

| ID | Gate B Assumption / Gap | Actual Verified Source / Browser Behavior | Required Gate C Correction |
| --- | --- | --- | --- |
| **VAL-01** | Gate A/B attributed `ISS-011` (`h1 -> h3` skip) to `ProductPreview` & `ProductTabs` text | **Live DOM proved** `ProductPreview` has **no** heading tags! Actual `<h3>` skips come from **Radix `<Accordion.Header>` defaulting to `<h3>`**: `option-refinements.tsx:96` (`/in/store`), `options-picker/index.tsx` (`/categories/*`), `accordion.tsx:55` (PDP), plus literal `<h3>` in `cart-dropdown/index.tsx:141,172`, `account-nav/index.tsx:113`, `overview/index.tsx:36,52,70`, and `account-layout.tsx:26`. | Use `<Accordion.Header asChild><h2>...</h2></Accordion.Header>` (matching parent outline) and change `CartDropdown` heading to `<p>`/`<span>`. |
| **VAL-02** | Gate B `ProductCard` proposed optional `subtitle`, `skin-type`, and `unit price (₹/ml)` on `/in/store` cards | [`apps/backend/src/search/product.ts`](file:///Users/aitsmac/brother-store/apps/backend/src/search/product.ts) indexes **only** `id`, `title`, `description`, `handle`, `thumbnail`, `created_at`, `category[]`, `labels[]`, `option_values[]`, and currency price stats. **`subtitle`, `metadata`, and `variants` are NOT returned by `/store/search`.** | Keep `/in/store` cards lean (`title` + `category`/`labels` + `price` — **zero backend change!**). Mark card subtitle / `₹/ml` as optional post-MVP search-index enhancement. |
| **VAL-03** | Gate B proposed separate `Skin Type` and `Skin Concern` sidebar groups | Backend search exposes a **single `labels[]` facet** (from `ProductTag.value`). | Adopt prefix grouping (`Skin Type:Oily`, `Concern:Acne`) on the client — matching the existing `OptionRefinements` `title:value` pattern — with **zero backend schema change** once `D-04` tags exist. |
| **VAL-04** | Gate B assumed `SearchHit` shows `₹` price inside a `1:1` box | [`search/hit.tsx`](file:///Users/aitsmac/brother-store/apps/storefront/src/modules/layout/components/search/hit.tsx) omits price completely and uses `h-16 w-14` (`7:8` portrait!). | Add existing `HitPrice` (**zero backend change**; `/store/search` already returns `min_price_inr`) and change box to `h-14 w-14` (`1:1`). |
| **VAL-05** | Gate B specified `"Landmark / Address Line 2"` on checkout | [`shipping-address/index.tsx`](file:///Users/aitsmac/brother-store/apps/storefront/src/modules/checkout/components/shipping-address/index.tsx) has **no `address_2` field**, and [`readFormAddress` in `cart.ts:300`](file:///Users/aitsmac/brother-store/apps/storefront/src/lib/data/cart.ts) **hardcodes `address_2: ""`**! Also lines `105` & `187` use `grid-cols-2` even at `375px`. | Implementation task MUST update **both** `shipping-address/index.tsx` (add `address_2`, switch to `grid-cols-1 sm:grid-cols-2`) **and** `cart.ts:300`. |
| **VAL-06** | Gate B wrote `"Country defaulted to India read-only"` | [`setAddresses` in `cart.ts:338`](file:///Users/aitsmac/brother-store/apps/storefront/src/lib/data/cart.ts) runs `redirect("/" + formData.get("shipping_address.country_code") + "/checkout?step=delivery")`. A **`disabled`** `<select>` is omitted from `FormData`, which would break the redirect to `/null/checkout`! | Keep `country_code` submitted via `<input type="hidden" name="shipping_address.country_code" value="in" />` (with static read-only `"India"` text) or non-disabled single-option select. |
| **VAL-07** | Gate B proposed an `"Added to bag"` toast on Add to Cart | [`cart-dropdown/index.tsx:96–108`](file:///Users/aitsmac/brother-store/apps/storefront/src/modules/layout/components/cart-dropdown/index.tsx) **already auto-opens for 5s on `>= 1024px` (`hidden small:block`)** when `totalItems` changes! Meanwhile, [`product-actions/index.tsx:139–146`](file:///Users/aitsmac/brother-store/apps/storefront/src/modules/products/components/product-actions/index.tsx) has **no `try/catch` or inline error state**. | Reuse `CartDropdown` auto-open on desktop (no duplicate toast!). Add a lightweight inline `"Added to bag"` live-region status / link on mobile `< 1024px` **plus** `try/catch` error handling in `ProductActions`. |
| **VAL-08** | Gate B assumed `ProductActions` lacked optimistic local state | `ProductActions` (`lines 56–98`) **already holds `userOptions` state**; the rapid dual-click race is caused by reading stale closure `options` instead of a functional updater (`setUserOptions(prev => ...)`). | Minimal 3-line functional state updater fix + accessible button/radio option fix in `OptionSelect`. |
| **VAL-09** | Gate A/B listed only 3 nested interactive sites (`Hero`, `CartDropdown`, `Cart Summary`) | Codebase `grep` confirmed **8+ sites** with `<a><Button>` / `<PopoverButton><Link>` nesting: `hero/index.tsx:21`, `cart-dropdown/index.tsx:119,229,251`, `sign-in-prompt/index.tsx:16`, `cart/templates/summary.tsx:28`, `verify-account/index.tsx:50,62`, `order-card/index.tsx:77`, `order-overview/index.tsx:35`, `product-onboarding-cta/index.tsx:25`. | Add shared `buttonClassName()` helper in `ui/index.tsx` and refactor **all** 8+ sites cleanly to styled `<Link>`/`<a>` elements. |
| **VAL-10** | Gate A/B described `ProfilePassword` as an exposed stub | [`account/@dashboard/profile/page.tsx:40–41`](file:///Users/aitsmac/brother-store/apps/storefront/src/app/%5BcountryCode%5D/%28main%29/account/%40dashboard/profile/page.tsx) **already comments out `<ProfilePassword />`**. It is not rendered to users. | Keep it unmounted; no urgent UI removal task needed (only clean up or implement once `D-09` approved). |
| **VAL-11** | Gate B planned importing `STORE_NAME` from `site.ts` across all files | [`src/lib/util/site.ts:1`](file:///Users/aitsmac/brother-store/apps/storefront/src/lib/util/site.ts) starts with **`import "server-only"`**, so client components (`register`, `review`, etc.) cannot import it directly! Also `grep` found **16 hardcoded starter strings** across 11 files (`checkout/layout`, `profile/page`, `login/page`, `collections/page`, `page.tsx`, `hero`, `side-menu`, `footer`, `nav`, `register`, `review`). | Create client-safe `src/lib/util/brand.ts` (zero `server-only` import) holding neutral placeholder brand constants; re-export from `site.ts`. |
| **VAL-12** | Gate B didn't flag `CartTotals` tax copy or `Review` dead policy phrasing | [`cart-totals/index.tsx:32`](file:///Users/aitsmac/brother-store/apps/storefront/src/modules/common/components/cart-totals/index.tsx) hardcodes `"Subtotal (excl. shipping and taxes)"` & `"Taxes ₹0.00"` (even on confirmed orders!) while `D-08` is undecided. [`review/index.tsx:46–48`](file:///Users/aitsmac/brother-store/apps/storefront/src/modules/checkout/components/review/index.tsx) references non-existent `"Terms of Sale"` and unlinked `"Medusa Store's Privacy Policy"`. | Neutralize `CartTotals` tax label cleanly until `D-08` tax decision is approved (`Subtotal`, conditional tax row); link `Review` to real `/terms`, `/returns`, `/privacy`. |
| **VAL-13** | Gate B recommended `"static top label"` in `Input` without noting `globals.css` coupling | [`globals.css:20–27`](file:///Users/aitsmac/brother-store/apps/storefront/src/styles/globals.css) globally styles `input:focus ~ label` and `input:not(:placeholder-shown) ~ label` assuming `placeholder=" "` and `-z-1`! Also `input/index.tsx:39` renders `topLabel` with no `htmlFor`. | When converting `Input` to accessible `id={id ?? name}` + crisp static/floating label, explicitly audit and scope/remove those global CSS sibling selectors so unrelated inputs never jump! |
| **VAL-14** | Gate B did not flag two distinct catalog filter architectures | `/in/store` uses **InstantSearch** (`store-refinements/*`), whereas `/in/categories/*` & `/in/collections/*` use **URL-param SSR** (`RefinementList` + `OptionsPicker` calling `/store/product-options`). | Do **not** merge them unnecessarily; update both consistently (`FilterRadioGroup` `sr-only` fix, `Accordion.Header` `h2` fix, responsive drawer wrapper). |

---

## 3. Live Browser Feasibility Validation (Observed Existing vs. Proposed)

Read-only Chrome DevTools inspection (`isolatedContext=gate-c-check`) run on 2026-12-30 against live local Medusa (`:9000 -> 200`) and Next.js dev server (`:8000 -> 200`):

### A. Observed Existing Baseline (Measured Facts)

| Route & Viewport | Directly Observed Fact | Implication for Implementation |
| --- | --- | --- |
| **`/in` (`1440×900`)** | `mainWrapsHeader: true`, `mainWrapsFooter: true`; `headerH: 64px`; `footerH: 601px` (`py-40`); headings: `H1 "Ecommerce Starter Template"`, `H2 "Powered by Medusa and Next.js"`; nested controls: `BUTTON > A` (`Cart (0)`) and `A > BUTTON` (`View on GitHub`). | Moving `<main>` out of `app/layout.tsx` into `(main)/layout.tsx` and `(checkout)/layout.tsx` is a clean 2-file fix. Tightening footer `py-40` -> `py-16` recovers ~200px+ of dead whitespace immediately. |
| **`/in/store` (`1440×900`)** | Headings: `H1 "All products"`, **`H3 "Color(0)"`**, **`H3 "Size(0)"`** (`OptionRefinements` Radix header skip confirmed!). All 4 cards: `alt: ""`, **`rendered: 261×464` (`0.56` = `9:16`)**, **`natural: 800×1000` (`4:5`)**, `loading: "lazy"`, `sizes: "...800px"`. `missingIdOrNameCount: 5` (4 checkboxes + 1 search input). | Proves **`1:1` square** cards fit `4:5` starter photos cleanly (`object-contain` or light `object-cover` trimming ~10% top/bottom); fixing `Accordion.Header` in `option-refinements.tsx` resolves `heading-order`; `useId()` fixes all 5 `inputsMissingIdOrName` issues. |
| **`/in/products/t-shirt` (`1440×900`)** | 3-col layout widths: **`[300, 792, 300]` px**; Headings: `H1`, **`H3 "Product Information"`**, **`H3 "Shipping & Returns"`**; Triggers: **unnamed `32×32px` buttons (`text: ""`, `ariaLabel: null`)**; Images 1–3 **all eager** (`priority={index <= 2}`), `664×778` (`aspect-[29/34]`), requesting `w=828&q=75`; Image 4 `loading="lazy"`. | Confirms 2-col layout (`~58% / 42%`) eliminates cramped `300px` side rails; changing `priority={index <= 2}` -> `priority={index === 0}` cuts 2 redundant eager downloads; wrapping full header inside `AccordionPrimitive.Trigger` + `asChild <h2>` resolves both `button-name` and `heading-order`. |
| **`/in/products/t-shirt` (`390×844`, `dpr: 2`)** | `scrollW: 390` (`0` overflow); `renderedW: 342px`, **`currentSrc: ...&w=640&q=75`** *(note: steady-state mobile load did **not** reproduce Gate A's `w=3840` observation, which likely occurred during dynamic resize/srcset cache transition)*. `mobile-actions` bar height: **`109px`**, visible cleanly when inline CTA is scrolled away. | Still update `ImageGallery` `sizes` to match actual column widths cleanly and preserve `pb-28 lg:pb-0` clearance for the `109px` sticky bar. |

> **Development-Mode Performance Qualification:** All timing/Lighthouse measurements from Gate A (`LCP 5,401 ms`, `CLS 0.67/1.014`, `robots-txt` timeout) come from **`next dev`**, **not** production builds. True Core Web Vitals baselines must be measured against `next build` + `next start` during final implementation QA.

### B. Unverified Assumptions (Flagged Honestly)
- **Live valid-cart checkout flow:** Not executed in Chrome during Gate C (read-only rule against DB mutations). Verified only via Phase 5 HTTP integration test (`store-commerce.spec.ts` `2/2` on `pp_system_default`) and source inspection. Execute one manual/automated valid-cart browser walkthrough in the implementation QA phase!
- **Real skincare packaging photography ratios:** Starter photos are `800×1000` (`4:5`). Real skincare bottles (tall pump/dropper serums vs. wide cream jars) must confirm `object-contain` padding inside `1:1` square frames once `D-11` photos arrive.
- **No-cart `/in/checkout` redirect UX in browsers with stale cookies:** After switching `checkout/page.tsx` from `notFound()` to `redirect("/" + countryCode + "/cart")`, verify both missing-cookie and expired-cart-ID cases render `/in/cart` cleanly with no redirect loop.

---

## 4. Architecture & Simplicity Check (No Over-Engineering)

- **Zero new UI libraries:** Reuses Tailwind v3, `@medusajs/ui-preset`, `@headlessui/react`, `@radix-ui/react-accordion`, `@radix-ui/react-slider`, `@medusajs/icons`, and existing `src/modules/common/components/*`.
- **Zero new backend modules or DB migrations:** Keeps Medusa v2 core completely untouched; `ProductTag` prefixes (`Skin Type:*`, `Concern:*`) and `product.metadata` cover `D-04` launch scope cleanly.
- **Zero premature state/CMS libraries:** React Server Components + Next.js cache tags + existing `InstantSearch` + URL search params cover 5–20 SKUs completely.
- **Unnecessary Complexity Rejected from Gate B:**
  - *Duplicate desktop "Added to bag" toast:* Rejected — reuse existing `CartDropdown` auto-open on desktop (`>= 1024px`).
  - *Merging InstantSearch and SSR category listings:* Rejected — keep both existing working systems and share visual/a11y primitives (`ProductCard`, `FilterRadioGroup`, responsive filter drawer).
  - *Premature `/store` search-index schema changes for card subtitles/unit price:* Deferred — keep `/store` cards lean unless owner explicitly requests `metadata` indexed on search hits.

---

## 5. Gate C Consistency Check Across Gate B Docs

- `UX-JOURNEYS-AND-FLOWS.md`: Consistent after updating `ISS-007` to locked **redirect to `/in/cart`**, correcting `VAL-06` hidden `country_code`, and `VAL-07` `CartDropdown` reuse.
- `DESIGN-DIRECTION.md`: Consistent — locked **Quiet Clinical Everyday**, `#1F4E4A`, warm neutrals, `Plus Jakarta Sans` + `Inter`, neutral placeholders, zero invented copy.
- `DESIGN-SYSTEM.md`: Consistent — **`1:1` square** locked; WCAG ratios (`5.62:1`–`18.43:1`) unchanged and verified; add `buttonClassName()` helper + `src/lib/util/brand.ts` client-safe token module.
- `STOREFRONT-PAGE-SPECIFICATIONS.md`: Consistent — update `/in/store` card anatomy (`VAL-02`), `labels[]` prefix split (`VAL-03`), `SearchHit` price (`VAL-04`), `address_2` (`VAL-05`), `CartTotals`/`Review` copy (`VAL-12`).
- `RESPONSIVE-UX-SPECIFICATION.md`: Consistent — `w=3840` clarified as non-steady-state observation while `sizes`/`priority={index === 0}`/`quality={75}` improvements remain valid.
- `INTERACTION-SPECIFICATION.md`: Consistent — functional updater fix for `ProductActions` (`VAL-08`), `CartDropdown` vs. mobile feedback (`VAL-07`), `globals.css` floating-label caution (`VAL-13`).
- `DESIGN-VALIDATION-REPORT.md`: §5 exit checklist updated cleanly in Gate C commit to reflect owner-locked approvals while preserving Gate B history.
