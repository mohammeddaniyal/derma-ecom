# Phase 7 Execution Report — Ruh (`روح`) Brand Identity, Visual Merchandising & Demo Skincare Seed

- **Branch:** `feature/phase-7-ruh-brand-merchandising`
- **Base commit:** `539afc57b752276254b76cffb82a0988d82116cb` (`feature/phase-6-batch-6-final-closeout`)
- **Date:** 2027-01-01
- **Status:** Implemented and verified via CLI checks and local Medusa API verification.

> **Provisional Demo Data Notice:** All `Ruh` (`روح`) brand copy, support email (`care@ruhdemo.in`), product names, descriptions, pricing, ingredients, and studio SVG packaging assets created in this phase are **provisional demo data** pending final owner confirmation of `D-04` (catalogue, formulations, photography) and `D-11` (final brand identity, logo, legal/contact copy). Nothing here constitutes finalized clinical claims, formulations, or production launch copy.

---

## 1. Files Created & Updated

### Brand Identity, Logo & Favicon
- **`apps/storefront/src/lib/util/brand.ts`** *(updated)* — Centralized provisional brand constants (`BRAND_NAME = "Ruh"`, `BRAND_NAME_ARABIC = "روح"`, `BRAND_TAGLINE = "Essential care, every day."`, `BRAND_QUOTE`, `BRAND_COUNTRY_LABEL = "India · INR"`, `BRAND_SUPPORT_EMAIL = "care@ruhdemo.in"`), plus `BRAND_ANNOUNCEMENT_ITEMS` and `BRAND_MARQUEE_ITEMS`.
- **`apps/storefront/src/modules/common/components/brand-logo/index.tsx`** *(new)* — Client-safe inline lockup pairing uppercase `RUH` (`Plus Jakarta Sans` Bold, `tracking-[-0.02em]`) with Arabic `روح` (`#1F4E4A` on `tone="light"`, `#EAF1F0` on `tone="dark"`).
- **`apps/storefront/src/app/icon.svg`** *(new)* — `32×32` rounded-square favicon in `#1F4E4A` with a crisp white geometric `R` and `#EAF1F0` dot accent (no gradients or ornaments).

### Global Shell & Homepage Merchandising
- **`apps/storefront/src/modules/layout/components/announcement-bar/index.tsx`** *(new)* — `32px` `#161615` top announcement bar sourced from `BRAND_ANNOUNCEMENT_ITEMS` (`overflow-hidden`, responsive on mobile).
- **`apps/storefront/src/app/[countryCode]/(main)/layout.tsx`** *(updated)* — Mounted `<AnnouncementBar />` above `<Nav />`.
- **`apps/storefront/src/modules/layout/templates/nav/index.tsx`** *(updated)* — Wired `<BrandLogo tone="light" />` into desktop and mobile header slots.
- **`apps/storefront/src/modules/layout/components/side-menu/index.tsx`** *(updated)* — Wired `<BrandLogo tone="light" size="sm" />` into mobile drawer `DialogTitle`.
- **`apps/storefront/src/app/[countryCode]/(checkout)/layout.tsx`** *(updated)* — Wired `<BrandLogo tone="light" size="sm" />` into checkout header.
- **`apps/storefront/src/modules/layout/templates/footer/index.tsx`** *(updated)* — Wired `<BrandLogo tone="dark" />` and rendered `BRAND_QUOTE` subtly below the tagline.
- **`apps/storefront/src/styles/globals.css`** *(updated)* — Added pure-CSS `.ruh-marquee-track` keyframes, pause-on-hover/focus, and `prefers-reduced-motion: reduce` support.
- **`apps/storefront/src/modules/home/components/marquee/index.tsx`** *(new)* — Accessible mid-page ticker (`#F7F7F5` surface, subtle border, `#183E3A` ink, static `sr-only` summary, `aria-hidden` duplicated track, `motion-reduce:animate-none`).
- **`apps/storefront/src/modules/home/components/hero/index.tsx`** *(updated)* — Editorial `#EFECE7` banner with `RUH · روح` eyebrow, bold `Plus Jakarta Sans` headline (`"Essential care, every day."`), concise supporting copy, `#1F4E4A` `Shop All` CTA linking to `/store`, and responsive `/demo-products/hero-ruh.svg` visual container (`aspect-[4/5]` mobile, `aspect-[16/10]` / `aspect-[16/9]` desktop).
- **`apps/storefront/src/app/[countryCode]/(main)/page.tsx`** *(updated)* — Ordered homepage as `Hero` → `Marquee` → `CategoryGrid` → `FeaturedProducts` → Philosophy Quote Strip (`BRAND_QUOTE`) → Support Strip.

