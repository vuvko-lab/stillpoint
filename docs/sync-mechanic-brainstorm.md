# SYNC Mechanic — Brainstorm

Working doc. Not a spec. Editing this file only in this session.

---

## The proposal (as I understood it)

Replace today's "pay total OH in Credits, lose Corp influence on shortfall" with a **stepped budget ladder**:

- Fixed budget, starting at **16M** (matches starting OH).
- Six discrete steps around the budget: **-9 / -6 / -3 / 0 / +3 / +6 / +9**.
- **Under-budget steps** → narrative favor / promotion beat. Hitting **-9** (max under) grants a free **0-REQ** card to your deck.
- **Over-budget steps** → forced choice each step:
  1. **Lower maintenance** — lock a Common zone until next sync.
  2. **Overwork** — append a new Dock job to the queue, no extra reward on completion.
  3. **Credit** — add a negative-REQ card to your deck with bad DISP & LOG effects.

Below: where this is strong, where it cracks, what I'd push on before you commit.

---

## Where it's good

- **Agency at the sync screen.** Today the sync is a passive moment: numbers reconcile, you might lose Corp influence, that's it. Stepped consequences with a chosen poison is more *Disco Elysium*-shaped — sync becomes a beat where the player says something about themselves.
- **Stepped bands are legible.** Three discrete steps each direction reads cleanly in UI. A ladder visualization (current OH ↔ budget) is much easier to grok than a continuous deficit slope.
- **Symmetry creates a target.** A bullseye at "exactly budget" is a meaningful design intent. The *Stillpoint* name even rewards this — equilibrium as the protagonist's struggle.
- **Three over-budget options can map to the three narrative pillars.** If you skin them right, each cut becomes a vote for who you are (see "Pillar alignment" below).

---

## Challenges

### A. Story tension

1. **Loss of the income-side squeeze.** The current overhead-vs-Credits loop creates *income anxiety*: revenue is lumpy, expenses are fixed, you're always one bad sync from the wall. A **fixed 16M budget** removes that pressure entirely — Credits become irrelevant to sync. That kills one of the GDD's three stated tensions ("Bleeds through overhead. Revenue is lumpy, expenses are fixed."). Is that intentional, or do we want to keep Credits in the loop somehow? Idea: **budget = baseline + a fraction of banked Credits**, so saving still matters but doesn't dominate.

2. **The Corporate antagonist quietly disappears.** Today, falling short bleeds Corp influence — Corporate is *literally* reading your books and judging you. The new model breaks that fictional link. Each over-budget step needs a Corporate-flavored framing on at least one branch, or Corporate stops feeling like the antagonist that the GDD's first pages set up.

3. **"Promotion opportunity story favor" needs teeth.** Under-budget rewards are vague in the proposal. If they're soft narrative pats, players will optimize for them in a vacuum. Tie each under-budget tier to a *visible* faction beat: -3 = small story flag, -6 = a faction representative reaches out (mini choice), -9 = the 0-REQ card OR a faction-aligned crew offer. Make the rewards say something, not just hand out chips.

4. **The "Credit" branch has no faction parent.** Locks-zone = lean / monastic. Overwork = corporate grind. Credit = ??? Loans don't fit Locals or Explorers thematically. Suggest re-skinning per pillar (see C2 below), or naming the third branch something that *does* fit DS-4: e.g., **"Cut a corner"** — accept a quietly broken card from the station's archive of bad ideas. That fits the failing-station fiction better than "credit."

### B. Mechanics interest

1. **3M step size on a 16M base is coarse early, fine late.** Early, you're choosing between -3, 0, +3 with very few cards in play — one purchase flips you a band. Late game, OH hits 30-50 (per [GDD §18](docs/ds4-champollion-gdd.md)) — you live permanently past +9 and the ladder caps out, so the choice space collapses to "all three penalties, every sync." Two fixes worth considering:
   - **Step size scales with sync period** (3 in R1, 5 in R3, 7 in R5).
   - **Budget grows per sync** (+3 or +5 each sync) — Corporate's expectations rise as the station "earns its keep." This also restores the income-side squeeze (B-A1).

