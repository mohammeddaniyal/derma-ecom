# Design System Specification (Gate B)

**Project:** Single-Brand D2C Skincare & Beauty E-Commerce Store (`brother-store` / `derma-ecom`)
**Branch:** `feature/phase-6-gate-b-design-specs`
**Phase:** Gate B — Tokens, Grid, Typography & Component Specifications
**Target Stack:** Tailwind CSS v3 + `@medusajs/ui-preset` (`2.25.7`) + CSS custom properties in [`globals.css`](file:///Users/aitsmac/brother-store/apps/storefront/src/styles/globals.css) + [`ui/index.tsx`](file:///Users/aitsmac/brother-store/apps/storefront/src/modules/common/components/ui/index.tsx)
**Status:** Provisional Design System Specification — Pending `D-11` Brand Approval. **Do NOT apply to CSS/code until Gate C is approved.**

---

## 1. Architecture Strategy: Token-First Over Existing Starter

To avoid unnecessary refactoring and preserve `@medusajs/ui-preset` compatibility:
1. Define all brand values as semantic **CSS custom properties (`:root`)** in `globals.css` (making future `D-11` hex/font swaps a single-file edit).
2. Reference those variables inside `tailwind.config.js` `theme.extend` rather than scattering raw hex values across JSX.
3. Refine existing shared wrappers in `apps/storefront/src/modules/common/components/` (`ui/index.tsx`, `input/index.tsx`, `filter-radio-group/index.tsx`, `accordion.tsx`) rather than installing a second UI component library (no shadcn/MUI/Chakra bloat).

---

## 2. Color Token System & Verified WCAG Contrast

All contrast ratios below were mathematically verified via WCAG 2.1 relative-luminance formula against exact hex values.

### A. Surface, Ink, Border & Brand Tokens (`:root`)

| Token Name | Hex Value | Tailwind Alias (Proposed) | Intended Usage |
| --- | --- | --- | --- |
| `--ds-bg-canvas` | `#FFFFFF` | `bg-canvas` | Primary page background, header, cards, checkout background |
| `--ds-bg-surface` | `#F7F7F5` | `bg-surface` | Subtle alternating sections, hero neutral backdrop, accordion/filter tint |
| `--ds-bg-frame` | `#EFECE7` | `bg-frame` | Product card image container, packshot placeholder backdrop |
| `--ds-bg-footer` | `#161615` | `bg-footer` | Grounded dark neutral footer surface |
| `--ds-fg-primary` | `#141413` | `text-ink` | Headings, body primary text, prices, primary CTA background |
| `--ds-fg-secondary` | `#4A4A48` | `text-ink-secondary` | Body prose, form labels, secondary copy, filter labels |
| `--ds-fg-muted` | `#636360` | `text-ink-muted` | Helper text, SKU metadata, captions, placeholder hints, unit price |
| `--ds-fg-on-dark` | `#E6E5E1` | `text-on-dark` | Footer primary links, dark-surface headings, primary button text (`#FFFFFF`) |
| `--ds-fg-on-dark-muted` | `#B5B3AE` | `text-on-dark-muted` | Footer secondary copy, legal copyright line |
| `--ds-border-subtle` | `#E5E4DF` | `border-line` | Hairline dividers, card borders, table lines, sticky header bottom border |
| `--ds-border-strong` | `#757570` | `border-line-strong` | Form inputs, checkboxes, radios, secondary buttons (`4.63:1` non-text!) |
| `--ds-accent` *(Provisional `D-11`)* | `#1F4E4A` | `text-accent` / `bg-accent` | Links, active filter states, selected variant border/check, focus ring |
| `--ds-accent-hover` | `#163936` | `bg-accent-hover` | Hover/active state for accent buttons and links |
| `--ds-accent-tint` | `#EAF1F0` | `bg-accent-tint` | Selected chip tint, informational callout background, active nav indicator |
| `--ds-accent-ink` | `#183E3A` | `text-accent-ink` | Text rendered on `--ds-accent-tint` |

### B. Semantic Feedback Tokens

| Semantic Role | Foreground Hex | Background Hex | Border Hex | Verified Contrast Ratio |
| --- | --- | --- | --- | --- |
| **Success** (In Stock, Order Confirmed, Applied Coupon) | `#1E5A3C` | `#ECF6F0` | `#B6DCC6` | **`7.36:1`** (WCAG AAA) |
| **Warning** (Low Stock, Policy Unpublished, Pending) | `#7A4A0B` | `#FDF5E6` | `#E9CEA0` | **`6.89:1`** (WCAG AA+) |
| **Error** (Validation Error, Out of Stock, API Failure) | `#9E2626` | `#FCEFEF` | `#E6B8B8` | **`6.79:1`** (WCAG AA+) |
| **Info** (Shipping Threshold, Tax Notice Slot, Verification) | `#1C4E78` | `#EDF4FA` | `#B8D2E8` | **`7.85:1`** (WCAG AAA) |

### C. Key Text & Non-Text Contrast Verification

| Foreground on Background | Ratio | Standard | Status |
| --- | --- | --- | --- |
| `#141413` Ink on `#FFFFFF` Canvas | **`18.43:1`** | AA `4.5:1` / AAA `7:1` | Pass (AAA) |
| `#141413` Ink on `#F7F7F5` Surface | **`17.19:1`** | AA `4.5:1` / AAA `7:1` | Pass (AAA) |
| `#141413` Ink on `#EFECE7` Frame | **`15.64:1`** | AA `4.5:1` / AAA `7:1` | Pass (AAA) |
| `#4A4A48` Secondary on `#FFFFFF` / `#F7F7F5` | **`8.88:1`** / **`8.28:1`** | AA `4.5:1` | Pass (AAA) |
| `#636360` Muted on `#FFFFFF` / `#F7F7F5` | **`6.03:1`** / **`5.62:1`** | AA `4.5:1` | Pass (AA+) |
| `#FFFFFF` on `#141413` Primary CTA | **`18.43:1`** | AA `4.5:1` | Pass (AAA) |
| `#FFFFFF` on `#1F4E4A` Accent / `#163936` Hover | **`9.35:1`** / **`12.56:1`** | AA `4.5:1` | Pass (AAA) |
| `#183E3A` on `#EAF1F0` Accent Tint | **`10.25:1`** | AA `4.5:1` | Pass (AAA) |
| `#E6E5E1` / `#B5B3AE` on `#161615` Dark Footer | **`14.37:1`** / **`8.64:1`** | AA `4.5:1` | Pass (AAA) |
| `#757570` Control Border on `#FFFFFF` | **`4.63:1`** | Non-text `3.0:1` | Pass |
| `#1F4E4A` Focus Ring on `#F7F7F5` | **`8.71:1`** | Non-text `3.0:1` | Pass |

> **Light-Mode Only:** Gate B explicitly scopes a **single light theme** matching affordable clinical skincare expectations. Do not introduce dark-mode toggle complexity for MVP.

---

## 3. Typography System

Self-hosted via `next/font/google` in `app/layout.tsx` (CSS variables `--font-display` and `--font-body`, `display: "swap"`):

- **Display / Headings (`--font-display`):** `Plus Jakarta Sans` (weights `500`, `600`, `700`) — clean geometric warmth without editorial pretentiousness. *(Fallback: `Inter, system-ui, sans-serif`)*
- **Body / UI / Forms (`--font-body`):** `Inter` (weights `400`, `500`, `600`) — crisp readability on long INCI ingredient declarations, checkout addresses, and Indian Rupee numerals.
- **Numerals Rule:** Apply `tabular-nums` on **all** prices (`₹1,000.00`), cart quantities, totals, discounts, unit prices (`₹/ml`), and order numbers so columns align precisely.

### Fluid Type Scale (Strict Sequential Heading Hierarchy — Fixes `ISS-011`)

| Token / Role | Semantic Tag | Mobile (`< 768px`) | Desktop (`>= 1024px`) | Weight | Line Height | Tracking |
| --- | --- | --- | --- | --- | --- | --- |
| `display-hero` | `<h1>` (Home only) | `32px` (`2rem`) | `48px` (`3rem`) | `600` | `1.12` | `-0.025em` |
| `page-title` | `<h1>` (Store, PDP, Cart, Account) | `24px` (`1.5rem`) | `32px` (`2rem`) | `600` | `1.2` | `-0.02em` |
| `section-title` | `<h2>` | `20px` (`1.25rem`) | `28px` (`1.75rem`) | `600` | `1.25` | `-0.015em` |
| `card-title` / `accordion-title` | `<h3>` (under `<h2>`) or `<h2>` (when direct child of `<h1>`) | `15px` (`0.9375rem`) | `16px` (`1rem`) | `500`–`600` | `1.35` | `-0.005em` |
| `body` | `<p>` | `15px` (`0.9375rem`) | `16px` (`1rem`) | `400` | `1.6` | `0` |
| `body-sm` | UI / Table / PDP specs / INCI | `14px` (`0.875rem`) | `14px` (`0.875rem`) | `400` | `1.55` | `0` |
| `label` | Form labels, buttons, nav | `13px`–`14px` | `14px` | `500` | `1.3` | `0` |
| `caption` | Unit price, helper text, legal microcopy | `12px` (`0.75rem`) | `12px` (`0.75rem`) | `400` | `1.45` | `0.01em` |
| `eyebrow` | Category label / active badge | `11px` (`0.6875rem`) | `11px` (`0.6875rem`) | `600` | `1.2` | `0.06em` (`uppercase`) |

> **Accessibility Floor:** Never render body text, form labels, or product card titles below **`12px`** (starter `text-xsmall-regular: 10px` should be retired for customer-facing copy).

---

## 4. Spacing, Container Grid, Breakpoints & Radius

### A. Breakpoint Modernization (Resolves `ISS-004`)

Starter `tailwind.config.js` places `small` at `1024px`, forcing mobile layout onto `768px` tablets. Gate B introduces standard Tailwind breakpoints while temporarily keeping starter aliases (`small`/`medium`) until all files migrate cleanly:

| Breakpoint | Min Width | Primary Device Target | Container Max / Side Padding | Grid Columns |
| --- | --- | --- | --- | --- |
| *(default)* | `0px` | Mobile (`375×812`, `390×844`) | `100%` / `px-4` (`16px`) | `4` cols (`16px` gutter) |
| `sm` | `640px` | Large phone / small landscape | `100%` / `px-6` (`24px`) | `4` cols (`20px` gutter) |
| `md` | `768px` | **Tablet portrait (`768×1024`)** | `100%` / `px-6` (`24px`) | `8` cols (`24px` gutter) |
| `lg` *(starter `small`)* | `1024px` | Small desktop / tablet landscape | `100%` / `px-8` (`32px`) | `12` cols (`24px` gutter) |
| `xl` *(starter `medium`)* | `1280px` | Desktop (`1280×800`) | `max-w-[1320px]` / `px-8` | `12` cols (`24px` gutter) |
| `2xl` *(starter `large`)* | `1440px` | Large desktop (`1440×900`+) | `max-w-[1320px]` / `px-8` | `12` cols (`32px` gutter) |

### B. 4px / 8px Spacing Rhythm

- **Micro gaps:** `4px` (`gap-1`), `8px` (`gap-2`), `12px` (`gap-3`)
- **Component padding & form groups:** `16px` (`p-4`), `20px` (`p-5`), `24px` (`p-6`)
- **Grid gutters:** `16px` mobile, `20–24px` tablet/desktop
- **Page section spacing:** `48px` (`py-12`) mobile, `64px` (`py-16`) tablet, `80px` (`py-20`) desktop *(replaces starter footer `py-40` = `160px` void!)*

### C. Border Radius & Elevation (Flat Hairline Aesthetic)

- **Radius:**
  - Buttons / Inputs / Variant pills: **`6px`** (`rounded-md`) — crisp clinical feel, warmer than `0px`, sharper than `12px` pill bloat.
  - Product Card Image Frame / Modals / Drawers: **`8px`** (`rounded-lg`).
  - Status Badges / Active Chips / Filter Count Pill: **`9999px`** (`rounded-full`).
- **Elevation:** Prefer **`1px solid var(--ds-border-subtle)`** borders over heavy drop shadows. Reserve subtle shadows strictly for floating layers (`Popover`, `Drawer`, `Modal`, sticky mobile CTA bar):
  - Sticky bar top edge: `0 -4px 16px rgba(20, 20, 19, 0.06)` + `1px` top border.
  - Drawers / Modals: `0 12px 32px rgba(20, 20, 19, 0.14)`.

### D. Focus Ring & Minimum Touch Target Standards (Fixes `ISS-010`, `ISS-017`)

- **Global Focus-Visible Rule:** Every interactive element (`a`, `button`, `input`, `select`, `summary`, `[role="radio"]`, `[role="checkbox"]`) **must** display:
  ```css
  focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F4E4A] focus-visible:ring-offset-2
  ```
- **Minimum Touch Target:**
  - Buttons, Inputs, Header Icon Controls, Accordion Triggers, Variant Selectors: **`min-h-[44px] min-w-[44px]`** (primary CTAs **`h-12` = `48px`**).
  - Footer text links: `py-1.5` (`>= 36–40px` vertical hit area with `gap-1.5` spacing, never bare `16px` cramped rows).

---

## 5. Core Component Library Specifications

Each component maps 1:1 to existing files in `apps/storefront/src/modules/` — **zero parallel component systems**.

| Component | Target File / Source Reuse | Visual & Behavioral Spec | Gate A Fix |
| --- | --- | --- | --- |
| **Button & Link-Button** | Refine [`ui/index.tsx`](file:///Users/aitsmac/brother-store/apps/storefront/src/modules/common/components/ui/index.tsx) | 4 variants: `primary` (`#141413` fill, `#FFFFFF` text), `accent` (`#1F4E4A` fill, `#FFFFFF` text — reserved sparingly), `secondary` (`#FFFFFF` fill, `1px` `#757570` border, `#141413` text), `ghost` (transparent, hover `#F7F7F5`). Heights: `sm=36px` (desktop table/chip only), `md=44px`, `lg=48px` (Add to Cart / Checkout). Provide `buttonClassName()` helper so `<Link>` renders directly as a CTA without wrapping `<button>`. | `ISS-008`, `ISS-010`, `ISS-017` |
| **Form Input & Password Input** | Refine [`input/index.tsx`](file:///Users/aitsmac/brother-store/apps/storefront/src/modules/common/components/input/index.tsx) | Use React `useId()` fallback (`id={id ?? name}`), link `<label htmlFor={inputId}>` **always**, `48px` height (`min-h-[48px]`), static top label or high-contrast floating label with clear `1px` `#757570` border, `aria-invalid` + `aria-describedby` error binding. Password visibility toggle button gains explicit `aria-label="Show password"` / `"Hide password"` + `44×44px` hit box. | `ISS-002` |
| **Checkbox & Radio** | Refine [`filter-radio-group/index.tsx`](file:///Users/aitsmac/brother-store/apps/storefront/src/modules/common/components/filter-radio-group/index.tsx) & `checkbox` | **Never** apply CSS `hidden` (`display: none`) to `<input type="radio">` or `<input type="checkbox">`. Use `sr-only` with `peer-focus-visible:ring-2` OR native visible `18×18px` inputs styled with `accent-[#1F4E4A]` inside a `min-h-[44px]` `<label>`. Always emit stable `id` + `name` for every InstantSearch checkbox/search input. | `ISS-005`, `ISS-012` |
| **Accordion (Full-Row Trigger)** | Refine [`accordion.tsx`](file:///Users/aitsmac/brother-store/apps/storefront/src/modules/products/components/product-tabs/accordion.tsx) | Wrap the **entire header row (`title` + `subtitle` + `+`/`−` icon)** inside `<AccordionPrimitive.Trigger className="flex w-full min-h-[52px] items-center justify-between ...">`. Screen reader announces exact title + `expanded/collapsed` state. | `ISS-006`, `ISS-017` |
| **Product Card** | Refine `product-preview/index.tsx` & `store-hits/index.tsx` | Unified **`1:1` square** (or `4:5` portrait pending photo confirmation — default **`1:1`** to harmonize Skin Health & You + Dermatouch packshots) container on `#EFECE7`, `rounded-lg`, zero harsh shadow, descriptive `alt={product.title}`. Content stack below image: (1) Optional `eyebrow` category/active slot (`11px`, hidden if absent), (2) Title (`15px`, max 2 lines, semantic heading matching page outline), (3) Short subtitle/skin-type slot (`13px` muted, max 1 line), (4) Price row (`tabular-nums` `₹` + optional struck compare price + optional `₹/ml` unit price slot). Card click targets full card via `<LocalizedClientLink>`. *No cramped card-level promo spam.* | `ISS-003`, `ISS-009`, `ISS-011`, `ISS-013` |
| **Variant Selector (`OptionSelect`)** | Refine [`option-select.tsx`](file:///Users/aitsmac/brother-store/apps/storefront/src/modules/products/components/product-actions/option-select.tsx) | Render clean rectangular choice buttons (`min-h-[44px]`, `rounded-md`) using accessible `<button type="button" role="radio" aria-checked={selected}>` inside `role="radiogroup"` (or fixed state-synced native radios) with optional secondary line for `price` / `unit price` (Dermatouch takeaway). Selected: `border-[#1F4E4A] bg-[#EAF1F0] text-[#183E3A] ring-1 ring-[#1F4E4A]`. Out-of-stock: muted dashed border + `"Out of stock"` sr text. | `ISS-014` |
| **Status Badge / Attribute Chip** | Refine `ui/index.tsx` `Badge` | `rounded-full px-2.5 py-1 text-[12px] font-medium` using Section 2B semantic tokens (`success`, `warning`, `error`, `info`, `accent-tint`). Reserved for factual metadata (e.g., `"In stock"`, `"Out of stock"`, `"Order shipped"`, verified `D-04`/`D-11` tags). | — |
| **Drawer / Bottom Sheet** | Reuse Headless UI `Dialog` / `Popover` | Right-side drawer on desktop (`w-[400px]`), bottom sheet (`rounded-t-2xl max-h-[85dvh]`) on mobile for Filter panel and optional Cart feedback. Full backdrop scrim (`bg-[#141413]/45`), `Escape` close, focus trap, explicit close button (`44×44px`, `aria-label="Close ..."`). | `ISS-004`, `ISS-010` |
| **Skeleton Loaders** | Reuse `src/modules/skeletons/*` | Match exact dimensions of target cards (`aspect-square` + reserved 3 text rows!) and PDP gallery so client hydration causes zero footer jump (`CLS < 0.05` target). Pulse tint `#EFECE7` -> `#F7F7F5` (respecting `motion-reduce:animate-none`). | `ISS-003` |
| **Inline Alert / Banner / Empty State** | Standardize existing patterns | Centered icon (`@medusajs/icons`, `24px`, `aria-hidden="true"`), concise `<h2>` title, 1-line explanation, single clear CTA button. Used consistently for Empty Cart, No Search Results, No Filter Matches, Error Recovery, and Policy Unavailable. | — |
| **Iconography** | Reuse `@medusajs/icons` (`2.25.7`) | Uniform `1.5px` stroke icons (`16px` inline, `20px` header utility, `24px` empty states). Decorative icons always `aria-hidden="true"`; icon-only buttons always carry explicit `aria-label`. Zero extra icon libraries needed. | `ISS-012` |
