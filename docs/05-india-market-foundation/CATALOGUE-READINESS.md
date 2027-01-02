# Phase 5 — Skincare Catalogue Readiness Architecture

**Project:** Single-Brand D2C Skincare & Beauty E-Commerce Store (`derma-ecom`)
**Decision Reference:** `D-04` (Catalogue Structure) — **Final Product Catalogue Pending**
**Phase 5 Constraint:** **Zero invented products, zero invented skincare claims, and zero custom database modules or schema migrations were added.**

---

## 1. Guiding Principle: Reuse Medusa v2 Core First

For a focused **5–20 SKU** skincare catalogue, Medusa v2's built-in Product, Variant, Option, Category, Collection, Tag, Pricing, and Inventory modules satisfy all core data needs without adding custom database tables, custom migrations, or complex query links (`defineLink`).

---

## 2. Clean Separation of Product Data Layers

| Layer | Medusa Core Entity / Field | Purpose for Future Skincare Catalogue | Validation Status |
| --- | --- | --- | --- |
| **1. Standard Product Fields** | `Product` (`title`, `subtitle`, `handle`, `description`, `status`, `images`, `thumbnail`, `discountable`) | Core identity, SEO URL slug, photography, merchandising copy | Ready in Medusa core; copy/photos pending owner delivery (`D-11`) |
| **2. Product Variants & Pricing** | `ProductOption` + `ProductVariant` (`sku`, `barcode`, `ean`, `manage_inventory`, `allow_backorder`, `weight`) + `PriceSet` (`inr`) | Size/volume variants (e.g., `30 ml` / `50 ml` / `100 ml`) or formulation variants; single default variant when only one pack size exists; INR pricing & inventory tracking | Ready in Medusa core; real SKU list/variants pending (`D-04`) |
| **3. Categories & Collections** | `ProductCategory` (tree) & `ProductCollection` | Hierarchical product types (e.g., *candidates*: Cleansers, Moisturizers, Serums, Sunscreens — subject to owner confirmation) and curated merchandising sets (e.g., Bestsellers, Routines) | Ready in core + indexed in `category[]` search facet; taxonomy pending confirmation |
| **4. Searchable Attribute Tags** | `ProductTag` (indexed as `labels[]` facet in `src/search/product.ts`) | Candidate faceted filtering by **skin type** and **skin concern** without custom tables or search schema rewrites | Ready in core + Postgres search index; tag vocabulary pending confirmation |
| **5. Metadata Candidates** | `product.metadata` (JSONB) & optional `variant.metadata` | Structured skincare attributes that vary by SKU and display on PDPs without requiring relational joins (see Section 3) | Zero schema migrations needed; exact key schema awaits real formulation & pack label data |

---

## 3. Candidate Skincare Metadata Attributes (Unfinalized)

All attributes below are **candidates pending real formulation, packaging artwork, and regulatory validation**—none are locked as mandatory yet:

| Candidate Field | Suggested Storage Location | Purpose on PDP / Compliance | Requires Validation Before Launch |
| --- | --- | --- | --- |
| **Key Active Ingredients & Concentrations** | `product.metadata.key_actives` | Highlights primary active ingredients and strengths | Must match final approved formulation & Legal/Advertising substantiation |
| **Full Ingredients List (INCI)** | `product.metadata.ingredients_inci` | Complete transparent ingredient list for sensitive buyers | Must match exact printed outer carton / bottle label |
| **Skin Types** | `ProductTag` (facetable) + optional `product.metadata.skin_types` | Enables store filtering and PDP suitability guidance | Subject to brand formulation positioning |
| **Skin Concerns** | `ProductTag` (facetable) + optional `product.metadata.skin_concerns` | Enables concern-led discovery | Subject to substantiated claim boundaries |
| **Usage Instructions (AM/PM & Frequency)** | `product.metadata.usage_instructions` | Clear consumer application steps | Must match final pack directions |
| **Warnings & Precautions** | `product.metadata.warnings` | Patch test advice, sun protection notes, external-use caveats | Must match safety & regulatory review |
| **Net Quantity / Volume** | `product.metadata.net_quantity` or `variant.metadata.net_quantity` (or `ProductOption`) | Displays exact pack weight/volume (`ml` / `g`) | Required per Legal Metrology rules (India) once packs are finalized |
| **Shelf Life & Expiry Guidance** | `product.metadata.shelf_life` / `pao_months` | Communicates product shelf life from manufacturing / PAO | Note: physical batch Mfg/Exp date belongs on printed pack/lot, not static SKU schema |
| **Benefits & Claim Badges** | `product.metadata.benefits` / `claims` | e.g., fragrance-free, non-comedogenic, etc. | Strictly blocked until claims are verified by owner/manufacturer |

---

## 4. When Custom Modules Would Ever Be Justified (Post-MVP Gate)

A custom Medusa backend module (`src/modules/`) should **only** be considered post-launch if a concrete requirement cannot be met by `ProductTag` + `product.metadata`—for example:
- A dedicated cross-product Ingredient Encyclopedia linking dozens of active profiles with independent pages and relational queries across >50 SKUs.
- Batch-level expiry date tracking per warehouse stock lot (`inventory_item` lot tracking).

Until real SKUs, packaging specs, and launch claims exist, **zero custom product database modules or migrations will be created**.