2. **0-REQ card breaks the "Req = OH" identity.** A core elegance of the current system is that one number (Req cost) does triple duty: acquisition cost, deck-build value, recurring overhead. Awarding a 0-REQ card means: free to acquire AND zero overhead forever — strictly better than any other card in the game. It also dilutes draws if it's just "another card." Alternatives:
   - **One-shot** card (consistent with current one-shot framing) so it leaves the deck on first use.
   - **Replaces** an existing starter rather than adding to deck (deck thinning + free upgrade).
   - **Non-card reward**: free crew transfer, free market flush, free Req bank.

3. **The three over-budget penalties are not symmetrically painful.** Players will quickly learn one is best in any given run state:
   - Lock a common zone you weren't using → free.
   - Add a dock job when you have dock-heavy crew → free or even good.
   - Negative-REQ card → permanent deck pollution. Almost always worst.
   - Risk: players always pick #3 last and the "choice" becomes a calculation, not an expression. Fix: make each penalty *also* offer a small upside aligned with its theme so the choice is genuinely about identity (see C2).

4. **Stepwise punishments stack across the same sync.** If you're +9, do you take all three penalties (one per step) or just the +9 one? The proposal isn't clear. Stacking is brutal and removes player agency on which to take. Picking only the highest band is forgiving but makes the lower bands ornamental. A middle path: **you take a penalty per step crossed, but pick which branch each step**.

5. **Repeat penalties get absurd.** "Lock a common zone" when there are only 2 commons (Open Market, Connections) — what happens on the second lock? Third? Define stacking explicitly. Same for "another dock job" — at some point the queue overflows.

### C. Difficulty / progression

1. **Fixed budget vs. growing OH = death spiral.** Per the GDD progression curve, OH naturally grows from 16 (R1) to 30-50 (R6). Against a fixed 16M budget, the player is permanently penalized from R2 onward. Either:
   - Budget grows in lockstep (most forgiving), or
   - Budget grows slower than OH (planned squeeze toward late game — matches "Crisis" / "Squeeze" tone of R4-R5), or
   - The whole "deck thinning is rewarded" axiom needs to be tripled-down on so players actively *shrink* through the game. That's a big shift in deck-builder feel.

2. **Pillar alignment for the three branches.** This is the highest-leverage fix. Re-skin the three penalties so each one is the *Corporate / Local / Explorer* answer to overspending — then the player's repeated cut choices become the same axis as the narrative paths:
   - **Corporate (Overwork)** — Corporate adds an extra Dock job. Matches GREED grind. Optional upside: +1 Corp influence (Corporate likes obedience).
   - **Locals (Mutual aid)** — Community covers your shortfall. You owe them: must dispatch to Locals zone first action next sync. Upside: +1 Local. Matches ALTRUISM debt-of-favor.
   - **Explorers (Cut corners)** — Improvise with substandard parts. Add a "jury-rigged" card (negative LOG, ok DISP). Upside: +1 Explorer. Matches INNOVATION's "we'll figure it out."
   - This makes sync a recurring identity vote that compounds toward an ending. Very on-theme.

3. **Tutorial cliff.** Today, OH is one number → red/green text. The new system needs a budget ladder UI, three branch buttons with consequence preview, plus rules for stacking, one-shots, and zone locks. That's a meaningful chunk of the [Phase 2 backlog](CLAUDE.md). Worth scoping before committing — this is a 2-3 day addition, not an afternoon polish.

4. **Underbudget is hard to reach late.** If budget stays at 16 but OH naturally climbs, hitting -3 or below requires aggressive deck-trashing. Could be the *whole point* (a monastic, anti-acquisition strategy) but means under-budget rewards are essentially R1-R2 only content. Either embrace that (early-game arc) or scale budget so under-budget remains achievable late.

---

## Update: faction favors + direct Credits payment

New ideas added on top of the original ladder:

- **Faction favors at sync.** Spend influence pips with each faction to shape your books *before* the ladder fires. Each faction offers its own menu — burn a card, lower a card's REQ, add a negative-REQ card voluntarily, or raise the budget cap.
- **Pay-in-Credits.** A direct option to spend Credits at sync to push down the over-budget side of the ladder.

These two together turn sync from "ladder fires, you pick a poison" into a two-step beat: **(1) actively shape your position with influence + Credits, then (2) settle whatever ladder bands remain**.

### How this updates the challenges above

- **A1 (income-side squeeze) — RESOLVED.** Pay-in-Credits puts Credits squarely back in the sync loop. Better than my "fraction of banked Credits" patch because it's a *choice*, not a passive multiplier: bank Credits all sync to survive, or spend on slot costs and pray favors carry you. The lumpy-vs-fixed tension is back.
- **A2 (Corporate antagonist) — partially resolved.** If only Corporate accepts straight Credits ("we don't do favors, we take money"), the antagonist position is mechanically reinforced. Locals/Explorers help via *favors*; Corporate accepts *payment*. That's a clean fictional split.
- **A4 (Credit branch lacks faction parent) — RESOLVED differently.** Volunteering for a negative-REQ card becomes one of the *favor menu* items (most likely Explorers' "jury-rig" or Corporate's "advance"), so it doesn't need to be a forced ladder branch at all. The forced ladder shrinks; the menu grows.
- **B1 (3M step granularity) — softened.** Players have fine-grained control via Credits and one-pip favors regardless of step size, so the binary "I crossed a band" feels less arbitrary. Still worth scaling step size with sync period, but it's no longer a sharp edge.
- **B2 (0-REQ card breaks Req=OH identity) — softened.** With multiple under-budget rewards on the table (e.g., a faction favor token, a free Credits bank, a temporary budget-cap bump), the "free card" is one option among several rather than the marquee reward. Less pressure to make it work.
- **B3 (asymmetric pain in branches) — softened.** Forced branches matter less when the player has done most of the budget-shaping voluntarily. The ladder becomes a *fallback* for when you've run out of favors and Credits, which is a more interesting failure state than "pick the least-bad of three."
- **B4 / B5 (stacking rules, repeat absurdity) — softened but not gone.** Most syncs you should be able to bring overflow down to 0-1 step before resolving, so deep stacking happens only when a faction relationship has collapsed. That's narratively appropriate but still needs explicit fallback rules.
- **C1 (death spiral) — substantially mitigated.** With four shaping levers (burn, lower-REQ, budget-cap bump, Credits) the player has real agency to keep up with growing OH. But the *cost* of those levers (influence pips, Credits) becomes the new pressure curve — see new point N4.
- **C2 (pillar alignment) — STRENGTHENED.** Each faction now has a *menu* of mechanically distinct favors, not just a single re-skinned penalty. This is where factions stop being symmetric "+1 inf, gated zones" and start having genuine mechanical character. See N3.

### New points worth arguing

**N1. Faction influence becomes a sync-time currency, not just a gate.** Today, influence unlocks zone slots and narrative thresholds — it's a *threshold* resource (you cross 2, you cross 5). Adding favor-spending makes it *spendable* — every sync is "what does my friend in [faction] do for me this time?" That converts faction influence from an abstract score into a recurring relationship moment. Strong design pull.

**N2. But: spendable influence conflicts with threshold influence.** If you spend Local pips to burn a card, you might drop below the Local threshold that gates a key slot or unlocks your ALTRUISM ending. Two patterns to choose between:

- **Spend the same pool** — favors are real costs, force trade-offs against narrative path. More tension, more risk of accidental ending lock-out.
- **Separate "favor tokens"** — accumulated alongside influence (e.g., placing at a faction zone gives +1 inf AND +1 favor token, redeemable at sync). Cleaner but adds a second resource per faction.

I'd lean toward shared pool with a floor: favors require ≥ 2 influence to invoke and never drop you below 1. That preserves committed paths while making favors feel costly.

