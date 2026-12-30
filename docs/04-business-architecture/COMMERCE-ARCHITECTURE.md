# Phase 4 — Commerce Architecture Blueprint

**Project:** Single-Brand D2C Skincare & Beauty E-Commerce Store (`derma-ecom`)
**Platform Stack:** Medusa v2.25.7 (`apps/backend`) + Next.js 16.5.1 (`apps/storefront`) + PostgreSQL 16.16
**Architectural Constraint:** Pragmatic single-brand modular monolith. Reuse Medusa v2 core modules and `core-flows` workflows; zero microservices, zero multi-tenancy, zero modifications to Medusa core.

---

## 1. High-Level System Architecture

```mermaid
flowchart TB
    subgraph Edge["Browser / Mobile Customer"]
        Client["Storefront UI (Next.js Client Components)<br/>Search Drawer, InstantSearch, Cart, Checkout"]
    end

    subgraph Next["apps/storefront (Next.js 16.5.1)"]
        MW["Edge Middleware<br/>Region & Country Prefix Resolution"]
        RSC["App Router RSC & Server Actions<br/>Catalog, Skincare PDP, Cart, Account, Policies"]
        ImgOpt["Next.js Image Optimizer<br/>WebP / AVIF + Responsive Sizing"]
    end

    subgraph Medusa["apps/backend (Medusa v2.25.7)"]
        StoreAPI["Store API (/store/*) + Auth (/auth/*)<br/>+ POST /store/search"]
        Hooks["Payment Webhooks (/hooks/payment/*)"]
        Admin["Medusa Admin UI (/app)"]
        Core["Core Commerce Modules & Core Flows<br/>Product, Pricing, Cart, Order, Tax,<br/>Customer, Inventory, Fulfillment, Promotion"]
        Search["Search Module (search-postgres)<br/>Native GIN / Trigram"]
        Subscribers["App Subscribers (src/subscribers/)<br/>Order, Shipment, Password Reset, Refunds"]
    end

    subgraph Infra["Infrastructure & External Services (Conditional on D-02, D-03, D-06, D-07)"]
        PG[("PostgreSQL 16+<br/>Commerce + Search Index")]
        Redis[("Redis<br/>EventBus, Cache, Locking, Workflows<br/>(Cloud-managed or self-hosted)")]
        PSP["Primary PSP<br/>(D-02: Razorpay or Stripe)"]
        Email["Transactional Email<br/>(D-06: Resend / Cloud / SendGrid)"]
        Media["Object Storage<br/>(D-07: Cloudflare R2 / Cloud S3)"]
        Ship["Shipping Ops / Aggregator<br/>(D-05: Shiprocket / 3PL Dashboard)"]
    end

    Client --> MW --> RSC
    Client -- "POST /store/search" --> StoreAPI
    Client -. "Payment Authorization / UPI / Card" .-> PSP
    Client --> ImgOpt --> Media
    RSC -- "@medusajs/js-sdk (+Publishable Key)" --> StoreAPI
    PSP -- "Signed Webhooks" --> Hooks --> Core
    StoreAPI --> Core --> PG
    StoreAPI --> Search --> PG
    Core -. "Domain Events" .-> Redis
    Redis --> Subscribers --> Email
    Core --> Media
    Admin --> Core
    Admin -. "Order Export / Tracking Sync" .-> Ship
```

---

## 2. Medusa Backend Responsibilities (`apps/backend`)

Medusa v2 acts as the single source of truth for commerce state, business workflows, pricing rules, inventory integrity, and admin operations.

### 2.1 Core Commerce Modules (Reused Untouched)

| Module | Responsibility in Skincare D2C Store |
| --- | --- |
| **Store & Region (`store`, `region`)** | Stores target country codes (`D-01`), currency (`INR` or `USD`/`EUR`), enabled payment providers, tax settings, and `region.metadata` delivery/return SLAs (`RegionStorePolicies`). |
| **Product (`product`)** | Manages 5–20 skincare SKUs, variants (`Size` / `Formulation`), `ProductCategory` tree (Cleansers, Serums, Moisturizers, Sunscreens), `ProductCollection` (Routines, Bestsellers), `ProductTag` (Skin Type & Concern facets), and structured `product.metadata` (`key_actives`, `ingredients_inci`, `usage_instructions`, `warnings`, `net_quantity`, `shelf_life`, `claims`). |
| **Pricing & Promotion (`pricing`, `promotion`)** | Manages major-unit variant pricing (`PriceSet`), tax-inclusive `PricePreference` (`D-08`), sale/override `PriceList`, discount codes, and automatic cart/shipping promos. |
| **Inventory & Stock Location (`inventory`, `stock_location`)** | Tracks batch stock counts at the fulfillment warehouse (`manage_inventory: true`), creates reservations at order placement, and prevents overselling. |
| **Cart & Order (`cart`, `order`, `draft-order`)** | Manages guest and authenticated carts, line items, shipping method selection, order creation (`completeCartWorkflow`), refunds, returns, cancellations, and manual/phone draft orders. |
| **Tax (`tax`)** | Applies country/province tax regions and rates (`tp_system` flat/category rules or external tax provider if multi-state US tax is chosen in `D-01`/`D-08`). |
| **Customer & Auth (`customer`, `auth`, `auth-emailpass`)** | Manages guest orders, customer accounts, saved shipping addresses, order history, `scrypt` password hashing, single-use verification tokens, and password-reset tokens (`D-09`). |
| **Search (`search`, `search-postgres`)** | Indexes published products in PostgreSQL (`search_pg_product_v1`) via `src/search/product.ts`. Requires `PRICE_CURRENCIES` alignment with `D-01`. |

