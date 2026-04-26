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
npm run lint         # ESLint check on src/
npm run test         # Playwright E2E (Chromium). Spawns Vite on port 5199.
npm run test:ui      # Playwright test runner UI (interactive)
npm run test:headed  # Run tests with a visible browser for debugging
npm run storybook    # Storybook dev server at http://localhost:6006
npm run pack:itch    # zip dist/ into ds4-stillpoint-web.zip for manual itch upload
npm run deploy:itch  # build + butler push dist/ to ITCH_TARGET:ITCH_CHANNEL (needs .env)

# Blueprint contour render (requires Pillow + numpy)
python3 scripts/render-helene-blueprint.py <src_image> <dst_webp>
# e.g. python3 scripts/render-helene-blueprint.py src/assets/images/Helene_over_Saturn.jpg src/assets/images/helene-contour.webp
```

Run a single test by file:line, e.g. `npx playwright test tutorial.spec.ts:91`. itch.io deploy uses [butler](https://itch.io/docs/butler/); see [README.md](README.md) and [scripts/deploy-itch.sh](scripts/deploy-itch.sh) for setup (requires `butler login`, `.env` with `ITCH_TARGET` and `ITCH_CHANNEL`).

### Testing conventions

- Stable selectors: prefer `data-testid` over text/role. The organisms already expose `card-<id>`, `slot-<zoneId>-<slotIdx>`, `log-btn`, `end-btn`, `cycle-phase`, `res-{scrap,parts,tech,money}`, `narr-title` (with `data-narr-id`). Add a new testid when you add a new interactable and the DOM around it is styled (no `role="button"` on divs).
- Narrative assertions: `page.getByTestId("narr-title")` + `toHaveAttribute("data-narr-id", …)` — text-based assertions collide with card DISPATCH/LOG labels.
- Phase + resource readbacks: `cycle-phase` exposes `data-phase` / `data-cycle`; resource spans expose `data-value`. Parse with `getAttribute` + `parseInt`, poll with `expect.poll` since state transitions are animation-gated.
- Animation timings that callers must wait for: draw auto-deal settles 150ms + 600ms after `phase === "draw"`, dispatch cardfly is 300ms, log animation is 450ms, `tut_dispatch` arms its spotlight 400ms after the narrative closes.

## Current State

**Phase 1 (scaffolding) and Phase 2 (atomic decomposition) are complete.** The project runs on Vite 6 + React 19 + TS strict with Tailwind v4, Radix UI primitives, Zustand stores, and Storybook. The prototype has been fully refactored into modular components, stores, and business logic libraries. Entry point: [src/pages/GamePage.tsx](src/pages/GamePage.tsx) mounted from [src/main.tsx](src/main.tsx). See [Remaining Work](#remaining-work) below for Phase 3 scope.

## Key Files

- [src/pages/GamePage.tsx](src/pages/GamePage.tsx) — main game component; **orchestrator for all UI layers**
- [src/main.tsx](src/main.tsx) — mounts `GamePage` into `#root` under `StrictMode`
- [src/index.css](src/index.css) — `@import "tailwindcss";` + minimal global reset
- [src/stores/](src/stores/) — Zustand stores (`game-store`, `ui-store`, `settings-store`)
- [src/lib/](src/lib/) — core libraries: `types.ts` (Zod schemas), `colors.ts`, `game-data.ts`, `game-logic.ts`, `deck.ts`, `card-builder.ts`, `effects.ts`, `jobs.ts`, `loreline-runtime.ts`
- [src/components/](src/components/) — React components organized as atoms → molecules → organisms
- [src/hooks/](src/hooks/) — custom hooks: `useGameActions`, `useNarrative`, `useMusic`
- [src/narrative/](src/narrative/) — Loreline narrative system: `story.lor` (branching dialogue source), `triggers.ts` (state-based event firing), `effects.ts` (game state mutations), `ui-effects.ts` (UI animations)
- [src/stories/](src/stories/) — Storybook stories for atoms and molecules
- [docs/ds4-champollion-gdd.md](docs/ds4-champollion-gdd.md) — Game Design Document (26 sections); **canonical source for lore, balance, full card lists**
- [docs/CLAUDE-frontend.md](docs/CLAUDE-frontend.md) — frontend guidelines (Atomic Design); key rules inlined below
- [src/assets/images/helene-contour.webp](src/assets/images/helene-contour.webp) — blueprint contour render used as the MapBoard background (2048², 2× supersampled, WebP Q88)

