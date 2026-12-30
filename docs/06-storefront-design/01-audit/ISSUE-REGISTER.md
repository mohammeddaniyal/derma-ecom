# Storefront Issue Register (Gate A)

**Project:** Single-Brand D2C Skincare & Beauty E-Commerce Store (`brother-store` / `derma-ecom`)
**Branch:** `feature/phase-6-storefront-audit`
**Audit Date:** 2026-12-30

> **Classification Rule:** Every issue below separates **Verified Observation** (directly observed in Chrome DevTools inspection or read source files) from **Recommended Action / Phase Target**. No fixes were implemented during Gate A.

---

## Summary Counts by Severity

| Severity | Count | Issue IDs |
| --- | --- | --- |
| **Critical** | **2** | `ISS-001`, `ISS-002` |
| **High** | **7** | `ISS-003`, `ISS-004`, `ISS-005`, `ISS-006`, `ISS-007`, `ISS-008`, `ISS-009` |
| **Medium** | **7** | `ISS-010`, `ISS-011`, `ISS-012`, `ISS-013`, `ISS-014`, `ISS-015`, `ISS-016` |
| **Low** | **3** | `ISS-017`, `ISS-018`, `ISS-019` |
| **Total** | **19** | All open prior to Gate B+ execution |

---

## Critical Issues

