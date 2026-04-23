# Mobile Landscape Refactor — Review & Plan

**Target**: Playable on a phone in landscape orientation (667–900px wide, 360–430px tall).  
**Scope**: Layout, sizing, foldable UI panels. No gameplay logic changes.

---

## 1. What We're Working With

The codebase has zero responsive CSS today. Every dimension is a hardcoded pixel value; no `@media` queries exist anywhere. The game was built desktop-first at roughly 1280×800. Summary of the blockers:

| Element | Current value | Problem at 667×390 landscape |
|---|---|---|
| `RightPanel` width | `267px` fixed | Consumes 40% of horizontal space, never shrinks |
| List-view column `minWidth` | 190 + 170 + 170 px | Three columns alone = 530px, plus RightPanel = 797px min |
| `HandArea` height | `220px` fixed | Consumes 56% of a 390px-tall viewport |
| `CARD_W × CARD_H` | `200 × 280px` | Cards taller than the visible game board |
| `NarrativePanel` width | `420px` fixed | Covers 63% of the screen when open |
| `SLOT_W` (map slot) | `140px` fixed | Zone overlays can overflow board edge on narrow maps |
| `narrSlide` keyframe | `translateX(420px)` | Tied to NarrativePanel width — must change together |
| List-view `minWidth` columns | `190 / 170px` | Hard floor on layout width |

**What already works on mobile:**
- `MapBoard` background and zone percentage-positioning are flexible.
- `SyncScreen` overlay uses `maxWidth: 600, width: 100%` — already mobile-safe.
- `HeaderBar` uses `flexWrap: wrap` — reflowable.
- `ZonePanel` uses `width: 100%` — adapts to its column.

---

## 2. Target Viewport

| Device class | Width | Height |
|---|---|---|
| iPhone SE landscape | 667px | 375px |
| iPhone 14 landscape | 844px | 390px |
| Android mid-range landscape | 800px | 360–414px |
| Tablet landscape (stretch goal) | 1024px | 600px |

Practical target: **≥ 667px wide, ≥ 360px tall**. Everything must fit without horizontal scroll and with the hand visible.

---

## 3. Component-by-Component Analysis

### 3.1 `HandArea` — the tallest fixed element

**Current**: 220px tall (`CARD_H - PEEK_HIDE + 20 = 280 - 80 + 20`). On a 360px-tall viewport (minus ~40px header) this leaves only 100px for the entire board — unusable.

**Options:**
- **A) Shrink cards.** Change `CARD_W/CARD_H/PEEK_HIDE` constants (or make them responsive) to e.g. `140×196` with `PEEK_HIDE=56`. Hand height becomes `196 - 56 + 16 = 156px`, leaving ~164px for the board.
- **B) Horizontal scroll hand.** Keep full card size, let the hand area scroll horizontally. Reduces peek area height but cards remain crisp. Requires `overflow-x: auto` on the hand row and a fixed `height` of the peek strip.
- **C) Card strip mode.** Replace cards in hand with a compact horizontal strip (name + icons only, ~48px tall). Tap expands to a card popover. Requires a new `CardComp` variant.

**Decision: shrink card constants + aggressive peek hide.** Cards scale to ~70% (`CARD_W=140, CARD_H=196`) and only 1/3 of the card height is visible (`PEEK_HIDE = CARD_H * 2/3 ≈ 131px`). Visible strip = ~65px. HandArea height = ~75px total — leaves ~275px of board space in a 390px viewport. If more than 5 cards don't fit the hand row, enable horizontal scroll. All `translateY` animations in `CardComp` and `dealIn` keyframe must scale with the new constants.

---

### 3.2 `RightPanel` — fixed 267px sidebar

**Current**: Always rendered as a fixed-width right column alongside the board. On mobile it leaves only 400px for the board at best.

**Options:**
- **A) Collapsible drawer.** Add a toggle button. When collapsed, width shrinks to a ~36px icon-only rail or 0px (hidden). Board expands to fill the space. Dock jobs and market accessible via the toggle.
- **B) Bottom sheet.** RightPanel becomes a bottom drawer that slides up from the bottom edge. Board takes full width. User pulls up to see jobs/market.
- **C) Tabbed overlay.** A row of tab buttons (Jobs | Market | Overhead) anchored at the screen edge. Tapping a tab opens a `position:fixed` panel over the board.
- **D) Merge into HeaderBar.** Show Overhead/Strikes inline in the header, make Jobs/Market an icon button that opens a modal. Eliminates the sidebar entirely.

**Recommendation: A (collapsible drawer).** Lowest complexity. On desktop it stays always-open (default). On mobile it starts collapsed, toggled by a floating action button or a tab handle. The RightPanel already has `overflowY: auto` — it just needs a controlled `width` and a toggle state.

