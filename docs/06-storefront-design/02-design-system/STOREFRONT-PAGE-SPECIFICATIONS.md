# Storefront Page Specifications (Gate B)

**Project:** Single-Brand D2C Skincare & Beauty E-Commerce Store (`brother-store` / `derma-ecom`)
**Branch:** `feature/phase-6-gate-b-design-specs`
**Phase:** Gate B — Page-by-Page Wireframe, Layout & Data Mapping Specifications
**Market Scope (`D-01`):** India (`in`) / `INR` (`₹`)
**Status:** Specification Only — No code, routes, or database records modified.

> **Placeholder Convention:** Bracketed text (`[Brand Name]`, `[Hero Headline]`, `[Active Ingredient %]`, `[Threshold]`) marks owner-supplied content gated by `D-04`, `D-05`, `D-08`, and `D-11`. Zero copy, SKUs, claims, or reviews are fabricated.

---

## 1. Global Application Shell & Semantic Landmarks

**Files Mapped:** [`app/layout.tsx`](file:///Users/aitsmac/brother-store/apps/storefront/src/app/layout.tsx), [`(main)/layout.tsx`](file:///Users/aitsmac/brother-store/apps/storefront/src/app/%5BcountryCode%5D/%28main%29/layout.tsx), [`nav/index.tsx`](file:///Users/aitsmac/brother-store/apps/storefront/src/modules/layout/templates/nav/index.tsx), [`side-menu/index.tsx`](file:///Users/aitsmac/brother-store/apps/storefront/src/modules/layout/components/side-menu/index.tsx), [`footer/index.tsx`](file:///Users/aitsmac/brother-store/apps/storefront/src/modules/layout/templates/footer/index.tsx)

**Critical Structural Fix (`ISS-008`):** Remove `<main>` from root `app/layout.tsx` and place `<main id="main-content">` strictly inside route-group layouts *between* `<Nav />` (`<header>`) and `<Footer />` (`<footer>`), plus a visually hidden skip link (`Skip to main content`) as the first tab stop.

### A. Announcement Bar *(Optional — Conditional on `D-05` / `D-08`)*
- Height `36px`, `#161615` bg, `#E6E5E1` `12px` text, single calm line (e.g., `[Free shipping rule once D-05 configured]`). **Hidden completely** until owner supplies real policy copy. No flashing marquee or countdown timers.

### B. Sticky Header (`Nav`, `64px` Desktop / `56px` Mobile)
```text
Desktop (>=1024px):
[ [Brand Logo/Wordmark] ]   [ Shop  |  Categories  |  [Skin Concerns*] ]   [ Search  Account  Bag (0) ]

Mobile/Tablet (<1024px):
[ ≡ Menu ]                  [ [Brand Wordmark] ]                           [ Search  Bag (0) ]
```
- `*Skin Concerns` nav item renders only when concern `ProductTag` entries exist (`D-04`).
- `Menu` drawer (`SideMenu`): Full-height accessible drawer with `Home`, `Shop all`, `Categories` (dynamic from `listCategories`), **`Account`**, `Bag`, and static India region indicator (`"Shipping across India · INR"`) replacing hover-dependent `CountrySelect` (`ISS-015`) while `D-01` stays domestic-only.
- **Keep header icons `44×44px` tap targets** (`ISS-017`). `CartDropdown` separates trigger button from `/in/cart` navigation link (`ISS-008`).

### C. Global Footer (`#161615` Dark Grounded Footer)
- Padding: `py-12 md:py-16` (tightened from starter `py-40`).
- 4-column desktop grid (`2`-col tablet, `1`-col stacked mobile):
  1. **Brand Column:** `[Brand Logo/Wordmark]` + 1–2 line honest positioning slot (`[Short brand descriptor]`).
  2. **Shop:** `All products` (`/in/store`) + top-level Categories (`listCategories`) + Collections (if non-empty).
  3. **Customer Support:** `Shipping information` (`/in/shipping`), `Return policy` (`/in/returns`), `Terms of service` (`/in/terms`), `Privacy policy` (`/in/privacy`), `Contact` (`/in/contact`), `Search` (`/in/search`).
  4. **Contact & Legal (`D-11`):** `[Support Email]`, `[Support Hours]`, `[Registered Entity & Address]`.
- Bottom bar: `© 2026 [Brand Name]. All rights reserved.` + India/INR cue. Remove `MedusaCTA` unnamed external SVG links (`ISS-001`, `ISS-012`) and starter GitHub/Documentation links.

---

## 2. Homepage (`/` -> `/in`)

**File Mapped:** [`app/[countryCode]/(main)/page.tsx`](file:///Users/aitsmac/brother-store/apps/storefront/src/app/%5BcountryCode%5D/%28main%29/page.tsx)
**Data Sources:** `getRegion(countryCode)`, `listCollections`, `listProducts` (fallback when `collections = []`!), `listCategories`, optional `ProductTag` list.
**SEO Fix (`ISS-013`):** Align `/` canonical and `hreflang="x-default"` cleanly so root `/` redirects consistently to `/in` without self-contradictory canonical tags.

### Section Sequence (Top-to-Bottom)

| # | Section | Visibility Condition | Layout & Component Reuse |
| --- | --- | --- | --- |
| **1** | **Hero Banner** | Always | `bg-surface` (`#F7F7F5`), clean 2-col desktop split (`text left / photo right`, `min-h-[480px] lg:min-h-[560px]`) or single framed editorial photo. `<h1>` (`display-hero`), 1-line subtitle, primary styled `<Link>` (`Shop all products` -> `/in/store`), secondary text link (`Browse categories`). Zero `<a><button>` nesting (`ISS-008`). |
| **2** | **Featured Products** | Always *(falls back to `listProducts({ limit: 4..8 })` if `collections.length === 0`!)* | `<h2>` (`Featured products` or collection title) + `View all` link. 2-col mobile / 3-col tablet / 4-col desktop grid using unified `ProductCard` (`1:1`). **Eliminates empty homepage below Hero (`ISS-001`).** |
| **3** | **Shop by Category** | When `categories.length > 0` | `<h2>` (`Shop by category`). Clean `1:1` horizontal-scroll row on mobile / `4`-col grid on desktop linking directly to `/in/categories/[handle]`. |
| **4** | **Shop by Skin Type / Concern** | **Hidden until `D-04` tags exist** | Clean pill/tile grid mapping to `/in/store` filtered by `labels` (`ProductTag`). |
| **5** | **Formulation Standards / Brand Ethos** | **Owner-supplied (`D-11`)** | 3–4 calm hairline-separated cards (`[Pillar 1]`–`[Pillar 4]`, e.g., transparency, simplicity, value — never invented efficacy stats!). |
| **6** | **Closing Help / Support Strip** | Always | Subtle `#F7F7F5` strip linking to `/in/shipping`, `/in/returns`, and `/in/contact`. |

*(Intentionally omitted until real verified data exists: customer reviews/star ratings, before/after galleries, promo popups, app download banners, loyalty sections.)*

---

## 3. Catalog Listing (`/in/store`, `/in/categories/[...category]`, `/in/collections/[handle]`, `/in/search`)

**Files Mapped:** `store/templates/index.tsx`, `store-refinements/*`, `store-hits/*`, `categories/templates/index.tsx`, `collections/templates/index.tsx`, `search/page.tsx`
**Data Sources:** Postgres search (`POST /store/search` via `@medusajs/instantsearch-adapter`) for `/store`; SSR `listProducts` for `/categories/*`, `/collections/*`, `/search`.

### Layout Structure
- **Page Header:** Breadcrumb (categories only) + `<h1>` (`All products` / `[Category Name]` / `[Collection Title]` / `Search results for "[q]"`) + concise 1-line description (if populated) + result count (`tabular-nums`, `aria-live="polite"`).
- **Mobile & Tablet Toolbar (`< 1024px`, fixes `ISS-004`):** Single sticky-capable horizontal bar (`Filter [count]` drawer trigger + `Sort by` native `<select>` or accessible menu button). First row of product cards starts comfortably inside the first viewport (`y < 320px`).
- **Desktop Layout (`>= 1024px`):** `240px` sticky left filter rail (`top-24`) + fluid main grid (`grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-x-5 gap-y-8`).
- **Filter Rail Groups (Dynamically Shown Only When Facets Have Options):**
  1. `Sort by` (accessible `sr-only` radios or `<select>` — fixes `ISS-005`).
  2. `Active filters` chip bar + `Clear all` button.
  3. `Category` checkboxes with explicit `id`/`name` (`ISS-012`).
  4. `Skin Type` / `Skin Concern` (`ProductTag` / `labels` facet — auto-activates once `D-04` tags exist!).
  5. `Size / Variant` (`option_values` — hidden when `< 2` values or apparel-irrelevant).
  6. `Price range` (slider — auto-hidden when min === max, e.g., starter `₹1,000`).
  7. `On sale` toggle (hidden when zero discounted items).
- **CLS Prevention (`ISS-003`):** Reserve matching skeleton card aspect ratio (`aspect-square` + 3 fixed-height text lines) during client load, and consider SSR initial search state in Gate C so first paint renders products immediately with `priority` on the first 2–4 visible cards.
- **Category Canonical Fix (`ISS-013`):** Construct full URL `${origin}/${countryCode}/categories/${params.category.join("/")}` matching PDP canonical helper.
- **Collection Metadata Fix (`ISS-018`):** Replace hardcoded `"Medusa Store"` with `STORE_NAME`.

---

## 4. Product Detail Page (`/in/products/[handle]`)

**Files Mapped:** `products/[handle]/page.tsx`, `products/templates/index.tsx`, `product-info/index.tsx`, `product-actions/index.tsx`, `mobile-actions.tsx`, `product-tabs/*`, `image-gallery/*`, `related-products/index.tsx`
**Retained Assets:** ISR (`force-static`, `revalidate: 60`), JSON-LD `ProductGroup`, OpenGraph product tags, `.md` alternate route, `VariantImageGallery`, progressive `<form action="/cart/add">` fallback, `MobileActions` bar.

### Desktop Layout (`>= 1024px`) — Clean 2-Column Split
*(Replaces starter's squeezed 3-column `300px / center / 300px` layout.)*

```text
Breadcrumb: Home / [Category] / [Product Title]

[ Left ~58%: VariantImageGallery ]          [ Right ~42% sticky top-24: Buy Box ]
  - Large 1:1 primary image (priority)        - [Eyebrow: Category / Optional Brand Tag]
  - Thumbnail strip / 2-up secondary shots    - <h1> [Product Title]
  - (Packshot, texture, back-of-pack label)   - Short subtitle (if populated)
                                              - Key Active Callout Slot (product.metadata.key_actives)*
                                              - Skin Suitability Chips Slot (metadata/tags)*
                                              - Price (INR tabular-nums) + optional Compare-at + [Tax Note Slot D-08]
                                              - Optional Unit Price (₹/ml or ₹/g if net_qty known)*
                                              - Variant Selector (if >1 variant: Size/Pack buttons)
                                              - Stock status indicator (In stock / Low stock / Out of stock)
                                              - Qty stepper (1..min(stock,10)) + Primary CTA: Add to bag (h-12)
                                              - Compact Delivery & Return Summary (from RegionStorePolicies)
                                              - Full-Row Accessible Accordions (<h2>/<h3> sequential!)

[ Below fold: Full-Width Related Products ("You may also like" — 4-col grid) ]
```

### Skincare PDP Accordion Architecture (Conditional Slots — `D-04` Aligned)
Replace hardcoded apparel specs (`Material`, `Weight`, `Dimensions`, `Country of origin` — `ISS-001`) with **conditional metadata-driven panels** (a panel renders *only* when data exists, avoiding empty `"-"` placeholders!):
1. **Key Ingredients & Actives** (`product.metadata.key_actives`, structured list when populated)
2. **Full Ingredients List (INCI)** (`product.metadata.ingredients_inci`, readable `14px` body copy)
3. **How to Use** (`product.metadata.usage_instructions`, AM/PM step + frequency)
4. **Warnings & Precautions** (`product.metadata.warnings`, patch test / external-use caveats)
5. **Product Details** (`net_quantity`, `shelf_life` / `pao_months`, `origin_country`, legal manufacturer slot once supplied)
6. **Shipping & Returns** (reads real `RegionStorePolicies` instead of hardcoded apparel `"Simple exchanges"` copy!)

*Note:* During transitional dev while apparel starter products remain seeded, fall back neutrally to showing populated core attributes (`description`, `origin_country`, `weight`) — never invent fake skincare metadata on starter items.

### Mobile Layout (`< 1024px`)
- Full-bleed swipeable/horizontal `1:1` image gallery with pagination indicator (`1 / N`), followed immediately by compact title, price, variant buttons, primary `Add to bag` button, and full-row accordions.
- Sticky bottom **`MobileActions`** bar (`z-40`, `safe-area-inset-bottom` padding) displays truncated title, live selected variant price, and `Add to bag` button **only after** the main inline CTA scrolls out of view (preventing duplicate visible buttons on initial screen!).

---

## 5. Cart Page (`/in/cart`)

**Files Mapped:** `cart/templates/index.tsx`, `items.tsx`, `summary.tsx`, `components/item/index.tsx`, `empty-cart-message/index.tsx`, `free-shipping-price-nudge/index.tsx`

- **Header:** `<h1>` `"Your bag"` + item count (`tabular-nums`).
- **Two-Column Desktop (`1fr / 380px` sticky summary, `gap-12 lg:gap-16`):**
  - Left: Optional guest `SignInPrompt` (compact neutral card) -> Line items table/stack (`1:1` `88×88px` thumbnail, title link, variant label, accessible quantity stepper/select `1..min(stock,10)`, remove button `aria-label="Remove [Title]"`, unit price & line total).
  - Right (`bg-surface border border-line rounded-lg p-6`): Inline `FreeShippingPriceNudge` (when `D-05` threshold rule configured) -> `DiscountCode` accordion -> `CartTotals` (Subtotal, Discount, Shipping `"Calculated at checkout"` or rule, Tax line strictly matching `D-08`, Total) -> Direct styled `<LocalizedClientLink>` CTA (`Proceed to checkout`, `h-12`, fixing `<a><button>` `ISS-008`) -> Secondary link (`Continue shopping` -> `/in/store`).
- **Empty Cart:** Clean bag icon, `<h2>` `"Your bag is empty"`, 1-line text, primary CTA `Browse products` -> `/in/store`.

---

## 6. Checkout (`/in/checkout`)

**Files Mapped:** `(checkout)/layout.tsx`, `checkout/page.tsx`, `checkout-form/index.tsx`, `checkout-summary/index.tsx`, `components/{addresses,shipping,payment,review}`

- **Distraction-Free Shell:** Keep minimalist `(checkout)` header (`Back to bag` + `[Brand Wordmark]` + India/security cue). Fix `Medusa Store` string (`ISS-001`) and remove `MedusaCTA` (`ISS-012`).
- **Step Accordion (`resolveCheckoutStep` reused verbatim):**
  1. **Contact & Shipping Address:** Email (guest or prefilled), Name, Phone (`+91` label), Address Line 1, Landmark / Address Line 2, City, State, 6-digit PIN Code, Country (`India` read-only default under `D-01`). Billing address toggle (`Same as shipping address`).
  2. **Delivery Method:** Radio cards showing option name, SLA note (`D-05` when configured), and calculated INR rate (`Free` when `₹0`).
  3. **Payment (`D-02` Boundary):** Renders Medusa's active `availablePaymentMethods` inside accessible radio cards. Zero simulated online PSP forms. Slot ready for Razorpay/Cashfree/COD modules once `D-02` approved.
  4. **Review & Place Order:** Compact summary check, policy consent line (`/in/terms`, `/in/privacy`, `/in/returns`), tax breakdown matching `D-08`, full-width `Place order` button (`h-12`).
- **Right Summary (`380px` sticky desktop / collapsible accordion at top on mobile!):** Collapsible `"Order summary · ₹X,XXX.00"` disclosure on `< 1024px` keeps the Address form visible immediately above the fold on mobile.
- **No-Cart Observation (`ISS-007`, Qualification #3):** Keep existing `notFound()` behavior flagged as an **observation** pending live valid-cart verification and owner preference on redirect vs. recovery UI.

---

## 7. Account, Order & Policy Pages

### A. Account Login & Register (`/in/account` `@login`)
- Centered card (`max-w-[440px]`), `bg-canvas` with `border-line rounded-lg p-6 sm:p-8`.
- `Sign in` / `Create account` toggle; every input uses fixed `<Input>` with `id={id ?? name}` and labeled password eye toggle (`ISS-002`).
- Guest checkout reassurance note beneath submit button.
- Reserved `"Forgot password?"` link slot directly above/below password input (*activates only when `D-06` email + `D-09` approved*).

### B. Authenticated Dashboard (`/in/account` `@dashboard`)
- Left vertical rail (`220px`) on `>= 1024px`; horizontal scrollable tabs or compact dropdown menu on `< 1024px`.
- **Overview:** Welcome + profile completion metric + saved address count + recent orders (max 5).
- **Orders & Order Detail (`/in/account/orders`, `/orders/details/[id]`):** Sequential heading levels (`h1` -> `h2`), status badges (`success`/`info`/`warning` tokens), guarded payment timestamp (`ISS-019` — never print `"Invalid Date"`), shipment tracking link slot (`D-05`), link to return policy & contact.
- **Addresses:** Responsive 2-col card grid + Add/Edit modal using fixed accessible inputs (`ISS-002`).
- **Profile:** Editable Name, Phone, Default Billing Address; read-only `ProfileEmail` with honest explanation (`D-09`); hide stub `ProfilePassword` no-op form (`ISS-002`) until real password change is authorized under `D-09`.

### C. Order Confirmed (`/in/order/[id]/confirmed`) & Policy/Support Pages
- **Order Confirmed:** Clear confirmation icon + `#display_id`, email note *(adjust copy once `D-06` live emails are active so it doesn't falsely claim email delivery in dev!)*, items, shipping/payment summary, `Continue shopping` CTA.
- **Policy Pages (`/shipping`, `/returns`, `/terms`, `/privacy`, `/contact`):** Centered editorial reading width (`max-w-[720px]`), crisp `h1`/`h2`/`p`/`dl` spacing, `16px` line height `1.65`. `RegionStorePolicies` renders dynamic values on `/shipping` & `/returns` or honest unavailable notice. Remove `<PlaceholderNotice />` strictly after owner supplies approved legal copy (`D-08` / `D-11`).
- **404 / Not Found:** Clean neutral message, recovery links to `Home` (`/in`) and `All products` (`/in/store`).
