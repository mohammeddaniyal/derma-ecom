# Phase 5 — Lean Hosting & Infrastructure Plan

**Project:** Single-Brand D2C Skincare & Beauty E-Commerce Store (`derma-ecom`)
**Decision Reference:** `D-03` (Direction approved: lean, cost-effective managed infrastructure; exact providers & topology pending approval)
**Phase 5 Constraint:** **No cloud accounts, servers, databases, or DNS resources were provisioned or deployed.**

---

## 1. Architectural Baseline & Runtime Requirements

From inspecting `apps/backend/medusa-config.ts`, `apps/storefront/next.config.js`, and `@medusajs/*` modules:

1. **Next.js Storefront (`apps/storefront`):** Node/Edge SSR + ISR (`revalidate = 60`), Next.js `<Image>` optimization, static assets.
2. **Medusa Backend (`apps/backend`):**
   - *Server process (`workerMode: "shared"` or `"server"`):* Serves `/store/*`, `/admin/*` (`/app`), `/auth/*`, `/hooks/*`, `POST /store/search`.
   - *Worker process (`workerMode: "worker"` or combined `"shared"`):* Processes event bus subscribers (confirmation emails, search indexing) and scheduled jobs. At 5–20 SKUs and early D2C traffic, `"shared"` mode on one reliable container avoids running a separate worker instance while keeping memory usage low; split into `server` + `worker` only when background load demands it.
3. **PostgreSQL 15+:** Required for Medusa commerce data AND native `@medusajs/search-postgres` full-text/trigram product search (eliminating separate search SaaS cost).
4. **Redis:** In non-Cloud production, `apps/backend/medusa-config.ts` must explicitly wire `@medusajs/medusa/event-bus-redis`, `caching-redis`, `workflow-engine-redis`, and `locking-redis` via `REDIS_URL` so workflow executions, rate limits, locks, and search/email events do not stay trapped in local RAM.
5. **Object Storage (`@medusajs/medusa/file-s3`):** Required instead of `file-local` (`/uploads`) so product images survive deployments cleanly.

---

## 2. Realistic Stack Comparison (Non-Enterprise Options)

| Dimension | Option A: **Vercel + Lean India-Region Managed PaaS Stack** *(Recommended Default for India Budget/Latency)* | Option B: **Vercel + Medusa Cloud `Launch`** *(Lowest DevOps Overhead)* | Option C: **Single Unmanaged VPS (All-in-One Docker)** *(Why Cheapest ≠ Best)* |
| --- | --- | --- | --- |
| **Components** | Storefront: **Vercel**; Backend (`shared` mode): **Railway / Render / Fly.io** (Singapore/Mumbai); DB: **Managed Postgres** (Neon / Supabase / RDS / DO); Redis: **Upstash**; Media: **Cloudflare R2**; Email: **Resend** | Storefront: **Vercel** (or Cloud); Backend + Managed Postgres + Managed Redis KV + Built-in S3 + Cloud Email + Backups on **Medusa Cloud `Launch`** | Storefront + Medusa + Postgres + Redis + MinIO/disk all via Docker Compose on one small VPS (~$6–$12/mo) |
| **Est. Monthly Fixed Cost** *(verified public baseline tiers; scales with usage)* | **~\$20–\$55/mo** initial launch (Vercel Hobby \$0 or Pro \$20; Managed PaaS backend ~\$5–\$20; Managed Postgres \$0–\$19; Upstash Redis \$0–\$10; R2 \$0–\$2; Resend \$0 up to 3k/mo) | **\$99/mo** (Medusa Cloud Launch) + Vercel (\$0 Hobby / \$20 Pro) -> **~\$99–\$119/mo** (0% GMV fee) | ~\$6–\$15/mo raw compute, **excluding** engineering hours & off-box backup storage |
| **Operational Maintenance** | **Low** — OS, Postgres backups/point-in-time recovery, SSL, and Redis managed by platform vendors | **Lowest** — single vendor manages Medusa deploys, Postgres, Redis, S3, backups, autoscaling | **High** — owner responsible for Linux security patches, Docker upgrades, DB backups/restore testing, disk full outages, and TLS |
| **India Latency & Performance** | **Strong** — Vercel edge CDN in India + backend/DB placed in Mumbai (`ap-south-1`) or Singapore (`ap-southeast-1`) | Depends on Medusa Cloud region availability relative to Indian shoppers (CDN caches storefront, API/checkout hops to backend region) | **Good** if VPS is in Mumbai/Bengaluru, but shares CPU/RAM with Postgres under traffic spikes |
| **Reliability & Backups** | **High** — automated managed Postgres snapshots + durable R2 object storage | **High** — automated backups, zero-downtime releases, autoscaling included in `Launch` | **Fragile** — single point of failure; container crash or bad migration risks downtime and data loss |
| **Growth Without Rearchitecting** | Split Medusa `server` and `worker` containers cleanly using the same managed Postgres & Redis | Upgrade seamlessly from `Launch` to `Scale` (\$299/mo) for dedicated background workers | Requires migrating DB/media off the VPS later under downtime pressure |

*(Note: Exact third-party usage billing varies with traffic, image storage, and plan tiers; figures above reflect standard published entry tiers.)*

---

## 3. Recommended Lean Architecture & Operational Plan

- **Primary Recommendation:** **Option A (Vercel + Regional Managed PaaS Backend + Managed PostgreSQL + Upstash Redis + Cloudflare R2 + Resend)** if optimizing for **low monthly burn (~\$20–\$55/mo) and Mumbai/Singapore proximity** for India traffic — OR **Option B (Vercel + Medusa Cloud `Launch` at \$99/mo)** if the owner prefers paying ~\$50–\$80/mo more to eliminate almost all backend infrastructure wiring.
- **Why NOT the cheapest unmanaged VPS:** Saving \$15–\$30/month by self-managing PostgreSQL backups, OS security patching, and Redis inside a single small VPS introduces real outage and data-loss risk for live customer orders and PII.
- **Deployment & Monitoring Workflow (Minimal & Practical):**
  - Git-based CI on push/PR: run `npm run lint`, `tsc --noEmit`, unit/integration tests, and `next build` on GitHub Actions.
  - Deploy backend migrations safely before traffic cutover (`medusa db:migrate`).
  - Monitoring without bloat: Medusa `/health` uptime ping (e.g., Better Stack / UptimeRobot free tier), platform logs, and optional OpenTelemetry via existing `apps/backend/instrumentation.ts` only if needed later.
  - Backup & Recovery: Daily automated managed Postgres snapshots with point-in-time recovery + periodic restore verification in staging before launch.
