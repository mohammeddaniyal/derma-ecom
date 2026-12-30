# Live Browser QA Audit (Gate A)

**Project:** Single-Brand D2C Skincare & Beauty E-Commerce Store (`brother-store` / `derma-ecom`)
**Branch:** `feature/phase-6-storefront-audit`
**Audit Date:** 2026-12-30
**Browser & Tooling:** Google Chrome (`Chrome/159.0.8154.113`) launched with `--remote-debugging-port=9222` on an isolated profile, inspected via `chrome-devtools` MCP (`pageId: 1`).
**Live Services Tested:** Medusa backend (`http://localhost:9000`, `/health -> 200`) and Next.js storefront dev server (`http://localhost:8000`, `/in -> 200`).

> **Environment Caveat:** Metrics below were collected against `next dev` (`npm run storefront:dev`) without production compilation minification, and under the non-destructive Phase 6 database rule: read-only interactions were tested live in Chrome, while database-mutating actions (`Add to cart`, checkout order placement, customer signup submission) were excluded from live execution.

---

## 1. Routes Audited & Evidence Inventory

| Route / Page | HTTP Status | Observed Title | Visual / Trace Checks | Screenshot Evidence |
| --- | --- | --- | --- | --- |
| `/` -> `/in` | `200` (redirected to `/in`) | `Medusa Next.js Starter Template` | Desktop Lighthouse, DOM/a11y snapshot, contrast, keyboard `Tab`, mobile viewport | [01-home-desktop.png](file:///Users/aitsmac/brother-store/docs/06-storefront-design/01-audit/screenshots/01-home-desktop.png), [02-home-mobile.png](file:///Users/aitsmac/brother-store/docs/06-storefront-design/01-audit/screenshots/02-home-mobile.png) |
| `/in/store` | `200` | `Store` | Desktop perf trace, Mobile Lighthouse, filter interaction, console/network, 5 viewports | [03-store-desktop.png](file:///Users/aitsmac/brother-store/docs/06-storefront-design/01-audit/screenshots/03-store-desktop.png), [04-store-mobile.png](file:///Users/aitsmac/brother-store/docs/06-storefront-design/01-audit/screenshots/04-store-mobile.png) |
| `/in/products/t-shirt` | `200` | `Medusa T-Shirt \| Medusa Store` | Desktop Lighthouse, variant `?v_id=` switch, accordion check, console/network, mobile viewport | [05-pdp-desktop.png](file:///Users/aitsmac/brother-store/docs/06-storefront-design/01-audit/screenshots/05-pdp-desktop.png), [06-pdp-mobile.png](file:///Users/aitsmac/brother-store/docs/06-storefront-design/01-audit/screenshots/06-pdp-mobile.png) |
| `/in/categories/shirts` | `200` | `Shirts \| Medusa Store` | DOM/a11y snapshot, console warnings | — |
| `/in/search?q=shirt` | `200` | `Search results for "shirt"` | DOM/a11y snapshot, console warnings | — |
| `/in/cart` (empty) | `200` | Checked live | Desktop visual check, console | [07-cart-empty-desktop.png](file:///Users/aitsmac/brother-store/docs/06-storefront-design/01-audit/screenshots/07-cart-empty-desktop.png) |
| `/in/account` (`Login` & `Register`) | `200` | Checked live | Login/Register toggle, form label/a11y check, desktop & mobile screenshots | [08-account-login-desktop.png](file:///Users/aitsmac/brother-store/docs/06-storefront-design/01-audit/screenshots/08-account-login-desktop.png), [09-account-login-mobile.png](file:///Users/aitsmac/brother-store/docs/06-storefront-design/01-audit/screenshots/09-account-login-mobile.png) |
| `/in/checkout` (no cart cookie) | **`404`** | `404` | Desktop screenshot, console `404` error | [10-checkout-nocart-404.png](file:///Users/aitsmac/brother-store/docs/06-storefront-design/01-audit/screenshots/10-checkout-nocart-404.png) |
| `/in/privacy`, `/in/shipping` | `200` | `Shipping information` (checked on `/in/shipping`) | Placeholder notice & region-policy fallback verified | — |
| `/robots.txt` | `200` | N/A | Direct `curl -sS` check after Lighthouse timeout | — |

---

## 2. Lighthouse & Core Web Vitals Findings

### A. Lighthouse Scores Observed

| Route & Preset | Accessibility | Best Practices | SEO | Agentic Browsing | Passed / Failed Audits | Failing Audit IDs |
| --- | --- | --- | --- | --- | --- | --- |
| **`/` (Home, Desktop)** | **96** | **100** | **83** | **67** | 47 passed / 4 failed | `link-name` (`MedusaCTA` 2 footer links), `agent-accessibility-tree`, `canonical` (`/` canonicalizes to `/in` while `hreflang="x-default"` points to `/`), `robots-txt` (timed out under concurrent dev load; direct `curl` returned valid `200`) |
| **`/in/store` (Mobile)** | **94** | **100** | **100** | **34** | 49 passed / 4 failed | `cumulative-layout-shift` (**1.014**), `heading-order` (`<h3>` skipping `<h2>`), `link-name`, `agent-accessibility-tree` |
| **`/in/products/t-shirt` (Desktop)** | **89** | **100** | **100** | **67** | 49 passed / 4 failed | `button-name` (2 unnamed Radix `<AccordionPrimitive.Trigger>` `32x32` buttons), `heading-order`, `link-name`, `agent-accessibility-tree` |

### B. `/in/store` Performance Trace (`performance_start_trace`, Desktop Reload)

- **Observed LCP:** **5,401 ms**
  - TTFB: **585 ms** (`10.8%`)
  - Resource load delay: **4,257 ms** (`78.8%`)
  - Resource load duration: **10 ms** (`0.2%`)
  - Element render delay: **549 ms** (`10.2%`)
- **LCPDiscovery Checks (3/3 Failed):**
  1. `fetchpriority=high`: **FAILED**
  2. `not lazy loaded` (`loading="lazy"` default on Next `<Image>`): **FAILED**
  3. `discoverable in initial document`: **FAILED** (hits mount purely client-side inside `<InstantSearch>` after `POST /store/search` completes).
- **Observed CLS (Desktop Trace):** **0.67** — `CLSCulprits` isolated a **0.6678** layout shift pushing `<footer>` downward between `3,758–4,758 ms` when InstantSearch mounted product cards into the previously empty container.

---

## 3. Responsive Viewport Testing Matrix

| Viewport | Route Tested | Horizontal Overflow (`scrollWidth > innerWidth`) | Verified Layout & Navigation Observations |
| --- | --- | --- | --- |
| **`375 × 812`** (Mobile Portrait) | `/`, `/in/store`, `/in/products/t-shirt`, `/in/account` | **None** (`scrollW: 375`) | Topbar shows `Menu`, logo, `Search`, `Cart (0)` (`Account` hidden). On `/in/store`, all filter sections stack above products placing first product top at **`y = 966px`**. On PDP, `MobileActions` sticky bottom CTA bar sits cleanly in viewport. |
| **`390 × 844`** (Mobile Modern) | `/in/store` | **None** (`innerWidth: 390, scrollWidth: 390`) | `Account` header link hidden (`accountVisible: false`), `Search` visible (`searchVisible: true`). Same vertical filter-stacking pattern from `tailwind.config.js` `small: "1024px"`. |
| **`768 × 1024`** (Tablet Portrait) | `/in/store` | **None** (`innerWidth: 768, scrollWidth: 768`) | **Key Tablet Defect:** Because `small` breakpoint starts at `1024px`, `768×1024` renders the single-column mobile filter stack (`firstProductTop: 966px`) and hides the top-bar `Account` link (verified in `768px` snapshot: `Menu`, `MEDUSA STORE`, `Search products`, `Cart (0)`). |
| **`1024 × 768`** (Small Desktop) | `/in/store` | **None** (`innerWidth: 1024, scrollWidth: 1024`) | `small:` breakpoint activates; top-bar `Account` link becomes visible (`accountVisible: true`). |
| **`1440 × 900`** (Desktop) | `/`, `/in/store`, PDP, `/in/cart`, `/in/account`, `/in/checkout` | **None** | Side-by-side filter sidebar + 3-column store grid; sticky PDP right column (`small:top-48` = `192px`); single empty hero band on Home (`collections = []`). |

---

## 4. Accessibility, DOM, Focus & Contrast Audit

### A. Landmarks, Semantics & Heading Structure
- **Invalid `<main>` Nesting (`/` & `(main)`):** `<main>` wraps `<header>` and `<footer>` (`mainNestedHeaderFooter: true`) because `app/layout.tsx` places `<main>{children}</main>` outside `(main)/layout.tsx` which contains `<Nav />` and `<Footer />`.
- **Nested Interactive Controls:**
  - Home Hero wraps `<button>View on GitHub</button>` inside `<a href="https://github.com/medusajs/dtc-starter">`.
  - Top bar `CartDropdown` wraps `<a href="/in/cart">Cart (0)</a>` inside `<PopoverButton>`.
  - Cart `Summary` (`cart/templates/summary.tsx`) wraps `<Button>Go to checkout</Button>` inside `<LocalizedClientLink>`.
- **Skipped Heading Levels:** `heading-order` fails across `/in/store`, `/in/products/t-shirt`, and `/in/account` because components jump directly from `<h1>` to `<h3>` (`ProductPreview`, `ProductTabs`, `AccountLayout` `"Got questions?"`) without an intervening `<h2>`.

### B. Form Labels, ARIA Names & Hidden Inputs
- **Orphaned Inputs Site-Wide (`/in/account`, Forms Using `Input`):** [`input/index.tsx`](file:///Users/aitsmac/brother-store/apps/storefront/src/modules/common/components/input/index.tsx) renders `<label htmlFor={name}>` **without assigning `id={name}`** to `<input>`. Accessibility tree on `/in/account` exposes unlabeled controls (`textbox "  "` for Email/Password/First name/Last name/Phone).
- **Unnamed Password Toggle (`/in/account`):** Password reveal/hide `<button>` in `Input` has no `aria-label` or visible text.
- **InstantSearch Accessibility Issue (`/in/store`):** Chrome logged `1` native `issue` (`inputsMissingIdOrName`) covering the 4 Category checkboxes (`Merch`, `Pants`, `Shirts`, `Sweatshirts`) and `Search products` input.
- **Hidden `Sort by` Radio Inputs (`/in/store` & `/in/categories/*`):** `FilterRadioGroup` applies `className="hidden peer"` (`display: none`) to `<input type="radio">`. Chrome accessibility snapshot confirms `"Relevance"`, `"Latest Arrivals"`, etc. expose **no radio role** and cannot be operated cleanly as native radios via keyboard/AT.
- **Unnamed Accordion Buttons (`/in/products/t-shirt`):** `ProductTabs` puts only the `+`/`-` SVG inside `<AccordionPrimitive.Trigger>` (`32×32px`), leaving `"Product Information"` and `"Shipping & Returns"` text outside `<button>` -> fails Lighthouse `button-name` and ignores clicks on the heading text.
- **Empty Image Alt Text (`/in/store`):** `StoreHits` omits `alt` on `<Thumbnail>`, causing all 4 store hit images to have `alt=""` (unlike `/in/categories/shirts`, which sets `alt="Medusa T-Shirt"`).
- **Unnamed Footer CTA Links (All `(main)` Pages):** `MedusaCTA` renders bare `<svg>` links to `medusajs.com` and `nextjs.org` (`18×18px`) without accessible text (`link-name` Lighthouse failure).
- **Variant Radio Direct-Click Failure (`OptionSelect`):** Direct DevTools click on `<input type="radio">` (`1×1px sr-only`) timed out because it is visually masked by its adjacent `<label data-testid="option-button">`.

### C. Keyboard Focus, Tap Targets & Color Contrast

| Check | Measured Observation | Result |
| --- | --- | --- |
| **Keyboard `Tab` Focus on `Menu`** | Tabbing to `"Menu"` button measured `outlineStyle: "solid"`, `outlineWidth: "2px"`, `outlineColor: "rgba(0, 0, 0, 0)"`, `boxShadow: "none"` (invisible focus ring). Tabbing next to `"MEDUSA STORE"` showed default `outlineColor: "rgb(0, 95, 204)"` (`1px auto`). | **Fail on `Menu` button** |
| **Undersized Tap Targets (< 48×48px)** | Close menu (`15×15px`), Search icon (`15×15px`), Footer text links (`42–126×16px`), `MedusaCTA` links (`18×18px`), PDP Accordion triggers (`32×32px`). | **Below WCAG/web.dev 48×48px guidance** |
| **Color Contrast (White `#fff` / `#fafafa` Hero)** | `--fg-base` `#18181b` / `rgb(0,0,0)`: **21:1**; `--fg-subtle` `#52525b`: **7.73:1** on white / **7.41:1** on `#fafafa`; `--fg-muted` `#71717a`: **4.83:1** on white. | **Pass WCAG AA** (tokens tested) |

---

## 5. Console Errors, Warnings & Network Activity

| Route | Console Output | Network Observations |
| --- | --- | --- |
| **`/in`** | Dev-only logs (`HMR`, React DevTools hint); `0` app errors |Clean `200` document & asset loads; `robots-txt` Lighthouse audit timed out concurrently (`curl /robots.txt -> 200`). |
| **`/in/store`** | `1` browser `issue` (`inputsMissingIdOrName`); `4` Next Image warnings (`quality="50"` not listed in `images.qualities` `[75]`); `1` Next Image LCP warning (`loading="eager"` recommended). | `POST http://localhost:9000/store/search -> 200` returned INR pricing (`min_price_inr: 1000`). Next image optimizer served thumbnails cleanly after search resolved. |
| **`/in/products/t-shirt`** | `3` Next Image `quality="50"` warnings on Related Products thumbnails. | Initial `tee-white-back.png?w=384` reported `ERR_ABORTED` before `?w=828` loaded `200`; mobile PDP `ImageGallery` requested oversized **`w=3840&q=75`** variant image (`sizes` missing responsive constraint). |
| **`/in/categories/shirts`** | Same `quality="50"` + LCP `loading="eager"` warnings as `/store`. | SSR product list rendered `₹1,000.00`. |
| **`/in/search?q=shirt`** | `3` `quality="50"` / `loading="eager"` warnings; `0` form issues. | Returned `"2 products found"` in INR. |
| **`/in/cart` (empty)** | **`0` console errors or warnings** | Clean `200`. |
| **`/in/checkout` (no cart)** | **Console error:** `Failed to load resource: the server responded with a status of 404 (Not Found)` | Document response `404` (`"Page not found"`). |

---

## 6. Interactive User Flows QA Matrix

| Interaction Tested Live | Actual Behaviour Observed | Status / Defect |
| --- | --- | --- |
| **Header `Menu` -> SideMenu drawer** | Opens translucent dark drawer cleanly with `Home`, `Store`, `Search`, `Account`, `Cart`, `Shipping to: India`. `CountrySelect` toggles on `onMouseEnter`/`onMouseLeave`. | **Works with UX defect** (hover-dependent country switcher + invisible `Menu` focus ring). |
| **Header Search drawer** | Clicking opens modal (`autoFocus` searchbox). Typing `"shirt"` queries `/store/search` -> `200` and lists `Medusa T-Shirt` linking to `/in/products/t-shirt`. | **Works** |
| **`/in/store` Category filter + `Clear all`** | Clicking `Shirts (1)` checkbox updates list to 1 product (`Medusa T-Shirt`) and shows `Applied filters` + `Clear all`; clicking `Clear all` restores all 4 items. | **Works** (missing input `id`/`name`, hidden `Sort by` radios). |
| **PDP Variant Selection (`?v_id=`)** | Clicking `<label data-testid="option-button">` `"White"` updates URL cleanly to `?v_id=variant_01MB0X54E7V40B83P1B807NJPM`. Clicking `Size` + `Color` labels synchronously in the same frame collides on closure; waiting between selections works. Direct click on `sr-only` `<input>` fails. | **Partial** (`sr-only` radio interception & synchronous rapid clicks). |
| **PDP `ProductTabs` Accordion** | Clicking `32×32` `+`/`-` button expands tab, clicking label text `"Product Information"` does not toggle; shows starter apparel metadata (`Material`, `Weight`, `Dimensions`, `Country of origin`). | **UX/a11y defect** |
| **Account `Join us` -> `Register` toggle** | Switches cleanly between Sign in and `"Become a Medusa Store Member"` form with links to `/in/privacy` and `/in/terms`; Sign in has no `"Forgot password?"` link. | **Works with feature & a11y gaps** |
| **Direct `/in/checkout` without cart** | Displays `"Page not found"` (`404`) with `"Go to frontpage"` link. | **Dead-end UX defect** |
| **DB-Mutating Flows (`Add to cart`, `Update qty`, `Checkout step submission`, `Signup submit`)** | **Excluded per Phase 6 DB-safety rule.** Covered only by source audit & Phase 5 regression suite (`store-commerce.spec.ts` passing `2/2` on `pp_system_default`). | **Not executed live** |

---

## 7. Reproducible Screenshot Gallery

All captures are stored under `docs/06-storefront-design/01-audit/screenshots/`:

1. Home Desktop (`1440×900`): [01-home-desktop.png](file:///Users/aitsmac/brother-store/docs/06-storefront-design/01-audit/screenshots/01-home-desktop.png)
2. Home Mobile (`375×812`): [02-home-mobile.png](file:///Users/aitsmac/brother-store/docs/06-storefront-design/01-audit/screenshots/02-home-mobile.png)
3. Store Desktop (`1440×900`): [03-store-desktop.png](file:///Users/aitsmac/brother-store/docs/06-storefront-design/01-audit/screenshots/03-store-desktop.png)
4. Store Mobile (`375×812`): [04-store-mobile.png](file:///Users/aitsmac/brother-store/docs/06-storefront-design/01-audit/screenshots/04-store-mobile.png)
5. Product Detail Desktop (`1440×900`): [05-pdp-desktop.png](file:///Users/aitsmac/brother-store/docs/06-storefront-design/01-audit/screenshots/05-pdp-desktop.png)
6. Product Detail Mobile (`375×812`): [06-pdp-mobile.png](file:///Users/aitsmac/brother-store/docs/06-storefront-design/01-audit/screenshots/06-pdp-mobile.png)
7. Empty Cart Desktop (`1440×900`): [07-cart-empty-desktop.png](file:///Users/aitsmac/brother-store/docs/06-storefront-design/01-audit/screenshots/07-cart-empty-desktop.png)
8. Account Login Desktop (`1440×900`): [08-account-login-desktop.png](file:///Users/aitsmac/brother-store/docs/06-storefront-design/01-audit/screenshots/08-account-login-desktop.png)
9. Account Login Mobile (`375×812`): [09-account-login-mobile.png](file:///Users/aitsmac/brother-store/docs/06-storefront-design/01-audit/screenshots/09-account-login-mobile.png)
10. Direct `/in/checkout` Without Cart `404` (`1440×900`): [10-checkout-nocart-404.png](file:///Users/aitsmac/brother-store/docs/06-storefront-design/01-audit/screenshots/10-checkout-nocart-404.png)
