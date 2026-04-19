# DS-4 STILLPOINT — Card Visual Design System

## 1. CARD LAYOUT (Full-Bleed Art)

The card is a **layered composition**: procedural SVG art fills the entire card as a background, with UI elements floating on top using gradients and glass effects.

### Dimensions
- Card: **200 × 280px** fixed
- Art inset: **5px** from all edges → art area **190 × 270px**
- Border: 2px solid, rounded 12px
- Peek mode (in hand): bottom 80px hidden, hover reveals

### Layer Stack
```
z:0  ART LAYER     position:absolute, inset:5px
z:1  CONTENT LAYER  position:relative, full card
```

### Content Layer Structure
```
┌──────────────────────────────────┐
│ ░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░ │  NAME BAR (gradient: bg f0→cc→88→00)
│ Name                        ◇OH │  16px bold, text-shadow double
├──────────────────────────────────┤
│ ░░░░░ type badge row ░░░░░░░░░░ │  BADGE ROW (gradient: bg 77→00)
│ 🏪 ★ CREW  Chief Mechanic       │  11px badge + 11px title (CREW only)
│ 👥   OPP                        │  OPP cards: no flavor text
│ ⚒   ╔════════════════════════╗  │
│ ⚓  ║   OPEN ART ZONE        ║  │  y: 65–185, art visible through
│     ║   (no UI overlay)       ║  │
│     ╚════════════════════════╝  │
│                                  │
├──────────────────────────────────┤  DISPATCH BAR (tn2 cc, inline)
│ DISP [⚙2 ▸] 🟢↑              │  11px label, 19px icons
├──────────────────────────────────┤  LOG BAR (tn0 dd, inline)
│ LOG  ◇2                         │  11px label, 19px icons
└──────────────────────────────────┘
```

**Card type display:**
- **CREW cards**: Show `★ CREW` badge followed by flavor text (e.g. "Chief Mechanic") on the same line
- **OPP cards**: Show `OPP` badge only, no flavor text — the card name is descriptive enough

### Readability System
| Element | Background | Text / Icon Size |
|---------|-----------|-----------------|
| Name bar | `linear-gradient(bg f0 → cc → 88 → transparent)` | 16px bold, `text-shadow: 0 1px 6px bg, 0 0 12px bg` |
| Badge row | `linear-gradient(bg 77 → transparent)` | 11px badge + 11px title (CREW only) |
| Zone strip | `linear-gradient(→right, bg 88, transparent)` | 20×20 zone icons, zc 44 bg, zc 77 border |
| Dispatch bar | `tn2 cc` + `backdrop-filter: blur(6px)` | 11px DISP label, **19px** icons |
| Dispatch cost | `#e8944a22` (orange tint) inside dispatch bar | 19px icons, SVG chevron arrow separator |
| Log bar | `tn0 dd` + `backdrop-filter: blur(6px)` | 11px LOG label, **19px** icons |

The dispatch bar uses a **cost|arrow|reward split** when the card has a cost:
- Cost section: orange-tinted background (`#e8944a22`), 19px resource/action glyphs
- Arrow: SVG chevron with gradient fade from cost bg to transparent  
- Reward section: standard background, 19px resource/action glyphs
- If no cost: just `DISP` label + reward glyphs

All glyphs use **icon-first notation**: `[icon][N]` where N only appears if >1. Colors are the icon's semantic color. No `+N` prefixes or white text.

---

## 2. PROCEDURAL CARD ART (Combined Approach)

Every card's art is generated procedurally from its data — no images, no artist. The combined approach merges turbulence noise textures with data-driven composition rules into a 7-layer SVG.

### Input Parameters
```typescript
interface CardArtInput {
  id: string;         // → seed for all visual decisions (deterministic)
  zones: string[];    // → gradient colors, clip shape, structural line type
  type: "CREW"|"OPP"; // → line style (solid vs dashed)
  oh: number;         // → element density (1=sparse, 5=dense)
  actions: string[];  // → focal shape selection
}
```

### Seed System
```
hashSeed("voss") → 1847293 → seededRand(1847293) → deterministic sequence
```
The seeded RNG controls: gradient angle, noise frequencies, line offsets, focal position, shape scatter. Card ID is the only input — same card always produces identical art.

### Art Layers (bottom to top)

#### Layer 1: Base Fill
`bg1` solid fill. Ensures the card is never transparent.