---

### 3.3 `MapBoard` and list view

**List view** is the harder target. Three side-by-side zone columns plus RightPanel requires ~800px minimum — simply not feasible on 667px. 

**Options for list view on mobile:**
- **A) Disable list view on mobile.** Force map view only. The toggle button is hidden below a breakpoint. Map view already scales correctly.
- **B) Single-column zone accordion.** Replace the three-column grid with a vertical stack of collapsible zone cards. One zone expanded at a time. Requires a new accordion layout for `ZonePanel`.
- **C) Tab-based zone view.** A tab bar at the top (Corp | Local | Explorer | Market | Connect | Workshop | Docks). Only the active zone is shown, full-width. Simpler than an accordion.

**Map view on mobile**: The board itself scales fine. The issues are:
- Zone slot nodes are `140px` wide. If the board is only 300px wide (after RightPanel), two slots side by side per zone overflow.
- Slot hover popover (`minWidth: 220px`, `position: absolute`) can overflow off-screen at the right edge.

**Recommendation: A (map-only on mobile) + fix slot overflow.** On viewports under 800px, hide the `BoardViewToggle` and force `boardView = "map"`. Fix the slot hover popover to use `maxWidth: min(220px, 50vw)` and flip to the left when near the right edge.

---

### 3.4 `NarrativePanel` — 420px wide right drawer

**Current**: `position:fixed`, `right:0`, `top:36`, `bottom:0`, `width:420`. On 667px this covers most of the screen and the dim overlay behind it blocks interaction with the rest of the game.

**Options:**
- **A) Full-width bottom sheet on mobile.** Change to `bottom:0, left:0, right:0, height: auto (max 60vh)`. The panel slides up from the bottom rather than in from the right. Update `narrSlide` keyframe to `translateY(100%)` on mobile. Requires a media query or a JS breakpoint hook.
- **B) Full-screen modal on mobile.** When narrow, make `inset: 0` — the narrative takes the full screen until the player dismisses. Simple, readable.
- **C) Reduce width to 100vw with max 420px.** `width: min(420px, 100vw)`. Narrative slides in from the right and covers the whole screen on mobile. Simpler code change but the bg game is entirely hidden.

**Decision: stays on the right, narrower width.** On mobile the panel width changes from `420px` to `min(320px, 48vw)` — it remains a right-side drawer. The board is visible in the remaining ~50% of the screen. The `narrSlide` keyframe `translateX(420px)` must match the actual rendered width (use a CSS custom property `--narr-w` driven by the breakpoint). The hardcoded `top: 36` is replaced with a safe-area-aware value.

---

### 3.5 `ConfigPanel` and `CreditsPanel` modals

Both are already `position:fixed`, `width:340`, centered with `transform:translate(-50%,-50%)`. At 667px they fit fine. No changes needed.

---

### 3.6 `HeaderBar`

Already uses `flexWrap: wrap`. On very small screens the title "DS-4 STILLPOINT" pushes other items to a second line. 

