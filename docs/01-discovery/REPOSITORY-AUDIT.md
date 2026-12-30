# Phase 1: Repository Discovery & Architecture Audit

**Date:** December 30, 2026  
**Repository:** `brother-store` (Medusa DTC Starter monorepo)  
**Audit Scope:** Discovery only (non-destructive inspection and read-only verification; no source, schema, dependency, or environment modifications)

---

## 1. Executive Summary

This repository is a freshly generated **Medusa DTC Starter** Turborepo monorepo (`npm@10.9.4` workspaces) comprising:

1. **`apps/backend` (`@dtc/backend`)**: Medusa **v2.25.7** commerce server and Admin UI, connected to local **PostgreSQL 16.16**, configured minimally in `apps/backend/medusa-config.ts` and enriched by starter-provided search indexing (`src/search/`), initial seed migration scripts (`src/migration-scripts/`), and an optional demo product script (`src/scripts/seed-demo-products.ts`).
2. **`apps/storefront` (`@dtc/storefront`)**: Next.js **16.5.1** (App Router) + React **19.3.1** + Tailwind CSS storefront, integrating with Medusa via `@medusajs/js-sdk` **2.25.7** and `@medusajs/instantsearch-adapter` **2.25.7**. Beyond the classic storefront pages (home, store, categories, collections, PDP, cart, multi-step checkout, customer account, order confirmation/transfer), this starter also includes **Universal Commerce Protocol (UCP)** REST + MCP endpoints, agentic markdown product endpoints (`.md`), `llms.txt`, region-metadata-driven policy pages, and multi-provider payment UI scaffolding (Manual, Stripe, Medusa Payments, Adyen).

### Key Audit Takeaways

- **Strong commerce foundation already exists:** Medusa v2.25.7 handles products, variants, pricing, inventory, regions, tax regions, shipping options, promotions, carts, orders, order transfers, customer auth, and Postgres native full-text/trigram product search (`POST /store/search`) out of the box. Live local services (`medusa develop` on `:9000`, `next dev` on `:8000`, PostgreSQL on `:5432`) are currently running and serving the initial 4 seeded apparel demo products in the `Europe` (`eur`) region.
- **Storefront code quality gates currently fail:** While `@dtc/backend` passes both `medusa lint` and `tsc --noEmit` with zero errors, `@dtc/storefront` **fails `eslint .`** (10 errors, 28 warnings) and **fails `tsc --noEmit`** (2 InstantSearch `SearchClient` type mismatches masked during builds by `typescript: { ignoreBuildErrors: true }` in `apps/storefront/next.config.js`).
- **Several starter features are stubs, broken links, or edge-case bugs:** Profile email/password forms are stubs, gift-card/discount removal actions in `cart.ts` are commented out, registration and account links point to non-existent `/content/*` and `/customer-service` routes, `ProductOnboardingCta` points to legacy Medusa v1 port `7001`, and navigating to `/[countryCode]/checkout` without a `?step=` query parameter leaves all checkout accordions closed behind a spinner.
- **Domain & infrastructure readiness gaps:** Currently only `pp_system_default` (manual payment), `manual_manual` fulfillment, local file storage, local notification feed, and in-memory event bus/cache/workflow engine are active. No real payment gateway, transactional email provider, object storage, skincare product metadata UI, or Git version control (`.git` does not exist yet) is configured.

---

## 2. Repository Structure

### 2.1 Top-Level Layout

```text
brother-store/
├── .gitignore                  # Root ignores: node_modules, .next, dist, .env*, .turbo
├── .npmrc                      # auto-install-peers=true
├── AGENTS.md                   # Workspace architecture, conventions, off-limits rules
├── CLAUDE.md                   # Points AI agents to AGENTS.md
├── LICENSE                     # MIT license
├── README.md                   # Medusa DTC Starter setup & env documentation
├── eslint.config.ts            # Root flat ESLint config (@medusajs/eslint-plugin recommended)
├── package.json                # npm@10.9.4 workspaces ("apps/**"), Turbo scripts
├── package-lock.json           # Authoritative lockfile (npm)
├── turbo.json                  # Task pipeline: build, dev, start, lint, test, seed
└── apps/
    ├── backend/                # Medusa v2.25.7 server + Vite Admin dashboard
    └── storefront/             # Next.js 16.5.1 App Router storefront
```

> **Note:** No `.git` directory exists at the workspace root (`git status` reports `not a git repository`). No `docs/` directory existed prior to this audit.

### 2.2 Backend Structure (`apps/backend`)

```text
apps/backend/
├── .env                        # Local env config (present; values intentionally not read/copied)
├── .env.template               # Env template documenting backend keys
├── .gitignore                  # Ignores .medusa, .env, dist, uploads, medusa-db.sql
├── README.md                   # Medusa backend starter readme
├── eslint.config.ts            # @medusajs/eslint-plugin recommended
├── instrumentation.ts          # Commented-out OpenTelemetry setup (registerOtel)
├── jest.config.js              # Unit / module integration / HTTP integration test matchers
├── integration-tests/
│   └── setup.js                # Clears MikroORM MetadataStorage before integration runs
├── medusa-config.ts            # Minimal defineConfig (databaseUrl + http CORS/secrets)
├── package.json                # @dtc/backend scripts & dependencies
├── tsconfig.json               # Node16/ES2021 TS config (outDir ./.medusa/server)
└── src/
    ├── admin/
    │   ├── README.md
    │   ├── tsconfig.json       # Bundler TS config for Admin customizations
    │   ├── vite-env.d.ts
    │   └── i18n/
    │       ├── README.md
    │       └── index.ts        # Empty export {}
    ├── api/
    │   ├── README.md
    │   ├── middlewares.ts      # Configures POST /store/search (allowed_indexes: { product: true })
    │   ├── admin/custom/route.ts   # Scaffold GET -> 200 OK
    │   └── store/custom/route.ts   # Scaffold GET -> 200 OK
    ├── jobs/README.md          # Scaffold only (no scheduled jobs)
    ├── lib/
    │   └── region-store-policies.ts # Types & defaults for region.metadata policy keys
    ├── links/README.md         # Scaffold only (no custom module links)
    ├── migration-scripts/
    │   ├── initial-data-seed.ts     # Runs on db:migrate: store, region, tax, shipping, 4 apparel items
    │   └── region-store-policies.ts # Backfills policy metadata onto existing regions
    ├── modules/README.md       # Scaffold only (no custom modules)
    ├── scripts/
    │   └── seed-demo-products.ts    # Optional `medusa exec` script for 50 demo apparel items
    ├── search/
    │   ├── product.ts               # Search index definition "product" + event triggers
    │   └── helpers/
    │       ├── option-values.ts     # Flattens options into "Title:Value" facet strings
    │       ├── pricing.ts           # Per-currency min/max/original/on_sale fields (eur, usd)
    │       └── resolve-product-ids.ts # Maps variant/option/tag/category/channel events -> product IDs
    ├── subscribers/README.md   # Scaffold only (no custom subscribers)
    └── workflows/README.md     # Scaffold only (no custom workflows)
```

