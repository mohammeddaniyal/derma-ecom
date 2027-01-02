# Design Direction & Visual Identity Strategy (Gate B)

**Project:** Single-Brand D2C Skincare & Beauty E-Commerce Store (`brother-store` / `derma-ecom`)
**Branch:** `feature/phase-6-gate-b-design-specs`
**Phase:** Gate B — Visual Direction & Reference Benchmark Analysis
**Status:** Proposed Direction — Pending Owner Review & `D-11` Brand Assets Approval

> **Strict Originality & Non-Invention Rule:** This document proposes a *visual design direction* tailored to an affordable, everyday skincare brand for men and women in India. It does **not** invent a brand name, logo mark, product formulations, ingredient percentages, clinical test statistics, certifications, or customer testimonials. Any illustrative slot uses `[Placeholder]` notation. Visual code/assets from reference websites are never copied.

---

## 1. Live Reference Website Study (Observed Directly in Chrome DevTools)

On 2026-12-30, all three owner-approved reference websites were loaded in an isolated Chrome context (`1440×900` desktop; mobile check on Minimalist PDP at `390×844`) to measure actual live layout, typography, colors, card proportions, and PDP structures—not secondary assumptions.

### A. Side-by-Side Factual Benchmark

| Dimension | `beminimalist.co` | `skinhealthandyou.com` | `dermatouch.com` |
| --- | --- | --- | --- |
| **Role / Positioning** | Clinical, single-brand, transparent everyday D2C skincare | Dermatologist-recommended multi-brand pharmacy store (Cetaphil-led) | Indian pharmacy-backed, active-led affordable D2C skincare |
| **Page Height (Desktop Home)** | `~6,795 px` | `~8,806 px` | `~5,923 px` |
| **Header & Announcement** | `41 px` promo carousel strip + `76 px` header (`50 px` mobile); utilities: Search, Account, Cart | `108 px` header; deep taxonomy mega-menu (`Cleanser`, `Moisturiser`, `Sunscreen`, `Serum`, `Toner`, skin types, concerns) | `81 px` header; category & active menus (`Niacinamide`, `Vitamin C`, `Salicylic Acid`, `Kojic Acid`, Kits, Track Order, Cart) |
| **Observed Palette** | Pure `#FFFFFF` canvas, `#000000` ink & sharp `0px` CTAs, dark charcoal footer `#1B1A1A` (`#D9D8D7` text) | `#FFFFFF` canvas, `#353535` / `#121212` ink, deep clinical blue CTA `#004987` (`8px` radius), soft sage-gray footer `#EDF1F0` | `#FFFFFF` canvas, `rgba(26,26,26,0.75)` body ink, aqua-teal CTA `#00A790` / PDP `#2D8D78` (`10–12px` radius), white footer |
| **Observed Typography** | `ProximaNovaRegular` (`16px / 22.4px` body, `30px` bold home H2, `50px` weight `500` PDP H1) | `Segma` (`16px` body, `32px` H2, `30px` bold PDP H1) + `Brandon-Grotesque` display accent (`35px` `"Best Sellers"`) | `JUST Sans` (`16px` body, `32px` bold PDP H1) |
| **Product Card Image Ratio** | Portrait **`2:3`** (`0.67`, `187×280px` carousel slot) | Square **`1:1`** (`319×319px`) | Square **`1:1`** (`316×316px`) |
| **Primary CTA Styling** | `#000000` fill, `#FFFFFF` text, **`0px` sharp corners**, `50px` height | `#004987` fill, `#FFFFFF` text, **`8px` corners**, `47px` height | `#2D8D78` PDP / `#00A790` card fill, `#FFFFFF` text, **`10–12px` corners**, `50px` PDP / `34px` card |
| **Homepage Cadence** | Hero slider -> Best Sellers -> Image feature banners -> Shop by Category -> Shop by Concerns -> New Launches -> 4 Pillars (*Transparency, Efficacy, Affordable, Only the best*) -> Trust band -> App promo -> Dark footer | Banners -> Explore By Skin Type -> Explore By Concern -> Best Sellers -> Light sage-gray footer | Banners -> Concern/Active discovery -> Bestsellers/Combos -> Reviews -> White footer |
| **PDP Anatomy** | Concise title (`32 chars`), `MRP` cue, pack-size selector, sticky ATC, sections: `Offers`, `Ingredients`, `You might also like`, `FAQs` | Clear volume in title (`57 chars`), FAQ & description sections, sticky ATC bar | Descriptive title (`67 chars`), **pack-size cards showing unit price (`₹/g`)**, pin-code check (`hasPinCheck: true`), sticky ATC bar, offers/gift tiers, Reviews |
| **Console / Asset Hygiene Note** | Minor third-party errors (`Goaffpro` duplicate, reset requests) | Multiple JS/manifest console errors observed (`ReferenceError`, `SyntaxError`) | `404` missing stylesheet/script MIME errors + heavy promotional popup/gift-tier clutter |