**N3. Asymmetric favor menus are how factions finally diverge mechanically.** Suggested split that aligns with GDD personalities:

- **Corporate** — *Financial.* Pay-in-Credits at a discount (e.g., 2 Credits absorbs 3 OH). Optional "advance" — settle for free, but next sync's budget is reduced.
- **Locals** — *Communal.* Burn a card from your deck (community absorbs your obsoletes). Or "shared maintenance" — skip a single card's overhead this sync.
- **Explorers** — *Optimization.* Reduce one card's REQ by 1 permanently (refit). Or "improvise" — voluntarily add a 0-REQ jury-rigged card with a downside.

This expression of GREED / ALTRUISM / INNOVATION is much richer than zone gates and threshold unlocks.

**N4. The new pressure curve is an influence economy, not a Credits economy.** Late game, the question shifts from "do I have 40 Credits for sync" to "have I kept enough faction relationships warm to keep cutting deals?" That's a meaningfully different game shape — closer to *Crusader Kings* / *Dwarf Fortress* mood than *Slay the Spire*. Need to verify that's what we want. The GDD's faction-as-narrative-path framing supports it; the deck-builder genre conventions push the other way.

**N5. Risk: trivializing sync.** With four levers + Credits + ladder, an attentive player can almost always reach the bullseye. The dramatic moment vanishes. Mitigations:

- **Hard cap** on favors per sync (one per faction, max 2 used per sync).
- **Diminishing returns** within a sync (first favor cheap, second double cost).
- **Cooldowns** — using a faction's favor blocks it for the next sync.

The proposal needs at least one of these or syncs become arithmetic, not drama.

**N6. Cognitive load spikes.** From "how short am I, what does it cost" (today) to "ladder position × 4 favor menus × Credits-pay × pillar implications" (proposed). That's a lot to weigh every 5 cycles. Mitigations are scope-significant: progressive disclosure (favors unlock one faction at a time as you cross influence thresholds), tutorial budget (each new mechanic gets its own scripted sync), and a sync screen that *previews* the result of every choice before commit. Worth costing this honestly — the new sync screen could be a week of work.

**N7. The under-budget reward question reopens favorably.** If favors require pips to invoke, the cleanest under-budget reward is **+1 favor token** in your most-influential faction (or your choice). That keeps the reward in the same currency as the rest of the system, scales with your faction commitment, and rewards exactly the players who are playing the long game.

**N8. Pay-in-Credits unlocks the inverse design question: what stops me from just hoarding Credits?** If Credits perfectly absorb overflow, the optimal play is "save every Credit, never buy from the market, always pay sync in cash." Two ways to prevent the degenerate strategy:

- **Conversion is lossy** (pay 2 Credits per 1 OH absorbed) — Corp takes a "processing fee."
- **Cap on Credits absorbable per sync** (e.g., max 5 OH absorbed, the rest must be favors / ladder) — bills can't be 100% paid in cash.

The cap option is more interesting because it forces faction engagement no matter how rich you get.

---

## Where do favors come from?

Fair challenge — I've been designing the *spend* side without a source. Before any of this lands, we need a generation model.

### What already generates influence today

Per the GDD, faction influence has three existing sources:

1. **Faction zone placements** — +1 inf per placement (the workhorse).
2. **Req spending** — 3 Req → +1 inf at a faction (the conversion path).
3. **Card effects** — some cards grant inf on dispatch/log (Chen → +1 Corp +1 Local, Corporate Liaison → +1 Corp, etc.).

Influence caps at **5** per faction. That cap is important below.

### Are favors the same thing as influence, or a separate currency?

Two fundamentally different models:

- **Model S — Spend-the-pips.** Favors *are* influence. Invoking a favor costs pips. Clean: no new resource. Problem: pip count is low (max 5), threshold gates (2/3/4/5) get wrecked by every favor, and 6 syncs × ~1.5 favors = 9 pip-spends across the run, which is more than most players generate per faction. Influence effectively drains to zero.
- **Model T — Favor tokens.** Separate per-faction token pool alongside influence. Favors *cost* tokens, not pips. Cost: six resources to track (3 inf pips + 3 favor tokens). Benefit: favor economy and narrative path don't fight each other.