When the GDD and the implementation conflict, ask the user which wins for the task at hand.

## Architecture Status

Audit of current implementation against the Frontend Architecture Rules below.

| Guideline | Status | Notes |
|---|---|---|
| Vite + React 19 + TS strict | ✅ Compliant | `tsconfig.app.json` has `strict: true`; `npm run typecheck` passes |
| `base: './'` for itch.io iframe | ✅ Compliant | Verified in `dist/index.html` |
| TS throughout `src/` | ✅ Compliant | All extracted modules are `.ts`/`.tsx` with Zod-derived types |
| Tailwind utility-first, no custom CSS | ⚠️ Partial | Inline styles still present in some organisms; gradual Tailwind migration ongoing |
| shadcn/ui + Radix primitives | ✅ Compliant | Radix components (`Dialog`, `AlertDialog`, `Tooltip`, `Switch`, `Slider`) integrated throughout |
| Zod schemas first, `z.infer<>` types | ✅ Compliant | Core shapes defined in [src/lib/types.ts](src/lib/types.ts) as Zod schemas |
| Zustand, one store per domain | ✅ Compliant | Three stores: `game-store`, `ui-store`, `settings-store` |
| Atomic Design (atoms → pages) | ✅ Compliant | Components properly layered; [src/pages/GamePage.tsx](src/pages/GamePage.tsx) is the main orchestrator |
| One component per file | ✅ Compliant | All components have dedicated files with colocated stories and tests |
| Storybook for atoms/molecules | ✅ Compliant | Stories in [src/stories/](src/stories/) for all atoms and molecules |
| Business logic in hooks | ✅ Compliant | Game actions, narrative, and animations live in [src/hooks/](src/hooks/) |

## Store Usage Patterns

Three Zustand stores govern different domains. Use selectors to read state; dispatch actions to modify.

### game-store
**Read state**: Use selectors like `useGameStore(s => s.hand)` to avoid unnecessary re-renders.
**Primary actions**: `sel()`, `place()`, `log()`, `endCycle()`, `buy()` — these are the only mutations to game state.
**Async flow**: Action updates state → `useGameActions` hook wires animations and side effects (card fly, log reveal, etc.).

### ui-store
**Use for**: Modal visibility (`showConfig`, `showMenu`, `showCredits`), highlights, overlay states.
**Pattern**: Call setter from an organism (e.g., `setShowConfig(true)`); modal component conditionally renders based on selector.
**Example**: `ConfigPanel` checks `showConfig` selector; user dismisses → `setShowConfig(false)`.

### settings-store
**usePalette()**: Returns computed palette object `C` with keys `C.bg`, `C.pri`, `C.pri5`, `C.muted`, etc.
**Apply palette**: Pass `C` to `style={{}}` props or (in progress) bind to Tailwind CSS variables.
**Auto-persist**: Font size, palette preset, zone colors save to localStorage on change.
**Access zone colors**: `useSettingsStore(s => s.zoneColors)` returns the 7-zone color map.

**Golden rule**: Organisms read/dispatch stores; atoms never touch stores directly. Pass computed values down as props.

## Remaining Work

Phase 3 focuses on content expansion, balance, and production polish:

- **Full market deck** — 30 cards designed in GDD, only 4 in prototype
- **Crew hire system** — mechanics for recruiting additional crew members
- **Event card system** — procedurally triggered events beyond narrative
- **More narrative events** — mid-game and end-game branching paths
- **Balance tuning** — playtest and adjust economy, difficulty curve, overhead scaling
- **Card art** — replace placeholder card art with final illustrations
- **Sound/music** — audio design and adaptive soundtrack (music system scaffolding exists in `useMusic.ts`)
- **Save/load persistence** — use `localStorage` for cross-session state
- **Responsive layout** — mobile-first layout adjustments and touch interactions

## How to Add a Card

Cards are the core gameplay unit. Follow this workflow to add a new one:

1. **Design in GDD** — [docs/ds4-champollion-gdd.md](docs/ds4-champollion-gdd.md) is the canonical card reference. Define name, cost, reward, dispatch effect, log effect, overhead.

2. **Add to game-data.ts** — Append to `OPP` (opportunity deck) or `MKT` (market) array:
   ```typescript
   {
     id: "mycard",
     name: "My Card",
     cost: ["S", 2],           // Scrap 2
     reward: ["P", 1],         // Parts 1
     dispatch: ["A"],          // +1 action
     log: [["Z", 1]],          // Discard 1 random
     oh: 1,                    // Overhead 1
   }
   ```

