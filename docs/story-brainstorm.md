# DS-4 STILLPOINT — Story Brainstorm (Story Mode)

Narrative structure: Save the Cat, 15 beats across 31 cycles (0–30).
Three branching paths emerge from dominant faction at cycle 6, converge at crisis (cycle 23) → gift (cycle 24) → finale (30).
For jam scope: **one path fully written (ALTRUISM/Local), two stubbed**.

---

## What's Already Written (`story.lor`)

| Beat | Status | Notes |
|------|--------|-------|
| `tut_intro` | ✅ Written | Chen greets player at airlock, warm but businesslike |
| `tut_dispatch` | ✅ Written | Chen explains dispatch; Voss introduces himself |
| `tut_voss_done` | ✅ Written | Voss Workshop report; explains dispatch bonus |
| `tut_sync` | ✅ Written | First sync delivery; Chen explains audits, strikes |
| `sync1_pass` | ✅ Written | Corporate relay confirms; Voss dry comment |
| `sync1_fail` | ✅ Written | Strike notice; Chen's wordless reaction |

Everything from Beat 2 onward is **unwritten**.

---

## Characters

### Chen (maintenance lead, your guide)
- Worn jumpsuit, steady gaze, no-nonsense
- She's been here longer than anyone and knows exactly how bad it is
- Cautious optimist — she wants to believe in you but has been disappointed before
- Voice: dry, precise, occasionally warm in small gestures not in words
- She doesn't give speeches. She states facts and lets you draw conclusions.
- Possible arc: she's been the station's *actual* manager without the title. You arriving is a threat as much as a hope.

### Voss (chief mechanic)
- Stocky, grease-stained, blunt
- Loyal to the station, not to corporate
- Voice: short sentences, practical, dark humor under pressure
- He doesn't like inspectors, paperwork, or people who don't know how to use their hands
- Possible beat: his backstory is that he *chose* to stay when the previous manager left

### Corporate Relay (automated/distant)
- Cold, bureaucratic, slightly ominous in its politeness
- Uses "we" and "station DS-4" — never "you"
- The voice of consequences

### Inspector Hale (arrives cycle 16, Beat 10)
- Efficiency Division. Arrives as a forced crew card (occupies hand slot).
- Antagonist but not a villain — she genuinely believes in metrics
- She's the system made flesh
- Voice: precise, politely threatening, occasionally reveals she's also trapped in the machine
- Possible humanization: she's running on five cycles of missed sleep herself

### The Loyal Customer (cycle 23–24, Beat 12)
- Someone the player helped early in the game (faction-specific)
- **Altruism path**: A settlement family who you cleared space for in the cargo bay
- **Greed path**: A trader you gave a good deal to early on
- **Innovation path**: A researcher you shared field data with
- They dock unexpectedly during the Dark Night, becoming the seed of the finale

---

## Beat-by-Beat Brainstorm

### Beat 2 — Theme Stated (Cycle 1)

**GDD**: Voss states the theme directly: "Corporate thinks this station is a machine. Inputs, outputs, efficiency metrics. But machines don't fix machines — people do."

**Brainstorm**:
- Keep this beat SHORT. It should feel like an offhand comment, not a manifesto.
- Voss is fixing something mundane when he says it. The tone matters: he's not trying to be profound, he just... believes this.
- Trigger: first dispatch phase of cycle 1.
- Maybe Chen is nearby but doesn't respond — she's heard it before.

**Draft**:
> Voss, elbow-deep in a junction panel: "You know what Corporate calls us in their reports? 'Organic Processing Units.' That's what we are to them — machine components. Inputs and outputs."
> He pulls out a melted relay. "But machines don't fix themselves. Never met a relay that cared whether the station lived."
> He doesn't look up. Just tosses the relay into the scrap bin.

**Trigger**: `cycle === 1 && phase === "dispatch"`
**Beat ID**: `beat_theme_stated`

---

### Beat 3 — Set-Up (Cycles 1–3)

**GDD**: Ordinary life. Meet the zones. First Dock job. Scrap is tight.

**Brainstorm**:
- This is 3 cycles of small vignettes, not one scene
- Don't frontload — let beats 3a/3b/3c drip in at the right moments
- Beat 3a (Cycle 1 end / log phase): Chen gives you a quiet status report. The lights in corridor 4 are still out. The dock clamps need grease. There's a list.
- Beat 3b (Cycle 2): First dock job arrives. Voss is relieved — actual work is better than waiting.
- Beat 3c (Cycle 3 start): Someone from the Local settlement sends a supply request. Small thing. But it's the first time someone *outside* the station has asked you for help.

