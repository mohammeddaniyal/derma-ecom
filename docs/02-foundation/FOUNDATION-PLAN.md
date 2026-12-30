# Phase 2 — Engineering Foundation Plan

**Project:** Single-Brand D2C Skincare & Beauty E-Commerce Store (`derma-ecom`)  
**Repository Baseline:** Medusa v2.25.7 (`apps/backend`) + Next.js 16.5.1 (`apps/storefront`) + PostgreSQL 16.16  
**Source of Truth:** [REPOSITORY-AUDIT.md](file:///Users/aitsmac/brother-store/docs/01-discovery/REPOSITORY-AUDIT.md)

---

## 1. Purpose & Architectural Guardrails

This plan establishes a disciplined, lean engineering baseline before any source code changes, dependency changes, database schema work, or storefront UI redesign begins.

### Core Architectural Principles

1. **Right-sized monolith:** Medusa v2 handles all commerce primitives (catalog, variants, inventory, pricing, promotions, carts, orders, fulfillments, payments, customers, regions, taxes, and Postgres full-text search). Next.js handles the customer storefront, SEO, and presentation.
2. **Core integrity:** Never modify Medusa core modules or bypass `core-flows` workflows. Any future backend custom logic must use official Medusa extension points (workflow hooks, `product.metadata`, subscribers, or isolated custom modules/links only when a real business requirement cannot be served by core).
3. **No premature complexity:** No microservices, no multi-tenancy, no external search SaaS (Algolia/Meilisearch) while `@medusajs/search-postgres` meets catalog scale (5–20 products), and no headless CMS unless editorial requirements justify it post-MVP.
4. **Storefront ownership & quality:** We own the storefront experience completely—brand identity, skincare UX, accessibility, responsive layout, performance, and build integrity. Errors must be fixed at the root cause rather than masked (`ignoreBuildErrors`, rule disables).

---

## 2. Baseline State Summary (From Phase 1 Audit)

| Area | Current Verified State | Required Foundation Action |
| --- | --- | --- |
| **Version Control** | No `.git` repository; GitHub target `mohammeddaniyal/derma-ecom` is **public** and empty | Initialize Git on `main`, harden `.gitignore` against build artifacts and secrets, create clean baseline commit, push `main` |
| **Runtime** | `packageManager: npm@10.9.4`, `engines.node: >=22.23.4`; local binaries observed at `v22.14.0` (shell) and `v22.22.0` (nvm) | Standardize Node.js `>=22.23.4` across dev environments and CI |
| **Backend (`@dtc/backend`)** | `medusa lint` and `tsc --noEmit` pass cleanly; Postgres 16.16 running with 192 migrations + apparel seed (`4` products, `1` Europe/`eur` region, `pp_system_default`) | Keep core untouched; configure real target region/currency, payment, email, storage, and Redis (if multi-worker/self-hosted) in later phases |
| **Storefront (`@dtc/storefront`)** | `eslint .` fails (`10` errors, `28` warnings); `tsc --noEmit` fails (`2` errors) masked by `ignoreBuildErrors: true`; stubbed profile forms, broken links, checkout `?step=` UX bug | Remediate TypeScript, ESLint, broken links, and cart/checkout/account defects before feature/design work |
| **Testing** | Backend `jest.config.js` exists, `0` test files in `apps/`; storefront has no test harness | Add smoke/integration tests for critical commerce flows and build verification gates |

---

## 3. Repository & Secret Hygiene Standards

Because `https://github.com/mohammeddaniyal/derma-ecom.git` is a **public** repository:

1. **Zero secrets in Git:** `.env`, `.env.local`, `.env.*.local`, `*.pem`, `*.key`, `*.sql`, and credential dumps must always remain excluded via `.gitignore`.
2. **Document variables via templates:** Maintain non-secret `.env.template` files (`apps/backend/.env.template` exists; `apps/storefront/.env.template` should be added to match `README.md`) listing variable names and safe placeholder examples only.
3. **Exclude generated artifacts:** Keep `node_modules`, `.next`, `.medusa`, `.turbo`, `dist`, `out`, `uploads`, and `*.tsbuildinfo` out of version control.
4. **Single package manager:** Always use `npm` (`package-lock.json`). Never generate `pnpm-lock.yaml`, `yarn.lock`, or `bun.lock`.

---

## 4. Phased Delivery Roadmap

### Phase 2 — Foundation Planning & Git Baseline (Current Phase)
- Inspect and verify Git exclusions and remote repository safety.
- Initialize `main`, commit verified baseline + Phase 1/2 documentation, and connect `origin` (`https://github.com/mohammeddaniyal/derma-ecom.git`).
- Finalize `FOUNDATION-PLAN.md`, `DECISION-REGISTER.md`, and `REMEDIATION-ROADMAP.md`.
- **Exit Gate:** Human approval of Phase 2 deliverables and decisions marked **"Required before implementation"** in `DECISION-REGISTER.md`.

### Phase 3 — Technical Remediation & Verification Gates
- Standardize Node.js `>=22.23.4` (add `.nvmrc` / runtime alignment).
- Resolve storefront TypeScript errors (`SearchClient` duplicate types) and remove `typescript.ignoreBuildErrors: true`.
- Fix all 10 ESLint errors and address the 28 React hook warnings cleanly.
- Fix verified functional defects: checkout without `?step=`, async `getCartId()`/`removeCartId()` awaits, broken `/content/*` & `/customer-service` & `Help` links, legacy `localhost:7001` onboarding references, `ProfileEmail`/`ProfilePassword` stubs, `PaymentDetails` null-safety, `OrderDetails` `data-testid` typo, `CartItem` inventory/duplicate-option bug, and `pg` unused dependency removal.
- Establish minimum verification suite: backend `medusa lint` + `tsc --noEmit` + critical checkout/cart integration test(s), and storefront `eslint .` + `tsc --noEmit` + `next build`.
- **Exit Gate:** Both apps pass lint, strict typecheck, production build, and smoke verification with zero suppressed errors.

### Phase 4 — Commerce, Infrastructure & Catalog Configuration
- Configure target store identity, Region(s), Country(ies), Currency(ies), Tax Region(s), and Shipping Options + `region.metadata` policies.
- Sync `PRICE_CURRENCIES` (`apps/backend/src/search/helpers/pricing.ts`) and `SEARCH_PRICE_CURRENCIES` (`apps/storefront/src/lib/search-client.ts`).
- Integrate chosen Payment Provider, Transactional Email Notification Provider, and File Storage Provider (plus Redis modules if self-hosting multi-process).
- Replace apparel demo seed with initial 5–20 skincare SKUs, categories, collections, and structured skincare metadata.
- Decide and implement policy on UCP/MCP/agentic routes (`/ucp/*`, `/buy/*`, `llms.txt`).
- **Exit Gate:** End-to-end sandbox order flow verified (browse -> add to cart -> checkout -> test payment -> order confirmation -> notification).

### Phase 5 — Brand Identity & Storefront Experience
- Establish minimal clinical skincare design system (typography, spacing, warm/neutral editorial palette, mobile-first layout, Next.js `<Image>` optimization enabled).
- Build skincare-specific Homepage (hero, featured products/routines, brand philosophy/trust pillars), Collection/Catalog filters (skin type, concern, routine step), and PDP information architecture (INCI ingredients, key actives, usage instructions, volume, FAQ/tabs).
- Replace all `"Medusa Store"` strings and starter placeholder policy copy (`/privacy`, `/terms`, `/contact`, `/shipping`, `/returns`).
- **Exit Gate:** Responsive QA across mobile/desktop viewports, accessibility check, Lighthouse/CWV check, and full end-to-end purchase QA.

### Phase 6 — Launch Preparation
- Production environment provisioning, secrets rotation, CORS & `NEXT_PUBLIC_BASE_URL` locking, live payment/webhook verification, SEO/sitemap validation, monitoring/OpenTelemetry (`instrumentation.ts`), and launch checklist sign-off.

---

## 5. Quality Gates & Definition of Done (All Future Implementation Phases)

Every implementation PR / change set must pass before completion:

1. **Backend checks:** `cd apps/backend && npm run lint && npx tsc --noEmit`
2. **Storefront checks:** `cd apps/storefront && npm run lint && npx tsc --noEmit`
3. **Monorepo build:** `npm run build` (must succeed without `ignoreBuildErrors`)
4. **Tests:** Backend integration/unit tests for any new or modified commerce/checkout flows
5. **Security check:** `git status` and `git diff` reviewed to guarantee no secrets, `.env` files, or build outputs are staged
