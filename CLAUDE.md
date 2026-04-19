# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What This Is

A solo deck-building + worker placement card game for **Gamedev.js Jam 2026** (theme: MACHINES). Set on Helene, a Trojan moon of Dione in Saturn's system. The player manages a failing supply station, dispatching crew and opportunity cards to zone slots on a board to earn resources, complete dock jobs, and survive corporate audits.

## Commands

```sh
npm install
npm run dev          # Vite dev server at http://localhost:5173
npm run build        # tsc -b && vite build — emits dist/ with relative asset paths (itch.io-ready)
npm run preview      # serve dist/ locally to sanity-check the production build
npm run typecheck    # tsc -b --noEmit
npm run test         # Playwright E2E (Chromium). Spawns Vite on port 5199.
npm run test:ui      # Playwright test runner UI (interactive)
npm run test:headed  # Run tests with a visible browser for debugging
npm run pack:itch    # zip dist/ into ds4-stillpoint-web.zip for manual itch upload
npm run deploy:itch  # build + butler push dist/ to ITCH_TARGET:ITCH_CHANNEL (needs .env)
```

Run a single test by file:line, e.g. `npx playwright test tutorial.spec.ts:91`.

No lint script yet — add it when the first `lib/` modules are extracted in Phase 2. itch.io deploy uses [butler](https://itch.io/docs/butler/); see [README.md](README.md) and [scripts/deploy-itch.sh](scripts/deploy-itch.sh) for setup (requires `butler login`, `.env` with `ITCH_TARGET` and `ITCH_CHANNEL`).

### Testing conventions

- Stable selectors: prefer `data-testid` over text/role. The organisms already expose `card-<id>`, `slot-<zoneId>-<slotIdx>`, `log-btn`, `end-btn`, `cycle-phase`, `res-{scrap,parts,tech,money}`, `narr-title` (with `data-narr-id`). Add a new testid when you add a new interactable and the DOM around it is styled (no `role="button"` on divs).
- Narrative assertions: `page.getByTestId("narr-title")` + `toHaveAttribute("data-narr-id", …)` — text-based assertions collide with card DISPATCH/LOG labels.
- Phase + resource readbacks: `cycle-phase` exposes `data-phase` / `data-cycle`; resource spans expose `data-value`. Parse with `getAttribute` + `parseInt`, poll with `expect.poll` since state transitions are animation-gated.
- Animation timings that callers must wait for: draw auto-deal settles 150ms + 600ms after `phase === "draw"`, dispatch cardfly is 300ms, log animation is 450ms, `tut_dispatch` arms its spotlight 400ms after the narrative closes.

## Current State

**Phase 1 (scaffolding) is complete.** The project runs on Vite 6 + React 19 + TS strict, with Tailwind v4 installed and an itch.io deploy pipeline via butler. The prototype lives intact at [src/App.jsx](src/App.jsx) — ~1900 lines of inline-styled React containing all game logic, UI, narrative, and tutorial in one file. **Phase 2 (atomic decomposition) has not started.** See [Conformance Gap — Phase 2 Backlog](#conformance-gap--phase-2-backlog) below for what needs to change to match the frontend guidelines.

## Key Files

- [src/App.jsx](src/App.jsx) — the working prototype; **source of truth for current behavior**
- [src/main.tsx](src/main.tsx) — mounts `App` into `#root` under `StrictMode`
- [src/index.css](src/index.css) — `@import "tailwindcss";` + minimal global reset
- [docs/ds4-champollion-gdd.md](docs/ds4-champollion-gdd.md) — Game Design Document (26 sections); **canonical source for lore, balance, full card lists**
- [docs/CLAUDE-frontend.md](docs/CLAUDE-frontend.md) — frontend guidelines (Atomic Design); key rules inlined below
- [src/assets/images/PIA12773~orig.jpg](src/assets/images/PIA12773~orig.jpg) — NASA Cassini Helene reference image (tracked via git LFS). Source for the pre-rendered blueprint contour WebP
- [src/assets/images/helene-contour.webp](src/assets/images/helene-contour.webp) — blueprint contour render used as the MapBoard background (2048², 2× supersampled, WebP Q88). Regenerate via `python3 scripts/render-helene-blueprint.py`

When the GDD and the prototype conflict, ask the user which wins for the task at hand. The prototype lags the GDD in some places (e.g. only 4 market cards vs. 30 designed).

## Conformance Gap — Phase 2 Backlog

Audit of [src/App.jsx](src/App.jsx) against the Frontend Architecture Rules below. "Status" reflects the current codebase, not the eventual target.

| Guideline | Status | Evidence / Gap |
|---|---|---|
| Vite + React 19 + TS strict | Compliant | `tsconfig.app.json` has `strict: true`; `npm run typecheck` passes |
| `base: './'` for itch.io iframe | Compliant | Verified in `dist/index.html` |
| No `any` | N/A | App is `.jsx` with no types at all; neither `any` nor typed |
| TS throughout `src/` | **Gap** | [src/App.jsx](src/App.jsx) is JSX. Each module extracted in Phase 2 should land as `.ts`/`.tsx` with Zod-derived types |
| Tailwind utility-first, no custom CSS | **Gap** | 227 inline `style={{…}}` blocks, 0 Tailwind classes in app code. [src/index.css](src/index.css) holds only the base reset |
| shadcn/ui + Radix primitives | **Gap** | Tooltip, dialog, popover, overlay all hand-rolled (`Tip`, `PileOverlay`, `DispatchConfirm`, `ConfigPanel`). Replace with Radix when extracting molecules/organisms |
| Zod schemas first, `z.infer<>` types | **Gap** | Installed but unused. Card/Zone/Slot/Narrative shapes are untyped JS literals. Define schemas in `src/lib/types.ts` before writing TS in consumers |
| Zustand, one store per domain | **Gap** | Single `useState` blob in `App()` holds ~30 fields + 41 hook calls across the file. Split into `game-store`, `ui-store`, `settings-store` per [Architecture Plan](#architecture-plan) |
| Atomic Design (atoms → pages) | **Gap** | 20 components inlined in one 1908-line file. All four layers mixed together. Decompose per the plan below |
| One component per file (+ types/story/test) | **Gap** | Follows from the above. No component files exist yet |
| Storybook for every atom/molecule | Deferred | Agreed to defer until Phase 2 starts extracting atoms |
| TanStack Query for server state | N/A | Offline single-player game; no server state. Save/load will use `localStorage` (listed under Pending Features) |
| Business logic lives in hooks | **Gap** | Logic is inlined into `App()` as `doSel`, `doPlace`, etc. Extract to `src/hooks/useGameActions.ts` etc. after stores land |

**Recommended Phase 2 order** (each step is a separate commit; game must still run after each):

1. **Extract `src/lib/types.ts`** — Zod schemas for `Card`, `Zone`, `Slot`, `Narrative`, `GameState`. Derive TS types. Still `.jsx` consumers.
2. **Extract `src/lib/colors.ts`** — `deriveColors`, palette presets, `C/RC/FC` constants. Pure module, easiest to port first.
3. **Extract `src/lib/game-data.ts`** — `CREW`, `OPP`, `MKT`, `ZONES`, `NARRATIVES`, `KEYWORDS` as typed constants validated against the Zod schemas at module load.
4. **Extract `src/lib/game-logic.ts`** — `initState`, `drawPhase`, `placeCard`, `logPhase`, `endCycle`, `buyCard`, `drawN`, `calcOH`. Pure functions, no React.
5. **Build `src/stores/` Zustand stores** — `game-store`, `ui-store`, `settings-store`. Start consuming them from App, leave the rest inline.
6. **Atoms → Molecules → Organisms** — one PR per layer, wire to Tailwind classes and shadcn primitives as you go. Add Storybook when the first atoms land.
7. **Thin `src/pages/GamePage.tsx`** — the eventual replacement for `App.jsx`. `main.tsx` switches to importing it; delete `App.jsx`.

## Architecture Plan

### Decomposition from Prototype

The prototype has these logical modules that should become separate files:

```
src/
├── lib/
│   ├── colors.ts          # Color system: deriveColors(), palette presets, C/RC/FC constants
│   ├── game-data.ts       # CREW, OPP, MKT arrays, ZONES, NARRATIVES, KEYWORDS
│   ├── game-logic.ts      # initState, drawPhase, placeCard, logPhase, endCycle, buyCard, drawN, calcOH
│   └── types.ts           # GameState, Card, Zone, Slot, Narrative, TutHighlight types (Zod schemas)
├── stores/
│   ├── game-store.ts      # Zustand: game state + actions (doSel, doPlace, doLog, doEnd, doBuy)
│   ├── ui-store.ts        # Zustand: pileView, narrative, tutHighlight, boardView, showConfig
│   └── settings-store.ts  # Zustand: fontFamily, fontSize, panelAnim, palette, zoneColors
├── components/
│   ├── atoms/
│   │   ├── Diamond.tsx        # Req/overhead diamond badge
│   │   ├── G.tsx              # Colored resource glyph (S/P/T/M)
│   │   ├── GateHex.tsx        # Red hexagon gate indicator
│   │   ├── Tip.tsx            # Viewport-aware delayed tooltip
│   │   ├── KeyTip.tsx         # StS-style keyword annotation
│   │   └── RenderGlyphs.tsx   # Dispatch/log glyph array renderer
│   ├── molecules/
│   │   ├── CardComp.tsx       # D:I-inspired card (168×240, peek mode, animations)
│   │   ├── SlotNode.tsx       # Map view slot (140×40, cost|reward split)
│   │   ├── PileBtn.tsx        # Draw/discard pile indicator button
│   │   ├── InfTrack.tsx       # Faction influence pip track
│   │   ├── SpBtn.tsx          # Spend-phase action button
│   │   └── ZoneColorPicker.tsx
│   ├── organisms/
│   │   ├── MapBoard.tsx       # Spatial board with Helene background
│   │   ├── ZonePanel.tsx      # List-view zone panel
│   │   ├── HandArea.tsx       # Draw pile + peek cards + LOG/discard stack
│   │   ├── RightPanel.tsx     # Dock job, overhead, strikes, market
│   │   ├── NarrativePanel.tsx # Right-side story overlay
│   │   ├── TutorialBanner.tsx # Spotlight highlight + instruction
│   │   ├── PileOverlay.tsx    # Draw/discard/deck card viewer modal
│   │   ├── DispatchConfirm.tsx # Optional dispatch choice modal
│   │   └── ConfigPanel.tsx    # Settings modal
│   └── pages/
│       └── GamePage.tsx       # Main orchestrator
├── hooks/
│   ├── useGameActions.ts   # Wire game store actions with animation state
│   ├── useNarrative.ts     # Narrative trigger logic + tutorial progression
│   └── useAnimations.ts    # Card deal/dispatch/log animation state
└── assets/
    └── images/
        ├── PIA12773~orig.jpg   # NASA Cassini Helene source (LFS)
        └── helene-contour.webp # blueprint contour render (map bg)
```

### State Shape (from prototype's initState)

```typescript
interface GameState {
  cycle: number;         // 0 = tutorial prep, 1-30 = game
  phase: "tutorial" | "draw" | "dispatch" | "spending";
  tutStep: number;       // 0-4 = tutorial, 99 = complete
  crew: Card[];
  deck: Card[];
  discard: Card[];
  hand: Card[];
  placed: PlacedCard[];
  logged: Card[];
  handSize: number;      // 5
  actions: number;       // max per cycle
  actionsMax: number;    // 3
  used: number;          // actions used this cycle
  scrap: number;
  parts: number;
  tech: number;
  credits: number;       // Money
  req: number;           // per-cycle Requisition
  corpInf: number;       // 0-5
  localInf: number;      // 0-5
  explorerInf: number;   // 0-5
  jobTarget: number;
  jobProgress: number;
  strikes: number;       // 0-3, game over at 3
  market: Card[];
  reserveBought: number;
  reserveMax: number;
  usedSlots: Record<string, string>;  // "zone:slotIdx" → card name
  pendingDispatch: PendingDispatch | null;
  sel: Card | null;
  log: string[];
}
```

## Frontend Architecture Rules

Inlined from [docs/CLAUDE-frontend.md](docs/CLAUDE-frontend.md). These rules govern how the prototype gets decomposed.

### Tech stack (non-negotiable)

- **React** + **TypeScript** — strict mode, no `any`
- **Vite** — dev server and build
- **Tailwind CSS** — utility-first; no custom CSS unless unavoidable (replaces all inline styles from the prototype)
- **shadcn/ui** + **Radix UI** — accessible primitives
- **Zod** — runtime validation; define shapes as Zod schemas first and derive TS types with `z.infer<>`
- **Zustand** — client state, split by domain; TanStack Query for server state (keep the two separate)
- **Storybook** — every atom and molecule must be viewable in isolation

### Atomic Design layers

Build bottom-up, never top-down. Never skip a layer (no fetches in atoms, no pages without organisms underneath).

1. **Atoms** — smallest UI primitives (button, input, badge, glyph). No business logic, no API calls, no state beyond controlled props. Every atom has a Storybook story covering all variants.
2. **Molecules** — 2–3 atoms composed into a functional unit (form field, card header, search input). Still no business logic — only composition and layout.
3. **Organisms** — meaningful UI sections (nav bar, data table, comment thread). May hold local UI state (open/closed, selected tab). **Do not fetch data or touch global state directly.**
4. **State (Zustand stores)** — one store per domain, flat and minimal. Derive computed values with selectors. Type shapes with Zod schemas where it matters.
5. **Queries** — TanStack Query hooks. All API calls live in dedicated query/mutation hooks, never inside components. Validate responses with Zod — never trust the backend shape at runtime. Colocate query keys with their hooks.
6. **Hooks (composition layer)** — where business logic lives. Custom hooks wire state + queries + logic (`useCheckout` composes cart store + payment mutation + validation). Components consume hooks, not raw stores or queries.
7. **Pages** — thin orchestrators. Compose organisms, connect them to hooks, handle routing params and layout. If a page grows past ~100 lines, extract an organism or a hook. Pages handle loading/error/empty states via Suspense or conditionals.

### Workflow rules

- Start work in Storybook for atoms and molecules before wiring anything up.
- One component per file, colocated with its types, story, and test.
- Zustand for client state, TanStack Query for server state — never mix.

## Game Mechanics Summary

### Core Loop
DRAW → DISPATCH → LOG → SPEND → END CYCLE

### Two Card Types
- **CREW** (permanent, return to hand each cycle): Voss, Chen
- **OPP** (opportunity, drawn from deck): Starters + market purchases

### Dispatch
Select a card from hand → click a zone slot on the board. Card goes to discard. Slot effect triggers + card's dispatch bonus triggers. Uses 1 action (3 per cycle).

### Zones (7)
- 3 Factions: Corporate (amber), Locals (green), Explorers (blue) — give +1 influence
- 3 Common: Open Market (orange), Connections (purple), Workshop (olive)
- 1 Docks: Dock job progress (coral)

### Overhead System
Sum of OH value on ALL cards in your collection. Paid in Money at each sync (every 5 cycles). Can't pay → lose Corp influence → potential strike.

### Tutorial (Cycle 0)
Scripted Hearthstone-style guided first turn. Faction zones + Docks locked. Chen greets you, guides dispatch of Voss to Workshop. Spotlight system highlights target card + slot with dimming overlay.

### Narrative System
Disco Elysium-style right-side panel. Events trigger based on game state. Choices can modify game state. Three animation styles: Slide, Fade & Rise, Curtain.

## Known Issues / Bugs to Fix

1. **Slot node contrast** — Orange/purple zone slots can still feel faint against the Helene background even after the 87%-opacity panel + backdrop blur. Monitor with real play.
2. **Logged cards row too dense** — Badges stack tightly. Mild; revisit once the art pass lands.
3. **Market card purchase UX** — Per-card overhead is visible but there's no preview of the *total* overhead after buying. Useful before each sync.

## Known Pending Features

1. Full market deck (30 cards designed in GDD, only 4 in prototype)
2. Crew hire system
3. Event card system
4. More narrative events (mid-game, end-game)
5. Tutorial expansion (LOG/SPEND/END phases)
6. Balance tuning
7. Sound/music
8. Card art (placeholder for now)
9. Save/load (use localStorage or persistent storage)
10. Responsive layout / mobile support

## Color System

Three base colors derive the entire palette via HSL math:
- **Surface** (default `#030230`) → bg, bg1, bg2, tonal surfaces, borders
- **Accent** (default `#ade2ff`) → pri, pri1-5, info shades, selection states
- **Text** (default `#dcf2ff`) → muted, dim text

Semantic colors (green/amber/red) stay fixed regardless of palette.

Five presets: Default (indigo/ice), Amber (slate/orange), GitHub (dark/blue), Violet (purple/magenta), Terminal (dark green).

## Zone Colors (configurable per-session)
| Zone | Default Color | Hex |
|------|--------------|-----|
| Corporate | Amber | `#d7ac61` |
| Locals | Green | `#47d5a6` |
| Explorers | Purple | `#a86dd9` |
| Open Market | Orange | `#e8944a` |
| Connections | Purple | `#a86dd9` |
| Workshop | Olive | `#8ba85c` |
| Docks | Coral | `#d45b5b` |

## Icon attribution

Resource, faction, and zone SVG paths in [src/components/atoms/icons.tsx](src/components/atoms/icons.tsx) are from [game-icons.net](https://game-icons.net/), licensed **CC BY 3.0**. Credit each artist per the game-icons.net page, e.g. soldering-iron is Caro Asercion: <https://game-icons.net/1x1/caro-asercion/soldering-iron.html>. Current icons (artist noted inline in icons.tsx):

| Game concept | Icon | Artist | game-icons.net slug |
| --- | --- | --- | --- |
| Scrap (S) | bouncing-spring | Lorc | `lorc/bouncing-spring` |
| Parts (P) | pokecog | Delapouite | `delapouite/pokecog` |
| Credits (M) | credits-currency | Skoll | `skoll/credits-currency` |
| Corporate faction | riposte | Lorc | `lorc/riposte` |
| Locals faction | divided-square | Delapouite | `delapouite/divided-square` |
| Explorers faction | microscope | Delapouite | `delapouite/microscope` |
| Open Market zone | defense-satellite | Delapouite | `delapouite/defense-satellite` |
| Connections zone | shaking-hands | Delapouite | `delapouite/shaking-hands` |
| Workshop zone | soldering-iron | Caro Asercion | `caro-asercion/soldering-iron` |
| Docks zone | life-buoy | Delapouite | `delapouite/life-buoy` |

When adding a new game-icons.net asset: keep the 512×512 viewBox, drop the pattern-fill `<rect>` + `<g>` boilerplate, note the artist in an inline comment above the path constant, and add a row to the table above. Tech, Req, and the action family (Draw/Burn/Discard/Cycle/Action/Progress) are hand-authored 16×16 silhouettes and require no attribution.

## Card Layout (D:I-Inspired)

Fixed 168×240px. Peek mode hides bottom 80px in hand.

```
┌──────────────────────────────┐
│  Name                    ◇OH │
├────┬─────────────────────────┤
│ 🏪 │  ★ CREW  Title          │
│ 👥 ├─────────────────────────┤
│ ⚒  │  DISPATCH          58px │
│ ⚓ │  +1P                    │
│    ├─────────────────────────┤
│    │  LOG                58px │
│    │  +1S · ◇1              │
└────┴─────────────────────────┘
```

## Action Icon System

| Code | Icon | Color | Meaning |
|------|------|-------|---------|
| `["D",N]` | ■ | Green | Draw N cards |
| `["X",N]` | ▼ | Red | Burn/remove N cards |
| `["W"]` | ♻ | Purple | Cycle (discard→draw) |
| `["A"]` | ★ | Green | +1 dispatch action |
| `["V",N]` | ▶ | Coral | +N dock progress |

## Animation Keyframes

- `dealIn` — Card slides up + overshoot bounce (0.45s, staggered 80ms)
- `dispatchOut` — Pulse scale + fade upward (0.35s)
- `logReveal` — Brightness flash + slide right (0.5s)
- `tutPulse` — Box-shadow glow pulse (1.5s infinite)
- `narrSlide` — Panel slides from right (0.45s)
- `narrFadeRise` — Opacity + vertical shift + bounce (0.55s)
- `narrCurtain` — clip-path reveal left→right (0.5s)

## Important Implementation Notes

- Cards dispatched go to discard IMMEDIATELY (not at end of cycle)
- Crew cards are removed from discard at start of each draw phase (they return to hand)
- Overhead counts ALL cards everywhere (crew + deck + hand OPP + discard + logged)
- Optional dispatch effects (Chen, Trade Negotiation) show a confirm overlay
- Trade Negotiation has multi-choice (2 options + decline)
- Zone slots can only be used once per cycle (`usedSlots` tracking)
- Workshop is crew-only
- Cycle 0: factions and docks locked
- Game over at 3 strikes or cycle > 30
- Sync audit every 5 cycles (skip cycle 0)