3. **Implement effects in effects.ts** — `resolveCardEffect()` handles dispatch; `logPhase()` handles log. Check existing cards (Chen, Trade Negotiation) for multi-choice patterns.

4. **Test dispatch + log** — Write E2E test using selectors `card-<id>`, `log-btn`. Verify effects fire and state updates correctly. Check for animation timings (dispatch 300ms, log 450ms).

5. **Add Storybook story** — If new visual variant, create `CardComp.stories.tsx` entry to preview in isolation.

**Example**: Trade Negotiation has `dispatch: [["multi", ["P", 2], ["T", 1]]]` (two dispatch choices). Check `DispatchConfirm.tsx` for how the modal is wired.

## Architecture Overview

### Directory Structure

```
src/
├── lib/                        # Pure functions, types, and data
│   ├── types.ts               # Zod schemas: Card, Zone, GameState, etc.
│   ├── colors.ts              # Color system: deriveColors(), palette presets, constants
│   ├── game-data.ts           # CREW, OPP, MKT arrays, ZONES, KEYWORDS
│   ├── game-logic.ts          # initState, drawPhase, placeCard, logPhase, endCycle, buyCard, calcOH
│   ├── deck.ts                # Deck shuffling and card distribution
│   ├── card-builder.ts        # Card object construction and helpers
│   ├── effects.ts             # Card effect resolution (dispatch, log, etc.)
│   ├── jobs.ts                # Dock job definitions and logic
│   └── loreline-runtime.ts    # Custom Loreline narrative engine runtime
├── stores/                     # Zustand state management
│   ├── game-store.ts          # Game state + actions (sel, place, log, end, buy)
│   ├── ui-store.ts            # UI state (modals, highlights, overlay)
│   └── settings-store.ts      # User preferences (font, palette, colors, animations)
├── hooks/                      # Custom React hooks
│   ├── useGameActions.ts      # Wires game store actions with animation state
│   ├── useNarrative.ts        # Narrative trigger logic + tutorial progression
│   └── useMusic.ts            # Audio playback and soundtrack management
├── narrative/                  # Branching dialogue system (Loreline-based)
│   ├── story.lor              # Branching dialogue source (Loreline DSL)
│   ├── triggers.ts            # State-based event firing (cycle, phase, resources, etc.)
│   ├── effects.ts             # Game state mutations from narrative choices
│   └── ui-effects.ts          # UI animations triggered by narrative (curtain, slide, fade-rise)
├── components/
│   ├── atoms/                 # Smallest UI primitives (badges, glyphs, tooltips)
│   │   ├── G.tsx              # Colored resource glyph (S/P/T/M)
│   │   ├── Diamond.tsx        # Req/overhead diamond badge
│   │   ├── GateHex.tsx        # Red hexagon gate indicator
│   │   ├── Tip.tsx            # Viewport-aware delayed tooltip
│   │   ├── KeyTip.tsx         # StS-style keyword annotation
│   │   ├── icons.tsx          # SVG icon paths (game-icons.net CC BY 3.0)
│   │   └── RenderGlyphs.tsx   # Action/effect glyph array renderer
│   ├── molecules/             # Composed atoms into functional units
│   │   ├── CardComp.tsx       # D:I-inspired card (168×240, peek mode, animations)
│   │   ├── CardTooltip.tsx    # Card detail popover
│   │   ├── SlotNode.tsx       # Map view slot (140×40, cost|reward split)
│   │   ├── PileBtn.tsx        # Draw/discard pile indicator button
│   │   ├── InfTrack.tsx       # Faction influence pip track
│   │   ├── SpBtn.tsx          # Spend-phase action button
│   │   ├── BoardViewToggle.tsx # Map/zone list view switcher
│   │   ├── LoggedRow.tsx      # Dispatched cards row display
│   │   ├── ZoneColorPicker.tsx # Zone color configuration
│   │   └── CardArt.tsx        # Card illustration placeholder
│   ├── organisms/             # Meaningful UI sections
│   │   ├── MapBoard.tsx       # Spatial board with Helene background + slots
│   │   ├── ZonePanel.tsx      # List-view zone panel
│   │   ├── HandArea.tsx       # Draw pile + peek cards + discard stack
│   │   ├── RightPanel.tsx     # Dock job, overhead, strikes, market area
│   │   ├── HeaderBar.tsx      # Top bar with cycle/phase/resources
│   │   ├── NarrativePanel.tsx # Right-side story overlay with choices
│   │   ├── TutorialBanner.tsx # Spotlight highlight + instruction
│   │   ├── PileOverlay.tsx    # Draw/discard/deck card viewer modal
│   │   ├── DispatchConfirm.tsx # Optional dispatch choice modal
│   │   ├── ConfigPanel.tsx    # Settings modal (fonts, colors, animations)
│   │   ├── LoadingScreen.tsx  # Loading state UI
│   │   ├── MainMenu.tsx       # Game mode selection (Story/Survival)
│   │   ├── GameOverScreen.tsx # End-game results screen
│   │   ├── CreditsPanel.tsx   # Credits and attribution modal
│   │   ├── AboutPanel.tsx     # Game info modal
│   │   └── DevKnotPicker.tsx  # (dev only) Narrative branch explorer
│   └── pages/
│       └── GamePage.tsx       # Main game orchestrator (replaces old App.jsx)
├── stories/                    # Storybook stories for visual development
│   ├── *.stories.tsx          # One story per atom/molecule
│   └── (coverage expanding)
├── assets/
│   ├── images/
│   │   └── helene-contour.webp # Blueprint contour (MapBoard background)
│   └── icons/
│       └── *.svg              # Icon assets (game-icons.net)
├── index.css                  # Tailwind imports + global reset
└── main.tsx                   # Entry point (mounts GamePage to #root)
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

## Card Effects Deep Dive

Cards have two effect phases, each with different semantics and timing.

### Dispatch Effects
Triggered **immediately** when a card is placed on a zone slot. Uses 1 action.
- Resolve synchronously in `resolveCardEffect()` → check the `dispatch` key
- Can check target zone, modify resources, trigger narrative events
- Multi-choice cards (Chen, Trade Negotiation) show `DispatchConfirm` overlay before resolving
- Example: Trade Negotiation offers two dispatch choices (+2P or +1T); player picks one

### Log Effects
Triggered **after all dispatch-phase cards are placed**, batched at LOG phase.
- Resolve in `logPhase()` — all log effects fire at once, then state re-renders
- Can only read state; mutations batched then applied together
- Useful for effects that shouldn't interrupt dispatch flow (e.g., "draw 1 card")
- Example: Opportunity card with `log: [["D", 1]]` draws 1 card after all cards logged

### Overhead (OH) System
Sum of `oh` values across **all cards** in your collection (crew + deck + hand + discard + logged).
- Calculated in `calcOH()` via `game-logic.ts`
- Paid in credits at each **sync** (every 5 cycles, skip cycle 0)
- Can't afford payment → lose 1 Corp influence → potential strike if at 0 influence
- Use cases: Balance high-value cards, encourage deck thinning via burn effects

### Understanding Effect Resolution Order
**Within DISPATCH phase:**
1. Player selects card from hand + zone slot
2. Card dispatched to discard immediately
3. Slot effect triggers (zone bonus)
4. Card's dispatch effect triggers (optional multi-choice overlay)
5. Repeat steps 1–4 for remaining actions or cycle ends

**Within LOG phase:**
1. Collect all `log` effects from dispatched cards
2. Resolve all log effects (draw, discard, burn, etc.)
3. Re-render once

### Narrative System (Loreline)

Disco Elysium-style right-side panel with branching dialogue. The game uses a **custom Loreline engine** ([src/lib/loreline-runtime.ts](src/lib/loreline-runtime.ts)) to parse and execute branching narratives.

**Key files:**

- [src/narrative/story.lor](src/narrative/story.lor) — branching dialogue written in Loreline DSL
- [src/narrative/triggers.ts](src/narrative/triggers.ts) — state-based event firing (game cycle, phase, resource thresholds, etc.)
- [src/narrative/effects.ts](src/narrative/effects.ts) — game state mutations triggered by dialogue choices
- [src/narrative/ui-effects.ts](src/narrative/ui-effects.ts) — UI animations (Slide, Fade & Rise, Curtain) controlled by narrative

**Narrative flow:**

1. `useNarrative()` hook polls for triggered events based on game state (cycle, phase, resources, job progress)
2. If an event triggers, Loreline engine loads the `.lor` script and renders the dialogue panel
3. Player chooses a dialogue option → `effects.ts` applies game mutations (e.g., resource gain, narrative progression)
4. UI animation style (set via `ui-effects`) determines how the panel appears/disappears

**Adding new narrative events:**

1. **Define dialogue** in [src/narrative/story.lor](src/narrative/story.lor) using Loreline knot syntax
2. **Add trigger** in [src/narrative/triggers.ts](src/narrative/triggers.ts) — condition that fires the event
3. **Implement mutations** in [src/narrative/effects.ts](src/narrative/effects.ts) — game state changes from choices
4. **Set animation** in [src/narrative/ui-effects.ts](src/narrative/ui-effects.ts) — visual style (fadeRise, slide, curtain)

**Concrete example: Early-game resource windfall**

File: `story.lor`

```
=== tut_windfall
~ !resources.scrap >= 5
Station alerts: Emergency salvage pod detected in debris field.
* [Retrieve it]
    ~ resources.scrap += 8
    → END