**Lean: Model T.** The fight between threshold gates and favor-spending in Model S (N2 in the previous section) is too expensive to solve cleanly. Separate pool it is.

### Five candidate sources for favor tokens

Pick 2-3, not all five. Listed roughly in order of design strength:

**Source 1 — Influence overflow.** Once a faction hits inf 5 (the cap), further gains that would push past 5 convert to **+1 favor token** for that faction instead. "Once you're fully bonded, extra goodwill banks as favors."

- Strongest on-theme option. Rewards *commitment* — you have to reach 5 first to start banking favors, which reinforces the GDD's one-path structure.
- Also solves the "influence gain is useless once you're capped" dead-end that exists today. Currently, a placement at a maxed faction wastes the +1.
- Risk: late starters can't generate favors in their neglected factions — which is fine, because neglected factions *shouldn't* owe you favors.

**Source 2 — Dock job client faction.** Each dock job has a client (Corporate freighter, civilian transport, explorer ship — per GDD §8). Completing the job grants **+1 favor token** in that client's faction.

- Ties the mandatory work loop to the favor economy. Makes *who* you repair for mechanically meaningful, not just flavor.
- 6 jobs per run spread across 3 factions ≈ 2 favors per faction.
- Risk: job client assignment can't be random — it needs to respect the player's narrative path so they can generate favors in their committed faction.

**Source 3 — Zone placement choice.** At a faction zone, player chooses: **+1 influence OR +1 favor token**. Not both.

- Gives every faction placement a micro-decision ("build the relationship, or cash in a future favor?").
- Clean integration with existing actions — no new verbs.
- Risk: adds cognitive load to every faction placement, many times per cycle.

**Source 4 — Under-budget sync reward.** Hitting -3 / -6 / -9 on the ladder grants **+1 / +2 / +3 favor tokens** in the faction of your choice.

- Fixes the original "promotion story favor" vagueness by pinning the under-budget reward to the new currency.
- Makes sync a *two-way* favor engine: you spend favors to shrink overflow, and you earn favors by running lean.
- Risk: the "thinning strategy" becomes *too* attractive — infinite favors if you can park at -9 every sync.

**Source 5 — Narrative beats.** Certain story resolutions grant tokens. E.g., helping the Locals during a crisis event grants +2 Local favor.

- Ties the narrative layer to the mechanical layer directly.
- Hard to design systematically — reward-per-beat has to be balanced against Sources 1-4.

### Recommended model