### 2.3 Storefront Structure (`apps/storefront`)

```text
apps/storefront/
├── .env.local                  # Local storefront env config (present; values not copied)
├── .prettierrc.json            # { "semi": false }
├── AGENTS.md                   # Next.js 16 upgrade & agent rules header
├── check-env-variables.js      # Fails startup if NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY missing
├── eslint.config.mjs           # eslint-config-next/core-web-vitals + typescript + React compiler rules
├── next-env.d.ts
├── next.config.js              # UCP Link header, .md rewrites, ignoreBuildErrors: true, unoptimized images
├── package.json                # @dtc/storefront scripts & dependencies
├── postcss.config.js           # tailwindcss + autoprefixer
├── public/favicon.ico
├── tailwind.config.js          # @medusajs/ui-preset, custom breakpoints, keyframes, tailwindcss-radix
├── tsconfig.json               # Strict TS, path aliases (@lib/*, @modules/*, types/*, styles/*)
└── src/
    ├── middleware.ts           # Country-code routing, root "/" rewrite to default region, cache ID cookie
    ├── styles/globals.css      # Tailwind layers + custom typography/input utilities
    ├── types/                  # global.ts, icon.ts
    ├── app/
    │   ├── layout.tsx          # Root HTML layout (<link rel="ucp">)
    │   ├── not-found.tsx
    │   ├── opengraph-image.jpg / twitter-image.jpg
    │   ├── robots.ts           # Disallows /*/cart, /*/checkout, /*/account, /*/order/, /buy/
    │   ├── sitemap.ts          # Dynamic country-prefixed sitemap for pages, products, categories, collections
    │   ├── llms.txt/route.ts   # Markdown store directory for AI agents
    │   ├── .well-known/ucp/route.ts # UCP discovery profile
    │   ├── api/payment-return/route.ts # Stripe & Adyen redirect return handler
    │   ├── buy/[items]/route.ts        # UCP permalink cart builder -> checkout
    │   ├── ucp/                        # UCP MCP (/ucp/mcp) & REST v1 (/ucp/v1/*) routes
    │   └── [countryCode]/
    │       ├── layout.tsx              # Validates countryCode against regions -> 404
    │       ├── (checkout)/             # Minimal checkout header/footer + /checkout page
    │       └── (main)/                 # Nav + CartMismatchBanner + FreeShippingNudge + Footer
    │           ├── page.tsx            # Home (Hero + FeaturedProducts by collection)
    │           ├── store/page.tsx      # InstantSearch product catalog + facets + sort
    │           ├── search/page.tsx     # Server-rendered fallback search (?q=)
    │           ├── products/[handle]/  # PDP (ISR 60s) + /markdown route handler
    │           ├── categories/[...category]/page.tsx
    │           ├── collections/[handle]/page.tsx
    │           ├── cart/               # /cart page, /cart/add POST handler, /cart/resume/[cartId] GET
    │           ├── account/            # Parallel routes: @dashboard (overview, profile, addresses, orders) & @login
    │           ├── verify-account/page.tsx
    │           ├── order/[id]/confirmed/page.tsx & transfer/[token]/{,accept,decline}/page.tsx
    │           └── contact|privacy|returns|shipping|terms/page.tsx
    ├── lib/
    │   ├── config.ts           # Medusa JS SDK client + x-medusa-locale wrapper
    │   ├── constants.tsx       # Payment provider maps (Stripe, Medusa Payments, Adyen, Manual)
    │   ├── search-client.ts    # @medusajs/instantsearch-adapter over POST /store/search
    │   ├── context/modal-context.tsx
    │   ├── data/               # Server actions & cached fetchers (cart, customer, products, regions, etc.)
    │   ├── hooks/              # use-in-view, use-search-settled, use-toggle-state
    │   ├── ucp/                # UCP protocol mapping, MCP JSON-RPC dispatcher, operations
    │   └── util/               # Money, product prices, inventory, JSON-LD, markdown, policies, site origin
    └── modules/                # Feature UI modules: account, cart, categories, checkout, collections,
                                # common, home, layout, order, policies, products, search, shipping, skeletons, store
```

### 2.4 Existing Documentation

- `README.md` (root): Medusa DTC Starter overview, setup steps, env var table.
- `AGENTS.md` / `CLAUDE.md`: Monorepo conventions, package manager detection, Medusa skills/MCP guidance, code style, off-limits paths.
- `apps/backend/README.md` and `src/*/README.md`: Standard Medusa scaffold guidance.
- `apps/storefront/AGENTS.md`: Next.js 16 upgrade/agent reminder file referencing `node_modules/next/dist/docs/`.

---

## 3. Technology Inventory

### 3.1 Runtime & Tooling

| Component | Declared / Required | Observed in Environment | Notes |
| --- | --- | --- | --- |
| Package Manager | `npm@10.9.4` (`packageManager`) | `npm 10.9.2` (shell), `package-lock.json` | Single lockfile at root |
| Node.js | `>=22.23.4` (`engines.node`) | `v22.14.0` (shell), `v22.22.0` (running Medusa PID) | Both local runtimes are slightly below `>=22.23.4` engine spec |
| PostgreSQL | `>=15` (README) | `psql 16.16` (Homebrew), active on `:5432` | Live database accepts connections |
| Redis | Optional (`REDIS_URL` in `.env`) | Not running / `redis-cli` unavailable | Backend currently falls back to in-memory modules |
| Monorepo Orchestrator | `turbo ^2.0.14` | Installed | Root `build`, `dev`, `start`, `lint`, `test`, `seed` tasks |
| TypeScript | `^6.0.3` (backend & storefront) | Installed | `tsc --noEmit` passes backend, fails storefront (see Section 5) |

### 3.2 Backend Dependencies (`apps/backend/package.json`)