**Draft (3c)**:
> A text burst comes through the settlement channel — not Corporate, just people.
> "Station manager: Risha from Block 7. We're short on medical-grade parts for the filtration units. If you have surplus after your Dock job, anything helps. No pressure."
> Chen sets down her datapad. "Up to you. We don't have a mandate for that."

**Trigger**: `cycle === 3 && phase === "draw"` for 3c
**Possible player choice**: Commit to help / Note it but focus on the job / Ignore

---

### Beat 4 — Catalyst (Cycle 3)

**GDD**: Corporate memo arrives mid-cycle: performance quotas assigned, decommission threat.

**Brainstorm**:
- This is the moment the station goes from "failing quietly" to "failing on a deadline"
- The memo should be clinical, not dramatic — Corporate doesn't threaten, it *informs*
- The dread comes from what ISN'T said (what does decommission actually mean for the crew?)
- Chen's reaction is the emotional beat, not the memo itself
- Does she already know? Maybe she's seen this before at another station

**Draft (memo)**:
> CORPORATE RELAY: "Station DS-4 STILLPOINT: Quarterly performance review initiated. Metrics benchmarks attached. Sustained underperformance will trigger administrative restructuring. Standard protocol."
> The transmission ends. Standard protocol.
> Voss reads over your shoulder. "Administrative restructuring. They closed DS-2 Lampris three years ago. 'Administrative restructuring.'"
> Chen doesn't look up from her work. "They close stations the same way they open them. Without asking anyone who lives there."

