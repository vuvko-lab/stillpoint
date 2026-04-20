# Survival Mode — Brainstorm

Design doc for a mechanics-testing mode. Not the campaign; a sandbox for tuning and iteration.

---

## What's the goal?

**Campaign** (current): narrative arc over 30 cycles, three endings, balance tuned for a story. One run ≈ 30-40 min, then you're done.

**Survival mode** (proposed): endless cycles with no end condition except failure. Mechanics stress-test, feedback loop for balance, optional alternative to narrative play.

Why build it?
- **Tuning leverage:** see how deck-building strategies scale to cycle 50+, 100+. Find breaking points fast.
- **Simpler iteration:** no narrative beats to work around; change a card's cost, run 5 games, measure outcome.
- **Alternative endgame:** players who don't care about story can optimize for score / cycles survived.
- **Early prototype:** build this before campaign finishes; test sync/overhead/faction in a void.

---

## Core concept

Same game engine, three key differences:

1. **No cycle 30 end.** Cycles 1–5, 6–10, etc. repeat indefinitely. Sync every 5 cycles forever.
2. **No narrative gates.** All zone slots available from the start. No tutorial, no faction threshold unlocks, no ending conditions. Pure mechanics.
3. **No narrative events.** Dock jobs repeat on cycle loop (Corporate Transport at 1/6/11/16… repeating). No story moments, no choices.

Fail conditions stay: **3 Strikes** or **Integrity → 0** (if we keep station integrity). **Credits → negative** off-ramp remains.

---

## Market & card pool

Two variants:

### Variant A (full market)
All 30 market cards available from the start, shuffled into a single deck. No refresh pools per sync period — just a continuous draw-from-deck experience. Simpler than campaign's "4-card market row, refresh each sync."

Pro: tests how builds scale across a large card pool.
Con: removes the "scarcity / refresh rhythm" that makes campaign decisions hard.

### Variant B (rolling market)
Same as campaign: 4-card market row, refreshes every 5 cycles with a shuffled sub-deck of 8-10 cards. Repeats the same 8-10 forever.

Pro: tests scarcity + rhythm decisions at scale.
Con: tighter tuning loop (need to design the repeating sub-deck).

**Lean: Variant B.** Simpler to design, closer to campaign's feel.

---

## Difficulty scaling

Since there's no win condition, the difficulty curve must *rise* to eventually wall you. Three options:

### Escalation 1: Dock job targets grow
Cycle 1–5: target 6 Progress. Cycles 6–10: target 7. Cycles 11–15: target 8. Cycles 16+: target 9+, or they start requiring mixed resources (Scrap + Parts, Parts + Tech).

Feels natural — contracts get harder.

### Escalation 2: New "hostile" events appear
Around cycle 15+, inject event cards that are purely obstacles: Equipment Malfunction (forced -1 Part, no reward), Corporate Freeze Order (forced dispatch to Corporate or take a Strike), Sabotage (remove a card from hand). Escalates threat.

### Escalation 3: Overhead curve
As in campaign: OH grows naturally as you buy deck cards. No artificial scaling needed; the system scales itself. By cycle 50, you're paying 60-80 Credits per sync and there's real tension in keeping up.

**Recommend: Escalation 1 + 3.** Let dock job targets rise naturally + OH squeeze does the heavy lifting. Escalation 2 (hostile events) can be a toggle for "hard mode."

---

## Victory / score metrics

Not a win-per-se, but metrics players can chase:

1. **Cycles survived** — pure endurance score. Make it to cycle 100.
2. **Final overhead** — how many cards did you build? Low score = lean, efficient play. High score = aggressive.
3. **Factions maxed** — how many factions did you reach 5 influence? All three = perfect balance.
4. **Strikes avoided** — survived without taking damage.
5. **Profit margin** — final Credits at failure. Positive = you died rich; negative = died in debt.

Display a "run summary" on death: cycles survived, final deck size, faction influence, strikes taken, final overhead. No leaderboard complexity; just stats for the player to study.

---

## Specific tuning use cases

### Use case 1: "Does overhead squeeze work?"

Run survival mode to cycle 30+. Does the player feel the squeeze around R4-R5 (cycles 16-25) when OH = 34-48 and income sources plateau? Or does it feel trivial / impossible?

This is the *exact scenario* the campaign's "Crisis" / "Squeeze" beats are built on. Survival mode compresses the narrative away and exposes just the mechanic.

### Use case 2: "Which market cards are overcosted?"

Enable "full market pool" variant. See which cards never get purchased, or which are purchased every game. Adjust costs.

### Use case 3: "Do faction zones reward commitment?"

Run a "Local-only" game: only dispatch to Locals zone (+ Docks). Should reach Local inf 5 by cycle 20. With overflow favors, what does the Local favor-card feel like? Is it useful?

### Use case 4: "Sync is too punishing / too forgiving."

Fiddle with the budget ladder in isolation. Run 10 games with budget = fixed 16M. Run 10 with budget = growing +2/sync. Measure average cycle-to-failure. Compare.

### Use case 5: "Crew is mandatory / useless."

Run with Voss + Chen only (no hiring). Run with one crew + maxed hiring. Measure cycle survival. Are hired crew worth the OH tax?

---

## UI changes needed

Minimal, survival mode leans on campaign UI:

1. **Main menu option:** "SURVIVAL MODE" alongside "CAMPAIGN."
2. **Survival HUD:** remove narrative panel, cycle counter, faction narrative gates, ending-progress indicators.
3. **Game over screen:** show run summary (cycles, final deck, final overhead, factions, strikes).
4. **Settings:** difficulty toggle (easy/normal/hard, adjusts escalation rate).

No new screens. Reuse campaign layout with narrower sidebar.

---

## What survival mode does NOT test

- Narrative pacing, branching, tone.
- Tutorial teaching flow.
- Ending sequences, multiple-path convergence.
- Story-driven tension (e.g., "the Sync is coming and I'm short").

Campaign playtesting covers those. Survival mode is for **mechanics**, not for **experience**.

---

## Implementation cost / timeline

- **Design:** what you're reading (done).
- **Code changes:** conditional branches on "survival mode" flag. Hide narrative UI, loop events, loop dock jobs, escalate difficulty. ~2–3 days.
- **Card balance:** use runs to identify over/undercosted cards, adjust. Ongoing (every week during dev).
- **Tuning:** run 5-10 games per tweak, measure deltas. Light work, high signal-to-noise.

Worth building **early** (week 2-3 of actual dev), before campaign narrative is baked. Use it to prove the systems work before wiring them into a story.

---

## Open questions

1. **Should survival mode share the same deck / market / card pool as campaign, or have its own balance budget?** Shared is easier; separate lets you tune each mode independently.
2. **Asymptotic difficulty:** does the game eventually become un-winnable (cycle 150+) or does a skilled player coast forever? Depends on escalation rate. Worth playtesting to find the "difficulty knee."
3. **Session length:** if a run to cycle 50 takes 2 hours, is that a feature or a bug? Campaign runs are 30-40 min. Survival might naturally run longer.
4. **Crew hiring:** should survival mode lock crew hiring at some point to prevent infinite power scaling, or leave it open? If open, does hiring a 4th crew member (at 5+ overhead cost) ever make sense late game?