- **Core Framework:** `@medusajs/medusa` `2.25.7`, `@medusajs/framework` `2.25.7`, `@medusajs/cli` `2.25.7`, `@medusajs/caching` `2.25.7`
- **Admin UI:** `@medusajs/admin-sdk` `2.25.7`, `@medusajs/admin-shared` `2.25.7`, `@medusajs/dashboard` `2.25.7`, `@medusajs/ui` `4.3.7`, `@tanstack/react-query` `5.107.1`, `react-i18next` `18.0.1`, `react-router-dom` `7.18.5`, `vite` `^8.3.8`
- **Plugins / Validation:** `@medusajs/draft-order` `2.25.7`, `zod` `4.6.7`
- **Testing:** `@medusajs/test-utils` `2.25.7`, `jest` `^29.7.0`, `@swc/jest` `^0.2.36`, `@swc/core` `^1.7.28`, `ts-node` `^10.9.2`

### 3.3 Storefront Dependencies (`apps/storefront/package.json`)

- **Framework:** `next` `16.5.1`, `react` `19.3.1`, `react-dom` `19.3.1`
- **Medusa Client & Search:** `@medusajs/js-sdk` `2.25.7`, `@medusajs/types` `2.25.7`, `@medusajs/instantsearch-adapter` `2.25.7`, `instantsearch.js` `4.113.0`, `react-instantsearch` `^7.46.0`
- **UI & Styling:** `tailwindcss` `^3.0.23`, `@medusajs/ui-preset` `2.25.7`, `tailwindcss-radix` `^2.8.0`, `@medusajs/icons` `2.25.7`, `@headlessui/react` `^2.2.0`, `@radix-ui/react-accordion` `^1.2.3`, `@radix-ui/react-slider` `^1.4.7`, `clsx` `^2.1.1`, `react-country-flag` `^3.1.0`
- **Payments (Client SDKs):** `@stripe/stripe-js` `^8.2.0`, `@stripe/react-stripe-js` `^5.3.0`, `@adyen/adyen-web` `^6.46.0`
- **Utilities / Misc:** `lodash` `^4.17.21`, `qs` `^6.12.1`, `server-only` `^0.0.1`, `pg` `^8.11.3` (**unused in `apps/storefront/src/`**)
- **Linting:** `eslint` `^9.13.0`, `eslint-config-next` `16.5.1`

### 3.4 Environment Variables (Names & Usage Only)

#### Backend (`apps/backend/.env` and `.env.template`)

| Variable | Status in `.env` | Where Referenced | Purpose |
| --- | --- | --- | --- |
| `DATABASE_URL` | `SET` | `medusa-config.ts` | PostgreSQL connection string |
| `STORE_CORS` | `SET` | `medusa-config.ts` | Allowed storefront origins |
| `ADMIN_CORS` | `SET` | `medusa-config.ts` | Allowed admin origins |
| `AUTH_CORS` | `SET` | `medusa-config.ts` | Allowed auth origins |
| `JWT_SECRET` | `SET` | `medusa-config.ts` | Signing customer/user auth JWTs |
| `COOKIE_SECRET` | `SET` | `medusa-config.ts` | Express session cookie signing |
| `AUTH_MFA_ENCRYPTION_KEY` | `SET` | `defineConfig` default (`AUTH` module) | Encrypts MFA secrets when MFA is used |
| `REDIS_URL` | `SET` | Not read in `medusa-config.ts` | Only consumed automatically by `defineConfig` when `EXECUTION_CONTEXT=medusa-cloud` or if explicitly wired |
| `MEDUSA_ADMIN_ONBOARDING_TYPE` | `SET` | Medusa onboarding helper | Starter onboarding metadata |
| `MEDUSA_ADMIN_ONBOARDING_NEXTJS_DIRECTORY` | `SET` | Medusa onboarding helper | Points onboarding wizard to storefront |

#### Storefront (`apps/storefront/.env.local`)

| Variable | Status in `.env.local` | Where Referenced | Purpose |
| --- | --- | --- | --- |
| `NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY` | `SET` | `check-env-variables.js`, `src/lib/config.ts`, `src/middleware.ts` | Scopes `/store/*` requests to sales channel (required at startup) |
| `NEXT_PUBLIC_MEDUSA_BACKEND_URL` | `SET` | `src/lib/config.ts`, `src/middleware.ts` | Base URL for Medusa API requests (defaults to `http://localhost:9000`) |
| `NEXT_PUBLIC_DEFAULT_REGION` | `SET` | `src/middleware.ts`, `src/lib/util/site.ts` | Fallback country code (`dk`) |
| `NEXT_PUBLIC_BASE_URL` | `SET` | `src/lib/util/env.ts`, `src/lib/util/site.ts` | Canonical URL for SEO, sitemap, metadataBase (defaults `https://localhost:8000`) |
| `NEXT_PUBLIC_STRIPE_KEY` | `EMPTY` | `payment-wrapper/index.tsx` | Stripe publishable key |
| `NEXT_PUBLIC_MEDUSA_PAYMENTS_PUBLISHABLE_KEY` | `EMPTY` | `payment-wrapper/index.tsx` | Medusa Payments Stripe publishable key |
| `NEXT_PUBLIC_ADYEN_CLIENT_KEY` | `EMPTY` | `adyen-payment-button.tsx` | Adyen Drop-in client key |
| `NEXT_PUBLIC_ADYEN_ENVIRONMENT` | `SET` | `adyen-payment-button.tsx` | Adyen environment (`test` or `live`) |
| `MEDUSA_CLOUD_S3_HOSTNAME` | `EMPTY` | `next.config.js` | Optional S3 remote image hostname |
| `MEDUSA_CLOUD_S3_PATHNAME` | `EMPTY` | `next.config.js` | Optional S3 remote image pathname |
| `NODE_ENV` | `SET` | `src/lib/config.ts`, `cookies.ts`, `locale-actions.ts`, `payment-container` | Controls SDK debug logging, `secure` cookie flag, manual payment dev badge |

---

## 4. Medusa Backend Assessment

### 4.1 Installed Version & Configuration Model

Medusa **v2.25.7** is installed. `apps/backend/medusa-config.ts` delegates module and plugin defaults to `defineConfig(...)` from `@medusajs/framework/utils`. Inspecting `node_modules/@medusajs/utils/dist/common/define-config.js` confirms that in non-Cloud (`EXECUTION_CONTEXT !== "medusa-cloud"`) mode, `defineConfig` automatically registers:

- **Commerce Modules:** `stock_location`, `inventory`, `product`, `pricing`, `promotion`, `customer`, `sales_channel`, `cart`, `region`, `api_key`, `store`, `tax`, `currency`, `payment` (`pp_system_default`), `order`, `settings`, `translation`, `auth` (`emailpass` + MFA encryption key from `AUTH_MFA_ENCRYPTION_KEY`), `user`, `fulfillment` (`manual_manual`).
- **Infrastructure Defaults (Self-Hosted):**
  - `caching`: `@medusajs/medusa/caching` (in-memory)
  - `event_bus`: `@medusajs/medusa/event-bus-local` (in-memory)
  - `workflow_engine`: `@medusajs/medusa/workflow-engine-inmemory`
  - `locking`: `@medusajs/medusa/locking` (in-memory)
  - `file`: `@medusajs/medusa/file` with `file-local` provider (local `/uploads` / `/static`)
  - `notification`: `@medusajs/medusa/notification` with `notification-local` (`feed` channel only; no email provider)
  - `search`: `@medusajs/medusa/search` with `@medusajs/medusa/search-postgres` (`engine: "native"`, using Postgres GIN / `pg_trgm` / `unaccent`)
- **Default Plugins:** `@medusajs/draft-order` and `@medusajs/cloud`.

### 4.2 Custom / Starter Backend Code

1. **Product Search Index (`apps/backend/src/search/product.ts` & `helpers/`):**
   - Defines index `"product"` over the `product` entity with `typo_tolerance: { enabled: true }`.
   - Indexes `id`, `status`, `sales_channel_ids`, `title` (weight 3), `description` (weight 1), `handle`, `thumbnail`, `created_at`, `category[]`, `labels[]` (tags), `option_values[]` (`"OptionTitle:Value"`, weight 2), and per-currency price stats (`min_price_{eur,usd}`, `max_price_{eur,usd}`, `original_price_{eur,usd}`, `on_sale_{eur,usd}`).
   - Subscribes to 16 core events (`product.*`, `product-variant.*`, `product-option.*`, `product-option-value.*`, `product-tag.*`, `product-category.*`, `sales-channel.deleted`).
   - **Known documented limitations in code (`TODO`s in `src/search/product.ts`):** Price lists emit no events, price list start/end date transitions update silently without re-indexing, and `linkProductsToSalesChannelWorkflow`, `batchLinkProductsToCategoryWorkflow`, and direct `upsertVariantPricesWorkflow` calls emit no search re-index events. Also `PRICE_CURRENCIES = ["eur", "usd"]` is hardcoded and must match `SEARCH_PRICE_CURRENCIES` in the storefront.
2. **Search Route Middleware (`apps/backend/src/api/middlewares.ts`):**
   - Applies `configureStoreSearch({ allowed_indexes: { product: true } })` to `POST /store/search`, enforcing `status` and `sales_channel_ids` filtering by publishable API key.
3. **Seed & Migration Scripts:**
   - `src/migration-scripts/initial-data-seed.ts`: Seeded `"Default Store"` (`eur` default, `usd` secondary), `"Default Sales Channel"`, 1 publishable API key, `"Europe"` region (`dk, de, se, fr, es, it, gb`), 7 tax regions (`tp_system`), `"European Warehouse"` stock location (Copenhagen), `Standard Shipping` & `Express Shipping` (`manual_manual`, flat 10 EUR / 10 USD), 4 apparel categories, Size/Color options, 4 Medusa apparel products, and 1,000,000 inventory units per variant.
   - `src/migration-scripts/region-store-policies.ts` + `src/lib/region-store-policies.ts`: Seeds/maintains `region.metadata` keys (`return_window_days: 30`, `free_returns: false`, `shipping_rate: 10`, `handling_days_min: 0`, `handling_days_max: 1`, `transit_days_min: 2`, `transit_days_max: 3`).
   - `src/scripts/seed-demo-products.ts`: Optional `medusa exec` script to generate 50 apparel demo products (not executed in the live DB).
4. **Scaffold Placeholders:**
   - `src/api/admin/custom/route.ts` and `src/api/store/custom/route.ts` (minimal `GET` -> `200 OK`).
   - `src/admin/i18n/index.ts` (empty export).
   - Empty directories (`jobs`, `links`, `modules`, `subscribers`, `workflows`) containing only `README.md`.

### 4.3 Live Database & Runtime State (Verified Read-Only)

- **Migrations:** 192 MikroORM migrations applied.
- **Catalog & Operations:** 1 store (`Default Store`), 1 region (`Europe`, `eur`), 7 assigned region countries (`de, dk, es, fr, gb, it, se`), 2 store currencies (`eur` default, `usd`), 1 sales channel, 1 publishable API key linked to that sales channel, 1 stock location (`European Warehouse`), 2 shipping options, 1 enabled payment provider (`pp_system_default`), 4 published products, 4 categories, 0 collections, 1 admin user, 0 customers, 0 carts, 0 orders.
- **Search Index:** `search_index` `"product"` active version `1` (`search_pg_product_v1`), status `ready`, `4` documents synced and verified via `POST /store/search`.

### 4.4 Medusa Built-in vs. Remaining Configuration

- **Already provided by Medusa Core:** Product/variant/category/collection/tag/option CRUD, pricing & price lists, promotions, inventory levels & reservations, carts & line items, multi-region tax/shipping calculation, order lifecycle/fulfillment/refunds/returns/exchanges/order transfers, draft orders (`@medusajs/draft-order`), customer & admin auth, Admin dashboard (`/app`), Postgres full-text/trigram search (`search-postgres`).
- **Remains to be configured:** Production `file` provider (e.g., S3/R2), transactional `notification` email provider (for order confirmations, email verification, password resets, order transfers), real `payment` provider (Stripe, Razorpay, Adyen, etc.), production Redis modules (`event-bus-redis`, `caching-redis`, `workflow-engine-redis`, `locking-redis`), store currencies/regions/shipping zones for target market, and real skincare catalog/categories/collections.

---

## 5. Next.js Storefront Assessment

### 5.1 App Router, Layouts & Pages

- **Root & Technical Routes:**
  - `src/app/layout.tsx`: Sets `metadataBase` from `getBaseURL()`, attaches `<link rel="ucp" href="/.well-known/ucp" />`.
  - `src/middleware.ts`: Fetches `/store/regions` directly via `fetch` (cached 1h), maps country codes, rewrites `/` internally to `/${DEFAULT_REGION}` (`dk`) so crawlers/users see content at root without redirect, and `307`-redirects non-prefixed paths to `/${countryCode}${path}`. Sets `_medusa_cache_id` cookie (`maxAge: 24h`).
  - `src/app/robots.ts`, `src/app/sitemap.ts`, `src/app/llms.txt/route.ts`, `src/app/.well-known/ucp/route.ts`, `src/app/ucp/*`, `src/app/buy/[items]/route.ts`, `src/app/api/payment-return/route.ts`.
