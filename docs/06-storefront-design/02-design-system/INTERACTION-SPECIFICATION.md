# Interaction, State & Accessibility Specification (Gate B)

**Project:** Single-Brand D2C Skincare & Beauty E-Commerce Store (`brother-store` / `derma-ecom`)
**Branch:** `feature/phase-6-gate-b-design-specs`
**Phase:** Gate B — Interaction Design, Loading/Empty/Error States & Motion Rules
**Status:** Specification Only — No code, CSS, or backend changes made.

---

## 1. Global Interactive Contract Rules

Every interactive control specified for Gate C must satisfy:
1. **Keyboard & Focus Parity:** Operable via `Tab`, `Shift+Tab`, `Enter`, `Space`, Arrow keys (radios/listbox), and `Escape` (modals/drawers/popovers). Visible `2px` `#1F4E4A` focus ring with `2px` offset (`ISS-010`).
2. **Accessible Semantics:** Zero `<a><button>` or `<button><a>` nesting (`ISS-008`), zero `display: none` native inputs (`ISS-005`), explicit `id`↔`htmlFor` on every input (`ISS-002`, `ISS-012`), descriptive `aria-label` on all icon-only buttons (`Search`, `Close`, `Password toggle`, `Remove item`).
3. **Honest Async Feedback:** Never pretend an action succeeded before Medusa responds. Disable duplicate submissions during in-flight requests (`isPending` / `aria-busy="true"`), preserve user input on error, and expose concise inline error messages (`role="alert"`).
4. **Motion Discipline:** Subtle transitions only (`150–250ms ease-out`). Wrap non-essential transitions and skeleton pulses with `motion-reduce:transition-none` / `motion-reduce:animate-none`.

---

## 2. Component & Flow State Matrix

### A. Navigation, SideMenu Drawer & Cart Dropdown

| State | Visual & Behavioral Specification | Keyboard / AT Contract |
| --- | --- | --- |
| **Default (Closed)** | Sticky header (`border-b border-line`), cart badge renders `tabular-nums` count (`0` hidden or muted `"Bag"` vs `"Bag (2)"`). | `Menu` button has `aria-expanded="false"`, `aria-controls="side-menu-panel"`; `Bag` link navigates directly to `/in/cart` while separate chevron/toggle button opens mini-cart popover (fixes `ISS-008`). |
| **SideMenu Open** | Left drawer slides in (`200ms`, `#FFFFFF` opaque light surface — replaces translucent starter dark overlay for clean readability!), scrim `#141413/45`. Focus moves to drawer close button or first link. | Focus trapped inside drawer; `Escape` or scrim click closes and returns focus to `Menu` trigger. |
| **CartDropdown Open** | Shows up to 5 items (`1:1` thumbs), INR subtotal, `"View bag"` link, `"Proceed to checkout"` link-CTA. Empty state shows `"Your bag is empty"` + `"Browse products"`. | `Escape` closes popover; keyboard users can tab cleanly into links. |

### B. Search Drawer & `/in/search` Fallback (Reuses `search/index.tsx`)

| State | Trigger / Condition | Display & Copy |
| --- | --- | --- |
| **Empty (Initial Open)** | Drawer opened, input blank | Labeled input (`autoFocus`, `id="global-search-input"`), calm prompt: `"Start typing to search products."` + quick links to top Categories (if populated). |
| **Loading (Debounced `250ms`)** | Input changed, awaiting `POST /store/search` | Inline subtle spinner + `aria-live="polite"` text `"Searching..."` (keep previous hits slightly dimmed or show compact skeleton rows to avoid flicker). |
| **Results Found** | `items.length > 0` | Up to 6–8 compact rows (`56×56` `1:1` thumb + title + `₹` price) + bottom link `"View all results for '[query]'"` -> `/in/search?q={encoded}`. |
| **No Results** | Request settled, `items.length === 0` | `"No products found for '[query]'."` + suggestion `"Try a simpler keyword or browse all products."` + link `/in/store`. |
| **Error** | Network error or backend `5xx` | Inline error block (`#FCEFEF` / `#9E2626`): `"Couldn't load search results. Please try again."` + `"Retry"` button. |

### C. Store Catalog Filters, Sorting & Pagination (`/in/store`)

