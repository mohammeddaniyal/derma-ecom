# Phase 4 — Business Requirements & Operating Model

**Project:** Single-Brand D2C Skincare & Beauty E-Commerce Store (`derma-ecom`)
**Phase:** Phase 4 — Business Decisions & Commerce Architecture
**Status:** Draft for Business Owner Review (Unconfirmed items explicitly flagged; no business assumptions treated as approved)

---

## 1. Executive Business Model

| Dimension | Confirmed Direction / Constraint | Unconfirmed Items Requiring Owner Input |
| --- | --- | --- |
| **Business Model** | Single-brand Direct-to-Consumer (D2C) online storefront selling own-brand products | Manufacturing model (contract manufacturer / white-label / in-house), fulfillment model (self-shipped vs. 3PL) |
| **Category** | Everyday skincare and beauty | Exact launch SKU list and formulation claims |
| **Target Positioning** | Affordable, accessible, clean, clinical-grade everyday skincare (non-enterprise, own-brand D2C) | Final brand name, brand voice, pricing bands, and legal entity details (`D-11`) |
| **Initial Catalog Scale** | Small, focused catalog of **~5–20 products** | Exact SKU count, variant sizes (`30ml`/`50ml`/`100ml`), and launch bundles/kits (`D-04`) |
| **Primary Market** | Launch geography not yet formally confirmed (**India** is a candidate primary market, pending sign-off) | Launch country/countries, currency, domestic vs. international scope (`D-01`) |
| **Design Inspiration** | Reference benchmarks: `beminimalist.co`, `skinhealthandyou.com`, `dermatouch.com` (learn from UX patterns; do not copy code or trademarks) | Visual brand assets, photography, color palette, typography (`D-11`) |

### Reference UX Patterns (Non-Proprietary Architectural Takeaways)

Across the stated skincare design benchmarks (`beminimalist.co`, `skinhealthandyou.com`, `dermatouch.com`), customer expectations for affordable, clinical-leaning everyday skincare require the architecture to support:

1. **Ingredient & Formulation Transparency:** Prominent display of key active ingredients (e.g., concentration/percentage where applicable), full INCI ingredients list, skin-type suitability, and clear usage guidance (AM/PM step, warnings, shelf life).
2. **Concern- and Type-Led Discovery:** Shopping by both product category (*subject to confirmation*: Cleansers, Serums, Moisturizers, Sunscreens) and skin attributes (skin type, skin concern), alongside fast search and mobile-first navigation.
3. **Low-Friction Mobile Checkout:** High mobile traffic share in D2C beauty requires fast page loads (`next/image` optimization), concise cart-to-checkout steps, localized payment methods (e.g., UPI/wallets/cards/COD if India is selected), and clear shipping/return thresholds.

---

## 2. Target Customer & Personas

- **Primary Audience:** Adult **men and women** seeking straightforward, affordable everyday skincare rather than luxury exclusivity.
- **Buying Behaviors Supported:**
  - **Guest shoppers** who want fast discovery and 3-step checkout without forced account registration.
  - **Repeat skincare buyers** who reorder essentials every 30–90 days and want saved addresses, order history, shipment tracking links, and clear refill visibility.
  - **Concern-driven shoppers** comparing ingredients, skin compatibility, and value per ml before first purchase.

---

## 3. Product Catalogue Assumptions (Subject to Confirmation in `D-04`)

- **Catalogue Size:** ~5–20 core SKUs at launch (fits comfortably inside Medusa core `Product` + `ProductVariant` + Postgres native search without external search SaaS).
- **Candidate Categories (*Unconfirmed*):**
  - Cleansers
  - Serums / Actives
  - Moisturizers
  - Sunscreens
  - *(Optional/later)* Toners, Exfoliants, Lip/Body Care, Routine Kits
- **Variant Strategy (*Unconfirmed*):** Likely 1–3 size/volume variants per SKU (e.g., `30 ml`, `50 ml`, `100 ml`) or formulation/tint variants where relevant; single-variant SKUs should also render cleanly without clutter.
- **Regulatory & Compliance Implications (*Requires Legal/Regulatory Review*):** Skincare/cosmetic retail typically requires accurate net weight/volume, batch/expiry or shelf-life guidance, full ingredient declaration, manufacturer/marketer legal entity details, and truthful claim substantiation per local cosmetic regulations (e.g., Legal Metrology & CDSCO rules if selling in India; EU/US labeling rules if selling abroad).

