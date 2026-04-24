# Technical Differences: Tutorial vs Survival Mode

## State Initialization (src/lib/game-logic.ts:51–116)

### Tutorial Mode (`mode === "story"`)
```ts
const cycle = 0;
const phase = "tutorial";
const tutStep = 0;
const jobsDeck = [...JOBS].sort(() => Math.random() - 0.5);  // Shuffled but NOT drawn
const activeJobs = [];  // No jobs at cycle 0
const survivalJobBudgetBase = 0;
```

**Then at cycle 1 (startCycle → drawPhase):**
- `tutStep` increments from 0 (tutorial enabled)
- Faction zones unlock for placement
- First dock job drawn into `activeJobs`

### Survival Mode (`mode === "survival"`)
```ts
const cycle = 1;
const phase = "draw";
const tutStep = 99;  // Tutorial already "complete"
const jobsDeck = [];  // Empty; jobs are generated procedurally
const activeJobs = [];  // Filled by fillSurvivalJobs()
const survivalJobBudgetBase = SURVIVAL_JOB_BUDGET_START;  // e.g., 5 credits
```

**At cycle 1, immediately:**
- All zones available (no faction zone unlock needed)
- Active jobs present (drawn from procedural budget)
- Phase is "draw", not "tutorial"

---

## Dock Job Generation

### Tutorial Mode
- **Source**: `JOBS` array (data-jobs.ts) — predefined 6 jobs (one per sync period: R1–R6)
- **Timing**: Shuffled at init, drawn one per sync period via `drawJobs()` called in `syncPhase()`
- **Behavior**: Deterministic sequence, same jobs every playthrough (after shuffle)
- **Budget**: Not used; jobs are fixed difficulty per round

```ts
// Cycle 0: jobsDeck has all 6, activeJobs = []
// Cycle 5 (first sync): drawJobs(s, 1) → activeJobs = [Job1]
// Cycle 10 (second sync): drawJobs(s, 1) → activeJobs = [Job2]
```

### Survival Mode
- **Source**: Procedurally generated on each sync via `fillSurvivalJobs()`
- **Timing**: Generated at init (cycle 1) and regenerated each sync
- **Behavior**: Random difficulty scaled by a budget that increases per sync
- **Budget**: `survivalJobBudgetBase` increases by `SURVIVAL_JOB_BUDGET_PER_SYNC` (e.g., +1 per sync)

```ts
// Cycle 1: fillSurvivalJobs(state, 5) → generates 1–2 random jobs within budget 5
// Cycle 5 (first sync): survivalJobBudgetBase += 1 → fillSurvivalJobs(state, 6)
// Cycle 10 (second sync): survivalJobBudgetBase += 1 → fillSurvivalJobs(state, 7)
// ...continues scaling through cycle 30
```

**Job generation logic** (from jobs.ts):
- Each job has a difficulty level (1–4 repair targets)
- Survival generates random combinations within a budget
- Budget includes a small random roll (`Math.random() * 3 - 1`) for variance
- Jobs are reshuffled from `jobsDiscard` when `jobsDeck` runs empty

---

## UI Phase & Narrative Gating (RightPanel.tsx, GamePage.tsx)

### Dock Job Panel Visibility
**RightPanel.tsx:84**
```ts
{s.cycle === 0 ? (
  <div>Awaiting first assignment</div>
) : (
  <div>Job Queue: {progress}/{target}...</div>
)}
```
- **Cycle 0**: Panel shows "Awaiting first assignment" (read-only)
- **Cycle 1+**: Shows active jobs and progress tracking

### Market Panel
- **Cycle 0**: Market exists but is hidden from UI (no "Browse →" button or card list rendered)
- **Cycle 1+**: Full market panel visible with card list and "Browse →" button

This appears to be controlled by conditional rendering in RightPanel. The `s.market` array is populated, but the UI doesn't show it during cycle 0.

---

## Narrative Triggers & Tutorial Progression (useNarrative.ts)

### Tutorial-Only Triggers
- **Cycle 0**: Narrative fires "tut_start" (Chen greets player, spots Voss card)
- **Cycle 0 → Cycle 1**: "tut_dispatch" (spotlight guides Voss → Workshop placement)
- **Cycle 1**: "tut_log_intro" (spotlight guides log phase)
- **Cycle 5**: "tut_complete" or similar (end of tutorial, invitation to continue)

Gating: `if (s.cycle === 0 && s.tutStep === 0)` triggers narrative events sequentially.

### Survival-Only Triggers (Ambition System)
- **Cycle 3**: "catalyst" (Corporate memo event)
- **Cycle 6**: "break_into_two" (Second sync, ambition meter begins)
- **Cycle 15**: "midpoint" (Management change, Inspector Hale intro)
- **Cycle 23**: "all_is_lost" (Crisis moment)
- **Cycle 24**: "break_into_three" (Faction gift based on ambition)

Gating: `if (s.mode === "survival" && s.cycle >= X && ...)` gates survival-specific narrative.

---

## Hand & Resource Scaling

### Tutorial (Cycles 0–5)
- **Hand size**: 5 (constant)
- **Actions**: 3 per cycle (constant)
- **Overhead**: ~6 fixed (Voss, Chen, 2 volunteers)
- **Sync cost**: ~3 credits (low)

### Survival (Cycles 1–30)
- **Hand size**: 5 at cycle 1 → 6 at cycle ~16 (unlocked mid-game)
- **Actions**: 3 at cycle 1 → 4 at cycle ~16 (second dispatch action unlocked)
- **Overhead**: 6–17 (scales with crew + cards purchased)
- **Sync cost**: 3 at cycle 5 → ~12–15 by cycle 30 (escalates)

