# UX Journeys & Customer Flows (Gate B)

**Project:** Single-Brand D2C Skincare & Beauty E-Commerce Store (`brother-store` / `derma-ecom`)
**Branch:** `feature/phase-6-gate-b-design-specs`
**Phase:** Gate B — UX Planning, Design Direction, Design System & Storefront Specifications
**Market Scope (`D-01` Approved):** Domestic India (`IN`) / `INR` (`₹`, `en-IN` grouping)
**Status:** Specification Only — No application code, CSS, dependencies, or database records modified.

> **Content & Invention Boundary:** No brand name, product SKUs, active ingredient percentages, clinical claims, pricing tiers, shipping SLAs, or customer reviews are invented here. Structural placeholders use bracketed tokens (`[Brand Name]`, `[Product Title]`, `[Net Qty]`, `[Policy Window]`) pending `D-04`, `D-05`, `D-08`, and `D-11`.

---

## 1. Customer Archetypes & Core Jobs-to-be-Done

Aligned with [`BUSINESS-REQUIREMENTS.md`](file:///Users/aitsmac/brother-store/docs/04-business-architecture/BUSINESS-REQUIREMENTS.md), the storefront serves **adult men and women** buying affordable everyday skincare (initial launch: ~5–20 SKUs):

| Archetype | Entry Point | Primary Goal | Key Trust Needs |
| --- | --- | --- | --- |
| **First-Time Concern-Led Visitor** | Social/search -> `/` or `/in/categories/*` | Find suitable everyday product for a skin type or concern without decoding jargon | Clear category/skin-type navigation, readable formulation info, honest claims, transparent MRP/tax policy (`D-08`) |
| **Ingredient-Aware Comparer** | Search -> `/in/products/[handle]` | Verify compatibility, usage steps, precautions, pack size, and value per unit (`₹/ml` or `₹/g` when applicable) | Structured active summary + full INCI accordion, AM/PM directions, warnings, net quantity, shelf life |
| **Fast Mobile Guest Buyer** | Direct link -> PDP -> Cart -> Checkout | Complete purchase quickly on phone without forced account signup | Sticky mobile Add-to-Cart, simple cart edits, guest checkout, local India payment clarity (`D-02` pending), shipping fee transparency (`D-05`) |
| **Repeat Account Customer** | `/` or `/in/account` | Reorder staples every 30–90 days, inspect past orders, manage saved Indian addresses | Working email/password login, self-service password reset (`D-06`/`D-09`), clean order history & fulfillment/payment statuses |

---

## 2. High-Level Storefront Journey Architecture

```mermaid
flowchart LR
  Entry["Entry: /, Search, Social Link"] --> Middleware["middleware.ts -> /in (INR)"]
  Middleware --> Home["Homepage (/in)"]
  Middleware --> Browse["Catalog (/in/store & /in/categories/*)"]
  Middleware --> SearchModal["Search Drawer / /in/search"]

  Home --> Browse
  Home --> PDP["Product Detail (/in/products/[handle])"]
  Browse --> PDP
  SearchModal --> PDP

  PDP --> AddCart["Add to Cart (JS Action or /cart/add fallback)"]
  AddCart --> Cart["Cart (/in/cart) + Cart Drawer"]
  Cart --> Checkout["Checkout (/in/checkout?step=...)"]

  Checkout --> Addr["1. Address & Email"]
  Addr --> Ship["2. Delivery Option"]
  Ship --> Pay["3. Payment Session (D-02 Boundary)"]
  Pay --> Rev["4. Review & Place Order"]
  Rev --> Confirm["Order Confirmed (/in/order/[id]/confirmed)"]

  Confirm --> Account["Optional Account / Order History (/in/account)"]
```

---

## 3. Detailed Core User Flows

### Flow 1 — First-Time Landing & Orientation (`/` -> `/in`)

- **Goal:** Establish brand credibility within 3 seconds, communicate everyday skincare focus, and move shoppers into a product category, concern path, or featured item immediately.
- **Step Flow:**
  1. Middleware resolves country prefix (`in`) and `INR` pricing silently (no distracting region switcher needed for India-only launch; see `ISS-015`).
  2. Shopper sees compact announcement strip (only if real shipping/policy message exists under `D-05`/`D-08` — hidden when unconfigured, zero fake promo timers).
  3. Clean Hero frames one concise positioning headline (`[Headline]`), single short sub-line, and primary CTA (`Shop all products` -> `/in/store`) + secondary link (`Explore by category`).
  4. Immediately below Hero (zero empty void unlike Gate A `ISS-001` starter state): **Featured Products** (falls back to latest active products via `listProducts` when `collections = []` so homepage is never blank!) -> **Browse by Category** (`ProductCategory`) -> **Browse by Skin Type / Concern** (conditionally rendered only when `ProductTag` entries exist under `D-04`) -> **Formulation Standards / Brand Philosophy** (3–4 short neutral pillars provided by owner under `D-11`) -> **Footer** with categories, policies, contact, and legal entity placeholder slot.
- **Exit Criteria:** Click any product card -> PDP; click category/concern -> `/in/categories/[handle]` or `/in/store` pre-filtered.

### Flow 2 — Concern-, Category- & Search-Led Discovery

- **Path A — `/in/store` (All Products + InstantSearch):**
  1. Shopper opens `/in/store` directly on mobile/tablet (`375px` / `768px`) or desktop (`1024px+`).
  2. **Mobile & Tablet UX Fix (`ISS-004`):** Filters collapse into a single compact toolbar (`Filter` drawer button + `Sort by` accessible control) keeping the first row of product cards visible **above the fold** rather than buried at `y = 966px`.
  3. **Desktop UX:** Compact sticky left filter rail (`240px`) alongside a clean `3` (`lg`) or `4` (`xl`) column grid.
  4. Active filter chips display immediately above the grid with `Clear all`.
  5. Taxonomies strictly reflect real Medusa data: `Category`, `ProductTag` groups (skin type / concern once `D-04` is populated), `Price Range` (hidden cleanly if `< 2` distinct price points), `Variant Option` (e.g., `Size` once populated; hidden if irrelevant), `On Sale` (hidden if no price list discounts active).
- **Path B — `/in/categories/[...category]` & `/in/collections/[handle]`:**
  - Server-rendered (`PaginatedProducts`) for SEO and immediate first paint; shares identical card anatomy, accessible sort control (`ISS-005`), and canonical URL format (`/${countryCode}/categories/...` fixing `ISS-013`).
- **Path C — Global Search Drawer & `/in/search?q=...`:**
  - Clicking header Search opens modal drawer with auto-focused labeled input, debounced live Postgres search (`POST /store/search`, `250ms`), clear `loading` / `no-results` / `error` / `results` states, and `View all results` link to SSR `/in/search?q={query}` for full-page comparison or non-JS browsing.

### Flow 3 — Product Evaluation & Variant Selection (PDP)

```mermaid
flowchart TD
  OpenPDP["Open /in/products/[handle]"] --> ReadGallery["Scan Packshot / Texture / Label Images"]
  ReadGallery --> ReadCore["Title, Subtitle/Benefit Line, INR Price (+ Tax Note once D-08 confirmed)"]
  ReadCore --> HasMultiVar{More than 1 variant?}
  HasMultiVar -- Yes --> SelectVar["Select Size / Pack Variant (Button Group, syncs ?v_id=)"]
  HasMultiVar -- No --> CheckStock["Check Stock State"]
  SelectVar --> CheckStock
  CheckStock -- In Stock --> ATC["Primary CTA: Add to Cart (or Sticky Mobile Bar)"]
  CheckStock -- Out of Stock --> OOS["Disabled Button: Out of Stock"]
  ReadCore --> ExpandTabs["Open Full-Row Accordions: Key Actives & INCI, How to Use, Warnings, Shipping & Returns"]
  ATC --> Feedback["Inline Loading -> Updated Cart Count + Cart Feedback Drawer/Banner"]
```

- **Key Skincare Layout Principle:** On desktop, pair a clean 2-column split (gallery left ~`55–60%`, sticky buy box right ~`40–45%`) so title, key active callout slot (`product.metadata.key_actives`, hidden when absent), price, variant selector, Add to Cart, and shipping summary sit together above the fold — replacing the starter's cramped 3-column squeeze (`300px` / gallery / `300px`).
- **Unit Price Transparency (Inspired by Dermatouch):** When variant metadata provides numeric net quantity (`ml` / `g`) and `INR` price, display optional calculated unit price (e.g., `₹[X] / 100 ml` or `₹[X] / g`) inside variant selector or beneath price — strictly derived from actual SKU data, never hardcoded.
- **Progressive Enhancement Retained:** Existing `<form action="/cart/add">` fallback continues working when JS is disabled or fails to hydrate.

### Flow 4 — Cart Management & Free-Shipping Progress (`/in/cart` & Mini-Cart)

1. **Header Cart Dropdown (`CartDropdown`) / Feedback:** Hovering or clicking opens compact summary showing items, INR subtotal, quick link to `/in/cart`, and primary CTA to checkout. *Keyboard/a11y fix (`ISS-008`):* separate popover trigger button from `/in/cart` link so interactive elements are never nested.
2. **Full Cart (`/in/cart`):**
   - Optional guest `SignInPrompt` (dismissible, non-blocking).
   - Line items with square packshot thumbnail (`1:1`), product title (linked to PDP), variant label, inventory-bounded quantity selector (`1..min(stock, 10)`), remove button with clear confirmation/loading state, line total & unit price (`en-IN` `₹`).
   - Inline `FreeShippingPriceNudge` **reused verbatim** when `item_total` conditional shipping price rule exists (`D-05`); renders nothing cleanly when no rule is configured.
   - `DiscountCode` input + apply/remove feedback.
   - `Summary` column with subtotal, shipping note (`Calculated at checkout` or confirmed rule), tax note (strictly conditional on `D-08` decision — never falsely claiming GST-inclusive or exclusive), total, and clean styled `<Link>` CTA (`Proceed to checkout` -> `/in/checkout?step=...`).
3. **Empty Cart State:** Clean icon, message (`"Your bag is empty"`), and primary CTA (`Browse products` -> `/in/store`).

### Flow 5 — Single-Page Multi-Step Checkout (`/in/checkout`)

```mermaid
stateDiagram-v2
  [*] --> GuardCheck: Visit /in/checkout
  GuardCheck --> Observed404: No cart cookie (Gate A observation ISS-007)
  GuardCheck --> Address: Valid cart, missing address/email
  GuardCheck --> Delivery: Address & email present, no shipping method
  GuardCheck --> Payment: Shipping method present
  Address --> Delivery: Save Address + Email
  Delivery --> Payment: Select Shipping Method
  Payment --> Review: Initiate Payment Session
  Review --> OrderConfirmed: Place Order (Success)
  Review --> Payment: Payment Error / Cancel
```

> **Gate A Qualification #3 Applied (`ISS-007`):** Direct navigation to `/in/checkout` without a cart cookie currently triggers `notFound()` (HTTP `404`). This is kept as an **observation pending live valid-cart checkout verification** (in an isolated test session). Do not alter `checkout/page.tsx` redirect logic until valid-cart checkout behavior is confirmed and owner approves UX preference (redirect to `/in/cart` vs. dedicated empty-checkout recovery card).

- **Architecture Preserved:** Existing 4-step accordion (`Addresses` -> `Delivery` -> `Payment` -> `Review`) using `resolveCheckoutStep(stepParam, cart)` and minimalist `(checkout)` layout header (`Back to cart` + `[Brand Name]` + distraction-free footer without external marketing links).
- **Provider-Independent Payment Step (`D-02` Deferred):**
  - Checkout UI renders whatever payment providers Medusa returns (`availablePaymentMethods`), mapping labels/icons through `getPaymentInfo(providerId)`.
  - Zero fake UPI/card mock forms are rendered; Razorpay/Cashfree/COD panels plug cleanly into `PaymentContainer` / `PaymentButton` once `D-02` is approved.
- **India Address Ergonomics:** Order fields logically for Indian deliveries (Full Name, Phone `+91` hint, Email, Street/House/Landmark, City, State dropdown/input, 6-digit PIN code, Country defaulted to `India` read-only under `D-01`).

### Flow 6 — Customer Authentication & Post-Purchase Account (`/in/account`)

- **Unauthenticated (`@login`):**
  - Clean toggle between `Sign in` and `Create account`, with explicit `id`↔`htmlFor` labeling (`ISS-002`) and labeled password visibility toggle.
  - **Guest reassurance note:** Sign-in is never mandatory to buy.
  - **Password Reset Slot (`D-06` + `D-09` gated):** Design reserves `"Forgot password?"` link directly beneath the password field -> `/in/account/forgot-password` -> `/in/account/reset-password`, clearly marked *blocked pending `D-06` email provider + `D-09` sign-off*.
- **Authenticated (`@dashboard`):**
  - Overview (`Hello [Name]`, profile completion, saved address count, recent 5 orders).
  - Orders list & Order Detail (`/in/account/orders/details/[id]`): order number, date, fulfillment status, payment status (guarded timestamp — `ISS-019`), items, shipping address, totals, and link to return/contact policy.
  - Addresses: add/edit/delete saved India shipping addresses + set default billing.
  - Profile: edit Name, Phone, Billing Address; `ProfileEmail` explicitly explains support-assisted email change (`D-09`); `ProfilePassword` hidden or replaced cleanly until real password-update flow is built (`D-09` — never expose a no-op stub form).
- **Email Verification (`/in/verify-account`):** Existing route reused as-is if verification is enabled under `D-09`.

### Flow 7 — Trust, Policies & Order Recovery (`/shipping`, `/returns`, `/terms`, `/privacy`, `/contact`)

- Footer links directly to existing routes powered by `RegionStorePolicies` (`/shipping`, `/returns`) and static policy templates (`/terms`, `/privacy`, `/contact`).
- Replace `<PlaceholderNotice />` and `"Medusa Store"` copy **only once** owner/legal supplies approved policy text (`D-08` & `D-11`).
- Unconfigured region policy metadata continues showing the honest neutral fallback (`"Policy details for this region haven't been published yet."`).

---

## 4. Flow-to-Decision Dependency Summary

| Journey / Flow | Gate B Status | Blocked / Gated On |
| --- | --- | --- |
| Homepage merchandising sections | Wireframe specified | `D-04` (categories/tags), `D-11` (brand story, hero photography, copy) |
| Catalog skincare filters & card metadata | Slot structure specified | `D-04` (taxonomy, skin types/concerns, net qty/unit price fields) |
| PDP active/INCI/usage/warning accordions | Layout & a11y specified | `D-04` (real formulation metadata), `D-11` (verified claims/copy) |
| Free-shipping progress nudge & checkout rates | Component reused | `D-05` (flat rate, free-shipping threshold, warehouse, SLA days) |
| Checkout payment step & COD options | Boundary specified | `D-02` (PSP selection + COD policy/limits) |
| Checkout tax & MRP copy | Conditional slot specified | `D-08` (tax-inclusive vs. exclusive + CA-verified GST/HSN) |
| Forgot/change password & email verification | UX slot specified | `D-06` (email provider), `D-09` (auth launch scope) |
| Policy & contact pages | Layout specified | `D-08` (legal return/cancel terms), `D-11` (company/support details) |
| No-cart `/in/checkout` HTTP `404` | Observation retained | Live valid-cart checkout verification (`ISS-007`) + owner UX choice |
