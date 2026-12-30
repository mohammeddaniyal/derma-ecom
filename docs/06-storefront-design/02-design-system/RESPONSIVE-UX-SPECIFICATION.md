# Responsive UX Specification (Gate B)

**Project:** Single-Brand D2C Skincare & Beauty E-Commerce Store (`brother-store` / `derma-ecom`)
**Branch:** `feature/phase-6-gate-b-design-specs`
**Phase:** Gate B — Mobile, Tablet & Desktop Responsive Adaptation Specification
**Status:** Specification Only — No CSS or source files modified.

---

## 1. Breakpoint Strategy & Gate A Root-Cause Fix (`ISS-004`)

Gate A verified that starter `tailwind.config.js` defines `small: "1024px"`, causing `768×1024` tablet viewports to inherit full mobile stacking (`firstProductTop: 966px` on `/in/store`, hidden `Account` link in header).

Gate B adopts **mobile-first standard breakpoints** (coexisting temporarily with legacy aliases `small`=`1024px` / `medium`=`1280px` until all files migrate):

| Tier | Viewport Widths Tested | Tailwind Prefix | Layout Posture |
| --- | --- | --- | --- |
| **Compact Mobile** | `320px` – `375×812` | *(default)* | Single-column flow, `2`-col product grid, bottom-sheet drawers, sticky mobile PDP CTA |
| **Standard Mobile** | `390×844` – `639px` | *(default)* / `sm: 640px` | Single-column flow, `2`-col product grid, comfortable thumb ergonomics |
| **Tablet Portrait** | **`768×1024`** | **`md: 768px`** | **`3`-col product grid**, header shows `Account` icon/link, filter toolbar (no stacked vertical sidebar!), `2`-col checkout/cart split optional above `860px` |
| **Small Desktop / Tablet Landscape** | **`1024×768`** | **`lg: 1024px`** | Full top nav links, persistent `240px` store filter rail, **`2`-col PDP (`58% / 42%`)**, `2`-col cart & checkout summary rail |
| **Standard Desktop** | `1280×800` | `xl: 1280px` | `max-w-[1320px]` centered container, **`4`-col product grid**, comfortable editorial whitespace |
| **Wide Desktop** | `1440×900`+ | `2xl: 1440px` | Container capped at `1320px` (`mx-auto px-8`) — **never** stretch body prose or product grids infinitely across ultrawide screens |

---

## 2. Page-by-Page Responsive Behavior Matrix

| Surface | Mobile (`375–639px`) | Tablet (`768–1023px`) | Desktop (`>= 1024px`) |
| --- | --- | --- | --- |
| **Announcement Bar** *(if active)* | `32–36px`, single truncated line, `12px` text | `36px`, centered single line | `36px`, centered single line |
| **Header (`Nav`)** | `56px`: `Menu` (`44×44`), centered wordmark, `Search` (`44×44`), `Bag` (`44×44`); `Account` inside `Menu` drawer | `60px`: `Menu`, wordmark, `Search`, **`Account` icon (`44×44`)**, `Bag` | `64px`: Wordmark left, `3–4` concise text links (`Shop`, `Categories`, `[Concerns*]`), `Search`, `Account`, `Bag (N)` right |
| **Hero (Home)** | Stacked: `1:1`/`4:5` photo top (max `360px` high) -> `h1` `32px` + sub-line + full-width primary CTA (`h-12`) | 2-col `50/50` split (`min-h-[420px]`), `h1` `38px`, CTA inline | 2-col `48/52` split (`min-h-[500px] lg:min-h-[560px]`), `h1` `48px` |
| **Homepage Product Grid** | `2` columns, `gap-x-3 gap-y-6`, `px-4` | **`3` columns**, `gap-x-5 gap-y-8`, `px-6` | `4` columns (`xl`/`2xl`), `gap-x-6 gap-y-10` |
| **Homepage Category / Concern Row** | Horizontal snap-scroll row (`w-[132px]` cards + peek of next card) or `2×2` grid | `3` or `4` columns | `4` columns |
| **Store Listing (`/in/store`)** | Toolbar (`Filter [N]` + `Sort by`), **`2`-col grid immediately above fold (`y < 260px`)**; filters open in bottom sheet (`max-h-[85dvh]`) | Same compact toolbar + **`3`-col grid above fold**; filters open in side/bottom sheet | Persistent `240px` sticky left rail (`top-24`) + `3`-col (`lg`) / `4`-col (`xl`) grid |
| **PDP Gallery + Buy Box** | Full-bleed swipeable `1:1` horizontal carousel (`1 / N` pill) -> Buy Box stack -> Full-row Accordions -> `MobileActions` bar after inline CTA exits viewport | Gallery left (`50%`, stacked thumbs) + Buy Box right (`50%`) **or** constrained `max-w-[640px]` centered single column (`768px` portrait prefers centered single column with side-by-side thumb strip for legibility!) | **`58%` left gallery (`1:1` main + 2-up detail grid) / `42%` right sticky buy box (`top-24`)** |
| **Cart (`/in/cart`)** | Single column: Items (`80×80` thumb) -> Free-shipping bar -> Coupon -> Totals -> Full-width `Proceed to checkout` (`h-12`) | Single column constrained `max-w-[700px] mx-auto` or `1fr / 320px` above `900px` | `2` columns: `1fr` items + `380px` sticky summary card |
| **Checkout (`/in/checkout`)** | Collapsible **Order Summary bar pinned at top** (`"Show order summary · ₹X,XXX"`) -> Address form visible immediately -> Full-width `h-12` step buttons | Centered single column `max-w-[640px]` with collapsible Order Summary | `2` columns: `1fr` step accordion + `380px` sticky Order Summary (`gap-16`) |
| **Account Dashboard** | Horizontal scrollable tab strip or compact section dropdown (`Profile`, `Addresses`, `Orders`) above content; stacked order cards | Horizontal tabs + `2`-col Address card grid | `220px` left rail + `1fr` content (`2`-col Address grid) |
| **Footer** | `1`-col stacked link groups with generous `py-1.5` hit rows; `py-12` | `2`-col grid; `py-14` | `4`-col grid; `py-16` |