- **Storefront Routes (`[countryCode]`):**
  - `(main)/layout.tsx`: Renders `Nav`, `CartMismatchBanner`, `FreeShippingPriceNudge` (popup), and `Footer`.
  - `(main)/page.tsx` (`force-static`, `revalidate = 60`): Renders `Hero` + `FeaturedProducts` (per collection) + `Organization`/`WebSite` JSON-LD. **Because `collections` count is currently 0, the homepage renders only the starter Hero banner and no products.**
  - `(main)/store/page.tsx`: Client-side InstantSearch catalog (`StoreTemplate`) with `StoreSearchBox`, `StoreHits`, `StoreRefinements` (sort, active chips, grouped `option_values`, `PriceRange` slider, `OnSaleToggle`, `Category`, `Labels`), and pagination.
  - `(main)/search/page.tsx`: Server-rendered search fallback using `listProducts({ q })`.
  - `(main)/categories/[...category]/page.tsx` & `(main)/collections/[handle]/page.tsx`: Server-rendered product grids with `RefinementList` + `PaginatedProducts` (`listProductsWithSort`, fetches up to 100 items and sorts/paginates in JS).
  - `(main)/products/[handle]/page.tsx` (`force-static`, `revalidate = 60`) + `/markdown/route.ts`: Product gallery (`VariantImageGallery`), option selector (`ProductActions` with no-JS form fallback to `POST /cart/add`), sticky `MobileActions`, `ProductTabs`, `RelatedProducts`, OpenGraph meta tags, and `Product`/`ProductGroup` JSON-LD.
  - `(main)/cart/page.tsx`, `cart/add/route.ts`, `cart/resume/[cartId]/route.ts`.
  - `(checkout)/checkout/page.tsx`: Minimal header/footer layout; renders `PaymentWrapper`, `CheckoutForm` (`Addresses`, `Shipping`, `Payment`, `Review`), and `CheckoutSummary`.
  - `(main)/account/*`: Parallel `@dashboard` (Overview, Profile, Addresses, Orders, Order Details) & `@login` (Sign in / Register), plus `/verify-account` and `/order/[id]/confirmed`, `/order/[id]/transfer/[token]/*`.
  - Policy pages: `/shipping` & `/returns` (dynamic from `region.metadata`), plus `/terms`, `/privacy`, `/contact` (explicitly marked with `<PlaceholderNotice />`).

### 5.2 UI & Styling System

- **Tailwind CSS v3** with `@medusajs/ui-preset`, `tailwindcss-radix`, and `src/styles/globals.css`. Typography relies on system/Inter sans stack (`fontFamily.sans` in `tailwind.config.js`), monochrome `#FFFFFF` / `grey-0..90` palette, and starter spacing (`py-40` footer, `h-[75vh]` hero).
- **Local UI Wrapper (`src/modules/common/components/ui/index.tsx`):** Rather than consuming `@medusajs/ui` runtime components (and `@medusajs/ui` is not even listed in `apps/storefront/package.json` dependencies), the storefront implements lightweight Tailwind primitives (`Text`, `Heading`, `Button`, `Container`, `Badge`, `Input`, `Table`, `RadioGroup`, `Checkbox`) plus `@headlessui/react` and `@radix-ui/*` for modals, drawers, accordions, listboxes, and sliders. `Toaster` is omitted (`TODO` comments in `ui/index.tsx`, `account/layout.tsx`, `profile-password`, `transfer-request-form`).

### 5.3 Code Quality Checks (Observed Output)

| Check | Result | Findings |
| --- | --- | --- |
| `apps/backend` `npm run lint` | **PASS** | `No lint issues found.` |
| `apps/backend` `npx tsc --noEmit` | **PASS** | 0 errors |
| `apps/storefront` `npm run lint` | **FAIL** | **10 errors, 28 warnings**: 4× `no-unused-vars` & 4× `no-explicit-any` in `src/lib/data/cart.ts`; 2× `ban-ts-comment` (`@ts-ignore`) in `language-select/index.tsx`; 21× `react-hooks/set-state-in-effect`, 4× `react-hooks/refs`, 3× `react-hooks/exhaustive-deps` warnings |
| `apps/storefront` `npx tsc --noEmit` | **FAIL** | **2 errors** (`src/modules/layout/components/search/index.tsx:141` and `src/modules/store/templates/index.tsx:23`): duplicate nested `algoliasearch-helper` types between `instantsearch.js` and `react-instantsearch-core`. Masked by `ignoreBuildErrors: true` in `next.config.js`. |

---

## 6. Frontend-Backend Integration

### 6.1 Communication Mechanisms

1. **Next.js Server Components & Server Actions (`src/lib/data/*`):** Use `sdk` (`@medusajs/js-sdk`) configured in `src/lib/config.ts` with `NEXT_PUBLIC_MEDUSA_BACKEND_URL` and `x-publishable-api-key`. Reads use Next.js `fetch` cache (`cache: "force-cache"` + tag `${tag}-${_medusa_cache_id}`); mutations call `revalidateTag(..., { expire: 0 })`.
2. **Next.js Edge Middleware (`src/middleware.ts`):** Calls `GET ${BACKEND_URL}/store/regions` directly with `fetch` + `x-publishable-api-key` (Edge runtime cannot use Node SDK setup) and caches region map in memory for 1 hour.
3. **Browser Client Calls:**
   - InstantSearch (`StoreTemplate` & navbar `Search` drawer) calls `POST /store/search` via `@medusajs/instantsearch-adapter`.
   - `OptionsPicker` (on category/collection pages when enabled) calls `GET /store/product-options`.
   - **Important note on `sdk.client.fetch` wrapper (`src/lib/config.ts`):** Wraps every SDK fetch with `await getLocaleHeader()`, which calls `getLocale()` (`"use server"` in `locale-actions.ts`). On client-initiated SDK calls, invoking a Server Action adds an extra POST round-trip unless refactored to read document cookies client-side or skip on client.

### 6.2 Endpoints Used by the Storefront

- **Catalog & Store Metadata:** `GET /store/regions`, `GET /store/regions/:id`, `GET /store/products`, `GET /store/product-variants`, `GET /store/product-options`, `GET /store/product-categories`, `GET /store/collections`, `GET /store/locales`, `POST /store/search`
- **Cart & Checkout:** `GET /store/carts/:id`, `POST /store/carts`, `POST /store/carts/:id`, `POST /store/carts/:id/line-items`, `POST /store/carts/:id/line-items/:line_id`, `DELETE /store/carts/:id/line-items/:line_id`, `GET /store/shipping-options`, `POST /store/shipping-options/:id/calculate`, `POST /store/carts/:id/shipping-methods`, `GET /store/payment-providers`, `POST /store/payment-collections` / `initiatePaymentSession` / `updatePaymentSession`, `POST /store/carts/:id/complete`, `POST /store/carts/:id/customer` (`transferCart`)
- **Auth & Customer:** `POST /auth/customer/emailpass/register`, `POST /auth/customer/emailpass`, `DELETE /auth/session`, `sdk.auth.verification.request` & `confirm`, `GET /store/customers/me`, `POST /store/customers`, `POST /store/customers/me`, `POST/DELETE /store/customers/me/addresses`
- **Orders:** `GET /store/orders`, `GET /store/orders/:id`, `sdk.store.order.{requestTransfer, acceptTransfer, declineTransfer}`