---

## 4. End-to-End Customer Journey Requirements

| Stage | Functional Requirement | Current Codebase Baseline |
| --- | --- | --- |
| **1. Landing & Navigation** | Clear brand positioning, category/concern entry points, hero showcase, and featured products even without complex collection setups | Home currently uses `FeaturedProducts` per collection (`0` collections seeded -> empty below Hero); requires real product showcase in Phase 5 |
| **2. Discovery & Search** | Faceted catalog by category, skin type/concern tags, price range, and text search with typo tolerance | `POST /store/search` (Postgres native search) + InstantSearch UI already work; `PRICE_CURRENCIES` must match target currency (`D-01`) |
| **3. Product Evaluation (PDP)** | Skincare PDP displaying active ingredients, INCI list, skin types, concerns, usage steps, warnings, net quantity, shelf life, variant selector, pricing, and clear delivery/return rules | Currently renders apparel starter `ProductTabs` (`Material`, `Weight`, `Dimensions`); needs skincare metadata schema (`D-04`) and UI update (Phase 5) |
| **4. Cart & Shipping Incentive** | Add/update/remove line items, inventory-bounded quantity selection, promo/discount codes, free-shipping threshold progress | Cart flow fixed in Phase 3; free-shipping threshold nudge exists and activates once threshold shipping rule is configured (`D-05`) |
| **5. Checkout & Payment** | Guest or logged-in checkout -> Shipping Address -> Delivery Method -> Payment -> Order Confirmation | Checkout default-step fallback fixed in Phase 3; currently only `pp_system_default` & `manual_manual` configured (`D-02`, `D-05`) |
| **6. Order Confirmation & Tracking** | Confirmed order summary page + transactional confirmation email + shipment dispatch email/tracking | Order confirmation page exists; email sending blocked until `D-06` provider is configured (`OrderDetails` assumes email was sent) |
| **7. Customer Account & Post-Purchase** | Registration/login, password reset, saved addresses, order history, cancellation/return request workflow | Login/register/orders/addresses exist; password reset & email verification require `D-06`/`D-09`; return workflow depends on `D-05`/`D-08` |

---

## 5. Operational Requirements

1. **Lean Single-Merchant Admin:** Store operators must manage products, prices, promotions, inventory counts, orders, fulfillments, and refunds directly in **Medusa Admin (`/app`)** without building a separate custom admin tool.
2. **Inventory Accuracy:** Prevent overselling on limited initial batches (`manage_inventory: true` on live variants; accurate stock levels per stock location).
3. **Order Lifecycle Visibility:** Clear transition states from Order Placed -> Payment Authorized/Captured (or COD Pending Collection) -> Packed/Fulfilled -> Shipped (with tracking number) -> Delivered -> Returned/Refunded or Cancelled/RTO.
4. **Return Hygiene Rules for Skincare:** Unlike apparel, opened/used skincare items generally cannot be restocked for safety/hygiene reasons. Return policies, refund conditions, and COD cancellation/RTO guardrails must be reflected accurately in store policy pages (`D-05`, `D-08`).
5. **Production Reliability & Security:** Proper secret management, HTTPS/CORS locking, real database backups, Redis-backed job/event consistency (if not on Medusa Cloud), persistent object storage for product media, and non-broken transactional emails.

---

## 6. Explicit Non-Goals (Scope Guardrails)

To keep engineering lean and cost-effective for a 5–20 SKU D2C brand:

- **No** multi-vendor marketplace or multi-tenancy.
- **No** microservices or bespoke backend commerce engine (Medusa v2 handles commerce).
- **No** standalone headless CMS or external SaaS search engine (Algolia/Meilisearch) at Phase 1 while Postgres search + Medusa metadata suffice.
- **No** subscriptions, loyalty points engines, AI skin-diagnostic quizzes, or custom mobile apps at initial launch unless explicitly scoped post-MVP.