### 2.2 Planned App-Level Configuration & Minimal Extensions (Deferred to Implementation Phases)

Zero core Medusa overrides are required. Only documented extension points in `apps/backend/` will be used after owner sign-off:

1. **`medusa-config.ts` Wiring:** Register chosen payment provider(s) (`D-02`), notification email provider (`D-06`), S3/R2 file provider (`D-07`), and Redis modules (`D-03` if self-hosted).
2. **`src/subscribers/` (Thin Event Subscribers):** Listen to `order.placed` / `order.created`, `shipment.created`, `auth.password_reset`, `auth.verification_requested` (if enabled), `order.transfer_requested`, and `order.canceled` / refund events to invoke `Modules.NOTIFICATION`.
3. **`src/search/helpers/pricing.ts`:** Update `PRICE_CURRENCIES` to match target currency (`D-01`) and consider indexing `skin_type` / `concern` metadata or standardized `ProductTag` labels cleanly.
4. **Optional Seed / Migration Script:** Replace demo apparel data with initial skincare categories, region policies, shipping options, and owner-provided SKU data.

---

## 3. Next.js Storefront Responsibilities (`apps/storefront`)

Next.js owns presentation, SEO, edge region routing, caching, and browser interaction:

- **Edge Routing & Caching (`middleware.ts`):** Resolves country prefix from region list (`/[countryCode]/...`), rewrites `/` internally without SEO redirect penalty, and manages `_medusa_cache_id` + Next.js cache tag revalidation (`force-cache` reads + `revalidateTag` on mutations).
- **Brand & Skincare Experience (Phase 5):** Presents minimal clinical UI, skincare PDP sections (Key Actives, Full INCI, Skin Types/Concerns, AM/PM Usage, Warnings, Net Quantity, Shelf Life), mobile-responsive navigation, and clean policy pages (`/shipping`, `/returns`, `/privacy`, `/terms`, `/contact`) replacing all starter `"Medusa Store"` placeholders.
- **Discovery & Search:** InstantSearch over `POST /store/search` with aligned `SEARCH_PRICE_CURRENCIES` (`D-01`), category/tag refinements, price range slider, and server-rendered fallback routes (`/search`, `/categories/*`, `/collections/*`).
- **Checkout & Account UX:** Guest and logged-in multi-step checkout (with Phase 3 step-fallback logic), chosen online PSP UI + optional COD selection, `/api/payment-return` handling if redirect methods (UPI redirect / 3DS) are used, customer profile/addresses/orders, and Forgot/Reset Password pages (`D-09`).
- **Image Optimization (`next.config.js`):** Enables Next.js `<Image>` optimization (`unoptimized: false`) paired with explicit `images.remotePatterns` matching the production R2/S3 host (`D-07`).

---

## 4. Integration Boundaries

### 4.1 Payment Integration Boundary (`D-02`)

```text
Storefront Checkout                 Medusa Backend                      External PSP (Razorpay / Stripe)
  │                                        │                                      │
  ├─ Select Online PSP or COD              │                                      │
  ├─ Initiate Payment Session ────────────►├─ PaymentModule.createPaymentSession ►├─ Create Order / PaymentIntent
  │◄─ Client secret / PSP order_id ────────┤◄─────────────────────────────────────┤
  │                                        │                                      │
  ├─ Customer authorizes (UPI/Card/3DS) ───┼─────────────────────────────────────►│
  │   (or selects COD -> skip PSP)         │                                      │
  ├─ Submit Place Order ──────────────────►├─ Verify / Authorize + completeCart   │
  │                                        │                                      │
  │   [Async Safety Net]                   │◄─ Signed Webhook (captured/failed) ──┤
  │                                        ├─ payment-webhook subscriber reconciles│
```

- **Strict Boundary Rule:** Payment secrets (`key_secret`, `webhook_secret`, Stripe secret key) never leave `apps/backend`. Storefront receives only public client keys and payment session payloads from Medusa `/store/payment-collections`.
- **Two Separate Provider Roles:**
  1. **Prepaid Gateway (`pp_razorpay_*` or `pp_stripe_stripe`):** Handles online capture, 3DS/UPI async verification via `/hooks/payment/{provider}`, and API-driven refunds from Medusa Admin.
  2. **Cash on Delivery (`pp_system_default` or dedicated `pp_cod_*`):** Offline provider for India COD (`D-02`), leaving order `payment_status` as awaiting capture until courier COD remittance is settled. Eligibility rules (e.g., max order total or non-serviceable exclusions) are enforced at checkout/cart workflow level before order completion.