### 6.3 Authentication, Session & Cart Flow

```text
Browser                    Next.js Storefront (Server Actions / Cookies)           Medusa Backend (:9000)
  │                                        │                                              │
  ├─ GET / ───────────────────────────────►├─ Edge middleware: GET /store/regions ───────►│
  │                                        ├─ Sets _medusa_cache_id cookie                │
  │◄─ Rewrites to /dk (200 HTML) ──────────┤                                              │
  │                                        │                                              │
  ├─ Click "Add to cart" (ProductActions)─►├─ addToCart() Server Action                   │
  │                                        ├─ Reads/sets _medusa_cart_id (HttpOnly, Lax)  │
  │                                        ├─ POST /store/carts & /line-items (+JWT) ────►│
  │◄─ CART_UPDATED_EVENT -> CartDropdown ──┤                                              │
  │                                        │                                              │
  ├─ Sign In / Register ──────────────────►├─ sdk.auth.login/register("customer","emailpass")►│
  │                                        ├─ If verification_required -> email link      │
  │                                        ├─ If no customer actor -> create + re-login   │
  │                                        ├─ Sets _medusa_jwt (HttpOnly, SameSite=Lax)   │
  │                                        ├─ transferCart() -> associates cart w/ customer►│
  │                                        │                                              │
  ├─ Checkout (?step=address|delivery|     ├─ setAddresses -> POST /store/carts/:id       │
  │   payment|review) ────────────────────►├─ setShippingMethod -> /shipping-methods      │
  │                                        ├─ initiatePaymentSession -> payment_collection│
  │                                        ├─ Stripe/Adyen redirect -> /api/payment-return│
  │                                        ├─ placeOrder() -> POST /store/carts/:id/complete►│
  │◄─ Redirect /:country/order/:id/confirmed└─ Clears _medusa_cart_id, revalidates tags   │
```

Note on static pages (`Home` & `ProductPage` export `dynamic = "force-static"`): Next.js cannot read `_medusa_cart_id` during static render, so `CartDropdown` hydrates the cart in the browser on mount via `retrieveCart()` Server Action.

---

## 7. Existing Functionality Matrix

| Feature Area | Classification | Repository Evidence & Notes |
| --- | --- | --- |
| Backend server boot & `/health`, `/app` Admin | **Implemented & working** | Verified `GET /health` -> `200 OK`, `GET /app` -> `200 HTML`; 192 DB migrations applied |
| Initial catalog, region, tax, shipping seeding | **Implemented & working** | Verified in DB (`1` store, `1` region, `7` countries, `4` products, `2` shipping options, `pp_system_default`) |
| Postgres product search (`POST /store/search`) | **Implemented & working** | Verified `POST /store/search` -> `200` returning `Medusa T-Shirt`; `search_pg_product_v1` has 4 docs |
| Country prefix routing (`/` -> `/dk`), SSR pages (`/dk/store`, `/dk/products/[handle]`, `/dk/search`, `/dk/shipping`) | **Implemented & working** | Verified `200` HTTP responses on `/`, `/dk/store`, `/dk/products/t-shirt`, `/dk/search?q=shirt`, `/dk/shipping` |
| SEO / Agentic discovery (`/sitemap.xml`, `/robots.txt`, `/llms.txt`, `/.well-known/ucp`, `.md` PDP) | **Implemented & working** | Verified `200` responses with valid XML/JSON/Markdown payloads |
| Backend code quality (`medusa lint`, `tsc --noEmit`) | **Implemented & working** | Verified `0` lint issues and `0` TS errors |
| Storefront code quality (`eslint .`, `tsc --noEmit`) | **Implemented but incomplete** | Verified failing (`10` ESLint errors / `28` warnings; `2` TS errors hidden by `ignoreBuildErrors`) |
| Storefront homepage (`/[countryCode]`) | **Implemented but incomplete** | Renders only starter Hero; `FeaturedProducts` renders nothing because DB has `0` collections |
| Checkout URL entry without `?step=` (e.g. `/buy/[items]`, `/cart/resume/[cartId]`) | **Implemented but incomplete** | All step accordions check `searchParams.get("step") === ...`; landing on `/checkout` with no query shows closed steps & spinner |
| Customer Profile Email & Password updates | **Implemented but incomplete** | `ProfileEmail` is a mock no-op returning `success: true`; `ProfilePassword` is a `console.info` stub and commented out in `profile/page.tsx` |
| Gift card & discount removal actions (`cart.ts`) | **Implemented but incomplete** | `applyGiftCard`, `removeDiscount`, `removeGiftCard` are commented-out stubs (triggering unused-var ESLint errors); `DiscountCode` uses `applyPromotions` |
| Registration & Account links | **Implemented but incomplete** | `Register` links to non-existent `/content/privacy-policy` & `/content/terms-of-use`; `AccountLayout` links to `/customer-service`; `Help` links "Returns & Exchanges" to `/contact`; category metadata duplicates `"\| Medusa Store"` |
| Cart quantity dropdown & mobile account overview | **Implemented but incomplete** | `CartItem` hardcodes max quantity `10` + renders duplicate `<option value={1}>1</option>`; `Overview` hides entire dashboard on mobile (`hidden small:block`) |
| Legacy onboarding CTA (`ProductOnboardingCta` & `onboarding.ts`) | **Implemented but incomplete** | Hardcodes Medusa v1 admin URL `http://localhost:7001/a/orders/...` |
| Interactive Cart / Checkout / Order placement / Auth / Verification flows | **Present but unverified** | Source exists (`cart.ts`, `customer.ts`, `checkout/`, `verify-account/`), not executed interactively; `0` customers/carts/orders in DB |
| Stripe, Medusa Payments, Adyen checkout integrations | **Present but unverified** | Storefront UI & `/api/payment-return` exist, but keys are `EMPTY` and no backend payment providers are configured |
| UCP REST (`/ucp/v1/*`) & MCP (`/ucp/mcp`) mutations | **Present but unverified** | Profile verified `200`; cart/checkout mutation endpoints (`POST /ucp/v1/*`, `/ucp/mcp`) not tested; API payment not supported (`requires_escalation`) |
| Automated unit/integration tests | **Not implemented** | `jest.config.js` exists in backend, but `0` `*.spec.*` / `*.test.*` files exist anywhere in `apps/` |
| Transactional email & cloud file storage | **Not implemented / Requires config** | Backend defaults to `notification-local` (`feed` only) and `file-local`; no email/S3 provider configured |
| Production payment gateway (e.g., Stripe / Razorpay / COD rules) | **Requires configuration / extension** | Only `pp_system_default` enabled; region/currency/payment provider not configured for target market |
| Skincare domain experience (brand UI, skincare attributes, routines, reviews, CMS) | **Requires custom development** | Current storefront uses starter apparel/demo copy, `"Medusa Store"` branding, and generic `Material/Dimensions` tabs |

