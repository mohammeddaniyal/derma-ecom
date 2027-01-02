# Storefront Architecture Audit (Gate A)

**Project:** Single-Brand D2C Skincare & Beauty E-Commerce Store (`brother-store` / `derma-ecom`)
**Branch:** `feature/phase-6-storefront-audit`
**Audit Date:** 2026-12-30
**Scope:** Existing Next.js App Router storefront (`apps/storefront`), styling tokens, data/caching boundaries, customer-facing routes, India (`INR`) baseline verification, and D2C skincare readiness.

> **Verification Boundary:** All behavioral statements below reflect inspected files in [`apps/storefront`](file:///Users/aitsmac/brother-store/apps/storefront/package.json) and live non-mutating Chrome DevTools inspection against local Medusa (`:9000`) and Next.js (`:8000`). Interactive cart, checkout, and signup mutations were **not** executed against the live PostgreSQL database so Phase 6 database integrity rules remain intact; checkout/order templates are assessed by source inspection combined with Phase 5 regression results.

---

## 1. Executive Summary

The existing storefront (`@dtc/storefront` `v1.0.3`) is a clean, modular **Next.js 16.5.1 + React 19.3.1** App Router starter tightly coupled to Medusa v2 via `@medusajs/js-sdk` (`2.25.7`). Its core architectural patterns—country-prefixed routing (`/[countryCode]`), SSR server actions with cache-tag revalidation, Postgres full-text search via `@medusajs/instantsearch-adapter`, SEO structured data (JSON-LD `Product` / `ProductGroup`, OpenGraph, `sitemap.xml`, `robots.txt`), and a single-page multi-step checkout—provide a solid engineering foundation that should be **retained rather than replaced**.

However, both live browser inspection and source review show three major readiness gaps before visual redesign (Gate B) or feature implementation:

1. **Brand, Copy, and Skincare Domain Absence:** Every major chrome region still presents generic Medusa starter branding (`"Medusa Store"`, `"Ecommerce Starter Template"`, `"Powered by Medusa and Next.js"`, apparel seed copy/placeholders) and apparel PDP tabs (`Material`, `Country of origin`, `Weight`, `Dimensions`). With zero seeded collections (`collections = []`), the homepage ends immediately below the hero banner.
2. **Storefront UX, Accessibility, and Performance Defects:** Live Chrome DevTools tracing measured `/in/store` LCP at **5,401 ms** and CLS at **0.67 (desktop) / 1.014 (mobile)** due to client-only `InstantSearch` rendering and lazy unprioritized thumbnails. Accessibility failures exist across core interactions: orphaned inputs site-wide (`<Input>` lacks `id={name}`), hidden CSS `display: none` sort radio inputs, unnamed Radix accordion icon buttons (`ProductTabs`), invalid nested interactive controls (`<a><button>`, `<PopoverButton><a>`), `<main>` wrapping `<header>` and `<footer>`, invisible keyboard focus outline on the `Menu` trigger, and direct `/in/checkout` without a cart rendering HTTP `404`.
3. **Responsive Breakpoint & Navigation Constraints:** `tailwind.config.js` defines `small: "1024px"`, causing mobile stacked layouts across tablets (`768x1024`). On `/in/store`, all filter panels expand vertically above products, pushing the first product card to `y = 966px` on both `375px` mobile and `768px` tablet viewports, while top-bar `Account` navigation is hidden below `1024px`.

---

## 2. Technology Stack & Styling Foundation

Observed in [`apps/storefront/package.json`](file:///Users/aitsmac/brother-store/apps/storefront/package.json) and live Chrome computed styles:

| Layer | Installed Packages / Configuration | Verified Observations |
| --- | --- | --- |
| **Framework & Runtime** | `next` `16.5.1`, `react` `19.3.1`, `react-dom` `19.3.1`, `typescript` `^6.0.3` | Node runtime enforced cleanly; `images.qualities` omits `50` requested by thumbnails, emitting console warnings (`50` falls back to default `75`). |
| **Styling System** | `tailwindcss` `^3.0.23`, `@medusajs/ui-preset` `2.25.7`, `tailwindcss-radix` `^2.8.0`, `clsx` `^2.1.1` | Neutral grayscale token palette defined in [`globals.css`](file:///Users/aitsmac/brother-store/apps/storefront/src/styles/globals.css) and extended in [`tailwind.config.js`](file:///Users/aitsmac/brother-store/apps/storefront/tailwind.config.js). Custom breakpoints: `2xsmall: 320px`, `xsmall: 512px`, `small: 1024px`, `medium: 1280px`, `large: 1440px`, `xlarge: 1680px`. |
| **Typography** | `Inter` via `globals.css` (`Inter, -apple-system, ...`) | Single system/sans family (`--font-sans: Inter`). Body H1 desktop observed at `32px / 40px` (`font-weight: 600`); hero H2 `32px / 40px` (`--fg-subtle`). Lacks editorial display/body pairing appropriate for skincare positioning. |
| **Color Tokens (Observed)** | `--bg-base: #fff`, `--bg-subtle: #fafafa`, `--fg-base: #18181b`, `--fg-subtle: #52525b`, `--fg-muted: #71717a`, `--border-base: #e4e4e7` | Light-only neutral surface system. Measured contrast on white: `--fg-base` **17.4–21:1**, `--fg-subtle` **7.73:1**, `--fg-muted` **4.83:1** (passes WCAG AA; `#fafafa` subtle surface with `--fg-subtle` **7.41:1**). |
| **UI Primitives** | `@headlessui/react` `^2.2.0`, `@radix-ui/react-accordion` `^1.2.3`, `@radix-ui/react-slider` `^1.4.7`, `@medusajs/icons` `2.25.7` | Used for `SideMenu` drawer, Search modal, `CountrySelect`, `LanguageSelect`, `ProductTabs` accordion, and `PriceRange` slider. Custom lightweight UI wrappers live in [`ui/index.tsx`](file:///Users/aitsmac/brother-store/apps/storefront/src/modules/common/components/ui/index.tsx). |
| **Search & Commerce SDK** | `@medusajs/js-sdk` `2.25.7`, `@medusajs/instantsearch-adapter` `2.25.7`, `react-instantsearch` `^7.46.0`, `instantsearch.js` `4.113.0` | Shared client in [`search-client.ts`](file:///Users/aitsmac/brother-store/apps/storefront/src/lib/search-client.ts) targets backend `POST /store/search` with `SEARCH_PRICE_CURRENCIES` (`inr`, `eur`, `usd`). |
| **Unused / Deferred SDKs** | `@stripe/react-stripe-js` `^5.3.0`, `@stripe/stripe-js` `^8.2.0`, `@adyen/adyen-web` `^6.46.0` | Installed in dependencies alongside Stripe/PayPal/Adyen icon & mapping stubs in [`constants.tsx`](file:///Users/aitsmac/brother-store/apps/storefront/src/lib/constants.tsx), while `D-02` payment gateway for India remains deferred. |

---

## 3. Complete Route & App Router Map

Audited across [`apps/storefront/src/app`](file:///Users/aitsmac/brother-store/apps/storefront/src/app/layout.tsx):

### A. Customer-Facing Storefront Routes (`/[countryCode]/...`)

| Route Pattern | Layout Shell | Rendering / Data Flow | Verified Status |
| --- | --- | --- | --- |
| `/` -> `/[countryCode]` | `middleware.ts` -> `(main)` | Middleware resolves region via IP/cookie/`NEXT_PUBLIC_DEFAULT_REGION` (`in`), renders Hero + `FeaturedProducts` (`collections`). | Rendered `200`, empty below hero (`0` collections). |
| `/[countryCode]/store` | `(main)` (`Nav` + `Footer`) | Client-side `<InstantSearch>` hitting `POST /store/search`; faceted Color/Size/Category + Search + Sort. | Rendered `200` (`INR` prices), high LCP/CLS & mobile layout issues. |
| `/[countryCode]/categories/[...category]` | `(main)` | Server-rendered `CategoryTemplate` + `<PaginatedProducts>` via Medusa Store Products API (`?sortBy`, `?page`). | Rendered `200` (`Shirts`), `Display:none` sort radios, relative canonical bug. |
| `/[countryCode]/collections/[handle]` | `(main)` | Server-rendered `CollectionTemplate` + `<PaginatedProducts>`. | Code verified (`collections = []` currently). |
| `/[countryCode]/search` | `(main)` | SSR search fallback via `listProducts({ queryParams: { q } })` + `<SearchForm>`, `noindex, follow`. | Rendered `200` on `?q=shirt` (`2 products found`). |
| `/[countryCode]/products/[handle]` | `(main)` | ISR (`force-static`, `revalidate: 60`), JSON-LD (`ProductGroup`), OpenGraph product tags, markdown `alternate`, `ProductTemplate` + `ProductActions` + `RelatedProducts`. | Rendered `200` (`t-shirt`), `MobileActions` bar, accordion & label a11y bugs. |
| `/[countryCode]/cart` | `(main)` | Server `retrieveCart()`, renders `CartTemplate` (`ItemsTemplate`, `Summary`) or `EmptyCartMessage`. | Empty state rendered `200`; mutation flow unexecuted per DB rule. |
| `/[countryCode]/checkout` | `(checkout)` minimalist bar | Server `retrieveCart()` -> `notFound()` if no cart; otherwise `PaymentWrapper` + `CheckoutForm` (`Addresses`, `Shipping`, `Payment`, `Review`) + `CheckoutSummary`. | No-cart visit returns HTTP `404`; active checkout evaluated from code & Phase 5 tests. |
| `/[countryCode]/account` | `(main)` parallel `@dashboard` / `@login` | Conditional layout renders `LoginTemplate` (`Login` / `Register`) when unauthenticated or `AccountNav` + `@dashboard` subroutes (`profile`, `addresses`, `orders`, `orders/details/[id]`). | Unauthenticated `@login` rendered `200` (`Login` + `Register` views); orphaned inputs & no Forgot Password. |
| `/[countryCode]/verify-account` | `(main)` | Client `VerifyAccount` reading search params inside `<Suspense>`. | Present in [`verify-account/page.tsx`](file:///Users/aitsmac/brother-store/apps/storefront/src/app/%5BcountryCode%5D/%28main%29/verify-account/page.tsx). |
| `/[countryCode]/order/[id]/confirmed` & `transfer/[token]/*` | `(main)` | Order confirmation display and customer order-transfer accept/decline routes. | Present; live order creation skipped per DB rule. |
| `/[countryCode]/{shipping,returns,terms,privacy,contact}` | `(main)` | Policy pages backed by `RegionStorePolicies` or static copy with `<PlaceholderNotice />`. | Rendered `200` (`/privacy`, `/shipping`); starter copy & `PlaceholderNotice` visible. |

### B. Programmatic, Agentic, and API Routes

| Route | Purpose | Readiness Classification |
| --- | --- | --- |
| `/[countryCode]/cart/add`, `/cart/resume/[cartId]` | Progressive no-JS form `POST` add-to-cart and cart-resume redirect | Keep; clean non-JS enhancement. |
| `/[countryCode]/products/[handle]/markdown` | `text/markdown` product representation for agents | Keep (low maintenance, already wired to INR formatting). |
| `/buy/[items]`, `/api/payment-return` | Express checkout link creator & PSP return redirect | Verify `/api/payment-return` during `D-02` PSP phase; evaluate `/buy` under `D-10`. |
| `/.well-known/ucp`, `/ucp/v1/*`, `/ucp/mcp`, `/llms.txt` | Universal Commerce Protocol manifest, REST/MCP checkout endpoints & LLM index | Starter agentic commerce surface (`D-10` removal/deferral decision still pending). |
| `/robots.ts`, `/sitemap.ts` | Crawling rules & dynamic region-prefixed XML sitemap | Keep (`/robots.txt` blocks `/cart`, `/checkout`, `/account`, `/order/`, `/buy/`). |

---

## 4. Module-by-Module Architectural Evaluation

### 4.1 Global Shell (`app/layout.tsx`, `Nav`, `SideMenu`, `Search`, `CartDropdown`, `Footer`)
- **Semantic Landmark Nesting Bug:** [`app/layout.tsx`](file:///Users/aitsmac/brother-store/apps/storefront/src/app/layout.tsx) wraps `{props.children}` in `<main className="relative">`, while [`(main)/layout.tsx`](file:///Users/aitsmac/brother-store/apps/storefront/src/app/%5BcountryCode%5D/%28main%29/layout.tsx) renders `<Nav />` (`<header>`) and `<Footer />` inside it. Chrome DOM inspection confirmed `<main>` encloses both `<header>` and `<footer>` (`mainNestedHeaderFooter: true`), violating HTML5/WCAG landmark separation.
- **Navigation (`Nav`, `SideMenu`, `CountrySelect`):** Sticky 64px top bar (`h-16`) cleanly uses `grid` / `flex` with `Menu`, `Medusa Store`, `Search`, `Account` (`hidden small:flex`), and `Cart (0)`. However:
  - `Menu` button had `outlineColor: rgba(0,0,0,0)` on `Tab` focus (invisible keyboard focus indicator).
  - `CartDropdown` nests `<LocalizedClientLink href="/cart">` inside `<PopoverButton>` (`button` containing `a`).
  - `CountrySelect` inside `SideMenu` uses `onMouseEnter`/`onMouseLeave` hover handlers in [`side-menu/index.tsx`](file:///Users/aitsmac/brother-store/apps/storefront/src/modules/layout/components/side-menu/index.tsx) to expand the country picker, which is awkward for touch and keyboard-only users (and with India-only `D-01` scope, multi-country switching needs UX simplification).
- **Search Modal & Fallback Page:** The header search drawer (`search/index.tsx`) provides good modal keyboard behavior (`autoFocus`, Escape-to-close) and instant hit navigation (`"shirt"` -> `Medusa T-Shirt` in INR), complemented by an SSR `/[countryCode]/search` fallback page.
- **Footer:** Well-structured multi-column footer linked properly to real policy routes (`/shipping`, `/returns`, `/terms`, `/privacy`, `/contact`, `/search`), unlike older starter links. `MedusaCTA` renders two `18x18` external icon links (`medusajs.com`, `nextjs.org`) with zero accessible text (`link-name` Lighthouse fail).

### 4.2 Homepage & Merchandising (`page.tsx`, `Hero`, `FeaturedProducts`)
- Currently `Hero` renders a `75vh` (`~675px` desktop) gray (`#fafafa`) section containing `h1` `"Ecommerce Starter Template"`, `h2` `"Powered by Medusa and Next.js"`, and a `View on GitHub` link wrapping a `<Button>`.
- Because the local dev catalogue has `0` collections (`listCollections` returns empty), `FeaturedProducts` renders `null`. For a D2C skincare store with 5–20 SKUs, there is zero above-the-fold product showcase, brand narrative, skin-concern entry points, trust signals, or routine education.

### 4.3 Catalog Discovery (`/store` vs `/categories/*`)
- **Split Rendering Architecture:** `/store` renders `StoreTemplate` (`"use client"`, pure `InstantSearch`) while `/categories/*` and `/collections/*` render SSR `<PaginatedProducts>`.
- Because `/store` fetches hits purely client-side via `POST /store/search` with no initial SSR data (`initialUiState`/hydrated hits) and renders lazy `<Thumbnail>` images, Lighthouse/Performance trace recorded **LCP 5,401 ms (78.8% load delay)** and **CLS 0.67 desktop / 1.014 mobile** as the grid mounts and pushes the footer down.
- `StoreRefinements` (`Sort by`, `Color`, `Size`, `Category`, hidden `PriceRange` due to identical `₹1,000.00` prices, hidden `Labels` due to zero tags) expands inline without a collapsible drawer on viewports `< 1024px`. Combined with `aspect-[9/16]` product frames, users see filters first and products only at `y = 966px` on mobile and tablet.
- Visual proportion mismatch: `StoreHits` thumbnails omit `alt` (`alt=""`), request `quality={50}`, and force `aspect-[9/16]` portrait boxes around centered square starter product photography.

### 4.4 Product Detail Page (`/products/[handle]`)
- **Strengths to Preserve:** Server metadata + JSON-LD `ProductGroup` schema, variant-aware `VariantImageGallery` filtering images by `?v_id=` or variant links, sticky desktop info/actions rails, progressive `<form action="/cart/add">` no-JS add-to-cart fallback, related products rail, and sticky bottom `MobileActions` bar (`lg:hidden`).
- **Gaps Verified:**
  - `ProductTabs` accordion trigger `<AccordionPrimitive.Trigger>` wraps only the `32x32` `+`/`-` SVG icon rather than the full header row (`"Product Information"` / `"Shipping & Returns"`), failing Lighthouse `button-name` and blocking clicks on the label text itself.
  - Heading hierarchy jumps `<h1>` (`product.title`) to `<h3>` (`ProductTabs` / `ProductPreview`) skipping `<h2>`.
  - `OptionSelect` renders `peer sr-only` `1x1` radios; visual `<label>` selection updates URL `?v_id=`, but programmatic clicks without awaiting router update can collide on stale closures.
  - Image optimization: `ImageGallery` requests high width (`w=3840&q=75` observed on mobile PDP network trace), and related/store thumbnails trigger Next.js `quality="50"` warnings.
  - Skincare gap: `ProductTabs` hardcodes `Material`, `Country of origin`, `Type`, `Weight`, `Dimensions` instead of skincare formulation, active ingredients, full INCI, skin types/concerns, usage, precautions, net volume, and shelf-life/PAO.

### 4.5 Cart, Checkout, and Account Flows
- **Cart (`/cart`):** Empty cart state is clean, clear, and accessible (`0` console warnings). Active `Summary` (`cart/templates/summary.tsx`) wraps `<Button>` inside `<LocalizedClientLink>` (`<a><button>`). Item quantities cap cleanly via `Math.min(maxQtyFromInventory, 10)` in `cart/components/item/index.tsx`.
- **Checkout (`/checkout`):** Direct navigation without an active cart calls `notFound()` in [`checkout/page.tsx`](file:///Users/aitsmac/brother-store/apps/storefront/src/app/%5BcountryCode%5D/%28checkout%29/checkout/page.tsx), returning an HTTP `404` page instead of redirecting to `/cart` or showing an empty-checkout state. Active 4-step `CheckoutForm` (`Addresses`, `Shipping`, `Payment`, `Review`) uses URL `?step=` with `resolveCheckoutStep(stepParam, cart)` unit-tested in Phase 3/5.
- **Account (`/account`):** `@login` toggles cleanly between Sign in and Register; `@dashboard` offers Overview, Profile, Addresses, Orders, Order Details. Live inspection verified:
  - [`Input`](file:///Users/aitsmac/brother-store/apps/storefront/src/modules/common/components/input/index.tsx) renders `<label htmlFor={name}>` **without setting `id={name}`** on `<input>`, leaving all inputs across Login, Register, Profile, and Checkout Address forms **orphaned** in Chrome DevTools accessibility audits (`textbox "  "`).
  - Password visibility toggle `<button>` lacks `aria-label`.
  - **No Forgot Password / Password Reset** entry point exists on Login (`D-09`), `ProfilePassword` is an unimplemented stub (`console.info("Password update is not implemented")`), and `ProfileEmail` explicitly displays a read-only notice.

---

## 5. Retained Architectural Assets (Keep vs. Replace/Refine)

| Asset / Pattern | Decision | Rationale |
| --- | --- | --- |
| `middleware.ts` & `[countryCode]` layout routing | **Retain** | Solid India (`in`) default resolution, cookie handling, and region validation. Simplify UI exposure of multi-country selector once launch scope stays India-only. |
| `src/lib/data/*` SSR fetchers & cache tags | **Retain** | Clean separation between Next.js server actions/revalidation and `@medusajs/js-sdk` calls (`getRegion`, `listProducts`, `retrieveCart`, `listRegions`). |
| `en-IN` / `INR` (`₹`) formatting & `search-currency.ts` | **Retain** | Consistently formats `₹1,000.00` across SSR pages, InstantSearch hits, JSON-LD, and `.md` product routes. |
| `src/app/[countryCode]/products/[handle]` SEO, JSON-LD, `VariantImageGallery`, `MobileActions`, `/cart/add` | **Retain & Refine** | Retain core architecture; fix `ProductTabs` accordion a11y, heading levels, skincare metadata display, and responsive image sizing (`sizes`). |
| `resolveCheckoutStep`, `CheckoutForm` 4-step flow, `RegionStorePolicies` & policy routes | **Retain & Refine** | Fix no-cart `404` UX on `/checkout`, nested `<a><button>` in Cart Summary, and orphaned `<Input>` labels; configure real shipping/return/PSP copy in future phases. |
| `StoreTemplate` (`InstantSearch` + `/store/search`) | **Refine Heavily** | Retain backend Postgres search engine, but solve LCP/CLS (SSR initial hits or reserved grid skeleton height, eager above-the-fold priority images) and replace desktop-only sidebar stacking with a mobile/tablet filter drawer + skincare facets (`D-04`). |
| Starter Homepage, Hero, `MedusaCTA`, `PlaceholderNotice`, apparel tabs, unused PSP SDKs/UCP | **Replace / Remove (Gated)** | Replace branding/homepage/PDP apparel sections in Gate B/C/D; evaluate UCP/unused Stripe+Adyen SDK cleanup under `D-02`/`D-10` approvals. |
