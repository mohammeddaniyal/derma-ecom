# Phase 11 Execution Report — Cohesive Studio Photography & Storefront Polish

- **Branch:** `feature/phase-11-visual-media-and-polish`
- **Base commit:** `0f3560ad1c8299a8f84c708cabe424208a9148be` (`feature/phase-10-reference-parity`)
- **Date:** 2027-01-01
- **Status:** Complete and verified via visual image inspection, live `/store/search` API verification, and all 5 automated CLI checks.

> **Provisional Demo Media Notice:** The 7 studio photographs generated in this phase are high-cohesion AI-generated demo packshots matching the **Ruh (`روح`)** aesthetic pending final commercial photography and `D-04` / `D-11` approval.

---

## 1. Scope Completed

### A. Cohesive Studio Photography (`apps/storefront/public/demo-products/`)
Generated **1 editorial hero photograph (`16:9`)** and **6 matching studio product packshots (`1:1`)**, visually inspected every image for accurate `RUH` / `روح` typography, color consistency (`#1F4E4A`, `#161615`, matte off-white, `#EFECE7` stone / `#FFFFFF` backdrop), framing, and lighting:

| Asset | Purpose | Format & Size |
| --- | --- | --- |
| `hero-ruh.jpg` | Homepage editorial lineup on `#EFECE7` travertine plinth | JPEG (`486K`) |
| `gentle-gel-cleanser.jpg` | `Gentle Gel Cleanser` (`100 ml`) | JPEG (`253K`) |
| `niacinamide-serum.jpg` | `Niacinamide 5% Daily Serum` (`30 ml`) | JPEG (`319K`) |
| `salicylic-acid-serum.jpg` | `Salicylic Acid 2% Serum` (`30 ml`) | JPEG (`375K`) |
| `ceramide-moisturizer.jpg` | `Ceramide Barrier Moisturizer` (`50 ml`) | JPEG (`321K`) |
| `fluid-sunscreen-spf50.jpg` | `Lightweight Fluid Sunscreen SPF 50` (`50 ml`) | JPEG (`411K`) |
| `everyday-lip-balm.jpg` | `Everyday Lip Balm` (`10 g`) | JPEG (`382K`) |

- Removed all 7 placeholder `.svg` files under `apps/storefront/public/demo-products/` (`0` remaining `demo-products/*.svg` references in `apps/`).
- Tightened **`apps/storefront/next.config.js`** by removing `dangerouslyAllowSVG`, `contentDispositionType`, and `contentSecurityPolicy`.
- Updated **`apps/storefront/src/modules/home/components/hero/index.tsx`** to render `/demo-products/hero-ruh.jpg`.
- Updated **`apps/backend/src/scripts/seed-ruh-demo.ts`** to point all 6 SKUs to `.jpg` and idempotently update existing products' `thumbnail` and `images`. Re-ran against local dev DB and synced search index (**6** published hits verified with `.jpg` URLs).

### B. Remaining Micro-Polish
1. **`/in/store` active-filter chip bar** ([store-hits/index.tsx](../../apps/storefront/src/modules/store/components/store-hits/index.tsx)) — Added inline bar above the product grid displaying result count, removable active chips (`Concern:*`, `Skin Type:*`, category, etc. title-cased cleanly), and `"Reset filters"` link on both mobile and desktop.
2. **`QuickAddButton` polish** ([quick-add-button/index.tsx](../../apps/storefront/src/modules/products/components/quick-add-button/index.tsx)) — Added crisp `<CheckMini />` + `"Added"` confirmation state (`1500ms`) before resetting to `"Add to bag"`, with `whitespace-nowrap` and uniform `min-h-[40px]` alignment across 2/3/4-col grids.
3. **Header alignment polish** ([nav/index.tsx](../../apps/storefront/src/modules/layout/templates/nav/index.tsx)) — Added `shrink-0` and `whitespace-nowrap` on desktop `Shop`, `Categories`, and `Concerns` links with `lg:flex-none` left group so `1024px` desktop headers never wrap onto two lines while keeping mobile logo centering intact.

---

## 2. Verification Results

### Local Backend Seed & `/store/search` Verification
- `npx medusa exec ./src/scripts/seed-ruh-demo.ts` → **Passed** (`Updated tags/images on 6 existing Ruh product(s)`, `Search index synced for 10 product(s)`).
- `POST http://localhost:9000/store/search` → **6/6** published hits returned `/demo-products/*.jpg` thumbnails.

### Storefront Automated Checks (Node `v22.24.0`, `apps/storefront/`)
| Check | Result |
| --- | --- |
| `npx next typegen` | **Passed** (`✓ Types generated successfully`) |
| `npx tsc --noEmit` | **Passed** (`0` errors) |
| `npm run lint` | **Passed** (`0` errors, `0` warnings) |
| `npm run test:unit` | **Passed** (`27/27` passed, `0` failed) |
| `npm run build` | **Passed** (`16/16` static routes, compiled in 41s, TypeScript finished in 56s) |

Notes:
- Pre-existing Next.js 16 deprecation warning remains (`middleware` → `proxy`).
- Chrome DevTools MCP, screenshots, and Lighthouse were skipped per owner token-saving direction.
- `apps/storefront/next-env.d.ts` typegen drift is excluded from the commit.
- Note on image-generation margin tweak: zoomed-out variants for the two serum bottles were skipped due to a temporary image-gen quota limit (`429`); the primary three (`cleanser`, `niacinamide`, `salicylic`) form a scale-matched set and render inside `aspect-square` with `object-contain p-2 sm:p-3 mix-blend-multiply` padding.
