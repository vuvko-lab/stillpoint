# DS-4 STILLPOINT — Master Game Design Document
## Deck-Building Station Management Game

**Version:** 1.0 (consolidated from brainstorm iterations v1–v9)
**Genre:** Deck-building + Worker Placement (solo)
**Platform:** HTML5 browser (Gamedev.js Jam 2026)
**Theme:** MACHINES
**Target play time:** 30–45 minutes
**Influences:** Dune: Imperium (dual-activation cards, zone-restricted placement), Slay the Spire (upgrade system, event cards as deck pollution, aspirational power spikes), Dead in Vinland (relationship building through shared work), Recettear (shop management obligation), Triangle Agency (three-track emergent narrative)

---

## 1. PREMISE

**DS-4 STILLPOINT** — Dock & Supply Station 4, Stillpoint-class relay.

### Setting: Helene, Trojan Moon of Dione, Saturn System

DS-4 is built on **Helene**, a small irregular moon of Saturn (36 × 32 × 30 km) that occupies the L4 Lagrange point of Dione — locked 60° ahead of Dione in its orbit, gravitationally stable, tidally locked, orbiting Saturn every 2.7 Earth days at 377,400 km distance.

Helene's Saturn-facing hemisphere is covered in unexplained gullies and smooth flow features — dry cascades of powdery regolith with sharp color boundaries, a process that has erased most impact craters on that face. The anti-Saturn side is rough, heavily cratered, ancient. Nobody knows what drives the flows. The station was partly justified to study them.

**Reference imagery (NASA/JPL-Caltech/SSI, Cassini mission):**
- Saturn-facing hemisphere with gullies: https://images.nasa.gov/details/PIA12773
- Crescent view showing ridge and flows: https://images.nasa.gov/details/PIA12779

### The Stillpoint Program

The Stillpoint Program was a series of four Dock & Supply stations built to support the expanding Saturn exploration initiative — the successor to NASA's Dragonfly mission. As robotic missions to Titan and Enceladus scaled from single probes to fleets (surface crawlers, atmospheric samplers, methane-sea submarines), the program needed intermediate infrastructure: relay communications, fuel depots, parts storage, and repair facilities.

**The four stations:**
- **DS-1 STILLPOINT ROSETTA** — Titan orbit. Flagship. Primary comms relay and mission control for Titan surface operations. Well-funded, prestigious.
- **DS-2 STILLPOINT PTOLEMY** — Enceladus vicinity. Supports the ocean-world astrobiology program. Also well-funded — subsurface oceans are a funding magnet.
- **DS-3 STILLPOINT COPTIC** — Saturn-Titan L1 transit point. Main waypoint. Everything bound for Titan passes through. Busy, functional, essential.
- **DS-4 STILLPOINT** — Helene surface. The last built, the first being decommissioned. Forward supply cache and repair facility for probes in the Dione-Tethys corridor. Science outpost studying Helene's anomalous surface flows.

### Why Helene

Helene's L4 stability means no station-keeping fuel. Its tidal lock means predictable antenna pointing and reliable docking approaches. Ships transiting the Dione corridor pass nearby naturally — Helene isn't a destination, it's something you pass on the way to somewhere else. The water-ice surface provides raw material for fuel processing.

But it was always the marginal station. DS-3 handles transit. DS-1 handles Titan ops. DS-2 has its own funding stream. DS-4 was the "just in case" station — extra capacity for a program that turned out not to need it. Helix Transit Corp, the private contractor now managing the stations, is cutting costs. DS-4 is the obvious target: furthest from the action, smallest crew, lowest throughput.

### But the settlements happened

Over the years, a community grew around DS-4. Independent prospectors mining water ice on Helene's cratered anti-Saturn face. Researchers studying the moon's anomalous gullies. Families of workers who never left. Small habitats in nearby orbit. The Locals. They weren't part of the plan, but they're here now, and decommissioning the station means abandoning them.

### You

You are a recently promoted middle manager assigned to DS-4 to oversee its final operational period. The crew is small: Voss (Chief Mechanic) and Chen (Maintenance Lead) have been here longer than anyone at Corporate remembers. The station works, barely. Ships still dock, occasionally. Corporate still sends sync runs with supplies and quotas. The name STILLPOINT is stamped on the hull from when someone at Corporate had grander ambitions. Nobody remembers who chose it. Voss once joked it was named after someone's cat.

Corporate thinks this station is a machine. Inputs, outputs, efficiency metrics. Your crew are "human resources." You're a replaceable cog. But machines don't fix machines — people do. And maybe this cog is starting to wonder what it's turning for.

**The MACHINES theme surfaces at every level:**
- You repair machines for a living (Docks)
- The station IS a machine you maintain and upgrade (board upgrades, integrity)
- Corporate treats you AS a machine (quotas, metrics, replaceability)
- The three narrative paths are three responses to being a cog: optimize the machine (Greed), evolve beyond it (Innovation), break free of it (Altruism)
- The dual-activation system embodies the theme: dispatch placement = treating crew as machine components; log = the human side that doesn't fit on spreadsheets
- The name "Stillpoint" — the station is a still point in a turning system. Helene doesn't move relative to Dione. You don't move relative to Corporate. But stillness isn't the same as peace.

---

## 2. STRUCTURE

- **Cycle 0** = tutorial (scripted, Opening Image)
- **30 station cycles** (cycles 1–30, gameplay turns)
- **6 sync periods** × 5 cycles each (R1: cycles 1–5, R2: 6–10, etc.)
- **Beat sheet** (Save the Cat) mapped to 31 total cycles (0–30)

---

## 3. CARD SYSTEM

Two card types: **Crew** (permanent) and **Opportunities** (deck).

### CREW CARDS (Permanent)
- Always in your hand at the start of every cycle. No drawing, no randomness.
- You control roster composition through hiring/firing.
- Can be placed as DISPATCHS at zones (using their specialty) or LOGED for passive effects.
- Return to hand every cycle. Never enter the opportunity deck.

### OPPORTUNITY CARDS (Deck)
- Drawn each cycle to fill remaining hand space after crew.
- Represent situations, contracts, events, equipment, salvage leads — things that cross your desk today.
- Unpredictable by nature: random draw from your opportunity deck.
- Can be placed as dispatches at zones (if they have matching zone access) or logged for Req/bonuses.
- Discarded after use (placed or logged). Deck reshuffles when draw pile is empty.
- Some opportunities are **one-shot**: removed from game entirely after use (not recycled to discard).
- All opportunity cards have a **base** and **upgraded** side. Upgrading costs Req.

### HAND COMPOSITION
Hand size starts at 5. Crew fill first, opportunities fill the rest.

| Crew Count | Opportunities Drawn | Feel |
|------------|-------------------|------|
| 2 (start) | 3 | Balanced. Enough hands, enough variety. |
| 3 | 2 | Strong team, narrower opportunity window. |
| 4 | 1 | Big team, almost no flexibility. |
| 5+ | 0 + overflow | Must rotate crew. Some sit out each cycle. |

**The fundamental trade-off of hiring:** every crew member you add is one fewer opportunity you'll see each cycle. You're trading serendipity for reliability.

### DUAL ACTIVATION
Every card (crew or opportunity) has two modes:

**Dispatch activation:** Play the card at a board zone. The zone's job effect triggers, plus the card's dispatch bonus stacks on top. Costs 1 dispatch action.

**Log activation:** Card stays in hand until end of placement phase. All remaining cards flip. Log effects trigger (Req, resources, influence, relationships).

**The core tension:** Every card placed is Req you don't earn. Every card logged is a zone placement you don't get.

---

## 4. RESOURCES

### Persistent Resources (carry between cycles)

| Resource | Sources | Sinks | Feel |
|----------|---------|-------|------|
| **Scrap** | Open Market, Docks (strip), Locals, logs | Docks (repairs), Workshop (craft), zone costs | Abundant but always needed |
| **Parts** | Workshop (craft from Scrap), Market (buy), Corporate (requisition), Explorers | Docks (quality repairs), zone costs, upgrades, integrity maintenance | Daily tension. Always short. |
| **Tech** | Rare: Explorers, rare Dock clients, narrative rewards | Faction narrative milestones, premium Dock jobs, emergency liquidation | Strategic treasure. 0-3 across a game. |
| **Credits** | Docks (completed repairs), selling resources, zone rewards | Deck overhead (per sync), buying resources, zone costs, hiring crew | Bleeds through overhead. Revenue is lumpy, expenses are fixed. |

### Deck Overhead (Balance Sheet)

**Overhead = the sum of Req cost of every card in your collection** (crew + deck + discard + placed + logged this cycle). One number per card, dual purpose: what you paid to acquire it is what you pay to keep it. Every sync, pay your total overhead in Credits.

| Card Type | Req (= Overhead) | Notes |
|-----------|-----------------|-------|
| Starting opportunities (Volunteer, Automation, Dispatch) | 1 each | Cheap but not free. 6 starters = 6 overhead. |
| Crew (Voss, Chen) | 5 each | Salaries. 2 crew = 10 overhead. |
| Hired crew | 5+ each | Specialists cost more |
| Tier 1 market (Posted Bounty, Shift Swap, etc.) | 2–3 | Affordable growth |
| Tier 2 market (Signal Amplifier, FORK, etc.) | 4–6 | Powerful but expensive to maintain |
| One-shot opportunities | Their Req cost (but they leave the game after use) | Temporary overhead spike, then gone |
| Reserve (Supply Req.) | 2 | Modest recurring cost |

**Starting overhead:** 2 crew × 5 + 6 starters × 1 = **16$/sync**

This creates three interlocking tensions:

1. **Buying cards increases overhead permanently.** A 3-Req card costs 3 to buy AND adds 3 to every future sync bill. A 6-Req card is powerful but adds 6 to overhead forever.
2. **Deck thinning is financially rewarded.** Trashing a 1-Req starter saves 1$/sync for the rest of the game. Trashing a 3-Req card saves 3$/sync. The math makes thinning a real economic decision.
3. **Crew are the biggest overhead items.** Each crew member costs 5$/sync — more than any single market card. Hiring a third crew member adds 5 to overhead PLUS reduces opportunities drawn by 1.

**If you can't pay full overhead at sync:** pay what you can. Remaining deficit converts to -1 Corporate influence per 2 unpaid Credits. At 0 Corporate influence with unpaid debt: STRIKE.

**Total deck overhead** is always visible in the UI. Every hire, every market purchase increases it. Every card removed (fire crew, transfer, one-shot consumed) decreases it. This creates three interlocking tensions:

1. **Hiring crew:** A new crew member costs 3–5 maintenance per sync PLUS reduces opportunities drawn by 1. Double penalty for growth.
2. **Buying opportunities:** Every permanent card you buy increases your overhead. Cheap cards bloat your deck AND your costs. Expensive cards are powerful but drain your balance.
3. **Deck thinning is financially rewarded:** Removing a card saves you maintenance every future sync. Firing a 4-overhead crew member saves 4 Credits per period × remaining periods. The math makes thinning a real economic decision, not just optimization.

