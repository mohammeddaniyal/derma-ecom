# Phase 5 — Tax Readiness & Configuration Blueprint

**Project:** Single-Brand D2C Skincare & Beauty E-Commerce Store (`derma-ecom`)
**Decision Reference:** `D-08` (Pricing, Tax & Returns Policy) — **Unapproved / Pending Verified Tax Guidance**
**Phase 5 Constraint:** Because tax-inclusive vs. tax-exclusive pricing and GST/HSN rates have **not** been approved, **no GST rates, HSN codes, tax-inclusive flags, or automatic tax calculations have been fabricated or activated**.

---

## 1. Current Verified Tax State (Post-Phase 5)

| Layer | Local Dev Configuration | Why / Safety Posture |
| --- | --- | --- |
| **India Region (`India`)** | `currency_code: "inr"`, `countries: ["in"]`, **`automatic_taxes: false`** | Keeps cart & checkout functional in `INR` without running automatic tax calculation on unverified rates. |
| **India Tax Region (`in`)** | `country_code: "in"`, `provider_id: "tp_system"`, **0 `TaxRate` rows** | Neutral country-level tax region scaffolded using Medusa's built-in `tp_system` provider with no fabricated tax percentages. |
| **Pricing `PricePreference`** | **0 rows** (`is_tax_inclusive` not forced) | Avoids assuming tax-inclusive MRP vs. tax-exclusive checkout pricing before owner & tax advisor confirmation. |
| **Starter Europe Region** | Retained unchanged (`automatic_taxes: true`, `tp_system`, 0% default rates) | Non-destructive starter state preserved for local regression compatibility. |
| **Storefront `CartTotals`** | Reads `cart.tax_total` & displays generic label `"Subtotal (excl. shipping and taxes)"` | Copy and breakdown labels remain untouched until `is_tax_inclusive` (`D-08`) is confirmed. |

---

## 2. Medusa v2 Capabilities Ready for Future Tax Activation

Inspecting `@medusajs/tax` and `@medusajs/pricing` (v2.25.7) confirms that Medusa supports Indian GST workflows natively without custom backend modules:

1. **Tax-Inclusive vs. Tax-Exclusive Pricing (`Modules.PRICING`):**
   - `PricePreference` entity (`attribute`: `"region_id"` or `"currency_code"`, `value`: `reg_...` or `"inr"`, `is_tax_inclusive`: `boolean`).
   - Managed via `createPricePreferencesWorkflow` / `upsertPricePreferencesWorkflow` (or Medusa Admin Settings -> Regions / Tax settings).
   - When `is_tax_inclusive: true`, entered catalog prices represent final MRP (e.g., `₹499`), and Medusa extracts the embedded tax fraction into `tax_total` without inflating the customer's checkout total.
2. **Tax Regions, Rates & Category/Product Rules (`Modules.TAX`):**
   - Country-level `TaxRegion` (`country_code: "in"`, `provider_id: "tp_system"`) holds default `TaxRate` (e.g., standard skincare GST rate) and specific `TaxRateRule` overrides (`reference`: `"product"` or `"product_type"` or `"shipping_option"`).
   - Shipping taxability can be configured separately via `shipping_option` tax rate rules if freight attracts GST.
   - Note from `@medusajs/tax/AGENTS.md`: Province/state child tax regions inherit `provider_id` from the parent country region and cannot set their own `provider_id`. For intra-state vs. inter-state invoice splits (CGST+SGST vs. IGST) on downloadable PDF invoices later, state-level invoices can compute the 50/50 CGST/SGST vs. IGST split from the confirmed rate and customer `shipping_address.province` at invoice render time without complicating checkout rates.
3. **Workflow & Checkout Rules (`@medusajs/core-flows`):**
   - When `Region.automatic_taxes` is switched to `true`, `completeCartWorkflow` requires a `shipping_address.country_code` matching the region before calculating taxes and completing the order.

---

## 3. Blocker & Exact Post-Approval Activation Checklist

**Current Blocker:** Awaiting CA/tax advisor verification of:
1. Tax display mode (`is_tax_inclusive: true` MRP vs. tax-exclusive pricing).
2. Applicable GST slab(s) and HSN codes per skincare SKU category (e.g., cosmetics vs. medicated formulations, gift sets/bundles, shipping charges).
3. Seller registration threshold / composition vs. regular GST invoice requirements (GSTIN, CGST/SGST vs. IGST presentation).

### Activation Steps Once Confirmed (Future Phase)

1. Confirm `PricePreference` for `inr` / `India` region (`is_tax_inclusive: true` or `false`).
2. Create verified `TaxRate` and `TaxRateRule` records under the `in` `TaxRegion` in Medusa Admin or via `createTaxRatesWorkflow`.
3. Enable `automatic_taxes: true` on the `India` region (`updateRegionsWorkflow`).
4. Update storefront labels in `CartTotals` (`"Subtotal (incl. all taxes)"` vs. `"excl. taxes"`) and order confirmation/invoice breakdown to match the verified tax mode.
5. Add backend HTTP integration tests verifying non-zero tax calculation (`tax_total`) on sample INR orders.