### `ISS-001` — Starter Identity, Empty Homepage, Apparel Metadata & Placeholder Legal Copy
- **Severity:** Critical (Launch & Brand Blocker)
- **Pages / Components Affected:** `/` ([`page.tsx`](file:///Users/aitsmac/brother-store/apps/storefront/src/app/%5BcountryCode%5D/%28main%29/page.tsx), `Hero`), PDP (`ProductTabs`), Account (`Register`), Checkout Layout, Policy routes (`/privacy`, `/terms`, `/contact`), [`site.ts`](file:///Users/aitsmac/brother-store/apps/storefront/src/lib/util/site.ts)
- **Verified Observation:** Storefront displays `"Medusa Store"`, `"Ecommerce Starter Template"`, `"Powered by Medusa and Next.js"`, and `"View on GitHub"`. Because seeded `collections = []`, the homepage terminates right below the Hero ([01-home-desktop.png](file:///Users/aitsmac/brother-store/docs/06-storefront-design/01-audit/screenshots/01-home-desktop.png)). Product detail tabs display apparel labels (`Material`, `Country of origin`, `Type`, `Weight`, `Dimensions` in [05-pdp-desktop.png](file:///Users/aitsmac/brother-store/docs/06-storefront-design/01-audit/screenshots/05-pdp-desktop.png)), while `/privacy`, `/terms`, and `/contact` render `<PlaceholderNotice />`.
- **Recommendation (Gate B / Gate C / D-04 / D-11):** Replace branding/tokens/homepage architecture in Gate B–C using approved brand assets (`D-11`), skincare product attributes (`D-04`), and legal/tax copy (`D-08`).

### `ISS-002` — Orphaned Form Inputs Site-Wide, Unnamed Password Toggle & Incomplete Auth Flows
- **Severity:** Critical (Accessibility & Customer Account Flow)
- **Pages / Components Affected:** [`input/index.tsx`](file:///Users/aitsmac/brother-store/apps/storefront/src/modules/common/components/input/index.tsx), Login/Register (`/in/account`), [`profile-password/index.tsx`](file:///Users/aitsmac/brother-store/apps/storefront/src/modules/account/components/profile-password/index.tsx), [`profile-email/index.tsx`](file:///Users/aitsmac/brother-store/apps/storefront/src/modules/account/components/profile-email/index.tsx)
- **Verified Observation:**
  1. `Input` renders `<label htmlFor={name}>` **without setting `id={name}`** on `<input>`. Chrome accessibility tree on `/in/account` reports unlabeled inputs (`textbox "  "`) for Password, First name, Last name, Email, and Phone ([08-account-login-desktop.png](file:///Users/aitsmac/brother-store/docs/06-storefront-design/01-audit/screenshots/08-account-login-desktop.png)).
  2. Password show/hide button has no `aria-label`.
  3. Sign-in view lacks any `"Forgot password?"` / reset-password link, `ProfilePassword` runs a stub `updatePassword` (`console.info("Password update is not implemented")`), and `ProfileEmail` displays a non-editable notice.
- **Recommendation (Gate C / D-09):** Add explicit `id` binding and accessible toggle `aria-label` on `Input`; address password reset/update and email change according to approved `D-09` authentication scope.

---

## High Issues

### `ISS-003` — Slow `/in/store` LCP (`5,401 ms`) & Large Layout Shift (`CLS 0.67` Desktop / `1.014` Mobile)
- **Severity:** High (Core Web Vitals & Store UX)
- **Pages / Components Affected:** `/in/store` ([`store/templates/index.tsx`](file:///Users/aitsmac/brother-store/apps/storefront/src/modules/store/templates/index.tsx), `StoreHits`, `Thumbnail`)
- **Verified Observation:** Desktop trace recorded **LCP `5,401 ms`** (`TTFB 585 ms`, **`Resource load delay 4,257 ms` [78.8%]**, `Render delay 549 ms`) and **CLS `0.67`** (`CLSCulprits`: `0.6678` footer push when hits mount). Mobile Lighthouse measured **CLS `1.014`**. `LCPDiscovery` failed all 3 checks (`fetchpriority=high`, not lazy-loaded, discoverable in initial HTML) because `<InstantSearch>` fetches hits purely client-side and thumbnails lazy-load without priority.
- **Recommendation (Gate C):** Hydrate initial store hits server-side or reserve fixed grid/card dimensions matching skeleton placeholders, and prioritize above-the-fold first-row images (`priority` / `fetchPriority="high"`).

### `ISS-004` — Tablet (`768px`) & Mobile Store Stacking Buries Products at `y = 966px` & Hides Account Nav
- **Severity:** High (Mobile & Tablet Responsive UX)
- **Pages / Components Affected:** [`tailwind.config.js`](file:///Users/aitsmac/brother-store/apps/storefront/tailwind.config.js), `Nav`, `StoreTemplate`, `StoreRefinements`
- **Verified Observation:** `tailwind.config.js` starts `small` at `1024px`. Both **`375×812`** ([04-store-mobile.png](file:///Users/aitsmac/brother-store/docs/06-storefront-design/01-audit/screenshots/04-store-mobile.png)) and **`768×1024`** tablet viewports render expanded `Sort by`, `Color`, `Size`, and `Category` panels vertically above the grid, pushing the first product top to **`y = 966px`** and hiding the header `Account` link (`accountVisible: false` at `390px` and `768px`).
- **Recommendation (Gate B / Gate C):** Introduce standard tablet breakpoints (`md: 768px`) and move mobile/tablet refinements into a compact filter drawer or horizontal bar so first-fold products appear immediately.

### `ISS-005` — `Sort by` Radio Inputs Hidden (`display: none`) on `/in/store` & `/in/categories/*`
- **Severity:** High (Accessibility & Keyboard Operation)
- **Pages / Components Affected:** [`filter-radio-group/index.tsx`](file:///Users/aitsmac/brother-store/apps/storefront/src/modules/common/components/filter-radio-group/index.tsx)
- **Verified Observation:** `<input type="radio" className="hidden peer" />` sets `display: none`. Chrome accessibility snapshot confirms `"Relevance"`, `"Latest Arrivals"`, `"Price: Low -> High"`, `"Price: High -> Low"`, `"Title: A -> Z"`, and `"Title: Z -> A"` expose plain text with no `radio` role or keyboard focusability.
- **Recommendation (Gate C):** Replace `hidden` with `sr-only` (keeping native keyboard arrow-key & screen-reader semantics) or render accessible `<button role="radio">` / native `<select>`.

### `ISS-006` — Unnamed PDP Accordion Triggers (`32×32px`) Ignore Label Text Clicks
- **Severity:** High (Accessibility & PDP Usability)
- **Pages / Components Affected:** `/in/products/[handle]` (`ProductTabs` / `accordion.tsx`)
- **Verified Observation:** Desktop Lighthouse scored Accessibility **89** with **`button-name` failure** on 2 Radix `<AccordionPrimitive.Trigger>` icon buttons (`32×32px`). Because `"Product Information"` and `"Shipping & Returns"` text sits outside `<AccordionPrimitive.Trigger>`, screen readers announce unnamed buttons and clicking the visible label text does not toggle the tab.
- **Recommendation (Gate C):** Wrap the full header row text and icon inside `<AccordionPrimitive.Trigger>` with a clean full-width hit area (`>= 48px` height).

### `ISS-007` — Direct Visit to `/in/checkout` Without Cart Returns HTTP `404`
- **Severity:** High (Checkout Flow UX)
- **Pages / Components Affected:** [`checkout/page.tsx`](file:///Users/aitsmac/brother-store/apps/storefront/src/app/%5BcountryCode%5D/%28checkout%29/checkout/page.tsx)
- **Verified Observation:** When `_medusa_cart_id` is absent or cleared, `Checkout()` calls `notFound()`, returning HTTP `404` `"Page not found"` ([10-checkout-nocart-404.png](file:///Users/aitsmac/brother-store/docs/06-storefront-design/01-audit/screenshots/10-checkout-nocart-404.png)) plus a browser `404` network error.
- **Recommendation (Gate C):** Redirect empty/missing-cart visits on `/checkout` cleanly to `/${countryCode}/cart` (matching recovery expectations) rather than serving a `404`.

### `ISS-008` — `<main>` Landmark Wraps `<header>` & `<footer>` + Nested Interactive Controls
- **Severity:** High (Semantic HTML & Screen Reader Navigation)
- **Pages / Components Affected:** [`app/layout.tsx`](file:///Users/aitsmac/brother-store/apps/storefront/src/app/layout.tsx), [`(main)/layout.tsx`](file:///Users/aitsmac/brother-store/apps/storefront/src/app/%5BcountryCode%5D/%28main%29/layout.tsx), `Hero`, `CartDropdown`, [`cart/templates/summary.tsx`](file:///Users/aitsmac/brother-store/apps/storefront/src/modules/cart/templates/summary.tsx)
- **Verified Observation:**
  1. `<main>` wraps `<Nav />` (`<header>`) and `<Footer />` across `(main)` routes (`mainNestedHeaderFooter: true`).
  2. `Hero` wraps `<button>View on GitHub</button>` inside `<a>`; `CartDropdown` wraps `<a href="/in/cart">` inside `<PopoverButton>`; `Cart Summary` wraps `<Button>Go to checkout</Button>` inside `<LocalizedClientLink>`.
- **Recommendation (Gate C):** Move `<main>` strictly around page content inside route-group layouts (or exclude `<Nav />` and `<Footer />`), and style links directly as CTA buttons instead of nesting `<button>` inside `<a>`.

### `ISS-009` — Catalog Visuals (`9/16` Box, Empty `alt`, Oversized Mobile Image `w=3840`) & Missing Skincare Facets
- **Severity:** High (D2C Skincare Merchandising & Image Performance)
- **Pages / Components Affected:** `StoreHits`, `Thumbnail`, `ImageGallery`, `StoreRefinements`
- **Verified Observation:** `StoreHits` omits image `alt` (`alt=""` on all 4 cards) and renders `aspect-[9/16]` (`261×464px`) tall containers around centered square product photography ([03-store-desktop.png](file:///Users/aitsmac/brother-store/docs/06-storefront-design/01-audit/screenshots/03-store-desktop.png)). Mobile PDP `ImageGallery` was observed requesting `w=3840&q=75` on gallery images. Catalog filters show generic `Color` / `Size` while `PriceRange` & `Labels` collapse away; zero skincare facets (`D-04`) exist yet.
- **Recommendation (Gate B / Gate C):** Align card aspect ratio (`4:5` or `1:1`) to real skincare photography, always supply descriptive `alt`, add accurate `sizes` on `ImageGallery` images, and prepare concern/skin-type filter slots once `D-04` is finalized.

---

## Medium Issues

### `ISS-010` — Invisible Keyboard Focus Ring on `SideMenu` (`Menu`) Button
- **Severity:** Medium (Keyboard Accessibility)
- **Pages / Components Affected:** `Nav` / `SideMenu` (`Menu` trigger)
- **Verified Observation:** Pressing `Tab` onto `"Menu"` measured `outlineWidth: "2px"`, `outlineColor: "rgba(0, 0, 0, 0)"`, `boxShadow: "none"` in computed styles — invisible keyboard focus.
- **Recommendation (Gate B / Gate C):** Enforce clear `focus-visible:outline` / focus ring utilities across all interactive triggers.

### `ISS-011` — Skipped Heading Levels (`<h1>` -> `<h3>`) Across Store, PDP, and Account
- **Severity:** Medium (Accessibility & Document Outline)
- **Pages / Components Affected:** `ProductPreview`, `ProductTabs`, `AccountLayout` (`"Got questions?"`), `/in/store`, `/in/products/t-shirt`, `/in/account`
- **Verified Observation:** Lighthouse `heading-order` fails because components jump from `<h1>` directly to `<h3>` with no `<h2>`.
- **Recommendation (Gate C):** Normalize sequential heading hierarchy (`h1` -> `h2` -> `h3`) per page template.

### `ISS-012` — Missing `id`/`name` on `/in/store` Search/Filter Inputs & Unnamed `MedusaCTA` Links
- **Severity:** Medium (Accessibility & Automated Checks)
- **Pages / Components Affected:** `/in/store` (`StoreSearchBox`, `RefinementGroup` checkboxes), [`medusa-cta/index.tsx`](file:///Users/aitsmac/brother-store/apps/storefront/src/modules/layout/components/medusa-cta/index.tsx)
- **Verified Observation:** Chrome logged `inputsMissingIdOrName` for Searchbox + 4 Category checkboxes. Lighthouse failed `link-name` & `agent-accessibility-tree` on two `18×18px` SVG-only footer links (`medusajs.com`, `nextjs.org`).
- **Recommendation (Gate C):** Add unique `id`/`name` + accessible labels on store search/filter controls; remove or replace `MedusaCTA` branding links.

### `ISS-013` — Next.js `quality="50"` / `loading="eager"` Warnings & SEO Canonical Mismatches
- **Severity:** Medium (SEO & Framework Hygiene)
- **Pages / Components Affected:** `Thumbnail`, `next.config.js`, [`categories/[...category]/page.tsx`](file:///Users/aitsmac/brother-store/apps/storefront/src/app/%5BcountryCode%5D/%28main%29/categories/%5B...category%5D/page.tsx), Home `/` vs `/in` metadata
- **Verified Observation:**
  1. Console repeatedly logs Next Image warnings for `quality="50"` (`[75]` configured) and LCP `loading="eager"`.
  2. Home `/` fails Lighthouse `canonical` because `/` resolves canonical `http://localhost:8000/in` while `hreflang="x-default"` points to `http://localhost:8000/`.
  3. `categories/[...category]/page.tsx` sets relative `canonical: "${params.category.join('/')}"` instead of `/${countryCode}/categories/...` as `products/[handle]/page.tsx` does.
- **Recommendation (Gate C):** Align `Thumbnail` quality (`75` or `images.qualities: [50, 75]`), mark first product image eager/priority, and unify full URL canonicals across Home & Category pages.

### `ISS-014` — `OptionSelect` `1×1px sr-only` Radios & Rapid Multi-Option Click Race
- **Severity:** Medium (Variant Selection Reliability)
- **Pages / Components Affected:** `OptionSelect` / `ProductActions` on PDP
- **Verified Observation:** Direct clicks targeting `<input type="radio">` timed out (`1×1px sr-only` covered by visual `<label>`). Clicking `"Size"` and `"Color"` labels synchronously in one tick collides on stale state before `?v_id=` navigation completes.
- **Recommendation (Gate C):** Use direct `<button aria-pressed>` controls or optimistic local state synchronized cleanly with URL `?v_id=`.

### `ISS-015` — Hover-Based `CountrySelect` in `SideMenu` vs India-Only Launch (`D-01`)
- **Severity:** Medium (Touch/Keyboard UX & Scope Alignment)
- **Pages / Components Affected:** `SideMenu` (`side-menu/index.tsx`), [`country-select/index.tsx`](file:///Users/aitsmac/brother-store/apps/storefront/src/modules/layout/components/country-select/index.tsx)
- **Verified Observation:** `CountrySelect` expands via `onMouseEnter`/`onMouseLeave` inside `SideMenu` (`Shipping to: India`), awkward on touchscreens/keyboard and unnecessary when `D-01` limits initial launch to India (`in` / `INR`).
- **Recommendation (Gate C):** Convert region trigger to click/keyboard disclosure or render non-interactive static `"Shipping across India (INR)"` until international regions open.

### `ISS-016` — Deferred Payment SDKs (`Stripe`, `Adyen`, European Icons) & Active UCP Endpoints
- **Severity:** Medium (Bundle Surface & Architecture Hygiene — Blocked by `D-02` / `D-10`)
- **Pages / Components Affected:** [`package.json`](file:///Users/aitsmac/brother-store/apps/storefront/package.json), [`constants.tsx`](file:///Users/aitsmac/brother-store/apps/storefront/src/lib/constants.tsx), `app/.well-known/ucp`, `app/ucp/*`, `app/buy/[items]`
- **Verified Observation:** `@stripe/react-stripe-js`, `@stripe/stripe-js`, `@adyen/adyen-web`, iDEAL/Bancontact/PayPal metadata, and agentic UCP endpoints remain active in the storefront bundle while `D-02` (Indian PSP) and `D-10` (UCP retain/remove) decisions await sign-off.
- **Recommendation (Post `D-02`/`D-10` Approval):** Prune unused foreign PSP packages/stubs once Indian PSP (`D-02`) is chosen and execute owner decision on UCP (`D-10`).

---

## Low Issues

### `ISS-017` — Undersized Touch Targets Across Chrome & Footer (`< 48×48px`)
- **Severity:** Low (Mobile Tap ergonomics)
- **Pages / Components Affected:** `SideMenu` Close (`15×15px`), `Nav` Search icon (`15×15px`), `Footer` links (`42–126×16px`), `MedusaCTA` (`18×18px`)
- **Verified Observation:** Multiple navigation and footer targets measure well below web.dev `48×48px` tap target guidance.
- **Recommendation (Gate B / Gate C):** Increase clickable padding around header icons and footer links during redesign.

### `ISS-018` — Hardcoded `"Medusa Store"` in Collection Metadata & Dev-Mode Concurrent Lighthouse Timeout
- **Severity:** Low (Metadata Consistency & QA Note)
- **Pages / Components Affected:** [`collections/[handle]/page.tsx`](file:///Users/aitsmac/brother-store/apps/storefront/src/app/%5BcountryCode%5D/%28main%29/collections/%5Bhandle%5D/page.tsx), `/robots.txt`
- **Verified Observation:** Collection page metadata hardcodes `Medusa Store` rather than importing `STORE_NAME` from `site.ts`. Lighthouse `robots-txt` timed out during concurrent dev Lighthouse run on `/`, though direct `curl -sS http://localhost:8000/robots.txt` returned valid `200`.
- **Recommendation (Gate C):** Replace hardcoded collection string with `STORE_NAME`; re-verify Lighthouse against `next build` + `next start` during Gate C QA.

### `ISS-019` — `PaymentDetails` Timestamp Fallback When `payment.created_at` Is Missing
- **Severity:** Low (Defensive Rendering)
- **Pages / Components Affected:** [`order/components/payment-details/index.tsx`](file:///Users/aitsmac/brother-store/apps/storefront/src/modules/order/components/payment-details/index.tsx)
- **Verified Observation:** Non-Stripe payment details evaluate `new Date(payment.created_at ?? "").toLocaleString()`, which yields `"Invalid Date"` if `payment.created_at` is null/empty.
- **Recommendation (Gate C):** Guard timestamp formatting conditionally before rendering `"paid at ..."`.