#### Layer 2: Zone Gradient (data-driven)
A `linearGradient` with one color stop per zone (up to 4). Direction seeded from card ID.

| Zone Count | Visual |
|-----------|--------|
| 1 | Monochrome zone tint |
| 2 | Two-color diagonal sweep |
| 3 | Three-stop sweep |
| 4+ | Four-stop sweep |

Each stop uses the zone's color at low opacity (0.08–0.17), creating a subtle wash that identifies faction affiliation without overwhelming.

#### Layer 3: Turbulence Noise
SVG `feTurbulence type="fractalNoise"` with `feColorMatrix` tinting the noise to the primary zone color. Rendered at 70% opacity over the gradient.

Parameters derived from seed:
- `baseFrequency`: two values (0.012–0.042, 0.006–0.046) for directional variation
- `numOctaves`: 2–4 (detail levels)
- `seed`: card hash mod 9999

The noise creates atmospheric depth — like sensor interference or station ambient light. Each card gets a unique texture from its seed.

#### Layer 4: Clipped Content
All content inside a zone-determined clip boundary:

**4a. Pattern Lines (data-driven density)**

Horizontal lines spanning full card width. Density controlled by OH cost.

| OH | Spacing | Density |
|----|---------|---------|
| 1 | 22px | Very sparse |
| 3 | 18px | Medium |
| 5 | 14px | Very dense |

**CREW cards**: solid lines (0.6px stroke) — permanence, reliability.
**OPP cards**: dashed lines (`3 5` dash array, 0.35px) — transience, opportunity.

**4b. Structural Lines (turbulence, zone-specific)**

Zone-based geometric patterns layered over pattern lines:

| Primary Zone | Structure | Visual |
|-------------|-----------|--------|
| Corporate, Market | Horizontal parallels | Bureaucratic order, ledger lines |
| Explorers | Radial burst from center | Discovery, outward expansion |
| Locals, Connections | Concentric circles | Community, gathering, waves |
| Workshop, Docks | Orthogonal grid | Engineering, technical drafting |

These render at low opacity (0.05–0.14) as background texture.

**4c. Focal Shape (data-driven, action-mapped)**

The primary visual element, positioned in the **open zone** (y: 75–165). Rendered at high visibility (opacity 0.2–0.4, stroke 2–2.5px):

| Action | Focal Shape | Opacity | Details |
|--------|------------|---------|---------|
| `gain_resource` | 4 expanding concentric rings | 0.35→0.11 | r: 18–64, stroke 2.5px |
| `draw` | 4 ascending rectangles (fanned) | 0.12→0.33 | 16×24px, rotated fan |
| `burn` | Red triangle with X cross inside | 0.4 | Filled at 6% + 2.5px stroke + cross lines |
| `cycle` | 3 circular arc segments at 120° | 0.35 | r=28, stroke 2.5px |
| `trade` | Crossing lines with center dot | 0.3 | ±35px lines, r=8 center |
| (none) | Scatter of 5 dots | 0.15–0.27 | r: 4–10, random positions |

#### Layer 5: Clip Shape Outline
Faint outline in zone color at 8% opacity defining the compositional boundary:

| Zone Type | Clip Shape | Rationale |
|-----------|-----------|-----------|
| Corporate, Market | Rounded rectangle | Order, structure |
| Locals, Connections | Circle | Community, inclusion |
| Explorers, Workshop, Docks | Pentagon | Technical, directional |

#### Layer 6: Scattered Geometry (turbulence)
3–6 semi-transparent geometric shapes (circles, rectangles, triangles) positioned by seeded RNG in the open zone. These are NOT clipped — they float over the clip boundary edges, creating visual interest in corners. Opacity: 0.05–0.17, stroke: 0.6–1.4px.

#### Layer 7: Indicators (data-driven)
- **OH dots**: Row of small circles along bottom edge. Count = OH value (max 7).
- **CREW corner brackets**: L-shaped marks at top-left and bottom-right corners (accent color, 18% opacity).

### Implementation
The full component is `Art_Combined` in `ds4-card-art-showcase.jsx`. It takes a card object and returns an SVG with all 7 layers. Approximately 120 lines of code. The component is pure — no state, no side effects, no external dependencies beyond the card data and color constants.

---

## 3. ICON SYSTEM

All game icons are inline SVG components. Each accepts `color` and `size` props, defaults to semantic color and `1em`. Recommended default render size: **19px**.