| Interaction | Behavior & Accessibility | Edge / Empty / Error States |
| --- | --- | --- |
| **Sort Change** | Desktop: accessible `sr-only` radio group inside `<fieldset>` (or native `<select>` styled cleanly — **replaces `display: none` radios `ISS-005`**). Mobile/Tablet: native `<select>` inside toolbar (`44px` height). Syncs URL query via InstantSearch `routing`. | Retains active category/tag/search refinements when changing sort order. |
| **Filter Drawer (Mobile/Tablet)** | `"Filter"` button opens bottom sheet (`max-h-[85dvh]`) with collapsible filter sections, sticky footer showing `"View [N] products"` primary CTA + `"Clear all"` secondary button. | Draft selections apply smoothly (live count updates or apply-on-close); `Escape` or close X exits cleanly without losing page scroll position. |
| **Facet Checkboxes & Chips** | Every checkbox has explicit unique `id`/`name` + `44px` `<label>` row (`ISS-012`). Active filters appear as removable rounded pills (`Remove [label] filter` `aria-label`) + `"Clear all"`. | If a facet group has `0` options or min===max price (e.g., identical starter prices), hide the entire group cleanly. |
| **Initial Load / Refetching** | Match `SkeletonProductGrid` exact `aspect-square` + 3 fixed-height text rows so footer never jumps (`CLS` stabilization for `ISS-003`). | Keep existing cards slightly dimmed (`opacity-60`, `aria-busy="true"`) during filter transitions instead of flashing blank white. |
| **No Filter Matches** | Centered empty state (`<h2>No matching products</h2>`), `"Adjust or clear your filters to see available items."`, primary button **`Clear all filters`**. | Does **not** hide the toolbar/filter rail so shopper can recover immediately. |
| **API / Search Error** | Error banner (`role="alert"`): `"Couldn't load products right now."` + `"Try again"` button + fallback link to `/in/categories/*` or `/in/search`. | Never silently show `"0 products"` when a network failure happened! |

### D. Product Detail Page (Variant Selector, Accordion & Add-to-Cart)

| Interaction | Normal Flow | Edge / Loading / Error States |
| --- | --- | --- |
| **Gallery Switching** | Desktop thumbnail click updates main image smoothly (`0ms` swap or `150ms` crossfade). Mobile swipe/scroll snaps cleanly with `1 / N` counter. Selecting a variant with `variant.images` updates/filters gallery via existing `VariantImageGallery`. | Missing image falls back to `#EFECE7` neutral icon frame (`PlaceholderImage`), never broken `<img>`. |
| **Variant Selection (`ISS-014` Fix)** | Use accessible **`role="radiogroup"` + `<button type="button" role="radio" aria-checked={selected}>`** (or fully controlled radios without `1×1` click interception). Maintain **optimistic local option state** merged synchronously before updating URL `?v_id=` via `router.replace(..., { scroll: false })`, eliminating the rapid dual-click race condition! | Single-variant products skip option selector clutter cleanly (just display pack net quantity if metadata exists). Out-of-stock variant stays selectable so customer sees `"Out of stock"` state clearly. |
| **Quantity Stepper** | `−` / numeric readout / `+` (`44×44px` buttons, `aria-label="Decrease quantity"` / `"Increase quantity"`). Upper bound = `min(inventory_quantity, 10)` when `manage_inventory && !allow_backorder`, else `10`. | Disable `−` at `1`; disable `+` at stock limit with subtle inline hint `"Max available: [N]"`. |
| **Add to Bag (Inline & Sticky Mobile Bar)** | Click -> immediate spinner + `"Adding..."` (`disabled`, `aria-busy="true"`) -> calls existing `addToCart` Server Action -> on success: updates header cart badge + shows calm non-blocking confirmation toast/mini-drawer (`"Added to bag"` + `"View bag"` link, auto-dismiss `4s` or manual close). Progressive `<form action="/cart/add">` preserved for no-JS! | Out of stock -> button disabled `"Out of stock"`. Invalid/incomplete variant combination -> `"Select [Option]"`. Action failure -> inline `role="alert"` error message beneath button (`"Couldn't add item. Please try again."`). |
| **Sticky `MobileActions` Visibility** | `IntersectionObserver` tracks inline `Add to bag` button; sticky bottom bar slides in (`translate-y-0 opacity-100`) **only when** inline CTA scrolls above viewport (avoids duplicate CTAs). | Hides automatically when Filter/Search/Menu modal opens. |
| **Full-Row Accordions (`ISS-006`)** | Entire row `<button>` (`min-h-[52px]`) toggles panel (`aria-expanded`, `aria-controls`). `+` icon rotates cleanly to `−` (`150ms`). | Default state: first informative tab (`Key Ingredients & Actives` or `Product Details`) may open by default; others start collapsed to keep mobile scroll crisp. |