### B. Synthesized Lessons: Adopt vs. Avoid

| Learn & Adopt (Conceptual Patterns Only) | Deliberately Avoid |
| --- | --- |
| **Radical clarity & whitespace** from *Minimalist*: generous spacing, neutral canvas, calm clinical hierarchy, high-contrast 50px CTAs, concise 4-pillar brand ethos. | **Stark coldness / sterile harshness** — pure `#000` / `#FFF` sharp `0px` boxes can feel intimidating for first-time everyday shoppers; soften slightly with warm alabaster surfaces and crisp `4px–8px` radii. |
| **Intuitive Skin-Type & Concern Discovery** from *Skin Health & You*: clearly separating product type (`Category`), `Skin Type`, and `Skin Concern` pathways. | **Multi-brand mega-menu bloat & long SEO titles** — our 5–20 SKU single-brand store should have 4–5 clean top-level links, never a 30-item dropdown matrix. |
| **Unit-price value framing (`₹/ml`, `₹/g`) & sticky mobile ATC** from *Dermatouch*: essential for an affordable everyday brand so buyers see genuine value per pack size. | **Aggressive promo clutter & fake urgency** — no flashing discount bars, stacked `"FREE GIFT WORTH..."` badges, spinning popups, or multi-offer spam above the Add-to-Cart button. |
| **Full-width accordion education** for ingredients, INCI, usage, precautions, shipping/returns on PDPs (plus clean FAQ slot). | **Heavy third-party script bloat & short `34px` buttons** — keep client JS lean, zero broken assets, all interactive targets `>= 44–48px`. |

*Footnote for `D-10`:* All three live Shopify reference sites emit `</.well-known/ucp>; rel="ucp"` headers automatically as part of Shopify platform defaults; this does **not** imply our lean custom store must keep transactional UCP endpoints enabled (`D-10` remains pending owner decision).

---

## 2. Proposed Brand Aesthetic Direction (*"Quiet Clinical Everyday"*)

Designed specifically to bridge **trustworthy dermatological clarity** and **approachable, gender-neutral affordability** for men and women in India:

### Core Design Pillars

1. **Honest & Calm, Never Hype:** Zero cluttered badges, zero fluorescent sale reds, zero shouting uppercase blocks. Let product photography, structured formulation facts, and crisp typography carry authority.
2. **Gender-Neutral & Accessible:** Avoid hyper-feminine pastels/serif flourishes *and* harsh black/neon "for men" tropes. Warm neutral canvas (`#FFFFFF` / `#F7F7F5` / `#EFECE7`) with deep ink (`#141413`) and restrained **Clinical Slate-Teal** (`#1F4E4A`) reads clean, intelligent, and welcoming to everyone.
3. **Structured Skincare Literacy:** Treat technical facts (key actives, INCI list, skin suitability, routine step AM/PM, net quantity, shelf life) as clean editorial tables and full-row expandable accordions—scannable in 5 seconds, thorough when expanded.
4. **Affordable Confidence, Not Cheapness:** Generous breathing room, crisp `1px` borders instead of heavy drop shadows, consistent packshot ratios (`4:5` or `1:1`), and transparent `₹` pricing with optional unit price (`₹/100ml` or `₹/g`) signal honesty and value.
5. **Mobile-First Speed & Comfort:** Majority of D2C skincare traffic in India arrives on mid-range mobile devices over 4G/5G. Clean Next.js typography, disciplined image `sizes`, bottom-sheet filters, sticky mobile Add-to-Cart, and readable `14–16px` body sizes come before decorative animations.

### Provisional Color Mood (*Swappable Upon `D-11` Brand Delivery*)

- **Canvas (`#FFFFFF`) & Soft Lab Surface (`#F7F7F5`) & Stone Frame (`#EFECE7`):** Calm, warm neutral background hierarchy replacing stark `#FAFAFA` starter grays.
- **Ink (`#141413`) & Secondary (`#4A4A48`) & Muted (`#636360`):** Grounded charcoal-ink text and primary black-charcoal CTA buttons (`#141413`) with strong `>= 5.6:1` WCAG contrast everywhere.
- **Clinical Slate-Teal Accent (`#1F4E4A`, tint `#EAF1F0`):** Subtle pharmacy/botanical credibility marker reserved strictly for links, active indicators, focus rings, key informational pills, and subtle selected states (`< 10%` of viewport surface area).
- *Note:* If the owner selects a different primary accent in `D-11` (e.g., muted navy, terracotta, sage, or pure monochrome), **only the CSS custom properties in `globals.css` change**—component structure stays untouched.