### 3.1 Design Principles

1. **Card-shaped for card actions** — Draw, Discard, and Burn all use the same card outline (`rect x="2.5" y="1.5" width="11" height="13" rx="1.5"`). The interior symbol differentiates them. Players learn "card shape = card operation" instantly.
2. **Directional** — up arrow = gain (draw), down arrow = lose (discard), X = destroy (burn).
3. **Filled for resources, stroked for actions** — Resource icons (Scrap, Parts) use filled SVG paths. Action icons use stroked outlines. This creates visual weight difference: resources feel tangible, actions feel gestural.
4. **Monochrome** — each icon uses a single color from the semantic palette. The color carries meaning.

### 3.2 Action Icons

All use 16×16 viewBox. The three card-operation icons share identical card outlines.

#### Draw (code: `D`) — Green card with upward arrow inside
Card gains. Arrow points up = "card coming to you."

```tsx
function IconDraw({color = "#47d5a6", size = "1em"}: {color?: string; size?: string}) {
  return (
    <svg viewBox="0 0 16 16" width={size} height={size}
      style={{display: "inline-block", verticalAlign: "middle"}}>
      <rect x="2.5" y="1.5" width="11" height="13" rx="1.5"
        fill="none" stroke={color} strokeWidth="1.4"/>
      <path d="M8 11 L8 5" stroke={color} strokeWidth="1.5" strokeLinecap="round"/>
      <path d="M5.5 7 L8 4 L10.5 7" fill="none" stroke={color}
        strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}
```

#### Discard (code: `Z`) — Red card with downward arrow inside
Temporary loss. Arrow points down = "card going to discard pile." Card can be reshuffled later.

```tsx
function IconDiscard({color = "#d94a4a", size = "1em"}: {color?: string; size?: string}) {
  return (
    <svg viewBox="0 0 16 16" width={size} height={size}
      style={{display: "inline-block", verticalAlign: "middle"}}>
      <rect x="2.5" y="1.5" width="11" height="13" rx="1.5"
        fill="none" stroke={color} strokeWidth="1.4"/>
      <path d="M8 5 L8 11" stroke={color} strokeWidth="1.5" strokeLinecap="round"/>
      <path d="M5.5 9 L8 12 L10.5 9" fill="none" stroke={color}
        strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}
```

#### Burn (code: `X`) — Red card with X through it
Permanent removal. X = universal "delete." Card is gone from deck forever.

```tsx
function IconBurn({color = "#d94a4a", size = "1em"}: {color?: string; size?: string}) {
  return (
    <svg viewBox="0 0 16 16" width={size} height={size}
      style={{display: "inline-block", verticalAlign: "middle"}}>
      <rect x="2.5" y="1.5" width="11" height="13" rx="1.5"
        fill="none" stroke={color} strokeWidth="1.4"/>
      <line x1="5" y1="5" x2="11" y2="11" stroke={color}
        strokeWidth="1.5" strokeLinecap="round"/>
      <line x1="11" y1="5" x2="5" y2="11" stroke={color}
        strokeWidth="1.5" strokeLinecap="round"/>
    </svg>
  );
}
```

#### Cycle (code: `W`) — Two overlapping cards with rotation arrow
Discard one, draw one. Two cards = swap. Arrow = circular exchange.

```tsx
function IconCycle({color = "#a86dd9", size = "1em"}: {color?: string; size?: string}) {
  return (
    <svg viewBox="0 0 16 16" width={size} height={size}
      style={{display: "inline-block", verticalAlign: "middle"}}>
      <rect x="1" y="1.5" width="7" height="9.5" rx="1"
        fill="none" stroke={color} strokeWidth="1.2"/>
      <rect x="5" y="5.5" width="7" height="9.5" rx="1"
        fill="none" stroke={color} strokeWidth="1.2"/>
      <path d="M10.5 3.5 A3 3 0 1 1 14 7" fill="none"
        stroke={color} strokeWidth="1.2" strokeLinecap="round"/>
      <path d="M13 6 L14.5 7.5 L14 5" fill="none"
        stroke={color} strokeWidth="1" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}
```

#### +Action (code: `A`) — Lightning bolt in circle
Extra dispatch action. Lightning = energy/power. Circle = contained token.