---

## 8. Architecture Diagram

```mermaid
flowchart TB
    subgraph Client["Customer Browser / AI Agent"]
        UI["Next.js Client Components<br/>(InstantSearch, CartDropdown, Checkout)"]
        Agent["Crawlers / UCP / MCP Clients"]
    end

    subgraph NextApp["apps/storefront (Next.js 16.5.1 on :8000)"]
        MW["Edge Middleware<br/>(Region Resolution & / Rewrite)"]
        RSC["RSC Pages & Server Actions<br/>(cart, customer, products, orders)"]
        UCP["UCP REST / MCP & Perma-links<br/>(/ucp/*, /buy/*, .well-known/ucp)"]
        SDK["@medusajs/js-sdk +<br/>InstantSearch Adapter"]
    end

    subgraph MedusaApp["apps/backend (Medusa v2.25.7 on :9000)"]
        API["REST API (/store/*, /admin/*, /auth/*)<br/>+ POST /store/search Middleware"]
        Admin["Medusa Admin UI (/app)"]
        Core["Medusa Core Commerce Modules<br/>& Core Flows"]
        SearchMod["Search Module<br/>(search-postgres native)"]
        Infra["Default Local Infra<br/>(In-memory EventBus, Cache,<br/>Workflows, Local File, Local Notif)"]
    end

    subgraph Data["Persistence & Services"]
        PG[("PostgreSQL 16.16<br/>Commerce + search_pg_product_v1")]
        Redis[("Redis<br/>(configured in .env,<br/>NOT wired in medusa-config.ts)")]
    end

    UI --> MW --> RSC
    UI -- "POST /store/search (Browser)" --> API
    Agent --> UCP --> SDK
    RSC --> SDK --> API
    MW -- "GET /store/regions" --> API
    API --> Core --> PG
    API --> SearchMod --> PG
    Core -. "Events" .-> Infra
    Infra -. "Re-index" .-> SearchMod
    Admin --> API
    Infra -. "Currently unused" .-> Redis
```

---

## 9. Technical Risks and Observations

### Architectural Strengths
- **Lean, modular monolith:** Medusa v2 cleanly isolates commerce domains and provides `@medusajs/medusa/core-flows` workflows, avoiding premature microservices.
- **Zero-dependency Postgres search:** Using `@medusajs/search-postgres` (`native` GIN/trigram) gives faceted search, price-range stats, and typo tolerance directly in PostgreSQL without operating Meilisearch/Algolia yet.
- **Progressive enhancement & SEO readiness:** Storefront already includes semantic JSON-LD (`Product`, `ProductGroup`, `Organization`, `MerchantReturnPolicy`), canonical/hreflang metadata, `sitemap.xml`, and no-JS cart submission (`/cart/add`).

### Risks, Complexity, and Maintenance Concerns
1. **Hidden build errors (`ignoreBuildErrors: true`):** `apps/storefront/next.config.js` ignores TypeScript errors during `next build`, masking the 2 existing `SearchClient` type errors and future regressions.
2. **Broken & stubbed customer journeys:**
   - `/[countryCode]/checkout` without `?step=` renders an unrecoverable closed-step spinner.
   - `ProfileEmail` silently fakes success without updating email; `ProfilePassword` is commented out.
   - Dead links (`/content/privacy-policy`, `/content/terms-of-use`, `/customer-service`) break user trust and crawl integrity.
3. **Hardcoded dual-stack search currencies:** `PRICE_CURRENCIES` in `apps/backend/src/search/helpers/pricing.ts` and `SEARCH_PRICE_CURRENCIES` in `apps/storefront/src/lib/search-client.ts` both hardcode `["eur", "usd"]`. Changing target store currency (e.g., to `inr`) without updating both causes missing/mismatched search prices and facets.
4. **Search index sync gaps:** As noted in `apps/backend/src/search/product.ts`, price-list schedules and certain link workflows emit no events; prices or channel visibility changed via those paths can become stale until re-indexed.
5. **Unbounded in-memory caches & single-process defaults:**
   - `apps/storefront/src/lib/data/regions.ts` caches regions in a process-level `Map` with no TTL/invalidation (unlike `middleware.ts` 1-hour refresh).
   - `apps/storefront/src/lib/ucp/operations.ts` keeps idempotency keys only in process memory.
   - `apps/backend/medusa-config.ts` does not pass `redisUrl` or Redis modules, so in non-Cloud production/multi-worker deployments, events, cache, workflows, and locks remain isolated in RAM.
6. **Unused / heavy starter surface area:** Storefront includes Adyen (`@adyen/adyen-web`), Stripe, Medusa Payments, `pg` (unused), and full UCP/MCP/agent endpoints (`src/app/ucp/*`, `src/lib/ucp/*`). Keeping unused payment SDKs or unauthenticated agent endpoints (notice `/ucp/*` and `/buy/*` bypass country middleware and create carts with the publishable key) increases bundle/maintenance/abuse surface if not intentionally governed.
7. **Security & operational hygiene:**
   - `.env` contains `JWT_SECRET`, `COOKIE_SECRET`, `AUTH_MFA_ENCRYPTION_KEY`, and `DATABASE_URL` — production must enforce strong unique secrets (Medusa rejects missing secrets in `NODE_ENV=production`).
   - `apps/storefront/next.config.js` sets `images: { unoptimized: true }`, disabling Next.js image optimization (responsive resizing/AVIF/WebP). For a photography-heavy skincare D2C brand, this directly impacts LCP and mobile bandwidth.
   - No Git repository exists yet (`.git` absent), leaving changes untracked and unrecoverable.
8. **Skincare domain gaps:**
   - `apps/storefront` uses generic apparel tabs (`Material`, `Weight`, `Dimensions`) and starter `"Medusa Store"` text in 10+ places (`site.ts`, `nav`, `footer`, `checkout/layout`, `register`, `review`, `categories/page.tsx`, etc.).
   - `listProductsWithSort` in `src/lib/data/products.ts` fetches up to 100 products for category/collection pages (`limit: 100`) and sorts in JS—acceptable for 5–20 products, though inconsistent with `/store` InstantSearch filtering.

