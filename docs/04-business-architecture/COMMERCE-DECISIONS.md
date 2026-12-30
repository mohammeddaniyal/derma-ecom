# Phase 4 — Consolidated Business & Commerce Decisions (`D-01`–`D-11`)

**Project:** Single-Brand D2C Skincare & Beauty E-Commerce Store (`derma-ecom`)
**Phase:** Phase 4 — Business Decisions & Commerce Architecture
**Canonical Register:** This document supersedes duplicate decision descriptions in [DECISION-REGISTER.md](file:///Users/aitsmac/brother-store/docs/02-foundation/DECISION-REGISTER.md).
**Important Rule:** **Recommendations below are proposed defaults for review, NOT approved decisions.** Every unresolved item requires explicit confirmation from the business owner before Phase 4 implementation or Phase 5 design begins.

---

## 1. Decision ID Reconciliation Note

Prior repository documentation introduced cross-reference drift during Phase 3 (`REMEDIATION-ROADMAP.md` and `PHASE-3-EXECUTION-REPORT.md` briefly referred to email as `D-04`, media storage as `D-05`, hosting as `D-06`, and branding as `D-07`). Those cross-references have been reconciled back to the canonical `D-01`–`D-11` scheme established in Phase 2 and confirmed in Phase 4:

| Canonical ID | Topic | Canonical Classification (Phase 4) | Approval Status |
| --- | --- | --- | --- |
| **D-01** | Geography, Currency & Region | **Required before implementation** | **Pending Owner Approval** |
| **D-02** | Payment Gateway & Payment Methods | **Required before implementation** | **Pending Owner Approval** |
| **D-03** | Hosting & Deployment Architecture | **Required before implementation** | **Pending Owner Approval** |
| **D-04** | Skincare Product Attributes & Catalog Structure | **Required before implementation** | **Pending Owner Approval** |
| **D-05** | Shipping & Fulfillment Model | **Can be decided during implementation** *(rules/slabs needed before Phase 4 shipping setup)* | **Pending Owner Approval** |
| **D-06** | Transactional Email Provider | **Can be decided during implementation** *(needed before live checkout/auth email testing)* | **Pending Owner Approval** |
| **D-07** | Media & Object Storage | **Can be decided during implementation** *(needed before real catalog media upload)* | **Pending Owner Approval** |
| **D-08** | Pricing, Tax & Returns Policy | **Required before implementation** *(tax-inclusive vs. exclusive affects Phase 4 pricing; legal wording before launch)* | **Pending Owner Approval** |
| **D-09** | Customer Authentication & Account Scope | **Can be decided during implementation** | **Pending Owner Approval** |
| **D-10** | UCP & Agentic Commerce Endpoints | **Can be decided during implementation** *(recommend deciding before Phase 5 security hardening)* | **Pending Owner Approval** |
| **D-11** | Brand Identity, Content & Legal Details | **Can be deferred until launch preparation** *(visual identity needed before Phase 5 redesign)* | **Pending Owner Approval** |

---

## 2. Detailed Decision Analysis

### D-01 — Geography and Currency

- **Classification:** **Required before implementation**
- **Approval Status:** **Unconfirmed** (India is noted as a possible primary market, not yet confirmed)
- **Current Repo Facts:** Seeded with 1 region (`Europe`), currency `EUR` (`USD` enabled on store), 7 EU countries (`dk, de, se, fr, es, it, gb`), and `NEXT_PUBLIC_DEFAULT_REGION=dk`. Both [`apps/backend/src/search/helpers/pricing.ts`](file:///Users/aitsmac/brother-store/apps/backend/src/search/helpers/pricing.ts) (`PRICE_CURRENCIES`) and [`apps/storefront/src/lib/search-client.ts`](file:///Users/aitsmac/brother-store/apps/storefront/src/lib/search-client.ts) (`SEARCH_PRICE_CURRENCIES`) hardcode `["eur", "usd"]`.
- **Business Impact:** Determines target customer purchasing power, MRP/price points, payment methods (UPI/COD vs. Stripe/cards), shipping carriers, tax regime (GST vs. VAT/sales tax), and cosmetic regulatory compliance.
- **Technical Impact:** Sets Medusa `Store.supported_currencies`, `Region`, `TaxRegion`, `NEXT_PUBLIC_DEFAULT_REGION`, `RegionStorePolicies`, and requires updating both `PRICE_CURRENCIES` / `SEARCH_PRICE_CURRENCIES` arrays + re-running search index migration (`medusa db:migrate-search`). Note: Medusa v2 stores currency amounts in major units (`convertToLocale` formats without `/100`), so `INR` / `USD` / `EUR` all work cleanly once prices are entered in major units.
- **Realistic Alternatives:**
  1. **Single-Country Launch — India (`IN` / `INR`):** Launch solely in India (`country: "in"`, `currency: "inr"`), single region, single warehouse.
  2. **Single-Country Launch — US (`US` / `USD`) or UK/EU (`GBP`/`EUR`):** Launch in one Western domestic market.
  3. **Multi-Region at Launch (`INR` + `USD`/`EUR`):** Dual regions with international shipping and currency conversion.
- **Cost & Complexity Comparison:**
  - *Option 1 or 2 (Single domestic market):* Lowest operational, shipping, customs, and regulatory complexity (`1` region, `1` currency, `1` tax structure, domestic shipping). Zero cross-border duties or multi-currency price-list overhead.
  - *Option 3 (Multi-region at Day 1):* High complexity—requires dual shipping zones, international courier contracts, customs HS codes/tariffs, multi-currency pricing tables, and multi-jurisdiction cosmetic compliance.
- **Recommended Default Option:** **Single primary market launch (`India / INR` if selling domestically in India)** with international shipping deferred to Phase 2+ expansion. Keep Medusa's multi-region support intact so extra regions can be added cleanly later without refactoring.
- **Must Be Confirmed by Business Owner:**
  1. Confirm primary launch country (is India confirmed as the sole Day-1 market?).
  2. Confirm primary currency (`INR` vs. `USD`/`EUR`/`GBP`) and whether international shipping is out of scope for Phase 1.

---

### D-02 — Payment Gateway and Payment Methods

- **Classification:** **Required before implementation**
- **Approval Status:** **Unconfirmed** (depends directly on `D-01`)
- **Current Repo Facts:** Backend enables only `pp_system_default`. Storefront already installs `@stripe/stripe-js`, `@stripe/react-stripe-js`, `@adyen/adyen-web`, plus `/api/payment-return`, with empty keys. `@medusajs/payment-stripe` and `@medusajs/payment-adyen` are in the Medusa dependency tree, while no Razorpay or Cashfree package is installed.
- **Business Impact:** In India D2C skincare, UPI and Cash on Delivery (COD) account for the majority of checkouts; launching without UPI or COD severely hurts conversion. Conversely, in US/EU, Cards + Apple Pay/Google Pay dominate and COD is rare. Transaction fees (~2% + GST) and COD RTO rates directly affect unit economics.
- **Technical Impact:** Determines backend `Modules.PAYMENT` provider registration, webhook handler (`/hooks/payment/...`), storefront checkout UI button/wrapper (`constants.tsx`, `PaymentWrapper`, `PaymentButton`), refund flows (`refundPaymentWorkflow`), and whether unused `@adyen/adyen-web` / Stripe packages are removed. **Important technical fact:** COD is processed offline, so it is registered as a dedicated Medusa manual/COD provider (`pp_cod_*` or manual provider), separate from the online gateway.
- **Realistic Alternatives:**
  1. **India (`INR`): Razorpay + Native Medusa COD**
     - *Methods:* UPI (Intent/QR/Collect), domestic/international cards, RuPay, netbanking, Indian wallets; COD via Medusa offline provider.
     - *Medusa v2 integration:* Uses community provider (e.g., `@alchemilla/medusa-razorpay` / `medusa-plugin-razorpay-payments`) or clean custom `AbstractPaymentProvider` wrapping official `razorpay` Node SDK with webhook signature verification (`payment.authorized`, `payment.captured`, `payment.failed`).
     - *Fees (standard verified rates):* ₹0 setup/AMC; ~2.0% + 18% GST on domestic cards/UPI standard tiers; up to ~3.0% + GST international cards; instant KYC onboarding.
  2. **India (`INR`): Cashfree Payments + Native Medusa COD**
     - *Methods:* UPI, cards, netbanking, wallets.
     - *Fees:* ₹0 setup/AMC; ~1.75%–1.95% + 18% GST domestic; strong payout tooling; requires custom or community Medusa v2 provider.
  3. **Global / US / EU (`USD`/`EUR`): Stripe (`@medusajs/medusa/payment-stripe`)**
     - *Methods:* Cards, Apple Pay, Google Pay, Link, Klarna/local methods.
     - *Medusa v2 integration:* Official first-party Medusa provider + storefront UI already scaffolded in this repo.
     - *India caveat:* Stripe India is currently invite-only/restricted for new domestic businesses and lacks strong native Indian UPI retail UX compared to Razorpay/Cashfree.
  4. **Medusa Payments (if hosted on Medusa Cloud in supported Western countries):** Managed Stripe Connect flow (requires Medusa Cloud + supported country).
- **Recommended Default Option:**
  - **If India (`INR`) is confirmed in `D-01`:** **Razorpay** (for UPI, cards, wallets, netbanking, dashboard refunds, reliable UPI webhooks) **+ Native Medusa COD provider** (with clear eligibility controls such as order min/max limits or confirmation rules to curb fake COD orders), and remove unused `@adyen/adyen-web` / Stripe storefront SDKs.
  - **If US/EU/UK is confirmed in `D-01`:** **Stripe (`@medusajs/medusa/payment-stripe`)**, leveraging the official backend module and existing storefront integration, and remove unused `@adyen/adyen-web`.
- **Must Be Confirmed by Business Owner:**
  1. Preferred gateway given confirmed geography (`Razorpay` vs. `Cashfree` vs. `Stripe`).
  2. Whether **Cash on Delivery (COD)** is enabled at launch and any rules (order value min/max, optional COD fee or confirmation step, pin-code restrictions).
  3. Whether auto-capture on payment vs. manual capture at dispatch is desired for prepaid orders.

---

### D-03 — Hosting and Deployment Architecture

- **Classification:** **Required before implementation**
- **Approval Status:** **Unconfirmed**
- **Current Repo Facts:** `apps/backend/medusa-config.ts` passes only `databaseUrl` and `http` CORS/secrets to `defineConfig`; `@medusajs/cloud` plugin loads by default. Local `.env` defines `REDIS_URL`, which is **not** wired into `medusa-config.ts` (outside Medusa Cloud, Medusa falls back to in-memory event bus, caching, locking, and workflow engine).
- **Business Impact:** Determines monthly fixed infrastructure spend, operational maintenance burden, deployment velocity, database backup reliability, and latency for target customers (e.g., Mumbai/India region vs. EU/US).
- **Technical Impact:**
  - On **Medusa Cloud**, Redis KV, S3 storage, backups, autoscaling, and transactional email utilities are managed automatically via `EXECUTION_CONTEXT=medusa-cloud`.
  - On **Self-Hosted infrastructure**, `apps/backend/medusa-config.ts` must explicitly wire `@medusajs/medusa/event-bus-redis`, `caching-redis`, `workflow-engine-redis`, and `locking-redis` when `REDIS_URL` is configured (plus external `file-s3` and `notification` email providers) to avoid split-brain state across restarts/workers.
- **Realistic Alternatives:**
  1. **Medusa Cloud (`Launch` tier, from \$99/mo) + Vercel Storefront (Free Hobby / \$20/mo Pro):** Zero-DevOps managed Medusa backend, Postgres, Redis KV, built-in S3, Cloud emails, autoscaling, zero-downtime deploys, automated backups, 0% GMV fee.
  2. **Lean Self-Hosted PaaS (`Railway` / `Render` / `Fly.io` or single regional `VPS` e.g. Mumbai region) + Managed PostgreSQL + Upstash Redis + Vercel Storefront:** Lower initial cash cost (typically ~\$20–\$45/mo total for backend container, Postgres, Redis, and free/pro Vercel), supports picking an India region (e.g., Mumbai `ap-south-1`), requires maintaining Docker/runtime config and backups. *(Wait: exact PaaS monthly spend depends on chosen provider plan and compute sizing.)*
  3. **All-on-Medusa-Cloud (Develop \$29/mo for staging -> Launch \$99/mo for production):** Note: Cloud `Develop` caps compute (~600 hrs/mo) and excludes backups/autoscaling—not suitable for live production.
- **Recommended Default Option:**
  - **Primary recommendation for lowest engineering maintenance:** **Vercel (Next.js storefront) + Medusa Cloud `Launch` (\$99/mo)** when budget permits (~₹8.5k+/mo), eliminating DevOps setup for Postgres, Redis, S3, and backups.
  - **Budget-lean alternative (especially if Mumbai region latency & lower Day-1 fixed cost < \$40/mo matter):** **Vercel (Next.js) + Managed PaaS / Docker VPS (Mumbai region) + Managed PostgreSQL + Managed Redis (Upstash) + Cloudflare R2** — still keeping a single backend monolith and single storefront with zero microservices.
- **Must Be Confirmed by Business Owner:**
  1. Monthly infrastructure budget comfort (~$25–$45/mo lean self-hosted vs. ~$99–$120/mo Medusa Cloud managed).
  2. Preference between minimal ops burden (Medusa Cloud) vs. regional Mumbai hosting / lower cash burn (Self-hosted PaaS + Managed DB/Redis).
  3. Custom domain & subdomains (e.g., `brand.com` / `www.brand.com` + `api.brand.com`).

---

### D-04 — Skincare Catalogue Structure & Data Model

- **Classification:** **Required before implementation**
- **Approval Status:** **Unconfirmed**
- **Current Repo Facts:** Backend uses core `@medusajs/product` models (`Product`, `ProductVariant`, `ProductOption`, `ProductCategory`, `ProductCollection`, `ProductTag`, `metadata`) and `src/search/product.ts` indexes `title`, `description`, `category[]`, `labels[]` (tags), `option_values[]`, and prices. Storefront `ProductTabs` renders hardcoded apparel fields (`Material`, `Country of origin`, `Type`, `Weight`, `Dimensions`).
- **Business Impact:** Clean, structured skincare details drive buyer trust, reduce customer-support questions, enable filtering by skin type/concern, and support cosmetic regulatory labeling requirements. Over-engineering custom database tables for 5–20 products slows development without adding business value.
- **Technical Impact:** Mapping skincare fields onto **standard Medusa entities + structured `product.metadata`** requires **zero custom modules and zero DB migrations**, preserves full Medusa Admin editing (`/app`), and integrates directly with `search-postgres`.

#### Proposed Mapping to Medusa v2 Core Entities

| Attribute | Medusa Core Location | Searchable / Facetable? | Mandatory for Launch? | Notes |
| --- | --- | --- | --- | --- |
| **Product Name & Subtitle** | `product.title`, `product.subtitle` | Yes (`title` weighted 3) | **Mandatory** | e.g., `"Niacinamide 10% + Zinc Serum"` + short benefit line |
| **Description & Handle** | `product.description`, `product.handle` | Yes (`description` weighted 1) | **Mandatory** | SEO-friendly slug + concise overview |
| **Images & Thumbnail** | `product.images[]`, `product.thumbnail`, `variant.images[]` | `thumbnail` retrieved | **Mandatory** | Packshot + texture/back-of-pack label + lifestyle shots |
| **SKU, Price, Inventory** | `product_variant` (`sku`, `manage_inventory`, `allow_backorder`), `PriceSet`, `InventoryLevel` | Price fields indexed per currency | **Mandatory** | Real stock tracking enabled for launch inventory |
| **Size / Formulation Variants** | `product.options[]` (e.g., `Size` -> `30ml`, `50ml`) + `product_variant` | Yes (`option_values[]` facetable) | **Mandatory** (when SKU has >1 variant) | Single-size SKUs can use 1 default variant or `"Size: 50ml"` |
| **Categories & Collections** | `ProductCategory` tree + `ProductCollection` | `category[]` facetable | **Mandatory** (Categories); **Recommended** (Collections) | Categories e.g. Cleansers, Moisturizers, Serums, Sunscreens; Collections e.g. Bestsellers, AM Routine, PM Routine |
| **Skin Types & Concerns** | `ProductTag` (e.g., `Skin:Oily`, `Skin:Sensitive`, `Concern:Acne`, `Concern:Pigmentation`) *and/or* structured arrays in `product.metadata` | Yes (`labels[]` via tags is already facetable in `/store/search`) | **Mandatory** (at least 1 tag/metadata list) | Prefix or clean tag naming enables instant catalog filters |
| **Key Active Ingredients** | `product.metadata.key_actives` (structured JSON array: `[{ name, concentration, purpose }]` or concise strings) | Text display on PDP/cards *(indexed if added to tags/description)* | **Mandatory** | Signature clinical callout for skincare PDPs |
| **Full Ingredients (INCI)** | `product.metadata.ingredients_inci` (string) | Displayed in PDP accordion | **Mandatory** | Essential for transparency & sensitive-skin buyers |
| **Usage Instructions (AM/PM)** | `product.metadata.usage_instructions` + optional `routine_step` | Displayed in PDP accordion | **Mandatory** | Clear step-by-step application & frequency |
| **Warnings & Precautions** | `product.metadata.warnings` (string) | Displayed in PDP accordion | **Mandatory** | Patch test, SPF pairing, external-use warnings |
| **Net Quantity** | `product.metadata.net_quantity` (e.g., `"30 ml / 1.0 fl oz"`) and/or `variant.metadata.net_quantity` | Displayed on PDP/specs | **Mandatory** | Required by retail labeling norms |
| **Shelf Life & Expiry / PAO** | `product.metadata.shelf_life` (e.g., `"24 months from Mfg"`) + optional `pao_months` | Displayed on PDP | **Recommended / Optional** *(Mandatory if required by local law)* | Exact batch expiry lives on physical pack; store shelf-life guidance online |
| **Benefits & Claim Badges** | `product.metadata.benefits[]`, `product.metadata.claims[]` (e.g., `Fragrance-Free`, `Dermatologically Tested`, `Cruelty-Free`) | Displayed cleanly above/below fold | **Optional / Recommended** | Must reflect only substantiated brand claims |
| **Routine Pairing / Cross-Sell** | `product.metadata.pair_with_handles[]` or `ProductCollection` | Related Products section | **Optional (Post-MVP / Nice-to-have)** | Can reuse Medusa related products + collection grouping |

- **Realistic Alternatives:**
  1. **Standard Medusa Entities + Typed `product.metadata` (JSON Schema validated in storefront/Admin helper):** Zero backend schema migrations; editable immediately in Medusa Admin; keeps Medusa core clean.
  2. **Custom Backend Module (`SkincareDetails`) linked via `defineLink`:** Separate Postgres table + custom migrations + custom Admin UI widget. Justified only if building an ingredient glossary across 100+ SKUs or relational filtering by ingredient concentration.
- **Cost & Complexity Comparison:** Option 1 takes hours to adopt in storefront UI with zero maintenance or migration risk; Option 2 adds custom DB migrations, custom Admin extensions, link queries, and test surface for negligible gain at 5–20 SKUs.
- **Recommended Default Option:** **Use standard Medusa entities (`ProductCategory`, `ProductCollection`, `ProductTag`, `ProductOption`, `ProductVariant`) + standardized `product.metadata` schema** (reusing core Medusa with zero custom backend DB tables). Add a small Admin widget only later if operators want form-based validation instead of Medusa Admin's built-in JSON metadata editor.
- **Must Be Confirmed by Business Owner:**
  1. Confirm initial category taxonomy (e.g., Cleansers, Moisturizers, Serums, Sunscreens — any others?) and variant pattern (sizes only, or bundles/kits too?).
  2. Confirm exact mandatory vs. optional skincare attributes from the list above (especially regulatory fields: net quantity, shelf life, warnings).
  3. Confirm whether any storefront filter beyond Category + Skin Type + Skin Concern + Price is needed at launch.

---

### D-05 — Shipping and Fulfillment Model

- **Classification:** **Can be decided during implementation** *(policy thresholds & workflow needed before Phase 4 shipping setup)*
- **Approval Status:** **Unconfirmed**
- **Current Repo Facts:** Seeded with `"European Warehouse"`, `manual_manual` fulfillment, flat options (10 EUR/USD), `RegionStorePolicies` in `region.metadata` (`shipping_rate`, `handling_days_min/max`, `transit_days_min/max`), and `FreeShippingPriceNudge` UI component that reads `item_total` rules on Medusa shipping options.
- **Business Impact:** Fragile skincare bottles (glass serums/droppers), liquid leakage rules, shipping fee thresholds (e.g., free shipping above ₹499 or ₹599), COD serviceability, RTO rates, and reverse pickup quality heavily affect customer reviews and profit margin.
- **Technical Impact:** Medusa handles multiple shipping options, conditional `item_total` pricing rules (for free shipping thresholds), fulfillments with tracking numbers, and returns/order cancellations out of the box via `manual_manual`. Automated courier booking/label generation requires either manual CSV/portal upload or a custom `AbstractFulfillmentProviderService`.
- **Realistic Alternatives:**
  1. **Manual Fulfillment in Medusa + Courier Aggregator Dashboard (e.g., Shiprocket if India, or Shippo/EasyPost if US/EU):**
     - Orders confirmed in Medusa -> fulfilled via Shiprocket/aggregator panel (CSV or lightweight API sync later), tracking number pasted/synced back to trigger dispatch email.
     - Zero volume commitment, access to 15+ couriers (Delhivery, BlueDart, Xpressbees, etc.), built-in NDR/RTO management, Early COD, and reverse pickup workflows.
  2. **Direct 3PL Carrier Contract (e.g., Delhivery Direct / BlueDart):**
     - Better per-shipment rates at scale (typically 1,000–3,000+ orders/month), single network consistency, strict volumetric weight rules; higher minimum volume/contract barrier at Day 1.
  3. **Full Custom Fulfillment API Integration at Launch:**
     - Real-time pin-code serviceability check on PDP/checkout + automated AWB/webhook status sync in Medusa. Higher engineering cost before order volume validates unit economics.
- **Recommended Default Option:**
  - **Phase 1 Operations:** Start with **`manual_manual` fulfillment** in Medusa + configured **tiered Medusa Shipping Options** (Flat-rate standard shipping below threshold + Free shipping above owner-chosen `item_total` threshold + accurate `RegionStorePolicies` SLAs) paired operationally with **Shiprocket** (if India) or a lightweight aggregator portal manually / via CSV. Defer real-time courier API webhooks & PDP pin-code checks unless high COD RTO rate makes instant serviceability checking mandatory at launch.
- **Must Be Confirmed by Business Owner:**
  1. Dispatch origin location (city/state/warehouse or 3PL).
  2. Flat shipping charge, Express option (yes/no), and Free-Shipping threshold amount.
  3. Expected handling & delivery SLA days (e.g., 1–2 days dispatch, 3–5 days delivery).
  4. Whether automated courier AWB/webhook integration is needed at Day 1 or manual/CSV dispatch via Shiprocket/3PL suffices for initial order volume (~5–20 SKUs).

---

### D-06 — Transactional Email Provider

- **Classification:** **Can be decided during implementation** *(required before live order/auth testing and launch)*
- **Approval Status:** **Unconfirmed**
- **Current Repo Facts:** Backend defaults to `@medusajs/medusa/notification-local` (`feed` channel only—sends zero emails). `@medusajs/notification-sendgrid` is already in `node_modules`. Medusa v2.25.7 has one built-in `configurable-notifications` subscriber (`order.created`), while storefront `OrderDetails` already claims a confirmation email was sent and `customer.ts` + `/verify-account` trigger `sdk.auth.verification.request`.
- **Business Impact:** Customers expect immediate order confirmation, shipment tracking, refund confirmations, and self-service password reset emails. Failing to send authenticated SPF/DKIM emails destroys trust and support capacity.
- **Technical Impact:** Requires wiring a `Modules.NOTIFICATION` email provider (`email` channel) in `medusa-config.ts` and adding lightweight event subscribers in `apps/backend/src/subscribers/` for required triggers:
  - Order placed / created confirmation
  - Shipment created / tracking update
  - Password reset (`auth.password_reset`)
  - Account email verification (`auth.verification_requested`, if verification enabled)
  - Order refund / cancellation notification
  - Order transfer request (`order.transfer_requested`)
- **Realistic Alternatives:**
  1. **Resend (Custom thin `AbstractNotificationProviderService` + React Email templates):**
     - Permanent free tier: **3,000 emails/month** (100/day cap); Pro at **$20/mo** (50,000 emails). Best modern TypeScript DX and crisp HTML/React templates.
  2. **SendGrid (`@medusajs/medusa/notification-sendgrid`):**
     - Official Medusa provider already installed in `node_modules` (zero custom provider code), dynamic templates in SendGrid UI.
     - *Pricing note:* Permanent free tier retired; offers 60-day trial (100/day) then paid Essentials from **~$19.95/mo** (up to 50,000 emails).
  3. **AWS SES:**
     - Lowest marginal cost at scale (**~$0.10–$0.16 per 1,000 emails**, pay-as-you-go), requires exiting AWS sandbox, custom provider wrapper (`@aws-sdk/client-ses`), and DNS/IAM setup.
  4. **Medusa Cloud Built-in Email:** Available automatically if hosting on Medusa Cloud (`D-03`).
- **Recommended Default Option:**
  - **If self-hosting (`D-03`):** **Resend** (permanent 3,000 emails/mo free tier covers early D2C launch easily, clean React Email templates) — or **SendGrid** only if zero custom provider code is preferred over the ~$20/mo ongoing fee.
  - **If on Medusa Cloud (`D-03`):** Use **Medusa Cloud Email** (or Resend for custom branded sender domain control).
- **Must Be Confirmed by Business Owner:**
  1. Preferred transactional email provider (`Resend` vs. `SendGrid` vs. `AWS SES` vs. `Medusa Cloud Email`).
  2. Verified sender address & domain (e.g., `orders@yourbrand.com`) once domain is chosen (`D-11`).
  3. Confirm Day-1 mandatory triggers: Order Confirmation, Shipment Tracking, Password Reset, Cancellation/Refund, plus whether Account Email Verification at signup is required (`D-09`).

---

### D-07 — Media and Object Storage

- **Classification:** **Can be decided during implementation** *(needed before real catalog media upload)*
- **Approval Status:** **Unconfirmed**
- **Current Repo Facts:** Backend defaults to `file-local` (`/uploads`, ephemeral in containers/serverless). Storefront `next.config.js` was updated in Phase 3 to remove `images: { unoptimized: true }` (allowing Next.js image optimization for responsive WebP/AVIF delivery) and already supports `MEDUSA_CLOUD_S3_HOSTNAME` / `MEDUSA_CLOUD_S3_PATHNAME` env config. `@medusajs/file-s3` is already installed in `node_modules`.
- **Business Impact:** High-resolution skincare packshots, texture swatches, and before/after or routine images are central to brand trust and mobile Core Web Vitals (LCP). Serving unoptimized multi-MB images over mobile data hurts conversion; ephemeral container disks lose uploaded product photos on redeploy.
- **Technical Impact:** Configure `@medusajs/medusa/file` with `@medusajs/medusa/file-s3` in `medusa-config.ts` (for S3 or S3-compatible Cloudflare R2) and whitelist the public CDN hostname in `apps/storefront/next.config.js` `images.remotePatterns`.
- **Realistic Alternatives:**
  1. **Cloudflare R2 + `@medusajs/medusa/file-s3` + Next.js `<Image>` optimization:**
     - **~$0.015/GB/mo** storage, **$0.00 egress**, native integration with installed `@medusajs/file-s3`; Next.js/Vercel image optimizer handles responsive sizing/WebP/AVIF conversion cleanly for 5–20 products.
  2. **Medusa Cloud Built-in S3 (if on Medusa Cloud `D-03`):** Zero extra setup; auto-configured via `MEDUSA_CLOUD_S3_*`.
  3. **AWS S3 + CloudFront:** ~\$0.023/GB storage + \$0.09/GB egress after 100GB (or CloudFront pricing), more AWS IAM/CDN config than R2.
  4. **Cloudinary:** Free tier (~25GB credits) then **~\$89–\$99/mo**; requires building a custom Medusa file provider; overkill for 5–20 SKUs when Next.js `<Image>` already optimizes responsive sizes.
- **Recommended Default Option:**
  - **Medusa Cloud S3** if choosing Medusa Cloud (`D-03`), otherwise **Cloudflare R2 via `@medusajs/medusa/file-s3`** + **Next.js `<Image>` optimization** (`unoptimized: false` with R2 public custom domain in `remotePatterns`). Zero egress fees, zero custom provider code, fast CDN delivery.
- **Must Be Confirmed by Business Owner:**
  1. Confirm preferred storage bucket (`Cloudflare R2` vs. `AWS S3` vs. `Medusa Cloud S3`), aligned with `D-03`.
  2. Confirm whether video media (e.g., texture application clips) is planned on PDPs at launch or static imagery only.

---

### D-08 — Pricing, Tax, and Returns Policy

- **Classification:** **Required before implementation** *(tax-inclusive vs. tax-exclusive mode affects Phase 4 pricing setup; legal text finalized before launch)*
- **Approval Status:** **Unconfirmed** *(Requires tax & legal counsel verification)*
- **Current Repo Facts:** Tax regions seeded with `tp_system` (0% default rate unless configured). Medusa Pricing supports `PricePreference` (`is_tax_inclusive` per `region_id` or `currency_code`) and `Region.automatic_taxes`. `region.metadata` drives `/shipping` and `/returns` summary text (`return_window_days: 30`, `free_returns: false`), while `/terms`, `/privacy`, `/contact` carry `<PlaceholderNotice />`.
- **Business Impact:** Displaying unexpected taxes at checkout increases cart abandonment—particularly in India/EU where consumers expect MRP / tax-inclusive pricing—whereas US shoppers expect sales tax calculated at checkout. Unclear skincare return rules expose the store to hygiene losses and payment/COD disputes.
- **Technical Impact:** Sets `Region.automatic_taxes`, `PricePreference.is_tax_inclusive`, `TaxRegion` + `TaxRate` rules (e.g., GST HSN cosmetic rates vs. VAT vs. US state tax provider), invoice/order summary labels, `RegionStorePolicies` metadata, and cancellation eligibility logic before fulfillment.
- **Realistic Alternatives:**
  1. **Tax-Inclusive Pricing (e.g., India GST-inclusive MRP or UK/EU VAT-inclusive):** Catalog prices equal final customer item price; Medusa calculates embedded tax breakdown using `is_tax_inclusive: true` + configured `TaxRate` (subject to tax advisor confirmation of HSN/rate splits).
  2. **Tax-Exclusive Pricing (e.g., US sales tax):** Base catalog price + tax added at checkout once shipping address is entered; requires nexus evaluation and potentially a tax provider (Avalara/TaxJar/Stripe Tax) if selling across US states.
- **Skincare Return, Refund & Cancellation Considerations (*Not Legal Advice — Requires Professional Confirmation*):**
  - **Returns:** Standard cosmetic hygiene practice limits returns to **damaged, defective, leaked, expired, or wrong items** (or unopened/sealed items within e.g. 7–14 days with unboxing proof), while **opened/used skincare items are typically non-returnable** (except verified adverse reaction/defect policies if offered by the brand).
  - **Cancellations:** Prepaid orders generally allow cancellation **before fulfillment/AWB dispatch** with full gateway refund; post-dispatch cancellations follow return/refusal rules.
  - **COD Cancellation & RTO Implications:** High COD cancellation/refusal creates round-trip freight loss and inventory lockup. Common D2C controls include disabling cancellation only after AWB dispatch, verifying suspicious COD orders (OTP/WhatsApp confirmation or max COD order cap), and tracking repeat-RTO phone/addresses before shipping.
- **Recommended Default Option:**
  - If India/EU (`D-01`): Configure **tax-inclusive pricing** (`PricePreference.is_tax_inclusive = true`, `automatic_taxes = true`) with tax rates verified by your CA/tax advisor.
  - Start with strict **sealed/unopened or damaged-on-arrival return policy** (e.g., 7–14 days return request window, exact terms drafted/reviewed by legal counsel) and allow pre-dispatch order cancellations.
- **Must Be Confirmed by Business Owner & Legal/Tax Advisor:**
  1. Confirm **tax-inclusive vs. tax-exclusive** display and applicable tax rates/HSN codes for your skincare products (tax advisor sign-off).
  2. Confirm **return window (days)**, eligibility (sealed/damaged-only vs. satisfaction guarantee), who bears return shipping (`free_returns`), refund processing SLA (e.g., 5–7 business days), and COD cancellation/RTO guardrails (legal review).

---

### D-09 — Authentication and Customer Accounts

- **Classification:** **Can be decided during implementation**
- **Approval Status:** **Unconfirmed**
- **Current Repo Facts:** Supports guest checkout (`email` on cart) and `emailpass` login/register; backend email verification flow (`/verify-account`) is wired in storefront when backend requires verification; `ProfileEmail` is read-only (no self-service email change); `ProfilePassword` is a disabled stub commented out on `/account/profile`; `Orders`, `Addresses`, `Order Transfer`, and `CartMismatchBanner` exist. `@medusajs/auth-google` is installed in backend `node_modules` (`auth-emailpass` active by default).
- **Business Impact:** Mandatory registration or slow email-verification gates cause guest checkout drop-off; missing password reset locks returning customers out of order history.
- **Technical Impact:**
  - Implementing **Forgot Password / Reset Password** uses built-in Medusa routes (`POST /auth/customer/emailpass/reset-password` -> `auth.password_reset` event -> email link -> `POST /auth/customer/emailpass/update`) plus a storefront reset page + `D-06` email subscriber.
  - Implementing **Authenticated in-account password change** requires re-authenticating old password or using token flow cleanly (replacing the commented `ProfilePassword` stub).
  - Adding **Google OAuth** uses `@medusajs/medusa/auth-google` + callback handler; **Phone OTP** (popular in India D2C) requires a custom Medusa `AbstractAuthModuleProvider` + SMS/WhatsApp OTP service (e.g., MSG91/Twilio/Razorpay Magic).
- **Realistic Alternatives:**
  1. **Pragmatic Launch Scope:** Guest checkout enabled + optional Email/Password accounts + **real Password Reset ("Forgot Password")** + **Profile (Name/Phone/Billing), Saved Addresses, and Order History**; keep `ProfileEmail` read-only at launch; optional or deferred signup email verification depending on friction preference.
  2. **Enhanced Social / OTP Login:** Add Google OAuth and/or Phone OTP login.
- **Recommended Default Option:**
  - **Phase 1 Launch Scope:** Guest checkout always available (no forced signup) + Email/Password login & registration + real **Forgot/Reset Password** email flow (requires `D-06`) + read-only email (`ProfileEmail`) + full Order History & Saved Addresses. Make email verification **non-blocking or optional** at launch if minimizing friction, and defer Phone OTP / Google OAuth / verified self-service email change to post-launch unless India Mobile OTP is explicitly prioritized.
- **Must Be Confirmed by Business Owner:**
  1. Should email verification be required before first login, or skip verification gate at launch to minimize signup friction?
  2. Is Email/Password + Guest Checkout sufficient for Phase 1, or is Phone OTP / Google Login mandatory for launch?
  3. Is keeping login email read-only (support-assisted change) acceptable at Phase 1?

---

### D-10 — UCP and Agentic Commerce Endpoints

- **Classification:** **Can be decided during implementation** *(recommend finalizing before Phase 5 security hardening)*
- **Approval Status:** **Unconfirmed**
- **Current Repo Facts:** Starter includes `/.well-known/ucp`, `/ucp/mcp` (MCP JSON-RPC), `/ucp/v1/*` (REST cart/catalog/checkout sessions), `/buy/[items]` permalink cart builder, `/llms.txt`, and `/[countryCode]/products/[handle].md`. Audit/inspection confirmed:
  - `/ucp/*` and `/buy/*` bypass Next.js country middleware.
  - `withIdempotency` in [`apps/storefront/src/lib/ucp/operations.ts`](file:///Users/aitsmac/brother-store/apps/storefront/src/lib/ucp/operations.ts) stores keys in an in-memory `Map` (single-process only).
  - Unauthenticated external requests can trigger cart creation against the storefront publishable API key (`POST /ucp/v1/cart`, `POST /ucp/v1/checkout-sessions`, `/buy/[items]`).
  - API checkout cannot complete payment autonomously (`requires_escalation` redirects user to storefront `continue_url`).
- **Business Impact:** For a brand-new 5–20 SKU D2C skincare store, active transactional agentic APIs (`UCP` / `MCP`) provide minimal near-term revenue while widening the unauthenticated cart-creation / bot-abuse surface and carrying unused maintenance code (~1,000+ lines in `src/lib/ucp/`, `src/app/ucp/`, `src/app/buy/`). Meanwhile, read-only `/llms.txt` and `.md` product specs help AI search discovery safely with negligible risk.
- **Technical Impact:** Pruning transactional UCP/MCP/permalink routes removes `<link rel="ucp">` in `layout.tsx`, `Link` header in `next.config.js`, `/ucp/*`, `/buy/*`, `/.well-known/ucp`, and `src/lib/ucp/*`. Keeping them cleanly in production requires adding rate-limiting, shared Redis idempotency (if multi-instance), and monitoring.
- **Realistic Alternatives:**
  1. **Prune Transactional UCP/MCP, Keep Read-Only AI Discovery (`llms.txt` + `.md`):** Remove `/ucp/*`, `/buy/[items]`, `/.well-known/ucp`, and UCP headers; retain `/llms.txt` and `/products/[handle].md` for AI/SEO readability.
  2. **Remove All Agentic Endpoints Completely:** Strip UCP, MCP, `/buy/*`, `llms.txt`, and `.md` routes for smallest codebase footprint.
  3. **Retain All UCP Endpoints + Add Rate Limiting:** Keep full starter UCP capability and protect mutation endpoints before launch.
- **Recommended Default Option:** **Alternative 1 (Remove transactional `/ucp/*`, `/buy/*`, `/.well-known/ucp` at launch; retain lightweight read-only `/llms.txt` and `/products/[handle].md`).** *(Note: Do not remove anything during Phase 4—await owner approval before Phase 5 execution.)*
- **Must Be Confirmed by Business Owner:**
  1. Confirm whether to **remove**, **prune to read-only (`llms.txt`/`.md`)**, or **retain & harden** UCP/MCP agentic commerce routes.

---

### D-11 — Brand Identity, Visual Assets, Content & Launch Requirements

- **Classification:** **Can be deferred until launch preparation** *(Core visual assets & brand name required before Phase 5 storefront redesign)*
- **Approval Status:** **Unconfirmed**
- **Current Repo Facts:** Storefront hardcodes `"Medusa Store"` across [`site.ts`](file:///Users/aitsmac/brother-store/apps/storefront/src/lib/util/site.ts) and 10+ UI/layout files; legal/contact pages (`/privacy`, `/terms`, `/contact`) display `<PlaceholderNotice />`; no custom brand photography, palette, or typography exists yet.
- **Business Impact:** Brand identity defines trust, positioning (clinical-minimal affordable skincare), SEO/OpenGraph presentation, and legal accountability. Engineering cannot complete Phase 5 visual design or Phase 6 launch compliance without these inputs.
- **Technical Impact:** Centralized configuration in `site.ts` / `tailwind.config.js` / layout fonts / metadata / policy templates replaces all `"Medusa Store"` placeholders cleanly once supplied.

#### Required Owner Deliverables Checklist (Before Phase 5 Design & Phase 6 Launch)

| Item | Needed By | Owner Responsibility |
| --- | --- | --- |
| **Brand Name & Tagline** | Phase 5 Start | Supply finalized brand name + short positioning tagline |
| **Logo Suite & Favicon** | Phase 5 Start | SVG primary logo, monochrome mark, square favicon / Apple touch icon |
| **Color Palette & Typography** | Phase 5 Start | Approve clinical minimal palette + font pairing (or approve architect-proposed minimal tokens) |
| **Product Photography** | Phase 5 Start | High-res packshots (consistent background), texture/swatch shots, back-of-pack/INCI shot, hero/lifestyle visuals |
| **Brand Story & Tone of Voice** | Phase 5 Start | About/philosophy copy, ingredient ethos, voice guidelines (clinical, honest, accessible) |
| **Product Copy & Claims** | Phase 4/5 | Final titles, descriptions, active percentages, full INCI, usage instructions, warnings, verified claims per SKU |
| **Legal Entity & Support Info** | Phase 6 Launch | Registered company name, physical business address, customer support email/hours, social URLs, tax ID (e.g., GSTIN if India), drafted Privacy/Terms/Shipping/Returns copy |

- **Recommended Default Option:** Adopt a **minimal, clinical neutral palette + clean sans-serif/editorial typography system** in Phase 5 (`beminimalist.co` / `dermatouch.com` / `skinhealthandyou.com` clarity) using placeholder slots strictly until the owner supplies finalized brand name, logos, packshots, and legal copy.
- **Must Be Confirmed by Business Owner:**
  1. Target date or status of Brand Name, Logo, Product Photography, and Legal Entity details.
  2. Confirmation on whether Phase 5 should propose neutral clinical design tokens + typography first while awaiting final photography/brand name.

---

## 3. Summary Table for Stakeholder Sign-Off

| ID | Decision | Recommended Default (Subject to Approval) | Urgency | Owner Confirmation Needed |
| --- | --- | --- | --- | --- |
| **D-01** | Geography & Currency | Single primary country/currency (e.g., `India / INR` if India-focused) | **Before Implementation** | Primary launch country, currency, domestic vs. international |
| **D-02** | Payment Gateway | **Razorpay + Medusa COD** (if India) or **Stripe** (if US/EU) | **Before Implementation** | Gateway choice, COD rules/limits, auto vs. manual capture |
| **D-03** | Hosting Architecture | **Vercel + Medusa Cloud Launch (\$99/mo)** OR **Vercel + Lean Regional PaaS/Postgres/Upstash/R2** | **Before Implementation** | Budget tier, Cloud vs. self-hosted preference, domain |
| **D-04** | Skincare Catalog Model | Core Medusa entities + tags (`skin`/`concern`) + structured `product.metadata` (0 custom tables) | **Before Implementation** | Categories, variants, mandatory vs. optional PDP attributes |
| **D-05** | Shipping & Fulfillment | `manual_manual` + tiered free-shipping rule + **Shiprocket** (India) / manual dispatch Phase 1 | **During Implementation** | Warehouse city, rates, free-shipping threshold, SLA days |
| **D-06** | Transactional Email | **Resend** (self-hosted, 3k/mo free) or **Medusa Cloud Email** | **During Implementation** | Provider choice, sender email/domain, Day-1 triggers |
| **D-07** | Media & Object Storage | **Cloudflare R2** (`@medusajs/file-s3`) + Next.js `<Image>` optimization | **During Implementation** | Storage choice, whether PDP product videos are needed |
| **D-08** | Pricing, Tax & Returns | Tax-inclusive MRP + GST/VAT (if IN/EU); sealed/damaged-only return window | **Before Implementation** *(pricing mode)* / **Launch** *(legal text)* | Tax-inclusive vs. exclusive, return window & rules (advisor verified) |
| **D-09** | Auth & Customer Accounts | Guest checkout + Email/Password + Forgot Password + Orders; email read-only | **During Implementation** | Verification requirement at signup, Phone OTP / Google login need |
| **D-10** | UCP & Agentic Commerce | Remove transactional `/ucp/*` & `/buy/*`; keep read-only `llms.txt` & `.md` | **During Implementation** | Retain, prune to read-only, or remove all agentic routes |
| **D-11** | Brand Identity & Legal | Minimal clinical design system; await owner brand/photo/legal pack | **Before Phase 5 / Launch** | Brand name, logo, photography, legal/entity details |
