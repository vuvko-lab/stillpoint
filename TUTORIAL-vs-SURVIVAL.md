# Tutorial vs Survival Mode — Design Review

## Overview

**Tutorial Mode** (formerly "Story Mode") and **Survival Mode** are two distinct game modes with different narratives, progression structures, and mechanical constraints.

---

## Tutorial Mode

### Scope
- **Cycles 0–5** (6 cycles total, one full round)
- Story beats: Opening Image → Theme Stated → Set-Up (scripted introduction to mechanics and station atmosphere)
- **Cycle 0** is scripted and guided; Cycles 1–5 are the first playable round (R1)

### Initial State
- Starts at **cycle 0** with restrictions:
  - **Faction zones locked** (corp, local, explore not available for placement)
  - **Docks locked** (no dock job mechanic)
  - Only **common zones** (market, connect, shop) and **workshop** are available
- Small starter deck (Voss, Chen, 2 Settlement Volunteers, 2 Routine Dispatch)
- Guided first turn: Chen introduces the tutorial, spotlight highlights Workshop slot and Voss card
- Tutorial banner and tooltips guide placement, log, and spending mechanics

### Learning Goals
1. **Cycle 0 (scripted)**: Learn dispatch, log effects, and requisition spending
2. **Cycles 1–5**: Experience a full economic round with:
   - Hand cycling (draw, discard, crew return)
   - Overhead tracking and sync audits (first sync at cycle 5)
   - Market purchasing and deck building
   - Zone rotation and multi-zone cards

### Mechanics Unlocked Over Tutorial
- **Cycle 0**: Dispatch, Log, basic Req spending
- **Cycle 1**: Faction zones unlock, dock job system begins, first market cards available
- **Cycles 2–5**: New crew hired, more market cards, Req spending on influence

### Win Condition
Tutorial ends after cycle 5 (or is reset). Player is then invited to continue into **Survival Mode** (cycles 6–30) or start fresh.

### Narrative Context
Per GDD Beat Sheet:
- **Cycle 0 (Opening Image)**: Arrival at DS-4. Dim lights, no handover from predecessor. Alone with Voss and Chen.
- **Cycles 1–3 (Set-Up)**: Ordinary work. Learn the zones. First dock job arrives. "Machines don't fix machines — people do."
- **Cycle 3 (Catalyst)**: Corporate memo arrives mid-cycle. Quotas assigned. "Failure may result in decommission."

---

## Survival Mode

### Scope
- **Cycles 1–30** (30 cycles, 6 full rounds/sync periods)
- Story beats: Catalyst → Debate → Break Into 2 → B Story → Fun and Games → Midpoint → Bad Guys Close In → All Is Lost → Break Into 3 → Finale → Final Image
- No scripted setup; begins immediately at cycle 1 with full mechanical access

### Initial State
- Starts at **cycle 1** with **all zones available**:
  - Faction zones (corp, local, explore) unlocked and available for placement
  - Docks unlocked; active dock job present
  - Workshop available (crew-only)
- Larger starter deck (same crew + volunteers + dispatch cards)
- No guided narrative or tutorial banners; player dives straight into strategic choices

### Mechanical Pace
- **Cycles 1–5 (R1)**: Scrappy. Overhead vs income is tight. Learning the balance.
- **Cycles 6–10 (R2)**: Ambition emerges. Deck grows. First meaningful upgrades.
- **Cycles 11–15 (R3)**: Hitting stride. Peak power. Midpoint shift at cycle 15.
- **Cycles 16–20 (R4)**: Powerful but squeezed. Overhead bites. Dock jobs escalate.
- **Cycles 21–25 (R5)**: Crisis. Resources halved. The All Is Lost moment (cycle 23).
- **Cycles 26–30 (R6)**: Recovery and Finale. Full power, thinned deck, lower overhead.

### Win Conditions
- **Victory**: Complete all 6 dock jobs, maintain station integrity, and reach cycle 30
- **Defeat**: Accumulate 3 strikes (can be caused by missed dock deadlines, overhead debt, etc.)