**Sources 1 + 2 + 4.** Overflow (main tap) + Dock clients (steady drip tied to core loop) + under-budget sync (bonus tap for lean play). Skip Source 3 (too much cognitive noise) and defer Source 5 (use narratively when it feels right, don't systematize it).

Expected economy:

- Committed faction: ~3 overflow + ~2 dock + ~2 under-budget = **~7 favor tokens across the run**, with hard budget per sync of ~1-2 uses. Matches the target.
- Neglected faction: ~0-1 tokens across the run. You simply can't cash in favors from people you ignored. That's the correct outcome.

### How this reshapes the previous challenge points

- **B4 / B5 (stacking and repeat absurdity) — further softened.** Generation rate implies 1-2 favor uses per sync is the natural ceiling. Deep stacking only happens when you've genuinely over-extended, which is the right story.
- **C1 (death spiral) — tightened.** With generation capped at ~7 favors per committed faction across the run, players can't endlessly absorb a growing OH via favors. The late-game squeeze is preserved — exactly what the GDD's R4-R5 tone wants.
- **N2 (spending vs thresholds) — resolved.** Separate favor-token pool means pip thresholds stay stable, narrative paths don't get accidentally broken by budget-shaping.
- **N5 (trivializing sync) — reinforced.** Generation scarcity is the natural cap on how many favors you can spend. Much cleaner than arbitrary "max 2 favors per sync" rules.

### A new question this opens

**Does influence still have in-game value *besides* unlocking thresholds and generating overflow tokens?** If the answer is "no," then Model T (tokens) has quietly demoted influence to a threshold tracker — which is fine but should be conscious. The GDD currently uses influence for zone-slot gates and narrative gates; those stay intact. But once you hit 5 inf, influence is frozen and only tokens matter. That's a legible, on-theme outcome ("the relationship is what it is; now it's about favors owed"), but worth naming.

---

## Simplification pass: favors as cards, not tokens

You're right that we've been inflating. New screens, new token pools, per-faction menus, stacking rules, cap rules. Each addition was defensible; together they're a scope problem. Unifying favors as **cards in the deck** collapses almost all of it.

### The pitch

A favor is an OPP-shaped card with one extra line: a **SYNC effect**. Generated (not purchased), enters your deck, playable mid-cycle for its DISP/LOG like any OPP, OR held back and consumed at sync for its SYNC effect. One-shot: first use (any effect) removes it from the game.

Prior art: *Griftlands* grafts, *Signs of the Sojourner* conversation cards — card-based relationship mechanics where the card *is* the favor. Both feel clean because they don't demand a second UI to manage.

### What this collapses

- **Favor token pool (per-faction, ×3)** → gone. The card *is* the token.
- **Sync-screen favor menus (×3 factions)** → gone. Each faction's "menu" is just its set of favor cards.
- **"How many favors per sync?" rules (N5 cap)** → gone. You can only burn the cards you hold.
- **"Separate pool vs. shared pool" question (N2)** → gone. Influence pips stay untouched, cards do the spending.
- **New generation-rate math** → simplified. Generation = cards entering your deck, same mental model as market purchases.
- **Cognitive load of a new screen (N6)** → mostly gone. Sync gets a "burn which favors?" step; same pattern as dispatch.

### What each faction looks like (sketches)

One favor card per faction, minimum. More variants as design bandwidth allows. All one-shot, OH 1.

- **Corporate Favor — "Advance"**
  - DISP (Corporate zone): +3 Credits
  - LOG: +1 Corp inf
  - SYNC: absorb 3 OH at the cost of 2 Credits

- **Local Favor — "Covered shift"**
  - DISP (Locals zone): +2 Scrap, draw 1
  - LOG: +1 Local inf
  - SYNC: burn another card from your deck permanently

- **Explorer Favor — "Jury rig"**
  - DISP (Explorers zone): swap 1 market card, draw 1
  - LOG: +1 Explorer inf
  - SYNC: reduce one card's REQ by 1 permanently

Notice that each faction's SYNC line is *already* mechanically distinct (B3/C2 alignment preserved) — without needing a sync-screen menu.

### Generation, restated for cards

Same three sources as before, now delivering *cards* to your discard pile:

1. **Overflow** — inf above 5 shuffles a faction favor into discard.
2. **Dock job client** — completing a job shuffles the client-faction favor into discard.
3. **Under-budget sync** — hitting -3 / -6 / -9 grants 1 / 2 / 3 favor cards of choice.

### Open design questions specific to this approach

1. **Can SYNC-consume a card from any location, or only from hand?** Hand-only creates genuine draw-anxiety ("did I draw my Covered Shift this cycle?"). Any-location is generous but removes tension. **Middle ground:** SYNC consumes from hand + discard, but *not* from deck. Forces you to either draw or log the card during R5 cycles.
2. **OH of favor cards.** Non-zero OH preserves the Req=OH identity and makes hoarding a real cost. OH 1 feels right: tolerable to hold, painful to stockpile.
3. **Over-budget penalties as cards too?** Very natural extension — the "Credit" branch from the original proposal *becomes* a Debt card added to your deck. "Overwork" becomes an extra dock-job card. "Lower maintenance" becomes a Zone Closure card. Now **every sync consequence is expressed as a card entering your deck**, which is an incredibly clean unification. It also makes the deck a running ledger of every deal you've made.
4. **How do players learn about SYNC effects?** Card display needs a third effect slot. The existing card layout ([CLAUDE.md](CLAUDE.md) Card Layout, 168×240px) has DISP and LOG bands — a third band fits but tightens. Worth mocking before committing.

### How this reshapes the prior challenge points

- **N5 (trivializing sync) — resolved structurally.** Your sync options equal your held favors. No arbitrary caps.
- **N6 (cognitive load) — mostly resolved.** Sync reuses the card mental model. Only new concept: the SYNC effect line on applicable cards.
- **N7 (under-budget reward) — confirmed.** Under-budget grants favor cards. Already the cleanest answer and now has a natural home.
- **B1 (step granularity) — further softened.** Card effects deliver specific numeric absorbs (3 OH, 5 OH), giving players precise shaping tools without needing to tune step sizes.
- **B2 (0-REQ card breaks Req=OH) — resolved.** Favor cards have OH 1. The Req=OH identity survives intact.
- **C2 (pillar alignment) — strengthened.** Each faction's mechanical identity now lives on *printed cards*, which is the game's native idiom.
- **"Multiple resource tracking" complaint** — resolved. One abstraction (the card) now carries what previously required influence pips + favor tokens + menu state + ladder state.

### What this doesn't resolve

1. **The core ladder question (A1 / C1).** Whether the budget is fixed or growing, whether Credits still contribute, whether OH past +9 causes Strikes — all those remain open. Card-unification is orthogonal to the macro shape.
2. **Tutorial burden.** Still need to teach the SYNC effect concept, the "hold vs play" tension, and the budget ladder itself.
3. **Market competition.** Favor cards overlap with existing faction-flavored market cards (Corporate Liaison, etc.). We'll need to make sure the market still feels meaningful once favors exist — probably by pruning market cards whose role duplicates a favor, or making favors clearly "given, not purchased."

### New single question this forces

**Are over-budget penalties also cards?** (Question 3 above.) If yes, the whole sync system becomes "cards in → cards out, every 5 cycles." That's an extremely cohesive design. If no, we keep the stacking rules and forced-choice UI from the original proposal. This decision is upstream of everything else in the card-unification path.

### Revised one-line take

Cards-all-the-way-down **cuts the scope of this feature from "new sync subsystem with its own UI and resources" to "a new effect line on some cards plus a sync-screen step to burn them."** Probably a week of work instead of three. Almost all the N1-N8 risks dissolve. Remaining open questions are exclusively about the macro shape (fixed vs growing budget, Credits in or out, over-budget-as-cards or not) — not about implementation complexity.

---

## Questions I'd want answered before designing this further

1. **Does the budget grow?** Fixed / linear / step-on-narrative-beats? This single decision changes everything else.
2. **Is Credits still in the sync loop at all,** or does sync become a pure deck-shape mechanic with Credits used only for in-cycle slot costs?
3. **Stacking rules** when over-budget by 2 or 3 steps: pick one branch per step, or pick one and absorb all 3 penalties of that branch?
4. **Strike interaction** — does over-budget still risk a Strike (e.g., past +9)? Or does the new system fully replace the failure mode? If the latter, what now drives loss-condition #3 ("unpaid overhead, Corp pulled funding")?
5. **Theme intent** — is sync about *income anxiety* (Hardspace-grind tone) or *identity choice* (Disco-Elysium tone)? The current system leans grind; the proposal leans choice. The GDD ("Stillpoint", machines-vs-people) supports the choice direction, but you give up the bleed-through tension.

---

## My one-line take

The proposal is a **strict upgrade in player agency** and meshes well with *Stillpoint*'s thematic core, but it **trades away the financial bleed** that today's overhead model uses to keep R3-R6 tense. Worth doing **if** (a) you re-skin the three branches onto the faction pillars, (b) the budget grows enough that late-game still pinches, and (c) the under-budget reward is something other than a permanent free card.