```tsx
function IconAction({color = "#47d5a6", size = "1em"}: {color?: string; size?: string}) {
  return (
    <svg viewBox="0 0 16 16" width={size} height={size}
      style={{display: "inline-block", verticalAlign: "middle"}}>
      <circle cx="8" cy="8" r="6.5" fill="none" stroke={color} strokeWidth="1.3"/>
      <path d="M9.5 3 L6.5 8.5 H9.5 L7 13" fill="none" stroke={color}
        strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}
```

#### Progress (code: `V`) — Double chevron
Dock job advancement. Double forward arrows = cumulative progress.

```tsx
function IconProgress({color = "#d45b5b", size = "1em"}: {color?: string; size?: string}) {
  return (
    <svg viewBox="0 0 16 16" width={size} height={size}
      style={{display: "inline-block", verticalAlign: "middle"}}>
      <path d="M3 3 L9 8 L3 13" fill="none" stroke={color}
        strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M8 3 L14 8 L8 13" fill="none" stroke={color}
        strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}
```

### 3.3 Resource Icons

#### Scrap (code: `S`) — Bouncing Spring
Source: `bouncing-spring.svg` from game-icons.net (CC BY 3.0, by Lorc).
A coiled spring — reads as salvaged mechanical junk. 512×512 viewBox, filled path. Scales well because the repeating coil pattern is self-similar.