---

## 3. Image Delivery & Aspect-Ratio Specification (Fixes `ISS-009`, `ISS-013`)

Gate A observed two concrete image delivery defects:
1. Next.js 16 warns on every product thumbnail because `Thumbnail` requests `quality={50}` while `next.config.js` defaults `images.qualities` to `[75]`.
2. Mobile PDP `ImageGallery` requested oversized **`w=3840&q=75`** assets due to missing responsive `sizes`.

### Standardized `<Image>` Rules

| Image Context | Aspect Ratio | `quality` | `loading` / `priority` | Required `sizes` Attribute |
| --- | --- | --- | --- | --- |
| **Home Hero Photo** | Mobile `4:5` / Desktop `4:3` or `16:10` | `80` *(or `75` if keeping single default)* | **`priority` (`fetchPriority="high"`)** | `(max-width: 767px) 100vw, (max-width: 1320px) 52vw, 680px` |
| **Catalog Product Card (`StoreHits` / `ProductPreview`)** | **`aspect-square` (`1:1`)** *(replaces `aspect-[9/16]`)* | **`75`** *(eliminates Next 16 warnings)* | First `2` cards mobile / `4` cards desktop: **`loading="eager"` / `priority`**; remaining: `lazy` | `(max-width: 767px) 46vw, (max-width: 1023px) 30vw, (max-width: 1279px) 24vw, 290px` |
| **PDP Primary Gallery Image** | **`aspect-square` (`1:1`)** | **`75`–`80`** | **First image `priority` (`fetchPriority="high"`)**; subsequent slides `lazy` | `(max-width: 1023px) 100vw, (max-width: 1320px) 54vw, 720px` |
| **PDP Thumbnail Strip** | `aspect-square` (`1:1`) | `75` | `lazy` | `80px` |
| **Cart / Order Line Item** | `aspect-square` (`1:1`) | `75` | `lazy` | `88px` |
| **Search Drawer Hit** | `aspect-square` (`1:1`) | `75` | `lazy` | `56px` |

> **Configuration Check:** Standardizing `quality={75}` across `Thumbnail` and `ImageGallery` eliminates all `quality="50"` warnings cleanly with zero `next.config.js` hack; alternatively configure `images: { qualities: [75, 85] }` only if hero requires higher fidelity. Always cap master uploaded images at `<= 1600px` wide (WebP/PNG/JPEG) in storage (`D-07`).

---

## 4. Mobile Ergonomics, Safe Areas & Horizontal Overflow Guardrails

1. **Zero Horizontal Scroll:** Guarantee `document.documentElement.scrollWidth <= window.innerWidth` at every viewport (`320px`, `375px`, `390px`, `768px`, `1024px`, `1280px`, `1440px`). Apply `min-w-0` on flex/grid children containing InstantSearch hits, long product titles, or INCI ingredient strings (`overflow-wrap: anywhere` for unbroken compound chemical names!).
2. **iOS / Android Safe Areas:** Apply `pb-[calc(1rem+env(safe-area-inset-bottom))]` on sticky bottom bars (`MobileActions`, bottom-sheet Filter Drawer footer button).
3. **Input Zoom Prevention (iOS Safari):** Ensure **all** `<input>`, `<select>`, and `<textarea>` elements use **`font-size >= 16px`** (`text-base`) on `< 768px` so iOS Safari never auto-zooms the viewport during Checkout or Login typing!
4. **Sticky Bottom Bar Non-Overlap:** On mobile PDP, add bottom page padding (`pb-28 lg:pb-0`) when `MobileActions` bar can appear so footer links and Related Products are never obscured underneath it.
5. **Tap Target Floor (`ISS-017`):** Every header icon, close button, carousel arrow, accordion row, filter checkbox row, variant button, and qty stepper maintains **`>= 44×44px`** clickable area (`48px` for primary CTAs).

---

## 5. Responsive Validation Matrix (For Gate C QA Against `next build` + `next start`)

| Check | Target Pass Criteria |
| --- | --- |
| `375×812` & `390×844` | Zero horizontal overflow; first store product card top `< 260px`; checkout form above fold with collapsed summary; no iOS input zoom (`>= 16px` inputs); `44px+` touch targets |
| `768×1024` | Zero horizontal overflow; `3`-col store grid above fold; `Account` accessible in header bar; no premature mobile-only stacking |
| `1024×768` & `1280×800` | Sticky left filter rail aligned; `2`-col PDP buy box fits headline/price/CTA above fold; no cramped 3-column squeeze |
| `1440×900` | Centered `1320px` container, balanced negative space, crisp `1:1` image sharpness without `w=3840` over-fetching |
| `prefers-reduced-motion: reduce` | Drawers, accordions, skeleton shimmer, and smooth scrolls honor zero-motion fallback |