**If you can't pay full overhead at sync:** you pay what you can. Remaining deficit converts to -1 Corporate influence per 2 unpaid Credits (corporate sees you as financially mismanaged). At 0 Corporate influence with unpaid debt: STRIKE.

### Per-Cycle Resource (does not persist)

| Resource | Sources | Sinks | Feel |
|----------|---------|-------|------|
| **Req** (Requisition) | Log effects on opportunity cards | Acquire opportunities, upgrade cards, dock progress, faction advancement, board/station upgrades, flush market | The deck-building currency. Earned by NOT placing cards. |

### Faction Influence (3 tracks, 0–5 pips each)

| Faction | Earns From | Unlocks | Narrative Path |
|---------|-----------|---------|---------------|
| **Corporate** 🏛 | Corporate zone placements, Req spending, filing reports | Better sync, crew transfers, specialized corporate slots | GREED |
| **Locals** 👥 | Locals zone placements, Req spending, community aid | Volunteer crew, local knowledge, specialized local slots | ALTRUISM |
| **Explorers** 🔭 | Explorer zone placements, Req spending, research | Card draw, blueprints, specialized explorer slots | INNOVATION |

Placing at any faction zone gives +1 influence with that faction automatically.
Faction thresholds (2, 3, 4, 5) unlock specialized zone slots and narrative gates.

---

## 5. THE BOARD (7 Zones)

### Zone Overview

| Zone | Type | Icon | Access | Core Function |
|------|------|------|--------|--------------|
| **Open Market** | Common | 🏪 | Most cards | Public economy: buying, selling, odd jobs. Time and money. |
| **Connections** | Common | 🤝 | Most cards | Hidden economy: favors, contacts, insider knowledge. Who you know. |
| **Docks** | Dynamic | ⚓ | ALL cards (universal) | Repair jobs. Mandatory. Failure = STRIKE. |
| **Workshop** | Specialized | ⚒ | Crew only | Fabrication. Converting raw materials into refined ones. |
| **Corporate** | Faction | 🏛 | Restricted | Money, authority. +1 Corporate influence. |
| **Locals** | Faction | 👥 | Restricted | Community resources, hand cycling. +1 Local influence. |
| **Explorers** | Faction | 🔭 | Restricted | Market manipulation, card draw, research. +1 Explorer influence. |

**All slots require a dispatch to activate.** You place a card at the zone, then choose a slot and pay its cost to gain its reward. The dispatch action is implicit — it's not listed as a separate cost.

### OPEN MARKET 🏪 (Common)
*The public bazaar. Bulletin boards, posted rates, walk-in trade.*

| Slot | Cost | Reward |
|------|------|--------|
| Browse | Free | +1 Credit, +1 Part |
| Bargain Bin | 2 Credits | +3 Scrap, +1 Req |
| Premium Stock | 5 Credits | +1 Tech, draw 2 cards |

### CONNECTIONS 🤝 (Common)
*The hidden economy. Back channels, favors, people who know people.*

| Slot | Cost | Reward |
|------|------|--------|
| Ask Around | Free | +1 Scrap, +1 Req |
| Pull Strings | 2 Parts | Draw 1 card, +2 Credits |

### DOCKS ⚓ (Dynamic — Universal Access)
*Your job. The thing Corporate hired you to do.*

**Every card can go here — no zone icon needed.** The Docks is always available.

Each sync period, a **Job Card** appears with a repair target and deadline. The first job (cycle 1) is a Corporate Transport requiring 6 Progress by Sync 1 (cycle 5).

| Slot | Cost | Reward | Notes |
|------|------|--------|-------|
| Standard Repair | 1 Part | +1 Job Progress | Always available |
| Rush Job | 2 Scrap + 2 Parts | +2 Job Progress | Cycle 1 only (additional slot for first job) |

**Req can also push Dock progress:** 2 Req → +1 Progress (expensive, emergency only, during spending phase).

Jobs escalate across sync periods. Early jobs target 6 Progress; later jobs may require 8-10.

**Strikes:**
- Strike 1: Warning. -2 Corporate influence.
- Strike 2: Probation. -3 Corporate influence. Forced crew card (Inspector Hale).
- Strike 3: Fired. **Game over.**

### WORKSHOP ⚒ (Specialized — Crew Only)
*The station's fabrication bay. Only crew cards can be placed here.*

| Slot | Cost | Reward |
|------|------|--------|
| Fabricate | 1 Scrap | +1 Part |

### CORPORATE 🏛 (Faction — +1 Corporate Influence on placement)
*Helix Transit Corp. Your employer.*

| Slot | Cost | Reward | Gate |
|------|------|--------|------|
| File Report | Free | +2 Credits | — |
| Executive Contract | 2 Tech | +7 Credits, +1 Dispatch action this turn | Corp ≥ 5 |

### LOCALS 👥 (Faction — +1 Local Influence on placement)
*Helene Settlements. The people who weren't part of the plan.*

| Slot | Cost | Reward | Gate |
|------|------|--------|------|
| Community Aid | Free | +1 Scrap, discard 1 card → draw 1 card | — |
| Elder Council | 1 Part | +3 Scrap, +2 Req | Local ≥ 5 |

### EXPLORERS 🔭 (Faction — +1 Explorer Influence on placement)
*Scientists studying Helene's anomalous surface flows.*

| Slot | Cost | Reward | Gate |
|------|------|--------|------|
| Field Research | Free | Swap 1 card in the market row, draw 1 card | — |
| Deep Analysis | 3 Tech | Burn 1 card from hand, draw 2 cards | Exp ≥ 5 |

---

## 6. CYCLE FLOW

```
START OF CYCLE
├─ Crew cards placed in hand (permanent)
├─ Draw opportunity cards to fill remaining hand size
├─ Check: event card injected this cycle? (goes to hand)
├─ Check: Dock job status (progress / deadline)
│
DISPATCH PHASE (repeat up to [dispatch actions] times)
├─ Choose a card from hand
├─ Choose a zone (must match card's zone icon; Docks = universal)
├─ Choose a job slot at that zone (pay resource cost if any)
├─ Resolve: zone job effect + card's dispatch effect (stacked)
├─ Card leaves hand → placed pile
├─ (Can stop early to keep cards for log)
│
LOG PHASE
├─ All remaining hand cards flip simultaneously
├─ Resolve: Req gains, resource gains, influence gains
├─ Resolve: crew relationship shifts (crew logged together)
│
SPENDING PHASE
├─ Spend accumulated Req across competing paths:
│   • Acquire opportunity (2-6 Req) — buy from market row/reserve
│   • Upgrade opportunity card (2 Req) — flip to upgraded side
│   • Dock progress (2 Req per repair point) — push the job
│   • Faction advancement (3 Req per influence point) — any track
│   • Crew upgrade (8 Req) — aspirational, requires strong deck
│   • Board upgrade (12 Req) — aspirational, rare achievement
│   • Station upgrade (16 Req) — aspirational, dedicated cycle
│   • Flush market (1 Req) — remove 1 card from row
├─ Can spend on multiple paths if Req allows
├─ Unspent Req vanishes
│
END OF CYCLE
├─ Placed opportunity cards → discard pile (one-shots removed from game)
├─ Logged opportunity cards → discard pile (one-shots removed from game)
├─ Crew return to permanent hand
├─ Req resets to 0
├─ Dock job: client patience -1 (if applicable)
├─ Advance cycle counter
├─ If cycle 5/10/15/20/25/30 → SYNC PHASE
```

---

## 7. MARKET

### Market Row
- 4 face-up opportunity cards from the market deck
- **Refreshes ONLY at sync** (every 5 cycles)
- Bought cards leave empty slots (no refill until next sync)
- Selection shrinks as you buy. Buy early (best picks) or late (more Req saved).

### Reserve Opportunity (always available)
**"Supply Requisition"** — Cost: 2 Req
- Zone access: 🏪 🤝 ⚓
- Dispatch: +1 Part
- Log: +1 Credit
- Max 2 copies per sync period. Resets each sync.
- Strictly better than starters. The safe first buy.

### Flush
1 Req to remove 1 card from row. Does NOT refill. Pure removal of bad options.

### Market Deck Composition (30 cards)

Cheaper cards appear in pairs so you see them more often. Expensive cards are singletons — rare and impactful when they show up.

**Tier 1 — Req 2 (×2 each = 10 cards):**

| Card | Copies | Dispatch | Log | Zones |
|------|--------|----------|-----|-------|
| Posted Bounty | 2 | +1 Scrap | +1 Req | 🏪 ⚓ |
| Shift Swap | 2 | +1 Credit | +2 Req | 🤝 🏛 ⚓ |
| Local Supplier | 2 | +1 Part | +1 Local inf | 👥 🏪 ⚓ |
| Triage Protocol | 2 | Discard 1 → Draw 1 | +1 Req | 🏪 🤝 ⚓ |
| PING | 2 | Preview faction slot + 1 inf | +1 Req | 🤝 🏪 ⚓ |

**Tier 1 — Req 3 (×2 each = 10 cards):**

| Card | Copies | Dispatch | Log | Zones |
|------|--------|----------|-----|-------|
| Inventory Audit | 2 | Look 3, take 1 to hand | +1 Req | 🏪 🤝 🏛 👥 |
| Trade Negotiation | 2 | 2 Scrap↔4$ or 2$↔3 Scrap | +2 Req | 🏪 🏛 ⚓ |
| Sector Survey | 2 | +1 Part. Pay Part→draw 1 | +1 Explorer inf | 🔭 🤝 ⚓ |
| Elder's Trust | 2 | +2 Scrap, +1 Local inf | +1 Req (+1 if Local≥2) | 👥 🏪 |
| Scrap Dealer | 2 | Trash 1 card → +3 Credits | +1 Scrap | 🏪 ⚓ 👥 |

**Tier 2 — Req 4-6 (×1 each = 10 cards):**

| Card | Copies | Req | Dispatch | Log | Zones | Gate |
|------|--------|-----|----------|-----|-------|------|
| Signal Amplifier | 1 | 4 | Draw 2 opportunity cards | +2 Req | 🤝 🔭 | — |
| FORK | 1 | 4 | Play 1 card at 2 slots | +1 Req | 🤝 ⚓ | — |
| Corporate Liaison | 1 | 4 | +2 Credits, +1 Corp inf | +1 Req (+1$ if Corp≥2) | 🏛 🤝 | — |
| Emergency Req. | 1 | 5 | +2 Parts | +3 Req. Acquire: +1 Part | 🤝 🏪 ⚓ | — |
| Transit Contact | 1 | 5 | +1 inf any faction | +2 Req | 🏛 👥 🔭 | — |
| DECRYPT | 1 | 5 | See events, remove or take 1 | +2 Req, +1 Exp inf | 🔭 🤝 | Exp ≥ 2 |
| Anomalous Salvage | 1 | 5 | +1 Tech | +2 Req, +1 Exp inf | 🔭 | Exp ≥ 2 |
| SUDO | 1 | 5 | Bypass gates, -1 cost all | +2 Req. -1 Corp end cycle | 🏛 🤝 | — |
| MIRROR | 1 | 5 | Copy another card's dispatch | +2 Req | 🤝 ⚒ ⚓ | — |
| Overseer's Favor | 1 | 6 | All slots +1$ this cycle | +3 Req (-3 OH if Corp≥3) | 🏛 | Corp ≥ 2 |