### Narrative Context
Per GDD Beat Sheet:
- **Cycle 1 (Theme Stated)**: Voss reflective message. "Corporate thinks this station is a machine... machines don't fix machines — people do."
- **Cycles 1–3 (Set-Up)**: Ordinary life. Faction zones visible but gated. Market shows cards you can't yet afford.
- **Cycle 3 (Catalyst)**: Corporate memo. Quotas assigned. Clock starts.
- **Cycle 6 (Break Into 2)**: Second sync. You've chosen a direction. Ambition meter begins tracking.
- **Cycles 6–15 (Fun and Games)**: Building your vision. Deck growing. Combos appearing. Ambition meter fills.
- **Cycle 15 (Midpoint)**: Management change. New supervisor (Inspector Hale). Quotas doubled.
- **Cycles 15–23 (Bad Guys Close In)**: The squeeze. Ambition vs obligations conflict. Hale arrives. Dock jobs escalate.
- **Cycle 23 (All Is Lost)**: Crisis. Something precious taken (crew lost, resources halved, etc.).
- **Cycles 24–30 (Break Into 3 + Finale)**: Recovery. Faction gives a gift. Execute the final plan. Final Image at cycle 30.

---

## Key Differences

| Feature | Tutorial (Cycles 0–5) | Survival (Cycles 1–30) |
|---------|---|---|
| **Duration** | 6 cycles (1 round) | 30 cycles (6 rounds) |
| **Starting Cycle** | 0 (scripted) | 1 (immediate gameplay) |
| **Faction Zones** | Locked at cycle 0; unlock at cycle 1 | Available from cycle 1 |
| **Dock Jobs** | Locked at cycle 0; appear at cycle 1 | Available from cycle 1 |
| **Story Beats** | Opening Image, Theme Stated, Set-Up | Catalyst through Final Image |
| **Ambition System** | Not active; introduced at end | Active from cycle 6 (Break Into 2) |
| **Overhead Pressure** | Gentle; player has breathing room | Escalates; tight economy early, then pressure increases |
| **Fail Condition** | None; tutorial always completes | 3 strikes (missed dock deadlines, debt, etc.) |
| **Narrative Focus** | Learning & atmosphere | Player-driven ambition + station survival |
| **Tutorial UI** | Spotlight, banners, guided placements | Minimal guidance; player-driven |

---

## Economic Scaling

**Tutorial (Cycles 0–5)**
- Hand size: 5
- Actions per cycle: 3
- Market card count: Limited (4–6 available cards, filtered by cycle)
- Overhead: Flat ~6 (Voss + Chen + 2 volunteers) — affordable
- First sync at cycle 5: ~3 credits overhead cost

**Survival (Cycles 1–30)**
- Hand size: 5 → 6 (increases mid-game)
- Actions per cycle: 3 → 4 (unlock second dispatch action mid-game)
- Market card count: Grows as deck expands
- Overhead: 6–17 (scales with crew hired and cards purchased)
- 6 sync periods (every 5 cycles): escalates in cost from cycle 5 onward
- Income sources: Dock jobs, zone slot rewards, faction influence payoffs

---

## Crew & Card Access

**Tutorial**
- Crew: Voss, Chen (permanent)
- OPP: 4 starter cards (2 Settlement Volunteer, 2 Routine Dispatch)
- Market: Cycles introduce new cards gradually
- Total deck size: ~8–12 cards by cycle 5

**Survival**
- Crew: Voss, Chen + hired crew (up to 7 total crew members)
- OPP: Full deck of ~30+ cards (all market variants available)
- Market: Expands dynamically; faction-gated cards unlock based on influence
- Total deck size: ~20–40 cards by cycle 30

---

## Recommended Next Steps

1. **Confirm Tutorial Cycle Count**: GDD specifies cycles 0–5 (6 total). Verify this aligns with current implementation (initState starts at 0 if mode !== "survival").

2. **Tutorial Ending UX**: After cycle 5, player should see a "Tutorial Complete" screen with options:
   - Continue into Survival Mode (start cycle 6)
   - Return to Main Menu
   - Restart Tutorial

3. **Save System**: Confirm Tutorial and Survival have separate save slots (they already do: `hasSave("story")` vs `hasSave("survival")`).

4. **Ambition System**: Tutorial does not include the ambition meter (B Story). It activates only in Survival at cycle 6 (Break Into 2). Verify narrative triggers are gated by `cycle >= 6` for ambition-related events.

5. **Difficulty Tuning**: Tutorial should feel slower and more forgiving. Verify:
   - Dock job targets are lower in R1 (tutorial = 3, cycles 1–5)
   - Market card prices are fair for a 5-card hand
   - Sync audits at cycle 5 don't trap the player