---

## 10. Recommendations

| Action | Target | Reasoning |
| --- | --- | --- |
| **Keep Untouched** | Medusa core modules (`product`, `cart`, `order`, `pricing`, `inventory`, `customer`, `promotion`, `tax`, `region`), `@medusajs/medusa/core-flows`, `search-postgres` architecture | Covers 100% of core commerce needs for a 5–20 SKU D2C brand; zero justification for custom backend modules or external search SaaS right now. |
| **Keep Untouched** | Backend `src/search/` architecture (update only `PRICE_CURRENCIES` if store currency changes) | Native Postgres search is lean, fast, already working, and avoids Algolia/Meilisearch cost/ops. |
| **Configure** | Initialize Git (`.gitignore` already excludes `.env*`), align Node version (`>=22.23.4`) | Essential baseline before making any edits. |
| **Configure** | Storefront & Backend environment + Medusa Admin data: Store name, target Region/Currency/Countries, Shipping Options & `region.metadata` policies, 1 real Payment Provider, 1 Notification Email Provider, S3/R2 File Provider | Replaces demo European apparel setup with real brand operations; enables real checkout, emails, and persistent product media. |
| **Configure** | Wire `REDIS_URL` modules in `apps/backend/medusa-config.ts` if deploying multi-worker / production outside Medusa Cloud | Prevents split-brain in-memory event bus/workflow/cache state. |
| **Refine** | Remove `typescript.ignoreBuildErrors: true`, fix InstantSearch TS mismatch, fix the 10 storefront ESLint errors, fix checkout missing-`?step=` bug, fix broken `/content/*` and `/customer-service` links, remove/gate stubbed `ProfileEmail`/`ProfilePassword` or implement properly, remove unused `pg` dep, re-enable Next.js `<Image>` optimization | Ensures reliable production builds, clean CI, and bug-free customer flows without reinventing commerce logic. |
| **Refine / Custom Build** | Storefront brand design system, typography, homepage (`Hero` + direct product showcase + brand trust/storytelling), PDP skincare info architecture (e.g., via Medusa `product.metadata` or product types/tags: key actives, skin types, full INCI list, how-to-use, routine pairing), policy page copy | Directly serves the clinical/minimal skincare D2C direction while keeping all backend commerce logic in Medusa core. |
| **Do NOT Build** | Custom auth service, custom cart/checkout state machine, custom CMS backend, microservice search/pricing engines, loyalty/subscription engines (at Phase 1), or custom admin dashboards unless proven needed | Violates lean architecture; for 5–20 products, Medusa Admin + `product.metadata` + Next.js storefront code handle everything cleanly. |
| **Evaluate / Prune** | Unused payment packages (`@adyen/adyen-web`, Stripe/Medusa Payments if unused) and UCP endpoints (`/ucp/*`, `/buy/*`, `llms.txt`) | Keep only the payment SDK actually chosen; decide explicitly whether UCP agentic checkout should remain active or be disabled/rate-limited before launch. |

---

## 11. Unverified Areas

The following could not be executed or safely verified in a read-only discovery pass:

1. **Interactive browser flows:** Adding/updating/removing cart items, multi-step checkout submission, `placeOrder`, customer signup/login, email verification, and order transfer UI flows were not executed in a browser (DB shows `0` customers, `0` carts, `0` orders).
2. **Payment provider flows:** Stripe Elements, Medusa Payments, Adyen Drop-in, and `/api/payment-return` cannot be verified because provider keys are empty and only `pp_system_default` is enabled.
3. **Production build (`npm run build`):** Not run to avoid generating/altering `.next` and `.medusa` build artifacts.
4. **Jest test suites (`test:unit`, `test:integration:*`):** Not executed because no test files exist in the repository.
5. **UCP mutation endpoints & MCP JSON-RPC (`POST /ucp/v1/*`, `POST /ucp/mcp`):** Only `GET /.well-known/ucp` and `GET /llms.txt` were probed; cart/checkout mutations via UCP were not exercised.
6. **Transactional email & Redis runtime behavior:** `notification-local` has no SMTP/provider configured and Redis is not running locally.
7. **Server Action round-trip behavior of `getLocaleHeader()` in `src/lib/config.ts`:** Observed in code that browser SDK calls invoke `"use server"` `getLocale()`, but browser network waterfall was not traced.

---

## 12. Questions Requiring Business or Architectural Decisions

1. **Brand & Domain Identity:** What is the brand name, domain name, and primary contact email/support handle?
2. **Target Geography, Currency & Tax Model:** Which country/countries are you launching in (e.g., India `INR`, US `USD`, EU `EUR`)? Are product prices tax-inclusive or tax-exclusive? (This determines Medusa Region, Tax Region, and Search `PRICE_CURRENCIES` configuration.)
3. **Payment Methods:** Which payment gateway(s) will you launch with (e.g., Razorpay for India, Stripe for global/US/EU, Cash on Delivery / Manual)?
4. **Shipping & Returns Policy:** What are the actual shipping rates, free-shipping threshold, processing/transit SLAs, and return window rules (skincare often restricts opened-product returns)?
5. **Hosting & Infrastructure Target:** Will you deploy on **Medusa Cloud** + Vercel/Cloud, or **self-hosted** (Docker/VPS/managed Postgres + Redis + S3/Cloudflare R2)?
6. **Email Provider:** Which transactional email service will you connect to Medusa Notification Module (e.g., Resend, SendGrid, AWS SES, Postmark)?
7. **Skincare Product Data Model:** Which structured attributes should every product display (e.g., Skin Type, Key Actives/Percentages, Full Ingredients/INCI, How to Use / AM-PM Routine, Net Volume/ml, Shelf Life/PAO, Dermatologist/Cruelty-Free badges), and are we comfortable storing these in Medusa `product.metadata` rather than creating custom backend database tables?
8. **Customer Accounts & Auth Scope:** Do you want guest checkout + email/password accounts, mandatory email verification at signup, or passwordless/OTP login (common for Indian D2C)?
9. **Agentic Commerce (UCP / `llms.txt` / `.md`):** Do you want to retain the starter's UCP/MCP endpoints and Markdown product routes, or disable `/ucp/*` and `/buy/*` until needed?
10. **Catalogue & Launch Scope:** Roughly how many SKUs/variants (e.g., 5–20 products, single size vs. 30ml/50ml variants, bundles/kits) and do you need product reviews, skin-concern quiz, or blog/editorial pages in Phase 1 or post-MVP?