**Total: 30 cards.** At each sync, shuffle and deal 4. With 20 cheap cards and 10 expensive ones, roughly 2-3 of your 4 market slots will be affordable Tier 1 cards, with 1-2 being powerful Tier 2 singletons.

**Overhead impact of buying:** Every card you buy adds its Req cost to your permanent overhead. Buying both copies of a 2-Req card adds 4 to overhead. Buying one 6-Req card adds 6 to overhead — more expensive than two cheap cards combined.

### Opportunity Types
- **Permanent:** Cycle through your deck forever (until trashed/removed)
- **One-shot:** Dispatch OR log resolves the effect, then card is removed from game (overhead decreases)

---

## 8. REQ SPENDING TIERS

### Regular (every cycle, affordable)

| Path | Cost | Effect |
|------|------|--------|
| Acquire opportunity | 2-6 Req | Buy from market row or reserve |
| Upgrade opportunity | 2 Req | Flip any non-crew card in collection to upgraded side |
| Dock progress | 2 Req / point | Administrative push toward repair job |
| Faction advancement | 3 Req / point | +1 influence on any faction track |
| Flush market | 1 Req | Remove 1 card from market row |

### Aspirational (rare, requires a powerful deck to generate enough Req in one cycle)

| Path | Cost | Effect | Available |
|------|------|--------|-----------|
| Crew upgrade | 8 Req | Improve crew dispatch OR log effect permanently | From R3 onward |
| Board job upgrade | 12 Req | Permanently improve one zone job slot | Anytime (if you can hit 12 Req) |
| Station upgrade | 16 Req | Hand size +1, dispatch actions +1, dock capacity +1, or market row +1 | Anytime (if you can hit 16 Req) |

**Alternative path to permanent upgrades:** Workshop "Build Module" (5 Parts + 3 Scrap + dispatch action) and faction milestones also grant board/station upgrades. Different playstyles reach the same upgrades through different means.

### Req Economy Targets

| Game Phase | Avg Req / Cycle | What You Can Afford |
|-----------|----------------|-------------------|
| R1 (cycles 1-5) | 2-3 | Upgrade 1 starter + occasional Tier 1 buy |
| R2-R3 (cycles 6-15) | 3-5 | Regular Tier 1-2 buys, faction pushes |
| R4-R5 (cycles 16-25) | 4-6 | Tier 2-3 buys, crew upgrades within reach |
| R6 (cycles 26-30) | 5-7 | Board/station upgrades achievable with focused cycles |

---

## 9. OPPORTUNITY CARD UPGRADES

Every opportunity card has a **base side** and an **upgraded side** (costs 2 Req to flip).

### Starting Opportunity Upgrades

| Card | Base Dispatch | Base Log | Upgraded Dispatch | Upgraded Log |
|------|-----------|-------------|---------------|----------------|
| Settlement Volunteer | — | +1 Local influence | +1 Scrap | +1 Local, +1 Req |
| Station Automation | — | +1 Req | +1 Part (⚒ only) | +2 Req |
| Routine Dispatch | — | +2 Req | +1 Credit | +2 Req, +1 Credit |

Upgraded starters become real cards. The first 2-Req upgrade is the earliest power-trip moment.

---

## 10. CREW

### Starting Crew (2 permanent cards)

**Voss — Chief Mechanic**
*"If it's broken, I can fix it. If it's not broken, I can improve it."*
- Zone access: ⚒ Workshop, 🏪 Open Market, 👥 Locals, ⚓ Docks
- Dispatch: +1 Part
- Log: +1 Scrap, +1 Credit

**Chen — Station Maintenance Lead**
*"I know where every wire goes. Even the ones that aren't on the schematics."*
- Zone access: ALL zones
- Dispatch: spend 2 Credits → draw 1 opportunity card
- Log: +1 Corporate influence, +1 Local influence

### Starting Zone Access Coverage

| Zone | Cards That Reach It |
|------|-------------------|
| ⚓ Docks | ALL (universal access) |
| 🏪 Open Market | Voss, Chen, Volunteer ×2, Automation ×2, Dispatch ×2 = **all 8** |
| 🤝 Connections | Chen, Automation ×2, Dispatch ×2 = **5** |
| ⚒ Workshop | Voss, Chen = **2** (crew only) |
| 👥 Locals | Voss, Chen, Volunteer ×2 = **4** |
| 🏛 Corporate | Chen, Dispatch ×2 = **3** |
| 🔭 Explorers | Chen only = **1** (the bottleneck) |

### Crew Upgrades (8 Req, available from R3)

| Crew | Base → Upgraded Dispatch | Base → Upgraded Log |
|------|---------------------|----------------------|
| Voss | +1 Part → +2 Part | +1 Scrap, +1 Credit → +2 Scrap, +1 Credit |
| Chen | 2$ → draw 1 → 1$ → draw 1 | +1 Corp, +1 Local → +1 Corp, +1 Local, +1 Req |

### Crew Management
- **Hire:** Buy from crew row at Trade Hub. Credits (one-time) + permanent wage. Permanently occupies a hand slot.
- **Fire:** Immediate removal. -2 Morale, -2 Corporate influence. May return as negative event.
- **Transfer out:** 1 dispatch action + minor Corporate influence cost. Clean departure.
- **Promote out:** Lose the card. +2 Corporate influence, +1 Morale. They become a faction contact with periodic benefits.
- **Let them go:** Triggered by low morale/relationships. Convince (costs resources), let them walk, or promise changes.
- **Dead weight:** Corporate sometimes forces crew on you (Inspector Hale at beat 10). Occupies hand slot, reduces opportunities drawn. Managing them IS the challenge.

---

## 11. STARTING OPPORTUNITY DECK (6 cards, 3×2)

| Card (×2) | Zone Access | Dispatch | Log |
|-----------|------------|-------|--------|
| **Settlement Volunteer** | 🏪 👥 ⚓ | — (access only) | +1 Local influence |
| **Station Automation** | 🏪 🤝 ⚓ | — (access only) | +1 Req |
| **Routine Dispatch** | 🏪 🤝 🏛 | — (access only) | +2 Req |

Starting opportunities are deliberately weak as dispatches — they're access tokens with no bonus. Their value is zone access + log effects. Upgrading them (2 Req) is the first meaningful decision.

---

## 12. EVENT SYSTEM

Events inject cards into your hand or deck. They are NOT purchased — they're forced situations. They leave your deck at end of sync period (or when resolved).

### Event Severity by Period

| Period | Forecast |
|--------|----------|
| R1 | Calm. 1-2 mild events across 5 cycles. |
| R2 | Light activity. 2-3 mild/moderate events. |
| R3 | Busy. 2-3 moderate events. |
| R4 | Disruptions. 3-4 moderate/severe events. |
| R5 | Crisis. 3-5 severe events. |
| R6 | Variable (path-dependent). |

Forecasts shown at sync: you know severity but not specific events.

### Example Events

**Mild (R1-R2):**
- **Transferred Intern:** Zones: ⚓ only. Dispatch: 0 bonus. Log: nothing. Pure hand bloat, but free body for Dock Patch Work.
- **Enthusiastic Hire:** Zones: 🏪🤝⚓. Dispatch: +1 to any zone. Log: +1 Req. A genuine gift.

**Moderate (R2-R4):**
- **Equipment Malfunction:** Zones: none (unplayable). Log: -1 Part. A curse. Spend it at Connections Requisition Exchange to convert pain into gain.
- **Corporate Auditor Observing:** Zones: 🏛 only. Dispatch: +2 Corporate influence. Log: -2 Credits. Place it or eat the cost.
- **Salvage Tip from a Regular:** Zones: ⚓🏪. Dispatch: +3 Scrap. Log: +1 Req. Nice bonus.

**Severe (R4-R5):**
- **System Cascade Failure:** Zones: none. Dispatch: unplayable. Log: -2 Integrity, -1 Scrap.
- **Sabotage:** Zones: none. Dispatch: unplayable. Log: -1 of each resource.
- **Corporate Freeze Order:** Zones: 🏛 only. Dispatch: spend 3 Credits or take 1 Strike. Log: nothing (just clogs hand).

---

## 13. DOCK JOBS

### Job Structure
One job card per sync period. Repair target, deadline (5 cycles), multiple work options.

### Job Escalation

| Period | Target | Resource Type | Reward | Feel |
|--------|--------|-------------|--------|------|
| R1 | 3 repair | Scrap only | 3 Credits, +1 Corp | Tutorial. Easy. |
| R2 | 5 repair | Scrap + Parts | 5 Credits, +1 Corp | Manageable. |
| R3 | 7 repair | Parts-heavy | 7 Credits, +1 Corp | Stretching. Fun and Games. |
| R4 | 8 repair | Mixed + deadline pressure | 6 Credits, +1 Corp | Squeeze. Bad Guys Close In. |
| R5 | 6 repair (reduced from crisis) | Whatever you have left | 4 Credits | Survival after All Is Lost. |
| R6 | 10 repair | Path-dependent special requirements | Narrative resolution | The final test. |

### Work Options (always available on every job)

| Option | Cost | Effect |
|--------|------|--------|
| **Patch Work** | Dispatch + 1 Scrap | +1 repair progress |
| **System Fix** (client-dependent) | 1 Part (no dispatch needed) | +2 repair progress |
| **Strip Components** | Dispatch (no resource) | +1 Scrap, 0 repair progress |
| **Salvage Core** (rare clients only) | Dispatch + 2 Credits | +1 Tech, destroy ship = instant STRIKE |

Req can also push dock: 2 Req → 1 repair (expensive emergency option).

### Client Ship Types (determine which extra options appear)

| Client | Available Options | Source |
|--------|-----------------|--------|
| Corporate freighter | Patch Work + System Fix | High Corp influence |
| Local settlement vessel | Patch Work + Strip | High Local influence |
| Explorer research ship | Patch Work + System Fix + Salvage Core | High Explorer influence |
| Drift Clan vessel | All options | Narrative events |
| Generic traffic | Patch Work only | Default / low influence |

Client quality driven by total faction influence:
clients per job = floor((Corp + Local + Explorer) / 3). More influence = more work options on the job.

---

## 14. RELATIONSHIP SYSTEM

When crew cards are logged together in the same cycle, their relationship shifts.

### Personality Tags
Each crew has 1-2 tags. Compatible tags drift +1, clashing tags drift -1.

| Tag | Compatible | Clashes |
|-----|-----------|---------|
| Methodical | Careful, Content | Reckless, Ambitious |
| Social | Social, Compassionate | Solitary, Cynical |
| Ambitious | Ambitious, Reckless | Content, Methodical |
| Careful | Methodical, Careful | Reckless, Ambitious |
| Compassionate | Social, Compassionate | Cynical, Ambitious |
| Reckless | Ambitious, Reckless | Methodical, Careful |
| Content | Content, Careful | Ambitious, Reckless |

