# Phase 2 — Business & Commerce Decision Register

**Project:** Single-Brand D2C Skincare & Beauty E-Commerce Store (`derma-ecom`)  
**Scope:** Decisions derived from [REPOSITORY-AUDIT.md](file:///Users/aitsmac/brother-store/docs/01-discovery/REPOSITORY-AUDIT.md) Section 12 and codebase findings.  
**Rule:** Business decisions are **not invented** here; every unresolved question is listed explicitly for stakeholder confirmation.

---

## Decision Classification Legend

| Timing Class | Meaning |
| --- | --- |
| **Required before implementation** | Blocks or shapes Phase 3/4 technical setup (currencies, search schema, payment/email/hosting architecture, core catalog model). |
| **Can be decided during implementation** | Needed during Phase 4/5 feature and design work, without blocking immediate code remediation. |
| **Can be deferred until launch preparation** | Needed for production cutover, legal compliance sign-off, or live credentials, not local/staging buildout. |

---

## 1. Decision Register

### D-01: Target Geography, Currency, and Region
- **Timing:** **Required before implementation** (specifically before Phase 4 commerce setup; affects Phase 3 search/currency defaults)
- **Current Repo State:** Seeded with 1 region (`Europe`), currency `EUR` (`USD` also enabled on store), 7 EU countries (`dk, de, se, fr, es, it, gb`), and `NEXT_PUBLIC_DEFAULT_REGION=dk`. Both `apps/backend/src/search/helpers/pricing.ts` (`PRICE_CURRENCIES`) and `apps/storefront/src/lib/search-client.ts` (`SEARCH_PRICE_CURRENCIES`) hardcode `["eur", "usd"]`.
- **Impact:** Changing target country/currency requires updating Medusa Region/Store currencies, `NEXT_PUBLIC_DEFAULT_REGION`, and both search currency arrays (plus running `medusa db:migrate-search`).
- **Unresolved Questions:**
  1. Which country or countries are we launching in at Day 1 (e.g., India only, US, UK, EU, or multi-region)?
  2. What is the primary store currency (e.g., `INR`, `USD`, `EUR`, `GBP`), and do we need multi-currency at launch?

### D-02: Payment Gateway & Payment Methods
- **Timing:** **Required before implementation** (before Phase 4 checkout integration)
- **Current Repo State:** Backend only enables `pp_system_default` (manual test provider). Storefront includes UI scaffolding and client dependencies for Stripe (`@stripe/react-stripe-js`), Medusa Payments, Adyen (`@adyen/adyen-web`), and Manual Payment, with all payment env keys currently `EMPTY`.
- **Impact:** Determines which Medusa payment provider module to install/configure, whether `/api/payment-return` redirect handling is used, whether unused Stripe/Adyen packages should be pruned from `apps/storefront`, and whether Cash on Delivery (COD) / UPI / Cards are needed.
- **Unresolved Questions:**
  1. Which primary payment gateway will we use (e.g., Razorpay for India, Stripe for US/EU/global, Adyen, or Medusa Payments)?
  2. Will Cash on Delivery (COD) be offered, and if so, should it have eligibility rules (order value caps, verification)?
  3. Should unused payment SDKs (e.g., Adyen if using Stripe/Razorpay) be removed from the storefront bundle?

### D-03: Hosting, Deployment & Runtime Infrastructure
- **Timing:** **Required before implementation**
- **Current Repo State:** Local Postgres 16.16 running; `REDIS_URL` is set in `apps/backend/.env` but **not** wired in `apps/backend/medusa-config.ts` (so local/non-Cloud runs use in-memory event bus, workflow engine, caching, and locking). `@medusajs/cloud` plugin is enabled by default in `defineConfig`.
- **Impact:** On Medusa Cloud, Redis, S3, Search, and Cloud emails are wired automatically via environment context. If self-hosting (VPS/Docker/Render/Railway/Vercel + managed Postgres), `medusa-config.ts` must explicitly configure Redis modules (`event-bus-redis`, `caching-redis`, `workflow-engine-redis`, `locking-redis`), file storage, and notification providers.
- **Unresolved Questions:**
  1. Will production run on **Medusa Cloud** (+ Vercel or Cloud storefront), or **self-hosted** infrastructure (specify platform)?
  2. Will backend and storefront share a domain/subdomain setup (e.g., `shop.brand.com` and `api.brand.com`)?

### D-04: Skincare Product Attributes & Catalog Structure
- **Timing:** **Required before implementation** (before Phase 4 catalog setup & Phase 5 PDP/filter UI)
- **Current Repo State:** Backend uses standard Medusa `product`, `product_variant`, `product_option`, `product_category`, `product_collection`, `product_tag`, and `metadata`. Storefront `ProductTabs` renders hardcoded `Material`, `Country of origin`, `Type`, `Weight`, and `Dimensions`.
- **Impact:** For 5–20 skincare SKUs, storing structured attributes in Medusa `product.metadata` (plus `categories` for product type like Cleansers/Serums/Sunscreens, `collections` for routines/featured rails, `options` for size/ml, and `tags` for skin types/concerns) avoids custom DB tables/migrations while powering rich skincare PDPs and filters. If ingredient/routine relations ever require cross-product querying or Admin custom UI tables, an Admin widget or minimal module link could be added later.
- **Unresolved Questions:**
  1. Which product attributes must appear on every skincare PDP (e.g., key actives + concentrations, skin type suitability, concerns targeted, full INCI ingredients list, AM/PM usage steps, net volume, pH, shelf life/PAO, dermatologically tested / fragrance-free / vegan claims)?
  2. Do products have variants (e.g., `30 ml` / `50 ml` travel vs. full size, tinted shades) or mostly single-SKU items, and do you want curated combo kits/bundles?
  3. How should the initial 5–20 products be categorized (by category/routine step, concern, or both)?

### D-05: Shipping & Fulfillment Model
- **Timing:** **Can be decided during implementation** (needed in Phase 4 before shipping option setup)
- **Current Repo State:** Seeded with `"European Warehouse"` (`DK`), `manual_manual` fulfillment, flat `Standard Shipping` (10) and `Express Shipping` (10), and `FreeShippingPriceNudge` component that inspects shipping options with `item_total` price rules (`amount === 0`). Region metadata stores shipping rate & SLA days for `/shipping` page and JSON-LD.
- **Unresolved Questions:**
  1. Where is inventory fulfilled from (single warehouse/3PL location)?
  2. What shipping tiers do you want (e.g., flat rate below threshold + free shipping above X, express option)?
  3. Do you need automated carrier/aggregator integration at launch (e.g., Shiprocket, EasyPost, Shippo), or manual fulfillment/CSV export in Medusa Admin for Phase 1?
  4. What are the realistic handling and transit SLA day ranges?

### D-06: Transactional Email Provider
- **Timing:** **Can be decided during implementation** (required before Phase 4 testing of order/auth emails and before launch)
- **Current Repo State:** Backend defaults to `@medusajs/medusa/notification-local` (`feed` channel only—no emails are sent). Storefront claims confirmation emails are sent (`OrderDetails`) and supports email verification (`/verify-account`) and order transfer emails.
- **Unresolved Questions:**
  1. Which email service will send transactional emails (e.g., Resend, SendGrid, AWS SES, Postmark, or Medusa Cloud Email if on Medusa Cloud)?
  2. Which transactional triggers are mandatory for Day 1 (order placed, shipment dispatched, email verification, password reset, order transfer)?

### D-07: Product Image & File Storage
- **Timing:** **Can be decided during implementation** (needed before real catalog upload & production build)
- **Current Repo State:** Backend uses `@medusajs/medusa/file-local` (writes to local filesystem `/uploads`, ephemeral in containers). Storefront `next.config.js` sets `images: { unoptimized: true }` and conditionally allows `MEDUSA_CLOUD_S3_HOSTNAME`.
- **Unresolved Questions:**
  1. Which object storage will store product & editorial images (e.g., AWS S3, Cloudflare R2, Supabase Storage, or Medusa Cloud S3)?
  2. Will Next.js `<Image>` optimization (`unoptimized: false` with configured `remotePatterns`) be enabled in production for mobile LCP performance?

### D-08: Tax & Return-Policy Requirements
- **Timing:** **Can be decided during implementation** (legal wording finalized before launch preparation; tax behavior needed in Phase 4 pricing setup)
- **Current Repo State:** Tax regions use `tp_system` (0% default unless configured). `region.metadata` holds `return_window_days: 30`, `free_returns: false`, and `/returns` renders generic mail-return text; `/terms`, `/privacy`, `/contact` contain starter placeholder notices.
- **Unresolved Questions:**
  1. Are catalog prices **tax-inclusive** (e.g., GST-inclusive MRP in India, VAT-inclusive in EU/UK) or **tax-exclusive** (e.g., US sales tax added at checkout)? What tax rates apply?
  2. What is your skincare return/refund policy (e.g., unopened/damaged-only within 7/14/30 days, non-returnable opened personal care items, free vs. customer-paid return shipping)?

### D-09: Customer Authentication & Account Scope
- **Timing:** **Can be decided during implementation**
- **Current Repo State:** Email/password auth (`emailpass`) with optional backend email verification; guest checkout supported; `ProfileEmail` and `ProfilePassword` UI components are non-functional stubs.
- **Unresolved Questions:**
  1. Should email verification be required at signup, optional, or omitted to reduce friction?
  2. Do customers need self-service password change/reset in Phase 1?
  3. Is social login (Google) or phone OTP needed later, or is guest checkout + email/password sufficient for Phase 1?

### D-10: Agentic Commerce Endpoints (UCP / MCP / `llms.txt` / `.md`)
- **Timing:** **Can be decided during implementation**
- **Current Repo State:** Starter ships `/.well-known/ucp`, `/ucp/mcp`, `/ucp/v1/*`, `/buy/[items]`, `/llms.txt`, and `/products/[handle].md`. Note that `/ucp/*` and `/buy/*` bypass country middleware and hold an in-memory idempotency cache; UCP checkout cannot collect payments via API (`requires_escalation` -> `continue_url`).
- **Unresolved Questions:**
  1. Do you want to retain these UCP/agentic endpoints as part of the storefront, or disable/remove `/ucp/*`, `/buy/*`, and `/.well-known/ucp` until intentionally supported and security-hardened?

### D-11: Brand Identity, Content & Launch Enhancements
- **Timing:** **Can be deferred until launch preparation** (brand name needed by Phase 5 visual design; legal text and domain by launch)
- **Current Repo State:** Brand name hardcoded as `"Medusa Store"` across 10+ files; policy pages carry starter placeholder copy; no reviews, CMS, or analytics integrated.
- **Unresolved Questions:**
  1. What are the finalized brand name, domain name, support email, and social handles?
  2. Which post-MVP features are out of scope for Phase 1 vs. planned later (e.g., verified buyer reviews, skin quiz, ingredient glossary, analytics/Pixel tracking)?