### Provisional Typography Mood

- **Primary UI & Headings (`Inter` or `Plus Jakarta Sans` — recommend `Plus Jakarta Sans` display/headings + `Inter` body via `next/font/google`):** Clean neo-grotesque pairing offering subtle geometric warmth on headings while keeping `Inter`'s exceptional legibility on dense INCI lists, mobile forms, and tabular `₹` pricing (`font-variant-numeric: tabular-nums`).
- **Strictly single backup / zero external font bloat:** Self-hosted automatically via `next/font/google` (eliminating external CSS blocking).

---

## 3. Photography & Art Direction Guidelines (For Future `D-11` Shoot)

To guide the owner's photography brief once real SKUs are ready:

| Asset Type | Recommended Aspect Ratio | Composition & Lighting | Background & Continuity |
| --- | --- | --- | --- |
| **Catalog Primary Packshot** | **`1:1` (Square)** *(preferred for 5–20 SKU consistency & matching Skin Health & You / Dermatouch)* or **`4:5` (Portrait)** | Centered bottle/tube at straight-on eye level, `15–20%` breathing room margin on all sides, label crisp and legible on mobile | Unified soft warm stone (`#F3F2EE` or `#F7F7F5`), soft diffused natural shadow — avoids harsh cutout glare |
| **Texture / Swatch Shot** | `1:1` or `4:5` | Close-up gel/cream/serum smear or drop showing real consistency on neutral tile or diverse Indian skin tones | Consistent daylight color temperature (`~5200K–5600K`) |
| **Back-of-Pack / Label Shot** | `1:1` or `4:5` | Legible full carton/bottle ingredient panel, net quantity, usage, manufacturer info | Sharp macro focus (builds massive India buyer trust) |
| **Hero Editorial Visual** | Desktop `16:7` / `21:9` (`min-h 480–580px`), Mobile `4:5` or `1:1` | Calm uncluttered product group or daily-routine still life with **negative space on left/bottom** for real HTML headline overlay (never bake text into image!) | Neutral stone/linen/tile tones harmonized with `#F7F7F5` |
| **Category / Concern Tiles** | `1:1` | Simple iconographic product grouping or clean monochrome/muted still-life photo | Keep overlay text legible (`>= 4.5:1` scrim or caption below image) |

> **Important Technical Rule:** Keep **zero text baked into hero or product-card photos** where dynamic HTML typography can render crisply across screens, stay accessible to screen readers, and remain editable without regenerating PNGs.

---

## 4. Voice, Tone & Microcopy Rules

| Trait | Do | Don't |
| --- | --- | --- |
| **Plainspoken & Honest** | `"Gentle daily cleanser"` / `"Net quantity: 100 ml"` *(once real data provided)* | Hyperbole (`"Miracle glass skin overnight!"`, `"#1 Doctor secret"`) |
| **Calm & Functional** | `"Add to bag"` / `"Shipping calculated at checkout"` / `"Free shipping above ₹[Threshold]"` | Fake urgency (`"Only 2 left! 18 people viewing!"`, countdown clocks) |
| **Neutral & Inclusive** | `"For all adults — men and women"` / `"Everyday care"` | Gendered stereotyping |
| **Transparent About Gaps** | `"Policy details for this region haven't been published yet."` (honest fallback) | Placeholder lies (`"Free returns no questions asked"` on skincare!) |

---

## 5. Brand Asset Hand-Off Slots (`D-11` Required Before Gate C Final Polish)

Gate C can implement the layout, components, tokens, accessibility fixes, and responsive grid using **neutral system placeholders**. Final production launch strictly requires the owner to deliver:
1. Finalized **Brand Name** + short tagline (replaces `STORE_NAME` in [`site.ts`](file:///Users/aitsmac/brother-store/apps/storefront/src/lib/util/site.ts) and metadata).
2. **Logo SVG** (horizontal wordmark + square monogram/favicon + Apple touch icon).
3. Approval (or hex override) of the provisional **Clinical Slate-Teal** accent and font pairing.
4. Real **Product Photography** following Section 3 aspect ratios (`1:1` or `4:5`, `<= 1600px` master source).
5. Approved **Brand Pillars / About Copy**, **Support Email & Hours**, and **Legal Entity Details** (GSTIN / address / policies per `D-08`).