### Relationship Effects (-3 to +3 scale)

| Level | Effect |
|-------|--------|
| +2 | Combo log bonus (enhanced log effects for both) |
| +3 | Unique narrative event + special ability unlock |
| -2 | Log penalty (morale loss, one card's log suppressed) |
| -3 | Conflict event (one threatens to leave or sabotages) |

### Shared Work Bonus
Two crew with relationship +1 or higher placed at the SAME zone as dispatches: +1 to the zone's output. Relationships built through logs pay off in placements.

---

## 15. NARRATIVE STRUCTURE (Save the Cat — 31 Cycles)

Cycle 0 is the tutorial. Cycles 1–30 are gameplay. 6 sync periods × 5 cycles.
Beat sheet mapped from the Save the Cat Beat Sheet Mapper at 31 pages.

### Beat Map

| Beat | Cycle | R.Day | Narrative |
|------|-------|-------|-----------|
| **1. Opening Image** | 0 | Tutorial | Arrive at DS-4 STILLPOINT. The station is dim, half the lights don't work, the docking bay smells like old coolant. Your predecessor left without a handover. Scripted tutorial cycle: learn placement, log, Req spending. No Dock job yet. |
| **2. Theme Stated** | 1 | R1.1 | First real cycle. Voss, between tasks: "Corporate thinks this station is a machine. Inputs, outputs, efficiency metrics. But machines don't fix machines — people do." The MACHINES theme is stated directly. |
| **3. Set-Up** | 1–3 | R1.1–1.3 | Ordinary life. Meet Voss and Chen. Learn the zones. First Dock job arrives. Scrap is tight. Credits barely cover the cycle. The station works, but nothing about it suggests a future. |
| **4. Catalyst** | 3 | R1.3 | Corporate memo arrives mid-cycle (event card): "Station DS-4 metrics are under quarterly review. Performance quotas have been assigned. Failure to meet targets may result in decommission." The clock starts. |
| **5. Debate** | 3–6 | R1.3–R2.1 | Do you play it safe (file reports, hit quotas, stay invisible) or start building something beyond your mandate? First sync brings choices. Faction zones are visible but gated. The market shows cards you can't yet afford. You see what's possible but aren't sure you should reach for it. |
| **6. Break Into 2** | 6 | R2.1 | Second sync. You commit. Based on which faction influence is highest (even if it's just 1–2 pips), the game recognizes your lean. New market cards appear for that faction. The station changes from survival to ambition. You've chosen a direction, even if you didn't realize you were choosing. |
| **7. B Story** | 6 | R2.1 | **Your ambition logs itself.** This is NOT a crew relationship beat — it's about what YOU want. Tied to your dominant faction: **Corporate dominant → MERCANTILE ambition** (you see the station's profit potential, you want the promotion). **Explorer dominant → SCIENTIFIC ambition** (the anomalous salvage is more than junk, you want to understand it). **Local dominant → ALTRUISTIC ambition** (the settlements need a champion, you want to be it). The B Story tracks your ambition progress alongside the main game — a narrative meter that fills through faction-specific actions. |
| **8. Fun and Games** | 6–15 | R2.1–R3.5 | The promise of the premise. 10 cycles of building your vision. New crew available. Deck growing. Combos appearing. Upgraded cards doing real work. The station feels alive. Revenue climbing. Faction influence deepening. The Dock jobs are manageable — you're not just surviving, you're thriving. Hand size increases. Third dispatch action unlocks. Peak power trip. Your ambition meter fills steadily. |
| **9. Midpoint** | 15 | R3.5 | **Management change.** False victory meets reality check. Your old manager sends a final message: "They're transferring me. Your new supervisor is from Efficiency Division." Simultaneously, your best cycle yet — highest Credits, best Dock job completed. Then the new quotas arrive: doubled. And Inspector Hale is announced as your new management contact. The power trip hits a wall. |
| **10. Bad Guys Close In** | 15–23 | R3.5–R5.3 | The squeeze. Hale arrives (forced crew card, cycle 16). Event cards get nastier. Dock jobs escalate. Your ambition and your obligations conflict: time spent on faction goals is time NOT spent on quotas. Crew tensions surface. The station's growth attracts attention — not all of it welcome. Internal and external pressure converges. The fun is over. |
| **11. All Is Lost** | 23 | R5.3 | The crisis hits. Depends on your dominant faction / ambition: **MERCANTILE:** Your off-books trading partners raid the station. They knew your vulnerabilities because you shared them. Resources halved. **SCIENTIFIC:** The anomalous tech you've been studying activates. It locks systems, drains power, behaves unpredictably. **ALTRUISTIC:** Corporate security arrives. They're clearing the settlements you've been supporting. Resist = insubordination. Comply = lose everything you built. Something precious is taken. A crew member may be lost. Station integrity drops. |
| **12. Dark Night of the Soul** | 23–24 | R5.3–R5.4 | Aftermath. Cycle 23 is the emptiest turn — fewer resources, fewer options, the board looks sparse. You're worse off than cycle 1. On cycle 24, during the log phase: your B-story ambition speaks. Not as defeat but as clarity. "Now I know what this station actually is. Now I know what I'm actually fighting for." A loyal customer — someone you helped early in the game — docks unexpectedly. |
| **13. Break Into 3** | 24 | R5.4 | **The faction gives you a gift.** Based on your dominant faction and ambition progress: **MERCANTILE:** A corporate contact leaks the raiders' return route. You get a powerful one-shot opportunity card: "Ambush Protocol." **SCIENTIFIC:** The anomaly sends a signal — not hostile, curious. You get: "Communication Array" — a card that lets you interact with it. **ALTRUISTIC:** A retired corporate lawyer (the loyal customer) logs a legal clause. You get: "Reassessment Filing" — a card that starts the process of buying the station. This isn't a menu choice — it's a reward for the path you've been building. The gift gives a concrete mechanical boost for the Finale. |
| **14. Finale** | 24–30 | R5.4–R6.5 | Execute. Every placement matters. The mission opportunity cards from Break Into 3 create specific goals at specific zones. Faction alliances built across the game pay off. Crew relationships determine who performs under pressure. The final sync (R6) is the last resource injection. Climax at cycle 28–29: the confrontation / negotiation / revelation. |
| **15. Final Image** | 30 | R6.5 | Mirror of Cycle 0. The same docking bay. But the lights work. Or they don't. **MERCANTILE win:** Your name on the station registry. A promotion letter on the console. Ships lining up to dock. **SCIENTIFIC win:** The anomaly hums peacefully. Researchers are unpacking. The station has a new designation. **ALTRUISTIC win:** Children playing in the cargo bay. A hand-painted sign: "DS-4 Free Port." **Failure:** The automated beacon warns ships to divert. Your last act was locking up. End cards for each crew member. |

### B Story: Ambition System

The B Story is your **personal ambition** — what you want from DS-4 beyond just not getting fired. It's tied to your dominant faction and tracked as a progress meter (0–5) separate from faction influence.

| Ambition | Faction | Earned Through | Milestone Rewards |
|----------|---------|---------------|-------------------|
| **Mercantile** | Corporate 🏛 | Profit-generating placements, high-value Dock jobs, trading | Better market prices, exclusive trade opportunities, corporate insider info |
| **Scientific** | Explorer 🔭 | Research placements, artifact analysis, prototype testing | Blueprint cards, permanent upgrades, tech discoveries |
| **Altruistic** | Local 👥 | Community aid, settlement projects, volunteer recruitment | Free crew (volunteers), local knowledge, community rally support |

Ambition progress gates the Break Into 3 gift. If your ambition meter is below 3 at cycle 24, the gift is weaker. Below 2, it's just information with no mechanical benefit. At 4+, the gift is powerful enough to swing the Finale.

**Ambition is NOT faction influence.** You can have high Local influence (from logs, Req spending) but low Altruistic ambition (because you haven't done settlement projects). Influence is breadth; ambition is depth.

### Three Narrative Paths (emerge from dominant faction + ambition)

| Path | Faction | Ambition | Crisis (beat 11) | Gift (beat 13) | Finale Goal |
|------|---------|----------|-----------------|----------------|-------------|
| **GREED** | Corporate 🏛 | Mercantile | Raiders attack | Ambush Protocol card | Trap raiders + earn promotion |
| **INNOVATION** | Explorer 🔭 | Scientific | Tech anomaly activates | Communication Array card | Partner with anomaly + propose integration |
| **ALTRUISM** | Local 👥 | Altruistic | Corporate eviction | Reassessment Filing card | Buy the station + community independence |

Path is determined by dominant faction influence at Break Into 2 (cycle 6).
Ambition strength determines Break Into 3 gift quality (cycle 24).
**Jam scope:** 1 path fully written, 2 stubbed.

---

## 16. SYNC PHASE (every 5 cycles, detail TBD)

At end of cycles 5, 10, 15, 20, 25, 30:

1. **Pay deck overhead** (total maintenance cost of all crew + opportunity cards in collection)
2. Station integrity check (spend Parts or degrade)
3. Receive baseline supplies + requested extras
4. Narrative event / mail / beat-sheet moment
5. Market row refresh (4 new opportunity cards)
6. Crew row refresh (new hire options)
7. New Dock job card
8. Event forecast for coming period
9. Faction presence update
10. Quota check (did you complete last job? Strike if not.)
11. Ambition progress check (narrative milestone if threshold reached)

**Overhead failure:** If Credits don't cover overhead, pay what you can. Deficit converts to Corporate influence loss (-1 per 2$ short). At 0 Corporate with unpaid debt: STRIKE.

**Design intent:** Chapter break. Pay bills, make strategic decisions, receive narrative. Exact supply amounts TBD through playtesting.

---

## 17. WIN / LOSS CONDITIONS

### Win (one of three, based on narrative path + ambition)
- **GREED:** Mercantile ambition ≥ 3 AND resolve raider crisis (use Ambush Protocol)
- **INNOVATION:** Scientific ambition ≥ 3 AND resolve anomaly crisis (use Communication Array)
- **ALTRUISM:** Altruistic ambition ≥ 3 AND resolve eviction crisis (use Reassessment Filing)

### Loss
- **3 Strikes:** Corporate fires you (failed Dock jobs or unpaid overhead at 0 Corp influence)
- **Integrity → 0:** Station catastrophic failure
- **Credits negative for 2 consecutive resupplies with unpaid overhead:** Corporate pulls funding
- **All crew morale depleted:** Mass resignation

---

## 18. PROGRESSION CURVE (Power Trip)

| Period | Cycles | Hand | Actions | Crew | Opp Drawn | Deck Size | Overhead $/sync | Feel |
|--------|--------|------|---------|------|-----------|-----------|----------------|------|
| Tutorial | 0 | 5 | 2 | 2 | 3 | 6 | 16 | Scripted. Learn the ropes. |
| R1 | 1-5 | 5 | 2 | 2 | 3 | 6-8 | 16-22 | Scrappy. Overhead vs income is tight. |
| R2 | 6-10 | 5→6 | 2→3 | 2-3 | 2-3 | 8-11 | 22-30 | Ambition emerges. First upgrades. |
| R3 | 11-15 | 6 | 3 | 3 | 3 | 11-14 | 28-38 | Hitting stride. Peak. Midpoint shift. |
| R4 | 16-20 | 6→7 | 3 | 3-4 | 3 | 12-16 | 34-48 | Powerful but squeezed. Overhead bites. |
| R5 | 21-25 | 7 | 3-4 | 3-4 | 3-4 | 13-17 | 36-50 | Crisis. Resources halved but bills don't shrink. |
| R6 | 26-30 | 7 | 4 | 3-4 | 3-4 | 12-15 | 30-44 | Full power. Finale. Thinned deck = lower overhead. |

---

## 19. UI LAYOUT

Full-screen layout. No scrolling. Four-column board with hand at bottom.

```
┌─────────────────────────────────────────────────────────────────────────┐
│ DS-4 STILLPOINT    Day 14/30 · R3/6 · DISPATCH · Actions 1/3        │
│                     4 Scrap  6 Parts  1 Tech  18$           Req 3      │
├──────────────┬──────────────┬──────────────┬────────────────────────────┤
│  FACTIONS    │  COMMON      │  DOCKS       │  RIGHT PANEL              │
│              │              │              │                            │
│ ┌──────────┐ │ ┌──────────┐ │ ⚓ DOCKS     │ ⚓ Dock Job               │
│ │●│🏛 CORP  │ │ │🏪 OPEN MKT│ │ Universal   │ Repair 2/5 · 3d left     │
│ │●│         │ │ │          │ │             │ ██████░░░░               │
│ │○│File Rpt │ │ │Scrap Run │ │ Patch Work  │                            │
│ │○│Free→+1$ │ │ │Free→+2☐ │ │ 1☐ → +1rep │ Overhead  12$/sync           │
│ │○│         │ │ │          │ │             │                            │
│ │ │Requisit.│ │ │Sort&Sell │ │ System Fix  │ Strikes ██░               │
│ │ │3$→+3◈  │ │ │2☐ → +3$ │ │ 1◈ → +2rep │                            │
│ └──────────┘ │ │          │ │             │ ─── MARKET ───             │
│              │ └──────────┘ │ Strip Parts │ ┌──────────────┐           │
│ ┌──────────┐ │              │ Free → +1☐  │ │Repair Manual │           │
│ │●│👥 LOCAL │ │ ┌──────────┐ │             │ │+1◈ · +1R+1$ │           │
│ │○│         │ │ │🤝 CONNECT│ │             │ │2 Req   1$/s │           │
│ │○│Comm.Aid │ │ │          │ │ ✓ Voss      │ ├──────────────┤           │
│ │○│1◈→+2☐  │ │ │Req Exch. │ │   Patch Work│ │Scrap Survey  │           │
│ │○│   +1$  │ │ │2$→+2◈   │ │             │ │+2☐ · +1☐    │           │
│ └──────────┘ │ │          │ │             │ │3 Req   2$/s │           │
│              │ └──────────┘ │             │ ├──────────────┤           │
│ ┌──────────┐ │              │             │ │Corp Memo     │           │
│ │○│🔭 EXPLR │ │              │             │ │+1$ · +1C+1R │           │
│ │○│         │ │              │             │ │2 Req   1$/s │           │
│ │○│Catalog  │ │              │             │ ├──────────────┤           │
│ │○│1☐→+1$  │ │              │             │ │Research Grant│           │
│ │○│  +1Exp │ │              │             │ │+1Exp · +2R  │           │
│ └──────────┘ │              │             │ │4 Req   3$/s │           │
│              │              │             │ ├┄┄┄┄┄┄┄┄┄┄┄┄┄┄┤           │
│              │              │             │ │Supply Req.   │           │
│              │              │             │ │+1◈ / +1$    │           │
│              │              │             │ │2 Req (0/2)   │           │
│              │              │             │ ├──────────────┤           │
│              │              │             │ SPEND Req:                 │
│              │              │             │ [⚓+1rep  2R]              │
│              │              │             │ [🏛+1Corp 3R]              │
│              │              │             │ [👥+1Loc  3R]              │
│              │              │             │ [🔭+1Exp  3R]              │
├──────────────┴──────────────┴──────────────┴────────────────────────────┤
│ LOGED: Chen → +1Corp +1Local · Dispatch → +2Req · Automation → +1Req│
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│     ┌────────┐  ┌────────┐  ┌────────┐  ┌────────┐  ┌────────┐        │
│     │★ CREW  │  │★ CREW  │  │  OPP   │  │  OPP   │  │  OPP   │        │
│     │ Voss   │  │ Chen   │  │Station │  │Routine │  │Settlem.│        │
│     │Mechanic│  │Maint.  │  │Automat.│  │Dispatch│  │Voluntr.│        │
│     │        │  │        │  │        │  │        │  │        │        │
│     │ DISPATCH  │  │ DISPATCH  │  │ DISPATCH  │  │ DISPATCH  │  │ DISPATCH  │        │
│     │+1 Part │  │Pay 2$: │  │  —     │  │  —     │  │  —     │        │
│     │        │  │Draw 1  │  │        │  │        │  │        │        │
│     │ LOG │  │ LOG │  │ LOG │  │ LOG │  │ LOG │        │
│     │+1☐+1$ │  │+1C +1L │  │ +1 Req │  │ +2 Req │  │+1 Loc  │        │
│     │  4$/s  │  │  3$/s  │  │        │  │        │  │        │        │
│     └────────┘  └────────┘  └────────┘  └────────┘  └────────┘        │
│                                                                         │
│     Click a card to select · ESC cancel       [ LOG (5) ]           │
│                                                                         │
├─────────────────────────────────────────────────────────────────────────┤
│ → Voss · DOCKS: Patch Work                                              │
│ ✦ Logged 3 → +4 Req                                                  │
│ ◆ 2R → +1 Repair                                                       │
└─────────────────────────────────────────────────────────────────────────┘
```

### Layout Zones (left to right)

| Column | Width | Contents |
|--------|-------|---------|
| **Factions** | ~220px fixed | 🏛 Corporate, 👥 Locals, 🔭 Explorers. Stacked vertically. Each has a vertical influence track (5 pips, bottom-to-top) on its left edge, like D:I faction tracks. Threshold at pip 2 marked with dashed ring. |
| **Common** | ~190px fixed | 🏪 Open Market, 🤝 Connections. Stacked vertically. No influence tracks. |
| **Docks** | flex (fills remaining) | ⚓ Docks. Universal access. Shows placed dispatches and available job slots. Dynamic based on current Dock job. |
| **Right Panel** | ~180px fixed | Dock Job progress bar + Overhead $/sync + Strikes + Market (vertical card list) + Req spending buttons. Scrollable if needed. |

### Key UI Elements

**Faction influence tracks:** Vertical column of 5 pips alongside each faction panel. Pips fill bottom-to-top (like D:I's faction tracks running up the left side of each faction's board area). Pip at position 2 has a dashed circle indicating the unlock threshold.

**Overhead indicator:** Shows total maintenance cost of all cards in collection. Displayed in amber when affordable, red when it exceeds current Credits. Positioned between Dock Job and Strikes in the right panel — always visible as a reminder of your financial obligations.

**Market cards:** Vertical list in right panel. Each shows name, dispatch/log summary, Req cost, AND overhead cost ($/sync). Overhead in red so the recurring cost is immediately visible before purchase.

**Card overhead on hand cards:** Each card in hand shows its $/s maintenance cost in the top-right corner (red text). Crew cards show higher numbers (3-4$/s). Starter opportunities show 0. Purchased cards show 1-3$/s. Player always sees the financial weight of every card.

**Arrow mechanic:** When a card is selected (clicked), it lifts ~40px from the hand. A dashed amber bezier curve draws from the card's top center to the current cursor position. Zone slots that the card can access highlight with amber borders. Inaccessible zones dim to 35% opacity. ESC or re-clicking the card deselects.

### Interaction Flow

1. **Click card** → card lifts, arrow appears, zones highlight/dim
2. **Move cursor to zone** → arrow follows, compatible slots glow
3. **Click slot** → dispatch placed, card leaves hand, resources update
4. **Or ESC** → deselect, card returns to hand
5. **Repeat** until out of dispatch actions or choose to log
6. **Click LOG** → remaining hand flips, Req tallied, market/spend activates
7. **Spend Req** → buy from market (right panel) or spend on dock/faction buttons
8. **Click END DAY** → cycle advances, cards discarded, overhead checked at sync

---

## 20. VISUAL DESIGN & TECH STACK

### Color Palette

Deep space dark theme. Surfaces are deep indigo-black, text is cool light blue, accents are warm amber for interactive elements and status colors for feedback.

**Base:**

| Token | Hex | Usage |
|-------|-----|-------|
| `--clr-dark-a0` | `#000000` | True black (overlays, shadows) |
| `--clr-light-a0` | `#ffffff` | True white (rare, high emphasis text only) |

**Primary (ice blue — interactive elements, highlights, selected states):**

| Token | Hex | Usage |
|-------|-----|-------|
| `--clr-primary-a0` | `#ade2ff` | Primary accent. Card borders on hover, selected card glow, active buttons, Req cost badges. |
| `--clr-primary-a10` | `#b7e5ff` | Lighter hover states |
| `--clr-primary-a20` | `#c0e8ff` | Focus rings, input outlines |
| `--clr-primary-a30` | `#caecff` | Subtle highlights, header text |
| `--clr-primary-a40` | `#d3efff` | Muted primary for disabled-but-visible elements |
| `--clr-primary-a50` | `#dcf2ff` | Lightest primary. Card text, readable body copy on dark surfaces. |

**Surface (deep indigo — backgrounds, panels, zones):**

| Token | Hex | Usage |
|-------|-----|-------|
| `--clr-surface-a0` | `#030230` | Deepest background. Main game bg, behind all panels. |
| `--clr-surface-a10` | `#1d1e44` | Zone panels, card backgrounds, sidebar bg. |
| `--clr-surface-a20` | `#373659` | Elevated surfaces: cards, market slots, slot hover states. |
| `--clr-surface-a30` | `#514f6f` | Borders, dividers between sections. |
| `--clr-surface-a40` | `#6c6a86` | Muted text, zone descriptions, secondary labels. |
| `--clr-surface-a50` | `#88869d` | Dimmed text, disabled elements, placeholder text. |

**Tonal Surface (blue-shifted indigo — faction panels, tinted sections):**

| Token | Hex | Usage |
|-------|-----|-------|
| `--clr-surface-tonal-a0` | `#111a42` | Faction zone backgrounds (tinted darker than common zones). |
| `--clr-surface-tonal-a10` | `#2b2f55` | Faction panel headers, card dispatch box bg. |
| `--clr-surface-tonal-a20` | `#434569` | Card log box bg, market card backgrounds. |
| `--clr-surface-tonal-a30` | `#5c5d7d` | Slot borders within faction panels. |
| `--clr-surface-tonal-a40` | `#767691` | Faction zone description text. |
| `--clr-surface-tonal-a50` | `#9090a6` | Faction label text when not active. |

**Semantic (status feedback):**

| Role | Base (a0) | Mid (a10) | Light (a20) | Usage |
|------|-----------|-----------|-------------|-------|
| **Success** | `#22946e` | `#47d5a6` | `#9ae8ce` | Job completed, positive feedback, Local faction accent |
| **Warning** | `#a87a2a` | `#d7ac61` | `#ecd7b2` | Overhead approaching limit, expiring deadlines, Corporate faction accent |
| **Danger** | `#9c2121` | `#d94a4a` | `#eb9e9e` | Strikes, overhead unpayable, job failure, negative events |
| **Info** | `#21498a` | `#4077d1` | `#92b2e5` | Tooltips, Explorer faction accent, information panels |

**Faction color mapping:**

| Faction | Primary color | Source tokens |
|---------|--------------|--------------|
| 🏛 Corporate | Warning amber | `--clr-warning-a10` (#d7ac61) for accent, `--clr-warning-a20` for text |
| 👥 Locals | Success green | `--clr-success-a10` (#47d5a6) for accent, `--clr-success-a20` for text |
| 🔭 Explorers | Info blue | `--clr-info-a10` (#4077d1) for accent, `--clr-info-a20` for text |

**UI element mapping (from screenshot reference):**

| Element | Background | Text | Border/Accent |
|---------|-----------|------|---------------|
| Game background | `surface-a0` | — | — |
| Sidebar / navigation | `surface-a10` | `primary-a50` | — |
| Zone panels | `surface-a10` | `primary-a50` (title), `surface-a40` (description) | `surface-a30` |
| Faction panels | `surface-tonal-a0` | Faction color a10 (title), `surface-tonal-a40` (desc) | Faction color a0 |
| Cards (in hand) | `surface-a20` | `primary-a50` (name), `surface-a40` (body) | `surface-a30`, faction color on hover |
| Selected card | `surface-a20` | `primary-a0` (name) | `primary-a0` glow |
| Market slots | `surface-a20` | `primary-a50` | `surface-a30`, `primary-a0` on affordable |
| Job slots | `surface-tonal-a10` | `primary-a50` (name), `surface-a40` (cost/reward) | `surface-tonal-a30` |
| Buttons (active) | `primary-a0` @ 15% opacity | `primary-a0` | `primary-a0` |
| Buttons (disabled) | transparent | `surface-a50` | `surface-a30` |
| Warning banner | `warning-a0` @ 10% opacity | `warning-a10` | `warning-a0` |
| Strike indicators | `danger-a0` fill when active, `surface-a0` when inactive | — | `danger-a10` |
| Influence pips (filled) | Faction color a0 | — | Faction color a10 |
| Influence pips (empty) | `surface-a0` | — | `surface-a30` |
| Overhead indicator | `warning-a10` when affordable, `danger-a10` when over budget | — | — |
| Req badge on cards | `primary-a0` | `surface-a0` (dark text on light badge) | `primary-a0` |

### Typography

**Primary font:** Google Poppins — clean, geometric, highly readable at small sizes. Used for all UI text.

**Accessibility font:** Open Dyslexic — available as a toggle in settings. For a narrative-heavy game with event text, dialogue, and card descriptions, dyslexia-friendly typography is essential.

| Role | Font | Weight | Size | Usage |
|------|------|--------|------|-------|
| Base body | Poppins | Regular (400) | 19px | Default. All UI text, card descriptions, zone labels. |
| Card names | Poppins | SemiBold (600) | 22px | Card title on hand cards and market cards. |
| Zone headers | Poppins | Bold (700) | 20px | Zone panel titles (🏛 CORPORATE, 🏪 OPEN MARKET). |
| Section headers | Poppins | Bold (700) | 16px | DISPATCH, LOG labels on cards. Overhead, Strikes headers. |
| Game title | Poppins | Bold (700) | 28px | DS-4 STILLPOINT header. |
| Small labels | Poppins | Medium (500) | 14px | Req cost badges, overhead $/sync, zone icon rows. |
| Narrative text | Poppins | Regular (400) | 19px | Event card text, dialogue, beat sheet moments. |

**Font settings (user-configurable):**
- Font family toggle: Poppins (default) / DM Sans / Open Dyslexic
- Font size slider: 14px – 24px (default 19px), scales all text proportionally
- Settings accessible from pause menu / gear icon

**Loading fonts:**
```
@import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&family=DM+Sans:wght@400;500;600;700&display=swap');
```
Open Dyslexic loaded conditionally when selected (to avoid unnecessary download).

### Tech Stack

| Layer | Technology | Notes |
|-------|-----------|-------|
| Framework | React + TypeScript (strict, no `any`) | Component-driven, type-safe |
| Build | Vite | Fast dev server, optimized production builds |
| Styling | Tailwind CSS | Utility-first. Custom theme tokens from palette above. No custom CSS unless necessary. |
| Components | shadcn/ui + Radix UI | Accessible primitives for buttons, dialogs, tooltips, dropdowns |
| Validation | Zod | Runtime schema validation for game state, save data, card definitions |
| State | Zustand | Lightweight global state. Game state, settings, UI state as separate stores. |
| Stories | Storybook | Every UI atom/molecule viewable in isolation |

**Architecture follows Atomic Design (CDD):**

1. **Atoms** — Button, Badge (Req cost, overhead), Icon, Pip (influence), ResourceCounter, CardFrame
2. **Molecules** — CardInHand (frame + dispatch/log boxes + zones), ZoneSlot (name + cost + reward), InfluenceTrack (5 pips + label), MarketCard (frame + cost + overhead)
3. **Organisms** — ZonePanel (header + influence track + slots), HandRow (cards + selection), RightPanel (job + overhead + strikes + market + spend), HeaderBar (title + cycle + resources)
4. **State (Zustand)** — `useGameStore` (cycle, resources, deck, factions, job), `useSettingsStore` (font, font size, volume), `useUIStore` (selected card, phase, animations)
5. **Hooks** — `useDispatch` (card placement logic), `useLog` (reveal + Req tally), `useSync` (overhead payment, market refresh), `useDockJob` (progress tracking, strike logic)
6. **Pages** — `GameBoard` (the single game view, composes all organisms)

**Card data as Zod schemas:**
```typescript
const CardSchema = z.object({
  id: z.string(),
  type: z.enum(["CREW", "OPP"]),
  name: z.string(),
  title: z.string().nullable(),
  zones: z.array(z.enum(["market","connect","corp","local","explore","shop","docks"])),
  overhead: z.number(),
  dispatch: z.string(),
  log: z.string(),
  logReq: z.number(),
  rc: z.number().nullable(),
  extra: z.string().optional(),
});
type Card = z.infer<typeof CardSchema>;
```

### CSS Custom Properties (paste into global styles)

```css
:root {
  /* Base */
  --clr-dark-a0: #000000;
  --clr-light-a0: #ffffff;

  /* Primary (ice blue) */
  --clr-primary-a0: #ade2ff;
  --clr-primary-a10: #b7e5ff;
  --clr-primary-a20: #c0e8ff;
  --clr-primary-a30: #caecff;
  --clr-primary-a40: #d3efff;
  --clr-primary-a50: #dcf2ff;

  /* Surface (deep indigo) */
  --clr-surface-a0: #030230;
  --clr-surface-a10: #1d1e44;
  --clr-surface-a20: #373659;
  --clr-surface-a30: #514f6f;
  --clr-surface-a40: #6c6a86;
  --clr-surface-a50: #88869d;

  /* Surface tonal (blue-shifted) */
  --clr-surface-tonal-a0: #111a42;
  --clr-surface-tonal-a10: #2b2f55;
  --clr-surface-tonal-a20: #434569;
  --clr-surface-tonal-a30: #5c5d7d;
  --clr-surface-tonal-a40: #767691;
  --clr-surface-tonal-a50: #9090a6;

  /* Semantic */
  --clr-success-a0: #22946e;
  --clr-success-a10: #47d5a6;
  --clr-success-a20: #9ae8ce;

  --clr-warning-a0: #a87a2a;
  --clr-warning-a10: #d7ac61;
  --clr-warning-a20: #ecd7b2;

  --clr-danger-a0: #9c2121;
  --clr-danger-a10: #d94a4a;
  --clr-danger-a20: #eb9e9e;

  --clr-info-a0: #21498a;
  --clr-info-a10: #4077d1;
  --clr-info-a20: #92b2e5;

  /* Typography */
  --font-primary: 'Poppins', sans-serif;
  --font-dyslexic: 'OpenDyslexic', sans-serif;
  --font-size-base: 19px;
}
```

---

## 21. SCOPE PLAN (13-Day Jam)

### What Ships
| Feature | Status |
|---------|--------|
| Core loop (placement + log + Req spending) | Full |
| Cycle 0 tutorial + 30-cycle campaign | Full |
| 7 board zones with job slots | Full |
| Dock job system with strikes | Full |
| Deck overhead system (balance sheet at sync) | Full |
| Market row + reserve + flush | Full |
| Opportunity upgrades (base → upgraded) | Full |
| Crew management (hire, fire, transfer, promote) | Full |
| Ambition system (B Story meter) | Full |
| Relationship system | Full |
| Event card injection | Full |
| Procedural NPC portraits | Full |
| Beat sheet (15 beats, 1 narrative path) | Full |
| Aspirational Req spending (8/12/16 tiers) | Full |
| Sound effects | SFX only, no music |
| 2 additional narrative paths | Stubbed |

### Build Schedule

**Days 1-3: Core engine**
- Card data (JSON), deck management, hand composition (crew + opportunity draw)
- Dispatch phase, log phase, Req accumulation
- Resource tracking, faction pips
- Spending phase (all 5 paths)

**Days 4-6: Board + economy**
- 7 zones with job slots (common, faction, specialized, dynamic)
- Dock job system (job cards, repair progress, strikes)
- Deck overhead calculation + sync payment with deficit penalties
- Market row (4 cards, refresh at sync, reserve, flush)
- Opportunity upgrades (base/upgraded sides)
- Workshop crafting, station maintenance

**Days 7-9: Narrative + content**
- Beat-triggered event system
- Event card injection (mild → severe across periods)
- Ambition system (B Story meter, 3 tracks, gates Break Into 3 gift)
- Crew management (hire/fire/transfer/promote)
- Relationship system (personality tags, drift, combos)
- Cycle 0 tutorial (scripted)
- All 15 beats for 1 narrative path
- Faction threshold unlocks

**Days 10-11: Balance + playtest**
- Write all card texts and flavor
- Spreadsheet-simulate 30 cycles
- Playtest full run minimum 2 times
- Tune: Req rates, job targets, upgrade costs, market prices

**Days 12-13: Polish + ship**
- Procedural portraits (DiceBear or Canvas compositor)
- Sound effects
- Tutorial (cycle 0 scripted with tooltips and restricted zones)
- Win/loss screens, crew end cards
- Title screen
- Build, test, submit to itch.io + GitHub

---

## 22. OPPORTUNITY CARD CATALOG

20 representative market cards spanning the Req 2–6 range. These are the
cards the player will encounter most often in the market row across the
campaign. Each card notes its D:I inspiration for design lineage.

Format: `NAME · Req cost · Overhead/sync`
`Zones: [zones] · Dispatch: [effect] · Log: [effect]`

### Tier 1 — Req 2–4 (early to mid-game)

---

**POSTED BOUNTY** · 2 Req · 0$/sync
Zones: 🏪 Open Market, ⚓ Docks
Dispatch: +1 Scrap
Log: +1 Req
*Inspired by: Arrakis Liaison. The safe first buy. Upgrade over Station Automation — same basic zones but now has a dispatch effect.*

---

**SHIFT SWAP** · 2 Req · 1$/sync
Zones: 🤝 Connections, 🏛 Corporate, ⚓ Docks
Dispatch: +1 Credit
Log: +2 Req
*Inspired by: Convincing Argument. Opens Corporate through a back channel — you're trading shifts with corporate staff, not filing official reports.*

---

**LOCAL SUPPLIER** · 2 Req · 0$/sync
Zones: 👥 Locals, 🏪 Open Market, ⚓ Docks
Dispatch: +1 Part
Log: +1 Local influence
*Inspired by: Stillsuit Manufacturer. A settlement artisan who refines components traditionally. Zero overhead because they're a friend, not an employee.*

---

**TRIAGE PROTOCOL** · 2 Req · 0$/sync
Zones: 🏪 Open Market, 🤝 Connections, ⚓ Docks
Dispatch: Discard 1 card from your hand → draw 1 from your deck
Log: +1 Req
*Inspired by: general hand-cycling mechanics. Your first-line defense against event pollution. Dodge a bad card this cycle, dig for something better.*

---

**PING** · 2 Req · 0$/sync
Zones: 🤝 Connections, 🏪 Open Market, ⚓ Docks
Dispatch: Preview next available specialized slot in a faction zone. +1 influence with that faction.
Log: +1 Req
*Inspired by: Mother's Teachings (scouting mechanic). Station language: check who's around. Machine language: test a connection. Low cost, high information value.*

---

**INVENTORY AUDIT** · 3 Req · 1$/sync
Zones: 🏪 Open Market, 🤝 Connections, 🏛 Corporate, 👥 Locals
Dispatch: Look at top 3 of your deck. Take 1 to hand, rest to bottom.
Log: +1 Req
*Inspired by: Reconnaissance. Wide zone access (4 zones) + deck selection. The audit is cover — the real value is knowing what's coming.*

---

**TRADE NEGOTIATION** · 3 Req · 1$/sync
Zones: 🏪 Open Market, 🏛 Corporate, ⚓ Docks
Dispatch: Choose: Sell 2 Scrap → 4 Credits OR Buy 2 Credits → 3 Scrap
Log: +2 Req
*Inspired by: Spice Trader. Bidirectional conversion — the direction is chosen at placement. You know the posted rates and how to work them.*

---

**SECTOR SURVEY** · 3 Req · 1$/sync
Zones: 🔭 Explorers, 🤝 Connections, ⚓ Docks
Dispatch: +1 Part. Optionally pay 1 Part → draw 1 opportunity.
Log: +1 Explorer influence
*Inspired by: Duncan Idaho. Opens the Explorer bottleneck zone. Optional pay-for-enhanced effect: base reward plus scaling investment.*

---

**ELDER'S TRUST** · 3 Req · 1$/sync
Zones: 👥 Locals, 🏪 Open Market
Dispatch: +2 Scrap, +1 Local influence
Log: +1 Req. If Local influence ≥ 2: +1 additional Req.
*Inspired by: Lisan al Gaib. Conditional reveal bonus rewards faction commitment. Mediocre alone, powerful with investment.*

---

**SCRAP DEALER** · 3 Req · 1$/sync
Zones: 🏪 Open Market, ⚓ Docks, 👥 Locals
Dispatch: Trash 1 opportunity from your hand → +3 Credits
Log: +1 Scrap
*Inspired by: Bounty Hunter. The primary deck-thinning tool. Every weak card becomes Credits AND a thinner deck. Funds its own overhead.*

---

### Tier 2 — Req 4–6 (mid to late-game)

---

**SIGNAL AMPLIFIER** · 4 Req · 2$/sync
Zones: 🤝 Connections, 🔭 Explorers
Dispatch: Draw 2 opportunity cards
Log: +2 Req
*Inspired by: Guild Envoy. Pure deck velocity engine. Expensive to maintain but seeing 2 extra cards per cycle transforms your options.*

---

**FORK** · 4 Req · 2$/sync
Zones: 🤝 Connections, ⚓ Docks
Dispatch: Choose 1 card in your hand. Play it at TWO different zone slots simultaneously (pay both costs, gain both rewards). Uses 1 action.
Log: +1 Req
*Inspired by: Dispatch an Envoy + Slay the Spire process-forking. The mid-game version of Stillpoint Protocol — double-slot from a different card, not from this one.*

---

**CORPORATE LIAISON** · 4 Req · 2$/sync
Zones: 🏛 Corporate, 🤝 Connections
Dispatch: +2 Credits, +1 Corporate influence
Log: +1 Req. If Corporate influence ≥ 2: +1 Credit.
*Inspired by: Throne Room Politics. The Emperor-path card. Conditional credit on log means at Corp ≥ 2 it generates enough to cover its own overhead.*

---

**EMERGENCY REQUISITION** · 5 Req · 2$/sync
Zones: 🤝 Connections, 🏪 Open Market, ⚓ Docks
Dispatch: +2 Parts
Log: +3 Req
Special: When acquired, immediately gain 1 Part.
*Inspired by: The Spice Must Flow. The Req powerhouse — +3 on log enables aspirational purchases. Acquire bonus makes the 5-Req price sting less.*

---

**TRANSIT AUTHORITY CONTACT** · 5 Req · 2$/sync
Zones: 🏛 Corporate, 👥 Locals, 🔭 Explorers
Dispatch: +1 influence with any faction of your choice
Log: +2 Req
*Inspired by: Shifting Allegiances (with penalty removed). The fixer who knows people in every faction. Reaches all three faction zones + flexible influence.*

---

**DECRYPT** · 5 Req · 2$/sync
Zones: 🔭 Explorers, 🤝 Connections
Dispatch: Look at all face-down event cards scheduled for this sync period. Choose 1: remove it from the game, or add it to your hand.
Log: +2 Req, +1 Explorer influence
Gate: Requires Explorer influence ≥ 2
*Inspired by: Missionaria Protectiva. Foreknowledge AND control. The ultimate anti-event card — preempt a Sabotage before it fires.*

---

**ANOMALOUS SALVAGE** · 5 Req · 3$/sync
Zones: 🔭 Explorers
Dispatch: +1 Tech
Log: +2 Req, +1 Explorer influence
Gate: Requires Explorer influence ≥ 2
*Inspired by: Deep Desert spice harvesting. The only market card that directly generates Tech. Gated behind Explorer credibility — they won't share anomalous finds with outsiders.*

---

**SUDO** · 5 Req · 2$/sync
Zones: 🏛 Corporate, 🤝 Connections
Dispatch: This cycle: ignore all gate requirements at zones. All zone costs reduced by 1 resource (min 0).
Log: +2 Req
Special: -1 Corporate influence at end of cycle (you exceeded your authority).
*Inspired by: no direct D:I analogue. Root access. Every gate opens, every cost drops — for one cycle, at a political price.*

---

**MIRROR** · 5 Req · 3$/sync
Zones: 🤝 Connections, ⚒ Workshop, ⚓ Docks
Dispatch: Copy the dispatch effect AND zone slot reward of any OTHER card you placed this cycle.
Log: +2 Req
*Inspired by: Mentat (action duplication). The combo enabler. Mirror a Fork. Mirror a Stillpoint Protocol. The most powerful turns require Mirror.*

---

**OVERSEER'S FAVOR** · 6 Req · 3$/sync
Zones: 🏛 Corporate
Dispatch: This cycle, all zone slots grant an additional +1 Credit.
Log: +3 Req. If Corporate ≥ 3: reduce your next sync overhead by 3.
Gate: Requires Corporate influence ≥ 2
*Inspired by: High Council Seat. Expensive, faction-gated, transformative. The dispatch effect is a force multiplier for every OTHER placement this cycle. The endgame Greed-path card.*

---

### Catalog Summary

| Tier | Cards | Req Range | Overhead | Typical Role |
|------|-------|-----------|----------|-------------|
| 1 | 10 cards | 2–4 Req | 0–1$/sync | Early economy, faction openers, basic deck control |
| 2 | 10 cards | 4–6 Req | 1–3$/sync | Engines, combo pieces, faction-gated power, game-changers |

**Gated cards** (require faction influence): DECRYPT (Explorer ≥ 2),
ANOMALOUS SALVAGE (Explorer ≥ 2), OVERSEER'S FAVOR (Corporate ≥ 2).
Gates force strategic commitment — you can't buy your way out of every problem with cash.

**Conditional log bonuses** (reward investment): ELDER'S TRUST, CORPORATE LIAISON, OVERSEER'S FAVOR.
Their base effects are modest; their bonus effects activate at faction influence thresholds.

**Deck control cards:** TRIAGE PROTOCOL, INVENTORY AUDIT, SCRAP DEALER, SIGNAL AMPLIFIER.
These don't generate resources directly — they make your OTHER cards work better
by managing hand composition and deck quality.

---

## 23. APPENDIX: OPEN DESIGN QUESTIONS

Items deferred to playtesting:

1. **Overhead tuning:** exact maintenance costs per card tier, starting overhead vs starting income balance
2. **Client flow formula:** exact relationship between faction influence and Dock job options
3. **Event card distribution:** exact number and timing per period
4. **Market deck composition:** exact 30-40 card opportunity list with costs, effects, and overhead
5. **Crew row:** available hires per period, costs, specialties, overhead
6. **Second/third narrative paths:** full writing needed post-jam
7. **Ambition meter thresholds:** exact progression rates and milestone rewards per path
8. **Board upgrade options:** exact list of what each zone slot upgrades into
9. **Balance:** Req generation curve, resource income/drain ratios, overhead pressure curve
10. **Tutorial (cycle 0):** exact scripted sequence, tooltip content, what's locked/unlocked
9. **Balance:** Req generation curve, resource income/drain ratios, difficulty tuning
10. **The hand-draw fiction:** why opportunities are random. Deferred — the mechanic works, the fiction can be found through playtesting and narrative iteration.

---

## 21. BOARD VIEWS

### Map View (Primary)
The board displays zone clusters positioned spatially over a darkened NASA Helene image (PIA12773, embedded as base64 JPEG). An indigo gradient overlay tints it to the game palette. A subtle dot grid (32px spacing, 4% opacity) adds structure.

**Zone positions (% of board area):**
| Zone | Position | Rationale |
|------|----------|-----------|
| 🔭 Explorers | top-left (10%, 6%) | Surface/science outpost |
| 🏛 Corporate | top-right (70%, 4%) | Command habitat |
| 👥 Locals | left (4%, 40%) | Community quarters |
| 🤝 Connections | center (36%, 36%) | Hub area |
| 🏪 Open Market | right (66%, 36%) | Trade sector |
| ⚒ Workshop | bottom-left (10%, 70%) | Industrial area |
| ⚓ Docks | bottom-center (40%, 70%) | Docking ring |

**Slot Nodes (D:I-style):** Fixed 140×40px rounded rectangles with left|right split:
- Left side: cost (orange bg for paid, empty for free) + red hexagon gate badge
- Right side: reward glyphs
- Hover popover shows full details with `DescribeGlyphs` (e.g., "Pay 1S [Scrap]; Get +1P [Parts]")

### List View (Fallback)
Three-column layout with full ZonePanel components. Toggle via Map|List switch on the board itself.

### Action Icons
| Code | Icon | Color | Meaning |
|------|------|-------|---------|
| `["D",N]` | ■ | Green | Draw N cards |
| `["X",N]` | ▼ | Red | Burn/remove N cards |
| `["W"]` | ♻ | Purple | Cycle (discard→draw) |
| `["A"]` | ★ | Green | +1 dispatch action |
| `["V",N]` | ▶ | Coral | +N dock progress |

### Gate Hexagon
Slots with influence requirements show a red SVG hexagon containing the required level number. Parsed from gate strings like "Corp ≥ 5" → hex shows "5".

---

## 22. ANNOTATION SYSTEM

All resource glyphs, action icons, and game keywords show **hover-only tooltips** (no visual decorations, no underlines). Tooltips appear after 350ms delay, are viewport-aware (flip below if near top edge, clamp horizontally).

**Resource tooltips:** Each colored letter (S, P, T, M) shows full name and description on hover.
**Action icon tooltips:** Each icon (■, ▼, ♻, ★, ▶) shows label and mechanic description.
**Gate hex tooltips:** Shows required faction and influence level.
**Slot popovers:** Use `DescribeGlyphs` with "Pay"/"Get" prefixes and bracketed resource names.
**`KeyTip` component:** Wraps game terms with colored text + hover description card (StS-style).

---

## 23. NARRATIVE SYSTEM

### Narrative Panel (Disco Elysium-style)
Right-side overlay, 420px wide, starts at top:36px (below header). Gradient fade from transparent → opaque. Features:
- Vertical accent line in speaker's color (gradient)
- Speaker label (uppercase, tracked)
- Title (large italic)
- Paragraphs (15px, 1.65 line-height)
- Numbered choice buttons at bottom

**When active:** Board dims (z:890), header stays visible (z:910), all game interactions blocked.

### Narrative Events
Each event has: `id`, `trigger(state)→bool`, `speaker`, `speakerColor`, `title`, `paras[]`, `choices[]`.
Choices may have `effect(state)→state` callbacks. Events fire once (tracked via `seenNarrRef` Set).

### Current Events
| ID | Trigger | Speaker |
|---|---|---|
| `tut_intro` | Cycle 0, tutorial phase | CHEN (green) |
| `tut_dispatch` | tutStep 1, dispatch, 0 used | CHEN (green) |
| `tut_voss_done` | tutStep 3, dispatch | VOSS (blue) |
| `tut_sync` | tutStep 4, cycle 1, dispatch | CHEN (green) |
| `sync1_pass` | Cycle 6, no strikes | CORPORATE (amber) |
| `sync1_fail` | Cycle 6, has strikes | CORPORATE (red) |

---

## 24. TUTORIAL SYSTEM (Hearthstone-style)

### Cycle 0: Preparation
Game starts at cycle 0, `phase:"tutorial"`, empty hand. Faction zones and Docks show 🔒 Locked slots with "Unavailable this cycle" popover.

### Tutorial Flow
| Step | Narrative | Spotlight | Player Action |
|------|-----------|-----------|---------------|
| 0 | Chen: Transfer Orders | — | Choose "Lead the way" |
| → | DRAW phase fires | Deal animation | — |
| 1 | Chen: Dispatch tutorial + Voss enters | — | Choose "Dispatch Voss" |
| 2 | — | Voss card + Workshop slot glow | Select Voss → click Workshop |
| 3 | Voss: Workshop Report | — | Choose "Got it" |
| 4 | Free play remainder of cycle 0 | — | LOG → SPEND → END |
| → | Cycle 1 starts, DRAW | — | — |
| 4→99 | Chen: Supply Sync | — | Choose "Time to prove ourselves" |
| 99 | Tutorial complete | — | Full game |

### Spotlight System (TutorialBanner)
When `tutHighlight` is set:
- **Dim overlay** (z:800) covers entire viewport
- **Target card** gets `tut-glow` pulsing CSS animation (z:820)
- **Target slot** gets `tut-glow` animation (z:810)
- **Instruction banner** (z:830) shows dynamic text with arrow indicator
- All non-target interactions blocked
- Text updates when target card is selected: "Select Voss" → "Click the Workshop slot"

### Z-Index Stack (during tutorial)
```
910  Header
830  Tutorial instruction banner
820  Highlighted card
815  Hand area / Zone cluster (raised)
810  Highlighted slot
800  Tutorial dim overlay
  1  Everything else
```

---

## 25. UI CONFIGURATION

### Config Panel
Hidden behind ⚙ Config button in header. Contains:
- Font selector (Poppins / DM Sans / Open Dyslexic)
- Size slider (16–22px)
- Restart Game button (red, resets all state including tutorial tracking)

### Deck Viewer
🃏 Deck button in header shows count of all owned cards. Click opens PileOverlay with full CardComp rendering of entire collection (crew + all opportunity cards across deck, hand, discard).

### Card Animations
- `dealIn`: Slide up + overshoot bounce, staggered 80ms per card
- `dispatchOut`: Pulse scale + fade upward (300ms)
- `logReveal`: Brightness flash + slide right (450ms)
- `tutPulse`: Box-shadow glow pulse (1.5s infinite loop)

### Pile System (Slay the Spire-style)
- Draw pile (left of hand): Card count + click to view
- Discard pile (right of hand): Card count + click to view
- Full deck (header): All owned cards
- All piles show full-size CardComp at 100% opacity

---

## 26. CARD LAYOUT (D:I-Inspired, Fixed Size)

**Dimensions:** 168 × 240px fixed. Peek mode hides bottom 80px.

```
┌──────────────────────────────┐
│  Name                    ◇OH │  ← 15px bold + 22px diamond
├────┬─────────────────────────┤
│ 🏪 │  ★ CREW  Chief Mechanic │  ← Zone strip starts here
│ 👥 ├─────────────────────────┤
│ ⚒  │  DISPATCH          58px │  ← tn2 background
│ ⚓ │  +1P                    │
│    ├─────────────────────────┤
│    │  LOG                58px │  ← tn0 background
│    │  +1S · ◇1              │
└────┴─────────────────────────┘
```

Zone strip icons use configurable zone colors. Dispatch/Log bars fixed at 58px (3 lines each).

---

## 27. COLOR PALETTE SYSTEM

### Derivation from Three Base Colors
The entire UI palette derives from three configurable colors using HSL math:

| Base | Controls | Default |
|------|----------|---------|
| Surface | bg, bg1, bg2, tonal surfaces (tn0-tn3), borders | `#030230` |
| Accent | pri, pri1-5, info shades, selection/glow states | `#ade2ff` |
| Text | muted, dim text levels | `#dcf2ff` |

`deriveColors(surface, accent, text)` generates 20+ CSS color values:
- Surface hue → bg (+0), bg1 (+7L), bg2 (+13L), borders (+20L, desaturated), tn0-tn3 (+3 to +22L)
- Accent hue → pri, pri1 (+5L), pri3 (+12L, desat), pri5 (+20L, desat), info shades
- Text hue → muted (55% of text L), dim (70% of text L)

Semantic colors (ok/warn/err = green/amber/red) remain fixed regardless of palette choice.

### Presets
| Name | Surface | Accent | Text | Feel |
|------|---------|--------|------|------|
| Default | `#030230` | `#ade2ff` | `#dcf2ff` | Deep indigo, ice blue |
| Amber | `#0a0f1a` | `#ff9f43` | `#f5e6d3` | Dark slate, warm orange |
| GitHub | `#0d1117` | `#58a6ff` | `#c9d1d9` | GitHub Dark |
| Violet | `#1a0a2e` | `#bf5af2` | `#e5d4f7` | Purple nebula |
| Terminal | `#0f1a0f` | `#4ade80` | `#d1fae5` | Green terminal |

---

## 28. CONFIGURATION PANEL

Centered modal (340px wide) with narrative-style accent lines on both edges. Uses the selected panel animation for its own entrance. Sections:

1. **Typography** — Font selector (Poppins/DM Sans/Open Dyslexic) + size slider (16-22px)
2. **Panel Animation** — Slide / Fade & Rise / Curtain toggle (previews on click)
3. **Color Palette** — Three color picker swatches + hex display + 5 preset buttons
4. **Danger Zone** — Restart Game (resets all state including tutorial + narrative tracking)

Closes via ✕ button, clicking backdrop, or ESC.

---

## 29. KNOWN ISSUES

1. Slot node contrast poor — orange/purple zones barely visible against Helene bg
2. Right panel hidden behind narrative panel — market/dock info inaccessible during narrative
3. Logged cards row too dense — badge wall hard to parse
4. Tutorial banner arrow points wrong direction after card selection
5. Helene bg too bright upper-right — competes with Corporate zone
6. Field Research/Deep Analysis/Community Aid draw effects not implemented (fx:s=>s)
7. Overhead may miscalculate on cycle 0 (21M seems high for starters)
8. Pull Strings tip text was removed during an edit
9. Market card UX — no preview of overhead impact before purchase

---

## 30. NEXT STEPS

### Immediate (Jam Priority)
1. Decompose prototype into proper React+TS project (see CLAUDE.md architecture)
2. Fix contrast issues on map view slot nodes
3. Implement missing card effects (Field Research, Deep Analysis, Community Aid)
4. Expand tutorial (LOG/SPEND/END phase guidance)
5. Add remaining 26 market deck cards from GDD Section 10

### Medium-Term
6. Crew hire system
7. Event card system (deck pollution / narrative triggers)
8. End-game narrative beats (final sync, station outcome)
9. Balance pass (resource curves, overhead scaling)
10. Sound design (ambient, card sounds, narrative chimes)

### Polish
11. Card art integration (when available)
12. Responsive layout / mobile support
13. Save/load system
14. Achievement / statistics tracking
15. Accessibility audit (screen reader, keyboard navigation)
