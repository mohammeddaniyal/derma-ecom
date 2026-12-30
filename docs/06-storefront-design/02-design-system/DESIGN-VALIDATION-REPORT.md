# Design Validation & Implementation Readiness Report (Gate B)

**Project:** Single-Brand D2C Skincare & Beauty E-Commerce Store (`brother-store` / `derma-ecom`)
**Branch:** `feature/phase-6-gate-b-design-specs`
**Base Audit Branch:** `feature/phase-6-storefront-audit` (`fd0716f4c01e69331c1ce6f6552c873d5b4ad5b6`)
**Date:** 2026-12-30
**Status:** Complete — Ready for Architectural Review & Explicit Implementation Approval (Gate C)

---

## 1. Mandatory Gate A Audit Qualifications Applied

Before proceeding from Gate A ([`ISSUE-REGISTER.md`](file:///Users/aitsmac/brother-store/docs/06-storefront-design/01-audit/ISSUE-REGISTER.md)) into Gate B specification, all four owner qualifications were formally applied across the Gate B specification suite:

1. **Reclassified Findings (4 Explicit Buckets):** Every Gate A issue (`ISS-001`–`ISS-019`) is separated below into **Technical Defects**, **UX / Accessibility Issues**, **Pending Business Decisions**, or **Expected Starter-Template Limitations** (compound issues are split cleanly by sub-part so no starter default is misclassified as a defect).
2. **Development-Mode Performance Disclaimer:** All Gate A Lighthouse and trace timings (`/in/store` LCP **`5,401 ms`**, CLS **`0.67` desktop / `1.014` mobile**, and concurrent `/` `robots-txt` timeout) were measured against `next dev` (`npm run storefront:dev`), **not** a production build. They are treated strictly as **structural diagnostic signals** (e.g., client-only InstantSearch mounting, lazy thumbnails, unreserved skeleton heights), **never as production performance benchmarks**. True Core Web Vitals baselines must be captured in Gate C/D against `next build` + `next start`.
3. **No-Cart `/in/checkout` HTTP `404` (`ISS-007`) Qualification:** Kept strictly as an **observation pending valid-cart checkout verification**. Gate B does not declare checkout broken for active carts and makes no unilateral redirect change until valid-cart checkout behavior is verified and the owner selects the desired recovery behavior.
4. **Functional Architecture Preserved:** Gate B retains Medusa v2 commerce APIs, `middleware.ts` (`/[countryCode]`), `src/lib/data/*` SSR + tag revalidation, `en-IN`/`INR` formatting, Postgres search (`POST /store/search` + `@medusajs/instantsearch-adapter`), `VariantImageGallery`, progressive `/cart/add` fallback, `MobileActions`, `resolveCheckoutStep`, `CheckoutForm`, `FreeShippingPriceNudge`, `RegionStorePolicies`, JSON-LD `ProductGroup`, and `.md` product routes.

---

## 2. Reclassified Gate A Findings Matrix (`ISS-001`–`ISS-019`)

| Gate A ID | Finding Summary | Primary Bucket | Notes / Split Handling | Gate B Spec Reference |
| --- | --- | --- | --- | --- |
| **`ISS-002` (a, b)** | `Input` missing `id={name}` (orphaned labels) & unnamed password eye toggle | **Technical Defect** | Real WCAG/HTML bug in shared component affecting Login, Register, Profile, Addresses | `DESIGN-SYSTEM.md` §5, `INTERACTION-SPECIFICATION.md` §2F |
| **`ISS-003`** | `/in/store` client-only `<InstantSearch>` mount, lazy thumbnails, unreserved container height *(dev-mode trace only)* | **Technical Defect** *(structural)* | Dev metrics (`5,401 ms` / `CLS 0.67–1.014`) are **NOT** prod benchmarks; structural fix (skeleton height + eager above-fold images + optional SSR initial state) still applies | `STOREFRONT-PAGE-SPECIFICATIONS.md` §3, `RESPONSIVE-UX-SPECIFICATION.md` §3 |
| **`ISS-008`** | `<main>` wraps `<header>` & `<footer>`; `<a><button>` and `<PopoverButton><a>` nesting | **Technical Defect** | Invalid HTML5/ARIA landmark & interactive nesting | `STOREFRONT-PAGE-SPECIFICATIONS.md` §1, `INTERACTION-SPECIFICATION.md` §2A |
| **`ISS-012` (a)** | `/in/store` searchbox & category checkboxes missing `id`/`name` | **Technical Defect** | Reported directly by Chrome native `inputsMissingIdOrName` issue | `DESIGN-SYSTEM.md` §5, `INTERACTION-SPECIFICATION.md` §2C |
| **`ISS-013`** | Next.js `quality="50"` warnings; `/` vs `/in` canonical mismatch; relative category canonical URL | **Technical Defect** | Real Next 16 config & SEO metadata bugs | `RESPONSIVE-UX-SPECIFICATION.md` §3, `STOREFRONT-PAGE-SPECIFICATIONS.md` §2–3 |
| **`ISS-014`** | `OptionSelect` `1×1px sr-only` radio interception & rapid dual-click closure race | **Technical Defect** | Causes flaky selection when changing two options rapidly | `INTERACTION-SPECIFICATION.md` §2D |
| **`ISS-018`** | Hardcoded `"Medusa Store"` in `collections/[handle]/page.tsx` *(robots-txt timeout was dev-mode artifact)* | **Technical Defect** *(metadata)* | Replace literal string with `STORE_NAME`; re-check `robots-txt` in prod build | `STOREFRONT-PAGE-SPECIFICATIONS.md` §3 |
| **`ISS-019`** | `PaymentDetails` `new Date(payment.created_at ?? "")` -> `"Invalid Date"` risk | **Technical Defect** | Guard null/invalid timestamp before formatting | `INTERACTION-SPECIFICATION.md` §2F |
| **`ISS-004`** | `tailwind.config.js` `small: "1024px"` stacks filters above products (`y=966px`) & hides `Account` nav on `768px` tablet | **UX / Accessibility Issue** | Add `md: 768px` breakpoint + collapsible mobile/tablet filter drawer | `DESIGN-SYSTEM.md` §4A, `RESPONSIVE-UX-SPECIFICATION.md` §1–2 |
| **`ISS-005`** | `FilterRadioGroup` hides sort radios with `hidden` (`display: none`) | **UX / Accessibility Issue** | Breaks screen readers & keyboard arrow navigation | `DESIGN-SYSTEM.md` §5, `INTERACTION-SPECIFICATION.md` §2C |
| **`ISS-006`** | PDP `ProductTabs` accordion `<button>` wraps only `32×32px` icon, excluding heading text | **UX / Accessibility Issue** | Breaks Lighthouse `button-name` & label-text clickability | `DESIGN-SYSTEM.md` §5, `INTERACTION-SPECIFICATION.md` §2D |
| **`ISS-009` (a)** | `StoreHits` empty `alt=""`, `aspect-[9/16]` card boxes, mobile `ImageGallery` requesting `w=3840` | **UX / Accessibility Issue** | Standardize `1:1` cards, descriptive `alt`, proper `sizes` | `RESPONSIVE-UX-SPECIFICATION.md` §3 |
| **`ISS-010`** | Invisible keyboard `Tab` focus ring on `Menu` button (`outlineColor: transparent`) | **UX / Accessibility Issue** | Enforce global `2px` `#1F4E4A` `focus-visible` ring | `DESIGN-SYSTEM.md` §4D, `INTERACTION-SPECIFICATION.md` §1 |
| **`ISS-011`** | Skipped heading levels (`<h1>` -> `<h3>`) on Store, PDP, and Account | **UX / Accessibility Issue** | Normalize sequential outline (`h1` -> `h2` -> `h3`) | `DESIGN-SYSTEM.md` §3 |
| **`ISS-012` (b)** | `MedusaCTA` unnamed `18×18` footer SVG links (`link-name` fail) | **UX / Accessibility Issue** | Replace/remove starter CTA once branding applied | `STOREFRONT-PAGE-SPECIFICATIONS.md` §1C |
| **`ISS-015`** | Hover-only `CountrySelect` inside `SideMenu` (poor touch/keyboard UX) | **UX / Accessibility Issue** | Replace with static India indicator under `D-01` (or click disclosure later) | `STOREFRONT-PAGE-SPECIFICATIONS.md` §1B |
| **`ISS-017`** | Undersized touch targets (`15–32px`) across Close/Search/Footer/Accordion | **UX / Accessibility Issue** | Raise interactive hit boxes to `>= 44×44px` (`48px` primary CTAs) | `DESIGN-SYSTEM.md` §4D |
| **`ISS-001` (b)** | Final brand name, logo, palette, skincare attributes & approved legal/tax copy absent | **Pending Business Decision** | Blocked on **`D-04`**, **`D-08`**, **`D-11`** | `DESIGN-DIRECTION.md` §5 |
| **`ISS-002` (c)** | Forgot Password / reset flow, password change implementation, email verification policy | **Pending Business Decision** | Blocked on **`D-06`** (email provider) & **`D-09`** (auth scope) | `UX-JOURNEYS-AND-FLOWS.md` §3 Flow 6 |
| **`ISS-016`** | Unused Stripe/Adyen SDKs, European payment icons & active UCP/MCP routes | **Pending Business Decision** | Blocked on **`D-02`** (Indian PSP) & **`D-10`** (UCP decision) | `COMMERCE-DECISIONS.md` |
| **`ISS-001` (a)** | Starter `"Medusa Store"` text, empty homepage (`collections = []`), apparel `ProductTabs`, `<PlaceholderNotice />` | **Expected Starter-Template Limitation** | Expected in unmodified Medusa starter; add `listProducts` homepage fallback & conditional skincare tabs in Gate C | `STOREFRONT-PAGE-SPECIFICATIONS.md` §2 & §4 |
| **`ISS-007`** | Direct `/in/checkout` without cart cookie returns HTTP `404` | **Expected Starter-Template Limitation** *(Observation)* | Default starter `notFound()` guard; **retained as observation until valid-cart checkout behavior is verified** | `UX-JOURNEYS-AND-FLOWS.md` §3 Flow 5 |
| **`ISS-009` (b)** | Zero skincare facets (`Skin Type`, `Skin Concern`), identical `₹1,000` dev prices collapsing `PriceRange` | **Expected Starter-Template Limitation** | Follows unseeded `D-04` starter catalogue (`4` apparel items) | `CATALOGUE-READINESS.md` |

### Bucket Totals

| Category | Count (Primary + Split Items) |
| --- | --- |
| **Technical Defects** | `8` (`ISS-002 a/b`, `ISS-003`, `ISS-008`, `ISS-012 a`, `ISS-013`, `ISS-014`, `ISS-018`, `ISS-019`) |
| **UX / Accessibility Issues** | `9` (`ISS-004`, `ISS-005`, `ISS-006`, `ISS-009 a`, `ISS-010`, `ISS-011`, `ISS-012 b`, `ISS-015`, `ISS-017`) |
| **Pending Business Decisions** | `3` (`ISS-001 b`, `ISS-002 c`, `ISS-016`) |
| **Expected Starter-Template Limitations** | `3` (`ISS-001 a`, `ISS-007` observation, `ISS-009 b`) |

*(Note: 4 compound Gate A IDs — `ISS-001`, `ISS-002`, `ISS-009`, `ISS-012` — were split cleanly across buckets so every single concern is tracked once accurately.)*

---

## 3. Consistency & Quality Cross-Check (Gate B Documents)

| Check Item | Verification Result |
| --- | --- |
| **All 7 Required Deliverables Created** | `UX-JOURNEYS-AND-FLOWS.md`, `DESIGN-DIRECTION.md`, `DESIGN-SYSTEM.md`, `STOREFRONT-PAGE-SPECIFICATIONS.md`, `RESPONSIVE-UX-SPECIFICATION.md`, `INTERACTION-SPECIFICATION.md`, `DESIGN-VALIDATION-REPORT.md` — all under `docs/06-storefront-design/02-design-system/` |
| **Reference Sites Studied Live** | `beminimalist.co`, `skinhealthandyou.com`, and `dermatouch.com` inspected directly via Chrome DevTools (`1440×900` home + PDP; `390×844` Minimalist PDP) — zero code, copy, or assets copied |
| **Zero-Invention Audit** | **Pass:** Zero invented brand names, SKUs, active percentages, INCI formulas, clinical statistics, certifications, testimonials, reviews, or unverified shipping/tax rates; all pending slots use `[Bracketed]` placeholders |
| **WCAG 2.1 Color Contrast** | **Pass:** All 20 token combinations mathematically computed in Node (lowest text contrast: `#636360` on `#F7F7F5` at **`5.62:1`**; accent **`9.35:1`**; primary ink **`18.43:1`**; control border **`4.63:1`**; focus ring **`8.71:1`**) |
| **Responsive Viewport Coverage** | **Pass:** Explicitly covers `375×812`, `390×844`, `768×1024`, `1024×768`, `1280×800`, and `1440×900`+ |
| **States Specified** | **Pass:** Default, hover, focus, active, disabled, loading/skeleton, empty, no-results, out-of-stock, and inline/page error states defined across Nav, Search, Store, PDP, Cart, Checkout, and Account |
| **Zero App Code / CSS / DB Changes** | **Pass:** Strict planning-only scope honored; only markdown documentation files added |

---

## 4. Implementation Feasibility & Dependency Matrix (Zero Backend Bloat)

Every Gate B specification maps cleanly onto existing **Next.js 16 + Tailwind v3 + Medusa v2** capabilities with **zero new backend modules, zero DB migrations, and zero new UI libraries**:

| Planned Gate C Workstream | Strategy | Exact Target Area | Effort | External / Owner Dependency |
| --- | --- | --- | --- | --- |
| **1. Design Tokens & Typography** | Refactor existing | `globals.css`, `tailwind.config.js`, `app/layout.tsx` (`next/font/google`), `ui/index.tsx` | Low | Provisional tokens can ship immediately; final hex/logo swap awaits **`D-11`** |
| **2. Global Shell, Landmarks & Footer** | Refactor existing | `app/layout.tsx`, `(main)/layout.tsx`, `nav`, `side-menu`, `cart-dropdown`, `footer` | Low–Med | Footer legal/contact details await **`D-11`** / **`D-08`** |
| **3. Accessibility & Technical Bug Fixes** | Refactor existing | `input/index.tsx`, `filter-radio-group`, `accordion.tsx`, `option-select.tsx`, `categories/page.tsx`, `collections/page.tsx`, `payment-details`, `cart/summary` | Med | **None — 100% unblocked** |
| **4. Homepage Layout + Product Fallback** | Refactor existing | `app/[countryCode]/(main)/page.tsx`, `home/components/hero`, `featured-products` | Med | Layout + `listProducts` fallback unblocked; final hero photo/pillars await **`D-11`** |
| **5. Store Filter Drawer, `1:1` Cards & CLS Fix** | Refactor existing | `store/templates`, `store-refinements`, `store-hits`, `thumbnail`, `skeleton-product-grid` | Med–High | Layout/a11y/CLS unblocked; concern/skin-type facets activate when **`D-04`** tags seeded |
| **6. Skincare PDP 2-Column Layout & Accordions** | Refactor existing | `products/templates`, `product-info`, `product-actions`, `product-tabs`, `image-gallery` | Med | Conditional metadata slots unblocked; real actives/INCI/usage/warnings await **`D-04`** |
| **7. Cart & Checkout Visual Alignment** | Reuse + Light CSS | `cart/*`, `(checkout)/layout.tsx`, `checkout/*` *(reuse `resolveCheckoutStep`, `FreeShippingPriceNudge`)* | Low–Med | Valid-cart checkout smoke test first; PSP panel awaits **`D-02`**, rates await **`D-05`**, tax copy awaits **`D-08`**, `ISS-007` choice pending owner |
| **8. Account Forms & Auth Flows** | Refactor + Gated | `account/*` (`Input` fix, hide stub `ProfilePassword`); Forgot/Reset Password | Low *(fixes)* / Med *(reset)* | Forgot Password & verification blocked on **`D-06`** + **`D-09`** |
| **9. Dependency & UCP Cleanup** | Deferred | `package.json`, `constants.tsx`, `app/ucp/*`, `app/buy/*` | Low | Blocked on **`D-02`** & **`D-10`** |

**Recommended Gate C Implementation Sequencing (Once Approved):**
1. **Gate C1 — Core Tokens, Landmarks, A11y & Shell:** Fonts/CSS variables, `md: 768px` breakpoint, `<main>` fix, `Input`/`FilterRadioGroup`/`Accordion`/`OptionSelect` fixes, `Nav`/`SideMenu`/`Footer` updates, `quality={75}` + canonical fixes.
2. **Gate C2 — Homepage, Storefront Catalog & PDP Shell:** Homepage with non-empty product fallback, `1:1` cards + mobile/tablet filter drawer + CLS skeletons, 2-col PDP with conditional skincare metadata slots + proper `sizes` + `MobileActions` refinement.
3. **Gate C3 — Cart, Checkout, Account Polish & Production QA:** Restyle Cart/Checkout/Account keeping functional flows intact, run valid-cart checkout test (`ISS-007`), **run production `next build` + `next start` Lighthouse/CWV & live 5-viewport Chrome QA** (establishing real prod benchmarks!).

---

## 5. Gate B Exit Checklist & Decisions Needed Before Gate C

*(Updated in Gate C @ `feature/phase-6-gate-c-validation` — historical Gate B items preserved with owner approvals recorded:)*
- [x] Owner approves Gate B design direction (*Quiet Clinical Everyday*), provisional palette (`#1F4E4A` accent on warm neutrals), and typography (`Plus Jakarta Sans` + `Inter`) — **Locked** (centrally swappable via `:root` / `next/font/google` once `D-11` arrives).
- [x] Owner confirms proceeding with **neutral placeholder brand slots** (`[Brand Name]`, conditional skincare slots) while `D-02`, `D-04`, `D-05`, `D-06`, `D-08`, `D-09`, `D-10`, and `D-11` remain open — **Locked** (no invented brand/catalogue data).
- [x] Owner confirms `ISS-007` no-cart `/in/checkout` behavior: **redirect to `/in/cart`** (`/${countryCode}/cart`) — **Locked** (queued as `WP-07` implementation task; valid-cart browser walkthrough scheduled during implementation QA).
- [x] Card aspect ratio confirmation: **`1:1` square** — **Locked**.