* [Too risky right now]
    → END
```

File: `triggers.ts`

```typescript
if (gameState.cycle === 3 && gameState.phase === "draw") {
  return { knot: "tut_windfall", animation: "fadeRise" };
}
```

File: `effects.ts`

```typescript
if (choice === 0) {
  gameState.scrap += 8;  // Parsed from ~ resources.scrap += 8
}
```

File: `ui-effects.ts`

```typescript
return "fadeRise";  // Panel fades in + rises with bounce
```

## Music and Audio System

The game includes scaffolding for an adaptive music system via [src/hooks/useMusic.ts](src/hooks/useMusic.ts). Currently it handles:

- Audio element lifecycle (init, cleanup)
- Volume control (tied to settings store)
- Pause/resume on game state transitions
- (Pending) Adaptive soundtrack tracks keyed to game phase/cycle

**To add music:**

1. Place `.mp3` or `.webm` files in `src/assets/audio/`
2. Reference them in `useMusic.ts` and connect to game phase/resource state
3. Use `setVolume()` to fade in/out during phase transitions

## Known Issues / Bugs to Fix

1. **Slot node contrast** — Orange/purple zone slots can still feel faint against the Helene background even after the 87%-opacity panel + backdrop blur. Monitor with real play.
2. **Logged cards row too dense** — Badges stack tightly. Mild; revisit once the art pass lands.
3. **Market card purchase UX** — Per-card overhead is visible but there's no preview of the *total* overhead after buying. Useful before each sync.
4. **Inline styles** — Some organisms still use inline `style={{…}}` instead of Tailwind utilities. Gradual migration ongoing.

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

## Working with Palette + Colors

The three-color system (`Surface`, `Accent`, `Text`) derives the entire palette via HSL math. Use `usePalette()` in any component to get the computed palette object.

### Using Colors in Components

**In organisms/molecules** (components that can use hooks):

```tsx
import { usePalette } from "../stores/settings-store";