Gating logic: 
```ts
// In game-logic.ts (endCycle or similar)
if (s.handSize === 5 && s.cycle === 16) s.handSize = 6;
if (s.actionsMax === 3 && s.cycle === 16) s.actionsMax = 4;
```

---

## Sync Period Structure

### Tutorial (1 sync period: cycles 0–5)
- **Sync at cycle 5**: First and only sync
- **Overhead payment**: ~3 credits (low)
- **Dock target**: 3 repairs (low threshold)
- **No escalation**: Same rules apply, no event cards or surprise mechanics

### Survival (6 sync periods: cycles 1–30)
- **Syncs at cycles 5, 10, 15, 20, 25, 30**
- **Overhead payment**: Escalates (3 → 12+ credits)
- **Dock target**: Escalates (3 → 10 repairs)
- **Event budget**: `syncBudgetBase` + `syncMaxEvents` increase per sync, triggering random event cards

Event card generation (from game-logic.ts:739):
```ts
if (t.mode === "survival") {
  t.survivalJobBudgetBase += SURVIVAL_JOB_BUDGET_PER_SYNC;
  // ... additional budget and event generation
}
```

---

## Tutorial Step Progression (tutStep field)

### Tutorial Mode
```ts
// Cycle 0
tutStep: 0  → "tut_start" fires → tutStep becomes 1
tutStep: 1  → "tut_dispatch" fires → tutStep becomes 2
tutStep: 2  → "tut_log_intro" fires → tutStep becomes 3
tutStep: 3  → "tut_spend_intro" fires → tutStep becomes 4
tutStep: 4  → "tut_end_cycle" fires → tutStep becomes 5

// Cycle 1–5
tutStep: 5  → Tutorial UI visible but no new events

// Cycle 6 (if continuing to survival)
tutStep: 5  → Tutorial UI hidden, normal mode
```

### Survival Mode
```ts
tutStep: 99  // Always, from init
```

The `tutStep` field gates:
- Tutorial spotlight highlights (only when tutStep < 5)
- Tutorial banner visibility
- Narrative event firing order

---

## Spend Phase & Market Purchase Window

### Tutorial
- **Open at**: Cycle 0+ (but market is hidden, so spending is limited to faction influence)
- **Market card purchases**: Allowed but UI is not visible
- **Spending options**: Requisition on faction influence only

### Survival
- **Open at**: Cycle 1+
- **Market card purchases**: Fully accessible
- **Spending options**: Requisition on faction influence + market cards + Supply Requisition card

Gating:
```ts
// In RightPanel or SpBtn components
if (s.cycle === 0) {
  // Hide market panel and market purchase buttons
} else {
  // Show market panel and enable purchasing
}
```

---

## Summary Table: Technical Gates

| Feature | Tutorial (Cycle 0) | Tutorial (Cycles 1–5) | Survival (Cycles 1–30) |
|---------|---|---|---|
| **Starting cycle** | 0 | → 1 | 1 |
| **Starting phase** | "tutorial" | → "draw" | "draw" |
| **Dock jobs** | Locked, empty | Drawn from JOBS array | Generated procedurally |
| **Faction zones** | Locked | Unlock at cycle 1 | Always available |
| **tutStep value** | 0–5 | 5 (complete) | 99 (skipped) |
| **Market UI** | Hidden | Visible | Visible |
| **Narrative** | Guided (spotlights) | Mixed (guided + free) | Player-driven |
| **Hand size** | 5 | 5 | 5→6 at cycle 16 |
| **Actions/cycle** | 3 | 3 | 3→4 at cycle 16 |
| **Overhead** | ~6 fixed | ~6 fixed | 6–17 scaling |
| **Sync audits** | 1 (cycle 5) | ← same | 6 (cycles 5,10,15,20,25,30) |
| **Event budget** | 0 | 0 | Scales per sync |
| **Fail condition** | None | ← none | 3 strikes possible |

---

## Code Locations

| System | File | Lines |
|--------|------|-------|
| **Initialization** | src/lib/game-logic.ts | 51–116 |
| **Dock job generation** | src/lib/jobs.ts | (fillSurvivalJobs, drawJobs) |
| **Sync audits & escalation** | src/lib/game-logic.ts | 668–750 |
| **Right panel gating** | src/components/organisms/RightPanel.tsx | 63–110 (cycle === 0 checks) |
| **Tutorial progression** | src/hooks/useNarrative.ts | (tutStep checks) |
| **Narrative triggers** | src/narrative/triggers.ts | (cycle and mode conditions) |

---

## Implementation Notes

1. **Tutorial completion**: After cycle 5, `tutStep` stays at 5, but the game doesn't automatically transition. Need UX for "Continue to Survival Mode" vs "Return to Menu".

2. **Cycle 0 limitations**: Cycle 0 is scripted (phase = "tutorial", tutStep progression gates events). At cycle 1, phase becomes "draw" and tutStep stops incrementing.

3. **Job system split**: Tutorial reuses the fixed JOBS array (6 predefined jobs), while Survival generates jobs dynamically. This means Tutorial playthrough is always the same sequence (after shuffle), while Survival is always different.

4. **Market visibility**: The market array exists at cycle 0, but the UI doesn't render the card list or "Browse" button. This could be refactored to a mode-based gate (`if (s.cycle > 0)`) rather than a cycle gate.

5. **Ambition system**: Only active in Survival (mode !== "tutorial" AND cycle >= 6). Tutorial does not track ambition progress.
