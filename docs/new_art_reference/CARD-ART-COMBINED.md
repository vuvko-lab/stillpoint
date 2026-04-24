# DS-4 STILLPOINT — Card Art: Combined Style

Design specification for the **Combined** procedural card art system and the card frame UI layer. Intended as the authoritative implementation guide for Claude Code.

---

## 1. Color Tokens

All colors come from two maps. No ad-hoc hex values anywhere in the renderer.

```js
const C = {
  bg:    "#030230",  // deepest background
  bg1:   "#1d1e44",  // card base fill + gradient dark stop
  bg2:   "#373659",  // secondary panel bg
  bd:    "#514f6f",  // border
  muted: "#6c6a86",  // muted labels (DISP, LOG)
  dim:   "#8ba85c",  // shop zone default — changes with palette theme
  tn0:   "#111a42",  // log bar bg
  tn2:   "#434569",  // dispatch bar bg
  pri:   "#62A0EA",  // accent color — common zones (market/connect/docks) default
  pri5:  "#c2daf7",  // lighter tint of pri — card name text
  ok1:   "#47d5a6",  // success
  warn1: "#d7ac61",  // warning / OPP badge color
  err1:  "#d94a4a",  // error / burn focal
  info1: "#4077d1",  // OH diamond color
};

// Zone colors — three tiers by role:
//   Faction  (corp, local, explore)  — identity colors, distinguish factions
//   Common   (market, connect, docks) — functional zones
//   Special  (shop)                  — workshop zone, used for CREW UI tints
const ZC = {
  // Faction
  corp:    "#FFA348",  // amber
  local:   "#57E389",  // green
  explore: "#a86dd9",  // purple
  // Common
  market:  "#62A0EA",  // light blue
  connect: "#F6F5F4",  // cream
  docks:   "#d45b5b",  // coral red
  // Special
  shop:    "#8ba85c",  // olive — used for CREW header tint
};
```

---

## 2. Card Frame UI Layer

The card frame renders on top of the art SVG. It has four vertical zones:

```
┌─────────────────────────────┐
│  NAME BAR  (top gradient)   │  ← isCrew: workshop tint / OPP: dark
│  [zone strip] [type badge]  │  ← CREW badge: docks red / OPP badge: warn gold
│                             │
│     (art shows through)     │
│                             │
├─────────────────────────────┤
│  DISP  [cost →] [reward]    │
├─────────────────────────────┤
│  LOG   [glyphs]             │
└─────────────────────────────┘
```

### 2.1 Name Bar (header gradient)

The top bar fades from a solid color down to transparent so the art shows through below.

**CREW cards** — tinted with `ZC.shop` (`#8ba85c`, workshop olive):
```js
background: `linear-gradient(to bottom,
  ${ZC.shop}cc 0%,
  ${ZC.shop}88 40%,
  ${ZC.shop}44 70%,
  transparent 100%)`
```

**OPP cards** — standard dark fade:
```js
background: `linear-gradient(to bottom,
  ${C.bg}f0 0%,
  ${C.bg}cc 60%,
  ${C.bg}88 85%,
  transparent 100%)`
```

The CREW gradient uses a faster falloff (`cc→88→44→0` over 70%) than OPP (`f0→cc→88→0` over 100%) because the olive green is lighter than the near-black `C.bg` and would wash out the art otherwise.

### 2.2 Type Badge

Sits below the name bar, left-aligned. Shows `★ CREW` or `OPP`.

**CREW badge** — colored with `ZC.docks` (`#d45b5b`, coral red):
```js
background: `${ZC.docks}55`
color:       ZC.docks
border:      `1px solid ${ZC.docks}77`
```

**OPP badge** — colored with `C.warn1` (`#d7ac61`, warning gold):
```js
background: `${C.warn1}44`
color:       C.warn1
border:      `1px solid ${C.warn1}55``
```

Both badges share the same base styles:
```js
fontSize: 11, fontWeight: 800, letterSpacing: "0.06em",
padding: "2px 6px", borderRadius: 3,
boxShadow: `0 1px 4px ${C.bg}88`
```

### 2.3 OH Diamond

Fixed color `C.info1` (`#4077d1`) for all card types. Rotated 45° to form a diamond shape. Not affected by CREW/OPP distinction.

### 2.4 Dispatch and Log Bars

Not affected by card type. Both use the same colors for all cards:

- **Dispatch bar**: `background: linear-gradient(to bottom, ${C.tn2}cc, ${C.tn2}ee)`, top border `${primaryZc}22`
- **Log bar**: `background: linear-gradient(to bottom, ${C.tn0}dd, ${C.tn0}f0)`

---

## 3. Combined Art SVG — Layer Stack

The art SVG is `190×270`, `viewBox="0 0 190 270"`, `preserveAspectRatio="xMidYMid slice"`. Ten layers rendered in order:

| # | Layer | Clipped? | Description |
|---|-------|----------|-------------|
| 1 | Base fill | — | Solid `C.bg1` rect covering full viewport |
| 2 | Gradient field | — | Zone-derived gradient; strategy depends on zone count |
| 3 | Radial glow | — | Blurred circle halo of primary zone color |
| 4 | Pattern lines | ✓ | Fine lines; density = OH, style = CREW/OPP |
| 5 | Structural lines | ✓ | Zone-family-specific pattern; zone-cycled colors |
| 6 | Focal shape | ✓ | Action-driven centrepiece; zone-cycled colors |
| 7 | Clip outline | — | Faint stroke of clip boundary shape |
| 8 | Scattered shapes | — | 4–7 unclipped outlines; zone-cycled colors |
| 9 | OH dots | — | Dot row at card bottom; zone-cycled colors |
| 10 | CREW brackets | — | Corner L-brackets on CREW cards only; color `C.pri` |

---

## 4. Gradient Strategy

Zone count determines which gradient type is used.

### 4.1 Linear gradient (1–3 zones)

An angled `<linearGradient>` with zone color stops interleaved by dark separators.

**Angle** — seeded from card ID, one of four diagonal directions:

```js
const angle = Math.floor(rng() * 4) * 90;
// 0°   → x1=0%   y1=0%   x2=100% y2=100%
// 90°  → x1=100% y1=0%   x2=0%   y2=100%
// 180° → x1=100% y1=100% x2=0%   y2=0%
// 270° → x1=0%   y1=100% x2=100% y2=0%
```

**Single zone** — symmetric 3-stop:
```xml
<stop offset="0%"   stop-color="{zc}"    stop-opacity="0.32"/>
<stop offset="55%"  stop-color="{C.bg1}" stop-opacity="0.90"/>
<stop offset="100%" stop-color="{zc}"    stop-opacity="0.16"/>
```

**2–3 zones** — zone colors at proportional positions, dark separators between:
```
zone[0] at 0%       opacity 0.30  (edge = stronger)
dark    at midpoint  opacity 0.88  (separator)
zone[1] at 50–100%  opacity 0.22  (middle = lighter)
dark    at midpoint  opacity 0.88  (separator, if 3 zones)
zone[2] at 100%     opacity 0.30  (edge = stronger)
```

The dark separator sits halfway between each consecutive pair of zone stops:
```js
const midPct = Math.round((i - 0.5) / (zones.length - 1) * 100);
```

### 4.2 Multi-radial gradient (4+ zones)

One `<radialGradient>` per zone, each centred at a seeded point. No single linear axis can represent 4+ zones fairly — radial blobs treat each zone as a light source at a point in space.

**Anchor regions** — 7 pre-defined positions spread across the card face:
```js
const regions = [
  [0.18, 0.22], [0.82, 0.22], [0.50, 0.42],
  [0.18, 0.62], [0.82, 0.62], [0.38, 0.78], [0.65, 0.82],
];
```

Each zone uses `regions[i % 7]` as its anchor, then jitters ±15% in X and Y via `rng()`. This distributes zones across the full card rather than clustering them.

**Per-zone gradient** — fades from zone color to transparent:
```xml
<radialGradient cx="{gcx}" cy="{gcy}" r="{gr}"
                fx="{gcx}" fy="{gcy}"
                gradientUnits="objectBoundingBox">
  <stop offset="0%"   stop-color="{col}" stop-opacity="0.28"/>
  <stop offset="55%"  stop-color="{col}" stop-opacity="0.10"/>
  <stop offset="100%" stop-color="{col}" stop-opacity="0.00"/>
</radialGradient>
```

`cx`, `cy`, `r` are fractions of the bounding box (0–1). Convert from pixel coordinates:
```js
const gcx = (cx / W).toFixed(4);  // cx in px → fraction of card width
const gcy = (cy / H).toFixed(4);  // cy in px → fraction of card height
const gr  = Math.max(r / W, r / H).toFixed(4);  // use larger axis
```

**Radius** — seeded 70–120px (≈37–63% of card width). Large enough that adjacent blobs overlap softly, producing a continuous color field rather than isolated spots.

Each gradient is applied to its own full-card `<rect>`, stacked in order. Because the gradients fade to transparent, they composite naturally over the dark base.

---

## 5. Radial Glow (Layer 3)

A solid circle with `feGaussianBlur` creates a soft halo of the primary zone color behind the focal area.

```xml
<filter id="cglow-{card.id}">
  <feGaussianBlur stdDeviation="14"/>
</filter>

<circle cx="{glowX}" cy="{glowY}" r="{glowR}"
  fill="{zc}" opacity="0.14"
  filter="url(#cglow-{card.id})"/>
```

Position and radius are seeded:
```js
const glowX = W * 0.2 + rng() * W * 0.6;   // 20–80% of card width
const glowY = 70 + rng() * 110;              // within art zone (y 70–180)
const glowR = 55 + rng() * 35;              // 55–90px radius
```