### 4.2 Shipping & Fulfillment Integration Boundary (`D-05`)

- **Phase 1 (Launch Boundary):**
  - Medusa owns **shipping rates, free-shipping threshold rules (`item_total >= threshold`), stock locations, and policy SLAs (`region.metadata`)**.
  - Storefront `FreeShippingPriceNudge` and Checkout `Shipping` step read options directly from `/store/shipping-options` (keeping shipping calculation deterministic and sub-100ms).
  - Operations team fulfills paid/verified-COD orders in **Shiprocket** (or chosen aggregator dashboard), then records fulfillment + tracking ID in Medusa Admin to trigger the shipment confirmation email.
- **Phase 2+ (Scale Boundary, Only When Volume Justifies):**
  - Implement a custom Medusa `AbstractFulfillmentProviderService` (e.g., `fulfillment-shiprocket`) + courier webhook endpoint for automatic AWB label generation, real-time NDR alerts, and pin-code serviceability validation.

### 4.3 Email & Media Architecture (`D-06` & `D-07`)

- **Transactional Email Flow (`Modules.NOTIFICATION`):**
  1. Commerce or Auth workflow completes (`order.placed`, `shipment.created`, `auth.password_reset`, `order.canceled`, etc.).
  2. Event passes through Event Bus (in-memory on single-node dev; Redis in production) to `apps/backend/src/subscribers/*`.
  3. Subscriber renders template payload and invokes `notificationService.createNotifications({ to, channel: "email", template, data })`.
  4. Configured provider (**Resend**, **Medusa Cloud Email**, or **SendGrid**) delivers email with SPF/DKIM authentication and logs failure without crashing checkout.
- **Media Flow (`Modules.FILE` + Next.js Image CDN):**
  1. Admin uploads high-res product images in Medusa Admin (`/app`).
  2. `@medusajs/medusa/file-s3` writes objects to **Cloudflare R2** (or **Medusa Cloud S3** / AWS S3) and persists canonical URLs on `ProductImage` / `Product.thumbnail`.
  3. Storefront renders images via `next/image`, which caches and transforms assets to responsive WebP/AVIF across desktop and mobile breakpoints.

---

## 5. Core Customer & Order Lifecycle Flows

### 5.1 Customer Account & Order Flow

1. **Browse & Filter:** Customer lands on `/` -> middleware resolves default country -> visits `/[countryCode]/store` or product PDP -> filters via Postgres `/store/search` (`category`, `labels` skin type/concern, `option_values` size, `price`).
2. **Cart & Threshold:** Customer adds variant to `_medusa_cart_id` cart -> inventory check bounds selectable qty -> `FreeShippingPriceNudge` computes distance to configured free-shipping threshold.
3. **Checkout & Payment:**
   - Guest enters email + shipping/billing address (`setAddresses`) OR authenticated customer selects saved address.
   - Selects Flat/Free/Express shipping (`setShippingMethod`).
   - Selects Online PSP (UPI/Card via Razorpay/Stripe) or COD (`initiatePaymentSession`).
   - Places order -> `completeCartWorkflow` reserves inventory, validates payment authorization, converts cart to Order, clears `_medusa_cart_id`, redirects to `/order/[id]/confirmed`.
4. **Post-Purchase:** Confirmation email sent (`D-06`); fulfillment packed & tracking number added in Admin -> Shipment email sent; customer can view order status in `/account/orders` or request transfer/support.

---

## 6. External Service Dependencies Matrix

| Capability | Option A: Medusa Cloud Stack | Option B: Lean Self-Hosted Stack |
| --- | --- | --- |
| **Storefront Hosting** | Vercel (or Medusa Cloud) | Vercel (Hobby/Pro) |
| **Backend Compute** | Medusa Cloud `Launch` | Managed PaaS / Regional VPS (Docker) |
| **Database** | Managed PostgreSQL (included in Cloud) | Managed PostgreSQL 16 (e.g., Neon/Supabase/RDS/DO) |
| **Redis (Events/Cache/Locks)** | Managed Redis KV (included in `Launch`+) | Managed Redis (e.g., Upstash / DO Valkey) wired in `medusa-config.ts` |
| **Object Storage (`D-07`)** | Built-in Medusa Cloud S3 | Cloudflare R2 (`@medusajs/medusa/file-s3`, zero egress) |
| **Email (`D-06`)** | Built-in Medusa Cloud Email (or Resend) | Resend (free 3k/mo tier) or SendGrid |
| **Payments (`D-02`)** | Razorpay (+ COD) for India / Stripe for US-EU | Razorpay (+ COD) for India / Stripe for US-EU |
| **Shipping Ops (`D-05`)** | Manual Medusa Admin + Shiprocket/Aggregator panel | Manual Medusa Admin + Shiprocket/Aggregator panel |
| **External Search SaaS** | **None needed** (`search-postgres` native) | **None needed** (`search-postgres` native) |
| **External CMS** | **None needed** (`product.metadata` + Next.js) | **None needed** (`product.metadata` + Next.js) |