### E. Cart & Checkout Interactions

| Interaction | Behavior & Feedback | Error / Edge States |
| --- | --- | --- |
| **Cart Qty Update / Remove** | Updating quantity or clicking Remove shows subtle row-level busy indicator (`aria-busy="true"`), locks only that row's controls, recalculates totals + `FreeShippingPriceNudge` from Medusa response. | Failure restores previous quantity and shows row-level `role="alert"` message (never silently reverts without explanation!). |
| **Discount Code** | Input (`id="discount-code"`) + `"Apply"` button (`isLoading`). Applied code shows dismissible tag with remove button + exact savings row (`tabular-nums`). | Invalid/expired code shows crisp inline message below input (`"This code isn't valid or cannot be applied to your bag."`). |
| **Checkout Step Transitions** | Existing `resolveCheckoutStep(stepParam, cart)` governs accordion steps (`address` -> `delivery` -> `payment` -> `review`). Completed steps collapse into a concise summary with explicit **`Edit`** button (`aria-label="Edit shipping address"`). | Step validation fires inline per field on blur/submit (`aria-invalid="true"`, `aria-describedby`). API failure displays alert above step submit button keeping form fields intact. |
| **Delivery Option Calculation** | Radio selection shows loading spinner on price (`isLoadingPrices` clean state!) until `calculatePriceForShippingOption` resolves. | No eligible shipping options -> honest error block advising customer to check address/PIN or contact support (`D-05`). |
| **Payment Step (`D-02` Boundary)** | Displays active Medusa payment providers cleanly. Clicking `Continue to review` calls `initiatePaymentSession`. | Zero fake PSP inputs. Failed session initiation surfaces error message + retry; `Place order` guards against double-click with `isLoading` lock. |
| **Empty Cart / Missing Checkout Cart** | `/in/cart` shows Empty State CTA. `/in/checkout` without cart cookie remains documented as **Gate A observation (`ISS-007`)** pending valid-cart test verification before changing route behavior. | Do not assume redirect vs. recovery card until verified. |

### F. Authentication & Account Forms

| State | Behavior & Feedback | Gated Dependencies |
| --- | --- | --- |
| **Login / Register** | Inline validation for email format and required fields; server error banner (`role="alert"`) preserves entered email; `isLoading` disables submit during action. Fixed `<Input>` links `label[for]` -> `input#id` + password toggle `aria-label` (`ISS-002`). | Email verification message displays only when backend enables verification (`D-09` + `D-06`). |
| **Password Reset (Reserved Slot)** | `"Forgot password?"` link -> email request form -> neutral success message (`"If an account exists for that email, a reset link has been sent."`) preventing account enumeration! | **Blocked until `D-06` (email provider) + `D-09` sign-off.** |
| **Profile & Address Modals** | Clear `"Saved"` inline feedback (`role="status"`, auto-clears on edit); delete address prompts lightweight confirmation state (`Confirm delete` / `Cancel`). | Hide stub `ProfilePassword` no-op until `D-09` real implementation approved. |
| **Order Detail Payment Timestamp (`ISS-019`)** | Render `"paid at [localized date]"` **only when** `payment.created_at` is a valid parseable date; otherwise display amount alone cleanly. | Never display `"Invalid Date"`. |

---

## 3. Global Error Boundary & Offline Resilience

- **`error.tsx` / `not-found.tsx`:** Keep neutral, branded error recovery templates with clear heading, brief explanation (zero raw stack traces to customers), and `"Try again"` (`reset()`) or `"Back to shop"` links.
- **Image Failures:** `onError` or empty `thumbnail` falls back gracefully to `#EFECE7` container with subtle muted icon.
- **Slow Network Feedback:** Next.js route-level `loading.tsx` skeletons already exist for `/account`, `/cart`, `/order/[id]/confirmed` — align them with Design System `#EFECE7`/`#F7F7F5` tokens and add one for `/categories/*` and `/products/[handle]` in Gate C.