`stdDeviation=14` produces a blur spread of ~42px (3× the value). The glow always uses the primary zone color (`zc = ZC[card.zones[0]]`), not a cycling color.

---

## 6. Structural Lines (Layer 5)

Zone-family-specific line pattern. The pattern type is determined by the primary zone. Colors cycle through the card's full zone list via `zoneCol(i)`.

```js
const zoneCol = (i) => ZC[card.zones[i % card.zones.length]] || zc;
```

| Primary zone | Pattern type | Color cycling |
|---|---|---|
| `corp`, `market` | Horizontal lines, spacing 10–18px | Every 40px of Y |
| `explore` | Radial spokes from seeded origin, 20–32° spacing | Every 90° quadrant |
| `local`, `connect` | Concentric circles from seeded origin, 8–14px spacing | Every 30px of radius |
| `shop`, `docks` | Orthogonal grid, 14px spacing | Alternating lines |

All structural lines are rendered **inside the clip region** (layer 5 is clipped).

---

## 7. Focal Shape (Layer 6)

Action-driven. First matching action wins. Colors from `zoneCol(i)` unless noted.

| Action flag | Shape | Color source |
|---|---|---|
| `gain_resource` | 4 concentric rings, expanding radii | `zoneCol(0..3)` per ring |
| `draw` | 4 overlapping rounded rects, fanned | `zoneCol(0..3)` as fill |
| `burn` | Triangle + X cross | Always `C.err1` (`#d94a4a`) |
| `cycle` | 3 arc segments at 0°/120°/240° | `zoneCol(0..2)` per arc |
| `trade` | Horizontal + vertical crossing lines, circle at intersection | `zc`, `zc2`, `zc3` |
| _(default)_ | 5 scattered filled circles | `zoneCol(0..4)` |

All focal shapes render **inside the clip region**.

---

## 8. Clip Boundary (Layers 5–7)

Shape is determined by the primary zone family.

| Zone family | Clip shape | Geometry |
|---|---|---|
| `corp`, `market` | Rounded rectangle | `x=10 y=10 w=170 h=250 rx=6` |
| `local`, `connect` | Circle | `cx=95 cy=130 r=78` |
| `explore`, `shop`, `docks` | Pentagon | `95,10 178,68 172,248 18,248 12,68` |

The clip outline (layer 7) is an unclipped stroke of the same shape: `stroke={zc}`, `strokeWidth=0.6`, `opacity=0.12`.

---

## 9. Seeded Randomness

All `rng()` calls must stay in the same order — inserting a new call before an existing one shifts all subsequent element positions.

```js
function hashSeed(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = ((h << 5) - h) + str.charCodeAt(i);
    h |= 0;
  }
  return Math.abs(h);
}

function seededRand(seed) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

// At the top of Art_Combined:
const seed = hashSeed(card.id);
const rng  = seededRand(seed);
```

**Current `rng()` call order in `Art_Combined`:**

1. `angle` — gradient direction (always consumed, even for radial path)
2. `cx`, `cy`, `r` per zone — radial glow positions (only if `zones.length >= 4`)
3. `glowX`, `glowY`, `glowR` — layer-3 glow position
4. Structural line spacing/opacity (varies by pattern type)
5. Pattern line Y-jitter
6. `shapeCount`, then per-shape `cx`, `cy`, `size`, `r`, `opacity`, `strokeWidth`
7. Focal shape position `fcx`, `fcy`, plus any internal shape variation

---

## 10. Implementation Checklist

When porting `Art_Combined` to the game's actual card renderer:

- [ ] Reproduce both gradient branches: linear for `zones.length < 4`, multi-radial for `zones.length >= 4`
- [ ] Use `gradientUnits="objectBoundingBox"` for radial gradients with fractional `cx`/`cy`/`r`
- [ ] Apply `feGaussianBlur` glow as a separate filter (not inline on the circle element in some renderers)
- [ ] Render layers 4–6 inside `<clipPath>` — layers 7–10 are unclipped
- [ ] CREW header gradient uses `ZC.shop` (`#8ba85c`) with `cc/88/44/transparent` stops
- [ ] OPP header gradient uses `C.bg` (`#030230`) with `f0/cc/88/transparent` stops
- [ ] CREW badge uses `ZC.docks` (`#d45b5b`) for background tint, text, and border
- [ ] OPP badge uses `C.warn1` (`#d7ac61`) for background tint, text, and border
- [ ] OH diamond is always `C.info1` (`#4077d1`) regardless of card type
- [ ] CREW corner brackets use `C.pri` (`#62A0EA` default), `strokeWidth=1`, `opacity=0.20`
- [ ] Dispatch cost tint uses `ZC.market` (= `C.pri`) — never a hardcoded hex
- [ ] `ZC` uses fixed hex values for all seven zones — do not reference `C.pri` or `C.dim` for zone colors
- [ ] `zoneCol(i)` cycles through `card.zones` by index — single-zone cards always return `zc`
- [ ] `rng()` call order must be preserved exactly as listed in §9