```tsx
function IconScrap({color = "#47d5a6", size = "1em"}: {color?: string; size?: string}) {
  return (
    <svg viewBox="0 0 512 512" width={size} height={size}
      style={{display: "inline-block", verticalAlign: "middle"}}>
      <path d="M256 23.07c-58.1 0-110.7 6.28-149.4 16.71..." fill={color}/>
      {/* Full path in icon-scrap.svg */}
    </svg>
  );
}
```
Color: `ok1` (#47d5a6) — green, always fixed.

#### Parts (code: `P`) — Pokecog
Source: `pokecog.svg` from game-icons.net (CC BY 3.0, by Delapouite).
A gear/cog with inner bearing detail. More distinctive than a simple gear. 512×512 viewBox, filled path.

```tsx
function IconParts({color = "#4077d1", size = "1em"}: {color?: string; size?: string}) {
  return (
    <svg viewBox="0 0 512 512" width={size} height={size}
      style={{display: "inline-block", verticalAlign: "middle"}}>
      <path d="m235.045 25.752-41.775 8.215..." fill={color}/>
      {/* Full path in icon-parts.svg */}
    </svg>
  );
}
```
Color: `info1` (#4077d1) — blue, always fixed.

#### Tech (code: `T`) — Circuit Chip
Custom icon. Square with center dot (die) and 4 connector pins. 16×16 viewBox, stroked.

```tsx
function IconTech({color = "#ade2ff", size = "1em"}: {color?: string; size?: string}) {
  return (
    <svg viewBox="0 0 16 16" width={size} height={size}
      style={{display: "inline-block", verticalAlign: "middle"}}>
      <rect x="4" y="4" width="8" height="8" rx="1.5"
        fill="none" stroke={color} strokeWidth="1.3"/>
      <circle cx="8" cy="8" r="1.5" fill={color}/>
      <line x1="8" y1="1" x2="8" y2="4" stroke={color} strokeWidth="1.2" strokeLinecap="round"/>
      <line x1="8" y1="12" x2="8" y2="15" stroke={color} strokeWidth="1.2" strokeLinecap="round"/>
      <line x1="1" y1="8" x2="4" y2="8" stroke={color} strokeWidth="1.2" strokeLinecap="round"/>
      <line x1="12" y1="8" x2="15" y2="8" stroke={color} strokeWidth="1.2" strokeLinecap="round"/>
    </svg>
  );
}
```
Color: `pri` (#ade2ff) — accent, tracks palette.

#### Money (code: `M`) — Coin with S-curve
Custom icon. Circle with vertical bar and S-shaped currency symbol. 16×16 viewBox, stroked.

```tsx
function IconMoney({color = "#d7ac61", size = "1em"}: {color?: string; size?: string}) {
  return (
    <svg viewBox="0 0 16 16" width={size} height={size}
      style={{display: "inline-block", verticalAlign: "middle"}}>
      <circle cx="8" cy="8" r="6.5" fill="none" stroke={color} strokeWidth="1.3"/>
      <line x1="8" y1="3.5" x2="8" y2="12.5"
        stroke={color} strokeWidth="1.2" strokeLinecap="round"/>
      <path d="M5.5 6.5 Q5.5 5 8 5 Q10.5 5 10.5 6.5 Q10.5 8 8 8 Q5.5 8 5.5 9.5 Q5.5 11 8 11 Q10.5 11 10.5 9.5"
        fill="none" stroke={color} strokeWidth="1.1" strokeLinecap="round"/>
    </svg>
  );
}
```
Color: `warn1` (#d7ac61) — amber, always fixed.

#### Requisition (code: `R`) — Diamond
Custom icon. Rotated square. 16×16 viewBox, stroked.

```tsx
function IconReq({color = "#ade2ff", size = "1em"}: {color?: string; size?: string}) {
  return (
    <svg viewBox="0 0 16 16" width={size} height={size}
      style={{display: "inline-block", verticalAlign: "middle"}}>
      <rect x="3.5" y="3.5" width="9" height="9" rx="1.5"
        fill="none" stroke={color} strokeWidth="1.3" transform="rotate(45 8 8)"/>
    </svg>
  );
}
```
Color: `pri` (#ade2ff) — accent, tracks palette.

### 3.4 Icon Registry & Glyph Codes

```tsx
// Registry maps single-letter codes to icon components + metadata
const RESOURCE_ICONS: Record<string, {comp: Component; color: string; name: string; desc: string}> = {
  S: {comp: IconScrap,  color: "#47d5a6", name: "Scrap",       desc: "Common salvage material. Gathered from locals and connections."},
  P: {comp: IconParts,  color: "#4077d1", name: "Parts",       desc: "Refined components. Fabricated from Scrap at the Workshop."},
  T: {comp: IconTech,   color: "#ade2ff", name: "Tech",        desc: "Rare advanced components. Source: Premium Stock, Explorers."},
  M: {comp: IconMoney,  color: "#d7ac61", name: "Money",       desc: "Station currency. Earned from Corporate. Pays overhead at sync."},
  R: {comp: IconReq,    color: "#ade2ff", name: "Requisition", desc: "Per-cycle currency. Spend on market cards or dock progress."},
};

const ACTION_ICONS: Record<string, {comp: Component; color: string; name: string; desc: string}> = {
  D: {comp: IconDraw,     color: "#47d5a6", name: "Draw",     desc: "Draw cards from draw pile into your hand."},
  X: {comp: IconBurn,     color: "#d94a4a", name: "Burn",     desc: "Remove a card from your deck permanently. Cannot be recovered."},
  Z: {comp: IconDiscard,  color: "#d94a4a", name: "Discard",  desc: "Send a card to the discard pile. Reshuffled into deck later."},
  W: {comp: IconCycle,    color: "#a86dd9", name: "Cycle",    desc: "Discard a card then draw a replacement."},
  A: {comp: IconAction,   color: "#47d5a6", name: "+Action",  desc: "Gain an extra dispatch action this cycle."},
  V: {comp: IconProgress, color: "#d45b5b", name: "Progress", desc: "Dock job progress toward sync target."},
};
```

### 3.5 Glyph Array Format

Card dispatch/log effects and slot rewards use a glyph array format:

```tsx
// Format: Array of (string | [code] | [code, number])
type GlyphPart = string | [string] | [string, number];

// Format: icon first, number after (only if >1). No "+N" prefixes.
// Examples:
[["P"]]                          // → Parts icon (single, no number)
[["D", 2]]                      // → Draw icon + "2"
[["X"], " ", ["D", 2]]          // → Burn icon + space + Draw icon + "2"
[["M", 7], " ", ["A"]]          // → Money icon + "7" + space + Action icon
[["V"]]                         // → Progress icon (single)
[["Z"], " ", ["S", 2]]          // → Discard icon + space + Scrap icon + "2"

// Card dispatch uses separate cost/reward arrays:
// dispCost: [["M", 2]]         cost section (orange bg)
// dispReward: [["D"]]          reward section
// Rendered as: DISP [💰2 ▸] ↑
```

### 3.6 RenderGlyphs Component

Renders glyph arrays into inline icon + text compositions. Icon always first, number after in icon's color. Number only shown if >1. The string `"=>"` renders as a muted arrow.

```tsx
function RenderGlyphs({parts, size = "1em"}: {parts: GlyphPart[]; size?: string}) {
  if (!parts?.length) return <span style={{color: "var(--muted)"}}>—</span>;
  return (
    <>
      {parts.map((p, i) => {
        if (Array.isArray(p)) {
          const code = p[0];
          const n = p.length >= 2 ? p[1] : undefined;
          const reg = RESOURCE_ICONS[code] || ACTION_ICONS[code];
          if (reg) {
            const Ic = reg.comp;
            const showN = n !== undefined && n > 1;
            return (
              <span key={i} style={{display: "inline-flex", alignItems: "center", gap: 1}}>
                <Ic color={reg.color} size={size} />
                {showN && (
                  <span style={{fontWeight: 700, color: reg.color, fontSize: "0.9em"}}>{n}</span>
                )}
              </span>
            );
          }
        }
        if (typeof p === "string" && p.trim() === "=>")
          return <span key={i} style={{color: "var(--muted)", fontSize: "0.85em"}}>▸</span>;
        return <span key={i} style={{color: "var(--pri5)", fontWeight: 600}}>{p}</span>;
      })}
    </>
  );
}
```

### 3.7 DescribeGlyphs Component

Verbose version for annotation popovers — shows icon + bracketed name:

```tsx
function DescribeGlyphs({prefix, parts, iconSize = 14}: {prefix: string; parts: GlyphPart[]; iconSize?: number}) {
  // Renders: "Pay 1 ⚙ [Parts]; Get ▸▸ [Progress]"
  const frags = [];
  for (const p of parts) {
    if (Array.isArray(p)) {
      const code = p[0];
      const n = p.length >= 2 ? p[1] : undefined;
      if (RESOURCE_ICONS[code]) {
        const {comp: Ic, color, name} = RESOURCE_ICONS[code];
        frags.push(<>
          {n !== undefined && <span style={{fontWeight: 700, color}}>{n}</span>}
          <Ic color={color} size={`${iconSize}px`} />
          <span style={{color: "var(--muted)", fontSize: 11}}>[{name}]</span>
        </>);
      } else if (ACTION_ICONS[code]) {
        const {comp: Ic, color, name} = ACTION_ICONS[code];
        frags.push(<>
          <Ic color={color} size={`${iconSize}px`} />
          {n !== undefined && n > 1 && <span style={{fontWeight: 700, color}}>{n}</span>}
          <span style={{color: "var(--muted)", fontSize: 11}}>[{name}]</span>
        </>);
      }
    }
  }
  return (
    <span style={{display: "inline-flex", alignItems: "center", gap: 4, flexWrap: "wrap"}}>
      {prefix && <span style={{color: "var(--muted)", fontSize: 11, fontWeight: 600}}>{prefix}</span>}
      {frags}
    </span>
  );
}
```

### 3.8 Faction Icons

Three factions, each with a distinct icon from game-icons.net (CC BY 3.0). All use 512×512 viewBox, filled paths.

| Faction | Icon | Source | Color | Meaning |
|---------|------|--------|-------|---------|
| Corporate | Striped sun | by Lorc | `#d7ac61` (amber) | Administration, contracts, money |
| Locals | Divided square | by Delapouite | `#47d5a6` (green) | Community, workers, social support |
| Explorers | Microscope | by Delapouite | `#8B5CF6` (purple) | Science, research, field data |

```tsx
const FACTION_PATHS: Record<string, string> = {
  corp: "M256 32a224 224 0 0 0-161.393 69.035h323.045...",    // striped-sun
  local: "m247.196 26-104.38 104.358 104.38 104.391V26...",  // divided-square
  explore: "M367.717 25.318 325.94 63.475l49.953 38...",     // microscope
};
// Full paths in icon-faction-corp.svg, icon-faction-local.svg, icon-faction-explore.svg

function IconFaction({faction, color, size = "1em"}: {faction: string; color: string; size?: string}) {
  const p = FACTION_PATHS[faction];
  if (!p) return null;
  return (
    <svg viewBox="0 0 512 512" width={size} height={size}
      style={{display: "inline-block", verticalAlign: "middle"}}>
      <path d={p} fill={color} fillOpacity="1"/>
    </svg>
  );
}
```

### 3.9 Faction Influence Icons (Gain / Spend)

Uses the **arrow cap** approach: a solid filled triangle above (gain) or below (spend) the faction icon. The faction renders at full size; the cap overflows outside using `overflow: visible`.

```
     GAIN                    SPEND
      /\                   ┌────────┐
     /  \    green          │ faction│
    /    \   #47d5a6        │        │
  ┌────────┐               └────────┘
  │ faction│                 \    /    red
  │        │                  \  /     #d94a4a
  └────────┘                   \/
```

The faction icon is always `sz × sz` pixels. The arrow cap extends 5 viewBox units above or below, rendering outside the SVG bounds via `overflow: visible`. No horizontal bar — just the filled triangle.

```tsx
function IconInfluence({
  faction, color, mode = "gain", size = "1em"
}: {
  faction: string; color: string; mode: "gain" | "spend"; size?: string;
}) {
  const sz = typeof size === "string" ? parseInt(size) : size;
  const p = FACTION_PATHS[faction];
  if (!p) return null;
  const isGain = mode === "gain";
  const capColor = isGain ? "#47d5a6" : "#d94a4a";
  const F = 20;

  return (
    <svg viewBox={`0 0 ${F} ${F}`} width={`${sz}px`} height={`${sz}px`}
      style={{display: "inline-block", verticalAlign: "middle", overflow: "visible"}}>
      <svg x="0" y="0" width={F} height={F} viewBox="0 0 512 512">
        <path d={p} fill={color} fillOpacity="0.85"/>
      </svg>
      {isGain
        ? <path d={`M1 0 L${F/2} -5 L${F-1} 0 Z`} fill={capColor}/>
        : <path d={`M1 ${F} L${F/2} ${F+5} L${F-1} ${F} Z`} fill={capColor}/>
      }
    </svg>
  );
}
```

#### Faction Influence Registry

```tsx
const FACTIONS: Record<string, {color: string; name: string; desc: string}> = {
  corp:    {color: "#d7ac61", name: "Corporate",  desc: "Station administration. Controls money and contracts."},
  local:   {color: "#47d5a6", name: "Locals",     desc: "Community of workers. Scrap and social support."},
  explore: {color: "#8B5CF6", name: "Explorers",  desc: "Science teams. Tech research and field data."},
};
```

#### Usage

Faction influence uses a two-character glyph code: faction key + `+` or `-`.

```tsx
// In glyph arrays:
["corp+"]   // gain Corporate influence (green cap above amber sun)
["local-"]  // spend Locals influence (red cap below green square)
["explore+"] // gain Explorer influence (green cap above purple microscope)

// In slot node rewards:
["+2", ["M"], " ", "corp+"]  // +2 Money + gain Corp influence
["local-", " +3", ["S"]]     // spend Local influence → +3 Scrap
```

#### Color Rules
| Mode | Cap color | Meaning |
|------|-----------|---------|
| Gain (`+`) | `#47d5a6` (green) | Positive — same green as Draw, +Action, Scrap |
| Spend (`-`) | `#d94a4a` (red) | Negative — same red as Burn, Discard |

The faction icon color never changes. Only the cap color indicates gain vs spend.

---

## 4. ATTRIBUTION

**game-icons.net** (CC BY 3.0) provides SVG paths for:
- **Scrap**: `bouncing-spring` by Lorc — file: `icon-scrap.svg`
- **Parts**: `pokecog` by Delapouite — file: `icon-parts.svg`
- **Corporate faction**: `striped-sun` by Lorc — file: `icon-faction-corp.svg`
- **Locals faction**: `divided-square` by Delapouite — file: `icon-faction-local.svg`
- **Explorers faction**: `microscope` by Delapouite — file: `icon-faction-explore.svg`

Game credits must include: "Icons by game-icons.net (CC BY 3.0)"

All other icons (Tech, Money, Req, Draw, Discard, Burn, Cycle, +Action, Progress) are custom-designed — no external attribution needed.

---

## 5. REFERENCE FILES

| File | Contents |
|------|----------|
| `ds4-icon-test.jsx` | Interactive test page with all icons in context (gallery, slots, cards, popovers, inline text, faction influence with approach toggle) |
| `ds4-card-art-showcase.jsx` | Card art generation showcase with three procedural approaches |
| `icon-scrap.svg` | Source SVG for Scrap icon (bouncing spring) |
| `icon-parts.svg` | Source SVG for Parts icon (pokecog) |
| `icon-faction-corp.svg` | Source SVG for Corporate faction (striped sun) |
| `icon-faction-local.svg` | Source SVG for Locals faction (divided square) |
| `icon-faction-explore.svg` | Source SVG for Explorers faction (microscope) |
| `COLOR-PALETTE-FIX.md` | Color palette system with preset definitions and derivation code |