**Trigger**: `cycle === 3 && phase === "spending"` (after they've had a moment to settle into the cycle)
**Beat ID**: `beat_catalyst`

---

### Beat 5 — Debate (Cycles 3–6)

**GDD**: Play it safe vs. build something? First sync brings choices.

**Brainstorm**:
- This isn't one scene — it's a simmering question expressed through 2-3 small moments
- Beat 5a: After the catalyst, Voss asks directly: "What's our play?"
- Beat 5b: Sync 1 (cycle 5) — after seeing the audit result, Chen asks what you're prioritizing. Not a menu, just a question that reveals your direction.
- The Debate beats should leave the player feeling the weight of the choice without naming it

**Draft (5a)**:
> Voss finds you in the operations bay.
> "So. Do we run lean — hit their numbers, stay off the radar — or do we actually try to *build* something here?"
> He waits. He's genuinely asking.
> choice
>   We focus on the quotas first.
>   We build. Figure out the quotas as we go.
>   I'm still deciding.

**Trigger**: `cycle === 4 && phase === "dispatch"`
**Note**: This choice doesn't gate anything mechanically — it's characterization for the player.

---

### Beat 6 — Break Into 2 (Cycle 6, Sync 2)

**GDD**: At second sync, dominant faction recognized. New market cards appear. Station shifts from survival to ambition.

**Brainstorm**:
- The game engine already tracks dominant faction — this beat just puts words to it
- Chen or Voss should notice the shift, not announce it
- The beat is quiet recognition, not a fanfare
- Three variants based on dominant faction (Corporate / Explorer / Local)
- The choice is revealed to the player through what Chen *observes* about how they've been working

**Draft (Local variant)**:
> Chen pulls up the cycle 6 summary. She's quiet for a moment.
> "You've been spending time with the settlement channels. The community requests — you've been answering them."
> She taps one entry. "Risha's filtration units. The volunteer shifts. You didn't have to."
> She sets down the datapad. "Just making note of what kind of station we're running."

**Beat IDs**: `beat_break2_corp`, `beat_break2_explore`, `beat_break2_local`
**Trigger**: `syncNumber === 2` (after sync 2 resolves)

---

### Beat 7 — B Story (Cycle 6)

**GDD**: Personal ambition surfaces. Tied to dominant faction.

**Brainstorm**:
- This should feel like a private moment, not a character telling you your motivation
- Could be triggered by a quiet log phase or early in the draw phase of cycle 7
- Local / Altruistic variant: You receive a drawing from a child in Block 7. Risha's kid.
- Corporate / Mercantile: A promotion posting shows up on the internal board — your station's metrics are being watched by someone *above* the relay
- Explorer / Scientific: The anomalous salvage from the docks emits a pattern you don't recognize. Not a malfunction.

**Draft (Local variant)**:
> A message in the settlement queue, no header:
> A photograph — or something close to it, printed on recycled thermal paper — of a child's drawing. The station, but with lights on. Everyone in it has a name label written by a kid's hand. Yours included.
> No text. Just the drawing.

**Trigger**: `cycle === 7 && phase === "draw"` (first draw phase after Break Into 2)
**Beat IDs**: `beat_bstory_corp`, `beat_bstory_explore`, `beat_bstory_local`

---

### Beat 8 — Fun and Games (Cycles 6–15)

**GDD**: 10 cycles of building. Deck growing, combos appearing, station feels alive.

**Brainstorm**:
- Resist the urge to over-narrate this section — it's the player's power trip, not a cutscene
- Small narrative *moments* rather than full beats:
  - Cycle 8: Voss hires an informal apprentice from the settlement (not a game mechanic, just mentioned in a short log message)
  - Cycle 10: Sync 2 pass — Corporate calls you "a model station" for the first time. Voss is suspicious.
  - Cycle 12: Your dominant faction sends a representative — not official, just someone who shows up
  - Cycle 14: Brief quiet moment. Chen asks if you remember what the station looked like when you arrived.

**Tone markers**: These should feel like *good days*. The player should feel proud.

---

### Beat 9 — Midpoint (Cycle 15)

**GDD**: False victory / reality check. Old manager's farewell. New supervisor: Inspector Hale. Quotas doubled.

**Brainstorm**:
- Structure: best cycle → old manager's message → new quota arrives → Hale announced
- The whiplash between the best moment and the gut punch defines the midpoint
- Old manager should feel distant, a little sad — not a mentor, just a human being moving on
- The quota doubling should feel physically unreal ("they can't mean this")

**Draft (old manager message)**:
> An outgoing burst: "DS-4, this is Station Chief Dorin, forwarding from DS-3 Coptic. I've been reassigned — congratulations are apparently in order for both of us. They tell me you've turned DS-4 around. Believed it was possible, even if I didn't. Good luck."
> Then the second transmission, before you can sit with that:
> CORPORATE RELAY: "Performance quotas revised. New benchmarks attached. Inspector Hale of Efficiency Division will serve as your administrative contact effective Cycle 16."

**Beat ID**: `beat_midpoint`
**Trigger**: `cycle === 15 && syncNumber === 3` (at the sync 3 screen or just after)

---

### Beat 10 — Bad Guys Close In (Cycles 15–23)

**GDD**: Hale arrives (forced crew card). Event cards nastier. Ambition vs. quotas conflict.

**Brainstorm**:
- Hale's arrival scene should be unsettling without being cartoonishly villainous
- She's efficient. She notices everything. She doesn't waste words.
- Small recurring beats: Hale's "check-ins" (short transmission beats, maybe every 2 cycles)
- A beat where Voss's discomfort boils over — he says something to Hale he shouldn't
- A beat where Chen quietly pulls you aside: "She's not wrong about the numbers. She's just wrong about what the numbers mean."

**Draft (Hale arrival)**:
> Inspector Hale docks alone. No entourage. She carries a single case and a datapad.
> "Station DS-4. I've reviewed your logs." She doesn't offer a hand. "You've been building. That's good. But the model you're building doesn't survive the next quota cycle."
> She looks around the operations bay. Taking inventory.
> "I'm here to help you understand what Corporate needs. I assume that's what you want."

**Beat ID**: `beat_hale_arrival`
**Trigger**: `cycle === 16 && phase === "draw"`

---

### Beat 11 — All Is Lost (Cycle 23)

**GDD**: Crisis. Three variants by dominant faction. Something precious is taken.

#### Local / Altruism variant — Corporate eviction
> Corporate security arrives without notice. They're clearing the settlement blocks. Legal basis: the cargo bay space was never formally allocated to residential use.
> Risha is on the channel. She's not panicking. That's worse.
> "Station manager. I know you didn't order this. I just wanted you to know — we trusted you. Whatever happens next."
> choice
>   Resist the clearance order. (Insubordination. Consequences will follow.)
>   Comply with the order. (The settlements clear. You lose everything you built there.)
>   Buy time. Delay the order. File a counterclaim. (Buys 1 cycle. Outcome still pending.)

**Note**: The "buy time" choice is the one that connects to Beat 13's gift.

#### Corporate / Greed variant — Raider attack
> The off-books trading partners you've been working with have detailed knowledge of your station's vulnerability windows.
> They knew because you told them, in the reports you filed to build trust.
> Resources halved. One station system offline. The dock clamps won't engage.

#### Explorer / Innovation variant — Anomaly activation
> The salvage in bay 3 activates. It's not malfunctioning — it's *doing something*.
> Systems lock. Power drains to the bay. Voss can't override it manually.
> Chen evacuates the ring. "Whatever it is, it's not hostile. It's just... not asking permission."

**Beat IDs**: `beat_crisis_local`, `beat_crisis_corp`, `beat_crisis_explore`
**Trigger**: `cycle === 23 && phase === "draw"` (opener of the cycle)

---

### Beat 12 — Dark Night of the Soul (Cycles 23–24)

**GDD**: Aftermath. Sparse board. Cycle 24 log phase: B-story clarity. Loyal customer docks unexpectedly.

**Brainstorm**:
- Cycle 23 should be quiet. Maybe no narrative event at all — just the board looking emptier than usual.
- The loyal customer's arrival is the emotional turn: not hope exactly, but *reason*
- Local variant: Risha docks with a handful of settlement families. They have nowhere to go. But they came *here*.

**Draft (Local variant, cycle 24 log)**:
> The docking alert sounds. No scheduled arrival.
> Risha's voice on the channel: "We didn't know where else to go. We know this isn't your problem anymore."
> A pause.
> "We brought what we could carry. If you need extra hands — Block 7 people know how to work."
> Chen leans in the doorway. "What do you want to do?"
> choice
>   Let them stay. All of them. Whatever that costs.
>   Find them temporary quarters. Keep it off the official logs.
>   We can't. Hale will find out.

**The choice here is the emotional core of the whole story.**

**Beat ID**: `beat_dark_night`

---

### Beat 13 — Break Into 3 (Cycle 24)

**GDD**: Faction gives a gift. A specific card or ability earned by ambition progress.

**Brainstorm**:
- The gift should feel *earned*, not given. The player should understand why they're getting it.
- Local variant: the retired corporate lawyer (the loyal customer's contact) files "Reassessment Filing" — a legal challenge that could allow the station to be classified as a community asset.
- The card is real (a special one-shot in the deck) — this is where narrative and mechanics fuse

**Draft (Local variant)**:
> Risha's contact — a retired corporate lawyer named Amara who used to work the DS belt — files something with the Corporate Registry.
> "It's not a guarantee," Chen explains, reading the filing. "'Reassessment Filing.' If we can prove the station is providing essential community services, Corporate can't decommission without a review process."
> "It buys us time. And maybe more than that."
> The card appears in your hand: **Reassessment Filing**. One use. Make it count.

**Beat IDs**: `beat_gift_local`, `beat_gift_corp`, `beat_gift_explore`
**Trigger**: `cycle === 24 && phase === "spending"` (after dark night resolves)

---

### Beat 14 — Finale (Cycles 24–30)

**GDD**: Execute. Every placement matters. Faction alliances pay off. Climax cycles 28–29.

**Brainstorm**:
- The finale is mostly *mechanical* — the narrative has done its work
- Sparse beats to mark progress: Hale reaction at cycle 27, faction response at cycle 28, confrontation at cycle 29
- Hale beat: She's filing her own counterclaim. But there's something in her transmission — she's tired, and maybe not entirely opposed to what you're doing.
- Climax (cycle 29): The outcome of the Reassessment Filing is announced — but it's not automatic. The player needs to have completed their Dock job AND paid their overhead AND used the gift card.

**Draft (Hale, cycle 27)**:
> Hale's transmission is late at night by station-time.
> "DS-4. I've read the Reassessment Filing. I'm countering it — that's my job. But I want you to know..." A pause that's longer than she intended. "I've been to four stations in the last two years. You're the only one I've seen where people wave at each other in the corridors."
> The transmission ends there.

**Beat ID**: `beat_hale_finale`

---

### Beat 15 — Final Image (Cycle 30)

**GDD**: Mirror of Cycle 0. Three endings per path.

#### ALTRUISM WIN — "DS-4 Free Port"
> The same airlock. But the lights work.
> The hand-painted sign went up yesterday: "DS-4 FREE PORT — Community Station." Someone used the exact same green paint as the emergency markings.
> Risha is already coordinating the next supply run. Voss is showing three settlement kids how the dock clamps work. Chen is standing at the viewport, watching a ship approach.
> She turns when she hears you.
> "Still dim in corridor 4," she says. And then, quietly: "But everything else works."
> [End card: Chen — still here. Voss — still here. Risha — Port Administrator, DS-4.]

#### ALTRUISM FAIL (strikes before cycle 30)
> The automated beacon is looping.
> "Attention inbound vessels: DS-4 STILLPOINT is not accepting traffic. Station is under administrative review. Divert to DS-3 Coptic."
> Your last act was locking up.
> [End card: Voss — transferred to DS-7. Chen — whereabouts unknown. Risha — resettled, location undisclosed.]

#### MERCANTILE WIN
> Your name is on the station registry now. A promotion letter on the console.
> Ships are actually lining up.
> Voss hasn't said anything. But he filed for a raise, which is the Voss equivalent of a standing ovation.

#### INNOVATION WIN
> The anomaly hums in bay 3. Researchers are unpacking equipment. The station has a new designation: DS-4 STILLPOINT / Research Annex, Class II.
> Chen is reading one of their field reports. She dog-ears a page.

**Beat IDs**: `beat_ending_local_win`, `beat_ending_local_fail`, `beat_ending_corp_win`, `beat_ending_explore_win`

---

## Beat Trigger Map

| Beat ID | Cycle | Phase Trigger | Condition |
|---------|-------|--------------|-----------|
| `beat_theme_stated` | 1 | dispatch | `cycle === 1` |
| `beat_setup_3c` | 3 | draw | `cycle === 3` |
| `beat_catalyst` | 3 | spending | `cycle === 3` |
| `beat_debate_voss` | 4 | dispatch | `cycle === 4` |
| `beat_break2_*` | 6 | — | `syncNumber === 2`, dominant faction |
| `beat_bstory_*` | 7 | draw | `cycle === 7`, dominant faction |
| `beat_midpoint` | 15 | — | `syncNumber === 3` |
| `beat_hale_arrival` | 16 | draw | `cycle === 16` |
| `beat_crisis_*` | 23 | draw | `cycle === 23`, dominant faction |
| `beat_dark_night` | 24 | log | `cycle === 24` |
| `beat_gift_*` | 24 | spending | `cycle === 24`, dominant faction |
| `beat_hale_finale` | 27 | draw | `cycle === 27` |
| `beat_ending_*` | 30 | — | `cycle === 30`, win/loss condition |

---

## Open Questions / Decisions Needed

1. **Where exactly is Hale's card injected into the deck?** Mechanically she's a forced crew card at cycle 16. Does she arrive as a narrative event first, then the card appears? Or does the card just appear and the narrative explains it?

2. **Ambition meter** — the GDD describes it as a progress meter (0–5) separate from faction influence. This doesn't exist in the current game state. Implement as a hidden counter that the narrative checks, or skip for jam scope?

3. **The B Story forks are 3 separate paths** but the GDD says jam scope = 1 full path + 2 stubbed. Which path gets full treatment? **Recommend: ALTRUISM (Local).** It has the richest emotional arc (the child's drawing → Risha → the free port ending), it doesn't require new mechanics (unlike Scientific's anomaly), and it's the most legible path for a short-play-session player.

4. **What does "stubbed" look like for greed/innovation?** Probably: Break Into 2 / B Story beats exist but condensed. Crisis is a short transmission. Gift card appears with minimal ceremony. Final image is 2-3 lines.

5. **Hale's arc**: Is she redeemable? The cycle 27 draft hints yes. Does she have a choice moment at the finale where the player can recruit her? Could be powerful and costs nothing mechanically.

6. **The Voss/Hale confrontation** (Beat 10) — what does Voss actually say? This is a character-defining moment. He probably says something about metrics vs. people that echoes the theme stated in Beat 2. That symmetry would be satisfying.

7. **Chen's personal arc** — the notes above suggest she was the *de facto* manager before you arrived. Is this ever stated explicitly? If so, when? A quiet beat in the Dark Night might be the right place.

---

## Voice Reference — Quick Notes

- **Chen**: Short declarative sentences. Never explains her feelings. Reveals character through *what she notices*.
- **Voss**: Rhetorical questions he already knows the answers to. Dark humor is armor.
- **Corporate Relay**: Always passive voice. "Quotas have been assigned." "Strike recorded." The relay is never sorry.
- **Hale**: Active voice, precise, no contractions. Until she's tired. Then contractions creep in.
- **Risha**: Warmer. Slightly formal — she's used to asking for things from people who can say no.

---

## Potential scenes or moments

On the opening scene a dialog between the player and Chen to create a "Voices of the Past" opportunity card with 0-REQ. default zones are: connectios, open market, docks. default DISP: 1 credit. default LOG: 2 REQ. The dialog is a 2-stage with questions about the past: where was a player stationed, and how well do they know corporation.
Potential answers for the past:

- A mechanic on a transport ship. Zones: +Workshop, DISP: +1 Scrap.
- Administrator for a Mars planetary branch. Zones +Corporate, DISP: +1 Corporate influence
- A research assistant on a nearby station. Zones +Explorers, DISP: Discard a card (player choose what to discard from hand) to draw a card.

Potential answers about corporation:

---

A scene where 