**Small change:** On mobile, hide or shorten the title to "DS-4" or hide it entirely (it's visible on the menu screen already). Resource row and phase indicator are the critical reads.

---

## 4. Breakpoint Strategy

Introduce a single JS breakpoint hook (no CSS media queries needed for most things since the layout is all inline styles):

```ts
// src/hooks/useBreakpoint.ts
export function useIsMobileLandscape(): boolean {
  // window.innerWidth < 900 && window.innerHeight < 500
}
```

This hook re-evaluates on `resize`. Components consume it to switch between desktop and mobile variants. A single breakpoint (900px wide or 500px tall) covers all target phones in landscape.

Alternatively, use a CSS custom property approach: set `--mobile: 1` in a `@media (max-width: 900px) and (max-height: 500px)` block in `GlobalStyles.tsx` and consume it with `getComputedStyle`. But the JS hook is simpler given the inline-style architecture.

---

## 5. Card Size Strategy

The cleanest approach is to make the three constants context-dependent rather than global:

```ts
// src/lib/layout-config.ts
export function getCardLayout(isMobile: boolean) {
  const CARD_H = isMobile ? 196 : 280;
  return isMobile
    ? { CARD_W: 140, CARD_H, PEEK_HIDE: Math.round(CARD_H * 2 / 3) } // ~131px hidden, ~65px visible
    : { CARD_W: 200, CARD_H, PEEK_HIDE: 80 };
}
```

`CardComp`, `HandArea`, and anywhere that imports `CARD_W`/`CARD_H`/`PEEK_HIDE` switches to this function. The `dealIn` animation magnitude and `dispatchOut` also need to scale; they live in `GlobalStyles.tsx` as keyframes, so they need a mobile variant class or CSS custom properties:

```css
/* In GlobalStyles.tsx, conditioned on isMobile */
:root {
  --card-w: 200px;
  --card-h: 280px;
  --peek-hide: 80px;
  --deal-overshoot: 120px;   /* translateY in dealIn */
}
/* mobile variant injected when isMobile = true */
:root {
  --card-w: 140px;
  --card-h: 196px;
  --peek-hide: 131px;   /* 2/3 of 196 — only top 65px visible */
  --deal-overshoot: 84px;
  --narr-w: min(320px, 48vw);  /* NarrativePanel width on mobile */
}
```

Then all JS code that currently reads `CARD_W` etc. reads `var(--card-w)` (or the JS-resolved value from a hook).

---

## 6. `viewport-fit` and Safe Area Insets

iPhones in landscape have notch/Dynamic Island cutouts. Add to `index.html`:

```html
<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
```

Then in `GamePage.tsx` root style, add `padding` that respects safe areas:

```ts
paddingLeft: "max(10px, env(safe-area-inset-left))",
paddingRight: "max(10px, env(safe-area-inset-right))",
```

This ensures the left/right notch areas don't clip UI on iPhone landscape.

---

## 7. Touch Target Sizes

The current slot nodes (`140×40px`) and hand cards meet the 44px minimum touch target in one dimension. However:
- Zone color picker icon is tiny (≈20×20px) and should be hidden on mobile.
- LOG and END buttons (`72×36px`) are borderline — 44px height recommended.
- Card dispatch selection requires tapping a `140px`-wide card accurately in peek mode — acceptable with 140px card width.

---

## 8. Recommended Implementation Order

Ordered by impact-to-effort ratio:

| # | Change | Files | Effort | Impact |
|---|---|---|---|---|
| 1 | Add `useIsMobileLandscape` hook | `src/hooks/useBreakpoint.ts` | XS | Enables everything else |
| 2 | Add `viewport-fit=cover` + safe-area padding | `index.html`, `GamePage.tsx` | XS | Fixes iPhone notch |
| 3 | Force map-view on mobile, hide BoardViewToggle | `GamePage.tsx` | XS | Eliminates list-view overflow |
| 4 | RightPanel collapsible — add toggle + controlled width | `RightPanel.tsx`, `GamePage.tsx`, `ui-store.ts` | S | Frees 267px horizontal space |
| 5 | Responsive card size + aggressive peek (1/3 visible) | `CardComp.tsx`, `HandArea.tsx`, `GlobalStyles.tsx` | M | Reduces hand height from 220px to ~75px |
| 6 | NarrativePanel narrower on mobile (stays right, 48vw) | `NarrativePanel.tsx`, `GlobalStyles.tsx` | S | Narrative panel right-side, board still half-visible |
| 7 | Slot hover popover overflow fix | `SlotNode.tsx` | S | Popovers don't bleed off-screen |
| 8 | HeaderBar title hide on mobile | `HeaderBar.tsx` | XS | More horizontal space for resources |
| 9 | Safe-area-aware `padding` in `HandArea` | `HandArea.tsx` | XS | Notch doesn't clip hand |
| 10 | Touch target audit (LOG/END buttons min 44px) | `HandArea.tsx` | XS | Tap accuracy |

Items 1–5 bring the game from "broken" to "playable". Items 6–10 bring it to "polished".

---

## 9. What We Are NOT Changing

- **Game logic** — zero changes to `game-logic.ts`, `effects.ts`, `jobs.ts`, stores.
- **Portrait mode** — landscape-only target; portrait is not supported and the game can show a "rotate your device" message.
- **Card information density** — cards stay the same design at the new smaller size; no content is removed.
- **Desktop experience** — all changes are gated behind the `useIsMobileLandscape` hook; desktop layout is untouched.
- **Tutorial spotlight system** — works with any layout; the `tutHighlight` overlay is `position:fixed` and adapts.

---

## 10. Open Questions

1. **RightPanel collapse default**: Should it default to collapsed on mobile (more board space) or expanded (player sees jobs immediately)? Probably collapsed, with a brief highlight/pulse on first open to draw attention.
2. **NarrativePanel height on mobile**: How much of the screen should the bottom-sheet cover? 50%? 65%? Needs playtesting.
3. **Portrait "rotate device" screen**: Simple CSS-only solution (`@media (orientation: portrait) { show overlay }`) or JS? CSS is simplest.
4. **Storybook stories**: Should mobile-sized viewport stories be added for organisms? Useful for iterating without a phone.
