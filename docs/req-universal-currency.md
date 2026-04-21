# REQ as Universal Currency — Mana Analog for Deck-Building

REQ is the **deck-building currency** of Stillpoint, analogous to mana in Magic: The Gathering or Hearthstone. It gates card acquisition, creates cost curves, and drives strategic depth through constrained deck-building decisions.

---

## The model: REQ as mana

In MTG and Hearthstone, mana is the central resource that gates spellcasting. A player's access to mana grows each turn, and the cost of spells is distributed across a curve (cheap early, expensive late). Deck-building revolves around optimizing the mana curve.

**Stillpoint parallels:**

- **REQ generation** = passive LOG income (1–3 Req per card logged, 3–5 cards per cycle = 3–15 Req/cycle depending on deck composition)
- **REQ consumption** = card acquisition from market (2–6 Req per card)
- **REQ curve** = the distribution of card costs in your deck (similar to Magic's mana curve)
- **Tension** = limited REQ per cycle forces choices: "Do I buy this expensive card now, or build a leaner deck?"

Zone slots and their rewards stay in a **separate economy** (Credits, Parts, Scrap, Tech, influence). Slots are pure reward-generators, not cost-takers.

---

## Current card cost structure (the mana curve baseline)

Cards in the market today have REQ costs of 2–6. This is the established cost distribution.

| Card Type | Req Cost | Role |
|---|---|---|
| Starting starters (Volunteer, Automation, Dispatch) | 1 | Free to include (given at game start) |
| Tier 1 market (Posted Bounty, Shift Swap, etc.) | 2–3 | Early-game acquisitions, budget deck |
| Tier 2 market (Signal Amplifier, FORK, high-value engines) | 4–6 | Mid/late-game power, expensive commitment |

Zone slots produce resources that *feed the secondary economy*. They don't themselves have REQ costs.

| Slot | Reward | Resource Type |
|---|---|---|
| Open Market Browse | +1 Credits, +1 Parts | Credits, Parts (not Req) |
| Connections Pull Strings | +2 Credits, draw 1 | Credits, card advantage |
| Docks Standard | +1 Job Progress | Progress toward win condition |
| Corporate Executive Contract | +7 Credits, +1 action | Credits, action economy |

**Key principle:** REQ flows one direction (LOG generation → card acquisition). Credits/Parts/Scrap/Tech flow in a separate loop (zone generation → zone consumption).

---

## REQ curve analysis (mana curve for Stillpoint)

[Per MTG/Hearthstone research](#sources), mana curves are central to deck-building: the distribution of spell costs determines deck archetype and playability.

**Stillpoint's REQ curve** works similarly. The costs of cards in your deck (2–6 Req) determine your acquisition strategy and deck-building depth.

### Current card cost distribution (Tier 1 vs Tier 2)

From the GDD market cards:

| Tier | Req Cost | Examples | Role |
|---|---|---|---|
| Tier 1 (cheap) | 2–3 | Posted Bounty, Shift Swap, Comm. Aid variants | Early acquisition, budget play |
| Tier 2 (expensive) | 4–6 | Signal Amplifier, FORK, Research Grant, Overseer's Favor | Mid/late power, expensive commitment |

This mirrors Magic/Hearthstone:

- **Cheap cards (2–3 Req)** = frequently available, less powerful, enable early builds
- **Expensive cards (4–6 Req)** = rare, powerful, only affordable mid-game after REQ accumulation

### REQ generation curve

Per the GDD's card effects:

| Game Period | Cards Logged/Cycle | Avg Req/Card | Total Gen/Cycle | Notes |
| --- | --- | --- | --- | --- |
| R1 (early) | 3–4 | 1 Req | 3–4 Req | Mostly 1-Req starters. Limited budget. |
| R2–R3 (mid) | 3–5 | 1.5 Req | 5–7.5 Req | Better cards entering play. More budget. |
| R4–R6 (late) | 4–6 | 2 Req | 8–12 Req | High-value cards. Loose REQ, can buy expensive. |

**Interpretation:** the deck *naturally ramps* in REQ generation (from 3–4 to 8–12 per cycle), enabling late-game expensive purchases. This matches Hearthstone's mana ramp — you can't afford 6-Req cards early, but by R4 they're affordable.

### Deck-building tension (the mana curve question)

A player faces the question: **What's my target REQ curve?**

Per [MTG guidance](#sources), archetypes have target average costs:

- **Aggressive** (3 Req avg): cheap cards only, buy early and often
- **Midrange** (3.5–4 Req avg): mix of cheap and mid, flexible
- **Control** (4.5+ Req avg): heavy on expensive cards, rely on late-game power

Stillpoint doesn't have "aggressive" and "control" as defined archetypes, but the REQ curve shapes what you can afford and when:

- **Low-curve deck** (avg 2.5 Req): buy many cheap cards early, bloat deck, lower OH growth
- **High-curve deck** (avg 4+ Req): buy fewer expensive cards, stay lean, but need to survive until they pay off
- **Midrange** (avg 3.5 Req): balance between early options and late power

The player's **faction alignment** naturally creates curve variety:

- **Corporate path** (GREED): many 2–3 cost econ cards = low curve, aggressive resource generation
- **Local path** (ALTRUISM): mix of helpers and synergies = midrange
- **Explorer path** (INNOVATION): expensive, powerful research cards = high curve, high risk/reward

---

## What this means for balance tuning

The REQ curve is **the primary lever for game feel**. Key questions:

1. **Is REQ generation sufficient to make all cards viable at their cost?**
   - Early game: can a player afford one 3-Req card per cycle? (Yes, at R1 they gen 3–4.)
   - Mid game: can they afford two 3-Req cards, or one 6-Req? (Yes, at R3 they gen 5–7.5.)
   - Late game: are expensive cards trivial to afford? (If gen hits 10+ and 6-Req cards aren't strong enough, cards are undercosted.)

2. **Is there pressure to build low-curve vs. high-curve decks?**
   - If 2-Req cards are overpowered, everyone plays low-curve (bad for variety).
   - If 5–6-Req cards are worthless, high-curve doesn't exist (bad for late-game fantasy).
   - The goal: enough variance in power per cost that multiple curves are viable.

3. **Does the curve reward sustained play (Req-gated long-game) or short-term power spikes?**
   - If Req accumulates but expires between syncs (spent immediately), the game is about "what can I buy NOW."
   - If Req carries over (banked between syncs), late-game players have huge budgets and trivialize expensive cards.
   - Current GDD is implicit: Req is spent during the SPEND phase (mid-cycle), so banked Req is normal. This creates late-game acceleration, which is fine.

---

## Open questions for curve tuning

1. **What should the average REQ cost be across all market cards?** Currently looks like ~3.5 across Tier 1 + Tier 2. Is that right?
2. **Should Tier 1 (2–3 Req) and Tier 2 (4–6 Req) be balanced in count?** Currently the GDD proposes 20 cheap, 10 expensive. Is 2:1 ratio correct?
3. **Do generation curves need to scale faster in R4+?** The "Squeeze" period has OH hitting 34–48 and REQ gen only 8–12. Is that tension intentional?
4. **Should card effects give variable Req on LOG, or fixed?** E.g., is a 2-Req card worth 2 on log, or should strong cards give 3? (Rewards or penalizes buying expensive cards.)

---

## Sources

- [How to Build a Mana Curve | Magic: The Gathering](https://magic.wizards.com/en/news/feature/how-build-mana-curve-2017-05-18)
- [Everything You Ever Needed to Know About Mana Curves in Magic - Draftsim](https://draftsim.com/mtg-mana-curve/)
- [Mana curve - Hearthstone Wiki](https://hearthstone.fandom.com/wiki/Mana_curve)