export function MyComponent() {
  const C = usePalette();
  return (
    <div style={{ color: C.pri5, background: C.bg1, borderColor: C.bd }}>
      Content here
    </div>
  );
}
```

Available palette keys: `bg` (darkest), `bg1`, `bg2` (surfaces); `pri` (primary), `pri1`–`pri5` (shades); `text` (default), `muted`, `dim` (text colors); `bd` (border); `info`, `success`, `warning`, `error` (semantic).

**In atoms** (presentational components with no hooks):

Never call `usePalette()` in atoms. Instead, accept color as a prop from parent:

```tsx
// ❌ Don't do this — atoms never hook
export function IconBadge() {
  const C = usePalette();
  return <svg ... fill={C.pri5} />;
}

// ✅ Do this — parent computes, atom receives prop
export function IconBadge({ color }: { color: string }) {
  return <svg ... fill={color} />;
}
```

Then in the molecule that uses it:

```tsx
export function MyBadge() {
  const C = usePalette();
  return <IconBadge color={C.pri5} />;
}
```

### Zone Colors

Zone colors are configurable per-session and stored in `settings-store`. Access via:

```tsx
const zoneColors = useSettingsStore(s => s.zoneColors);
const corpColor = zoneColors["corp"];  // "#d7ac61" (default)
```

Users can customize zone colors in ConfigPanel. Changes auto-save to localStorage.

### Text Shadow Pattern

Dark text over Helene background requires text-shadow for readability. Use the pattern from MainMenu:

```tsx
textShadow: `0 0 18px ${C.bg}, 0 0 36px ${C.bg}, 0 2px 4px ${C.bg}`
```

Adjust shadow distances and opacity based on contrast needs.