### Product Detail Metadata Alignment & Studio SVG Assets
- **`apps/storefront/src/lib/util/product-details.ts`** *(updated)* — Added `metadata.key_ingredients` fallback alongside `ingredients` / `inci`.
- **`apps/storefront/src/lib/util/__tests__/regression.test.ts`** *(updated)* — Added assertion verifying `key_ingredients` extraction in `extractProductDetails`.
- **`apps/storefront/next.config.js`** *(updated)* — Enabled safe SVG handling for `next/image` (`dangerouslyAllowSVG: true`, `contentDispositionType: "attachment"`, `contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;"`).
- **`apps/storefront/public/demo-products/`** *(new)* — Cohesive minimalist studio SVGs (`gentle-gel-cleanser.svg`, `niacinamide-serum.svg`, `salicylic-acid-serum.svg`, `ceramide-moisturizer.svg`, `fluid-sunscreen-spf50.svg`, `everyday-lip-balm.svg`, `hero-ruh.svg`). The 6 product SVGs use `#FFFFFF` studio backdrops so `mix-blend-multiply` over the `#EFECE7` card frame blends seamlessly without a darker inner box seam; `hero-ruh.svg` uses `#EFECE7` directly.

### Local Medusa Dev Seed
- **`apps/backend/src/scripts/seed-ruh-demo.ts`** *(new)* — Idempotent provisional dev demo seed script using `@medusajs/medusa/core-flows` workflows and synchronous `search.ingest` sync. No Medusa core files, custom modules, or database migrations were modified.

---

## 2. Local Medusa Seed Verification

Command run:
```bash
npx medusa exec ./src/scripts/seed-ruh-demo.ts
```

### Seeded Entities
- **5 categories:** `Cleansers`, `Serums`, `Moisturizers`, `Sun Protection`, `Lip Care`
- **1 collection:** `Everyday Essentials` (`pcol_01MB8HA0ZENTRY0GZ80WM80X6X`)
- **5 tags:** `concern:barrier-care`, `concern:oil-control`, `concern:blemishes`, `concern:dryness`, `concern:sun-protection`
- **6 INR SKUs** (whole INR rupees per Medusa v2 convention, `500` units each at `India Warehouse`):

| Product | Category | Price (INR) | Pack Size | Tag | Thumbnail |
| --- | --- | --- | --- | --- | --- |
| `Gentle Gel Cleanser` | Cleansers | `299` | `100 ml` | `concern:barrier-care` | `/demo-products/gentle-gel-cleanser.svg` |
| `Niacinamide 5% Daily Serum` | Serums | `499` | `30 ml` | `concern:oil-control` | `/demo-products/niacinamide-serum.svg` |
| `Salicylic Acid 2% Serum` | Serums | `549` | `30 ml` | `concern:blemishes` | `/demo-products/salicylic-acid-serum.svg` |
| `Ceramide Barrier Moisturizer` | Moisturizers | `449` | `50 ml` | `concern:dryness` | `/demo-products/ceramide-moisturizer.svg` |
| `Lightweight Fluid Sunscreen SPF 50` | Sun Protection | `599` | `50 ml` | `concern:sun-protection` | `/demo-products/fluid-sunscreen-spf50.svg` |
| `Everyday Lip Balm` | Lip Care | `249` | `10 g` | `concern:dryness` | `/demo-products/everyday-lip-balm.svg` |

Each SKU carries metadata keys: `net_quantity`, `skin_type`, `key_ingredients`, `ingredients`, `how_to_use`, and `demo_placeholder`.

### Starter Apparel Status
- The **4 original starter apparel products** (`t-shirt`, `sweatpants`, `sweatshirt`, `shorts`) were **non-destructively moved to `draft`** (nothing deleted; historical dev order `#1` references remain intact).
- The **4 original starter apparel categories** (`sweatshirts`, `shirts`, `pants`, `merch`) were **non-destructively deactivated** (`is_active: false`) so `CategoryGrid` and the footer display only the 5 skincare categories.

### Live Local API Checks
- `GET /store/product-categories` → Returned 5 skincare categories (`Cleansers`, `Serums`, `Moisturizers`, `Sun Protection`, `Lip Care`).
- `GET /store/collections` → Returned 1 collection (`Everyday Essentials`).
- `GET /store/products?region_id=reg_01MB2Y77RFE4QQXHXZG7324SB4` → `count: 6`, all INR prices, categories, collection, tags, `qty: 500`, SVG thumbnails, and metadata keys verified.
- `POST /store/search` (`{"queries":[{"entity":"product"}]}`) → Returned 6 published Ruh skincare hits with `category`, `labels`, `option_values`, `min_price_inr`, and `thumbnail` populated; the 4 draft starter apparel products are excluded.

---

## 3. Automated Verification Results

Executed under Node `v22.24.0` in `apps/storefront/`:

| Check | Result |
| --- | --- |
| `npx next typegen` | **Passed** (`✓ Types generated successfully`) |
| `npx tsc --noEmit` | **Passed** (`0` errors) |
| `npm run lint` | **Passed** (`0` errors, `0` warnings) |
| `npm run test:unit` | **Passed** (`18/18` passed, `0` failed) |
| `npm run build` | **Passed** (`16/16` static routes including `/icon.svg`, compiled in 41s, TypeScript finished in 55s) |

Notes:
- Pre-existing Next.js 16 deprecation warning remains (`middleware` → `proxy`).
- Chrome DevTools MCP live QA, screenshots, and Lighthouse/CWV benchmarks were intentionally skipped for this phase per owner token-saving direction.
- `apps/storefront/next-env.d.ts` typegen drift is excluded from the commit.
