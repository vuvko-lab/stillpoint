# Card Art Debug Guide

CardArt.tsx now includes debug logging for development mode. Open the browser DevTools console to see detailed logs about what's being rendered.

## Debug Output Categories

### 1. [CardArt] — Main Card Input
Logs once per card ID with the card's zone configuration and color assignments.

**Example:**
```
[CardArt] voss: {
  card: { id: "voss", name: "Voss", zones: ["market", "local", "shop", "docks"], type: "CREW" },
  primaryZone: "market",
  zoneColor: "#d7ac61",
  allZoneColors: { corp: "#d7ac61", local: "#47d5a6", explore: "#a86dd9", market: "#ade2ff", connect: "#ade2ff", shop: "#8fa7a0", docks: "#ade2ff" },
  zoneColorKeys: [ "corp", "local", "explore", "market", "connect", "shop", "docks" ],
  palette: { pri: "#ade2ff", dim: "#8fa7a0", bg1: "#0f0b26" }
}
```

**What to check:**
- `zones` — All zones the card has (should be multiple)
- `primaryZone` — First zone in the list (drives the noise persona)
- `zoneColor` (marked as `zc` in code) — The hex color for the primary zone's noise tinting
- `allZoneColors` — All 7 zone colors that should be available
- `zoneColorKeys` — Should list all 7 zones: corp, local, explore, market, connect, shop, docks

**Red flags:**
- `zoneColor: "#888"` — This is the fallback, meaning the primaryZone is missing from zoneColors
- `zoneColorKeys` length < 7 — Missing zone colors
- `primaryZone` is not in `zoneColorKeys` — Mismatch between card zones and zone colors dict

---

### 2. [CardArt Noise] — Turbulence Parameters
Logs once per card ID with the noise configuration for the primary zone.

**Example:**
```
[CardArt Noise] voss: {
  primaryZone: "market",
  noiseType: "turbulence",
  freqX: "0.038",
  freqY: "0.012",
  octaves: 3,
  config: {
    type: "turbulence",
    freqXRange: [0.03, 0.05],
    freqYRange: [0.008, 0.016],
    octavesRange: [2, 4],
    sharpen: false,
    displace: 0,
    contrast: false
  }
}
```

**What to check:**
- `noiseType` — Should vary per zone (fractalNoise vs turbulence)
- `freqX`, `freqY` — Should be within the zone's configured range
- `octaves` — Should be within the zone's octavesRange
- `config.sharpen`, `displace`, `contrast` — Should match the zone's personality

**Red flags:**
- `noiseType: "turbulence"` for all cards — Fallback to market config for all
- Frequencies all in the same range — Missing zone-specific noise config
- `config: {}` — Empty config, fallback used

---

### 3. [CardArt Gradient] — Spatial Gradient per Zone
Logs once per card-zone combination when building the radial gradients.

**Example:**
```
[CardArt Gradient] voss zone market: {
  zone: "market",
  pos: [125, 97],
  color: "#ade2ff",
  hasZoneArtPos: true,
  hasZoneColor: true
}
[CardArt Gradient] voss zone local: {
  zone: "local",
  pos: [8, 108],
  color: "#47d5a6",
  hasZoneArtPos: true,
  hasZoneColor: true
}
```

**What to check:**
- `pos` — Should be the zone's position on the card art canvas (derived from MapBoard position)
- `color` — Should be the zone's color (different for each zone on a multi-zone card)
- `hasZoneArtPos` — Should be true (zone is in ZONE_ART_POS constant)
- `hasZoneColor` — Should be true (zone is in zoneColors dict)

**Red flags:**
- `pos: [95, 135]` — Default fallback (card center), meaning the zone is not in ZONE_ART_POS
- `color: "#888"` — Fallback, zone missing from zoneColors
- `hasZoneArtPos: false` — Zone is not in the ZONE_ART_POS constant
- `hasZoneColor: false` — Zone is not in the zoneColors dict

---

## Expected Output for Tutorial Cards

When you load the Tutorial with Voss, Chen, Settlement Volunteer, and Routine Dispatch cards:

1. **Voss** (zones: market, local, shop, docks)
   - [CardArt] should show all 4 zones in the card.zones array
   - [CardArt Noise] primaryZone should be "market" (first zone)
   - [CardArt Gradient] should log 4 gradients (one per zone in zones.slice(0,4))

2. **Chen** (zones: market, connect, corp, explore, shop, docks)
   - [CardArt] should show 6 zones (but only first 4 used for gradients)
   - [CardArt Noise] primaryZone should be "market"
   - [CardArt Gradient] should log 4 gradients (market, connect, corp, explore)

3. **Settlement Volunteer** (zones: local only)
   - [CardArt] should show zones: ["local"]
   - [CardArt Noise] primaryZone should be "local"
   - [CardArt Gradient] should log 1 gradient (local)

4. **Routine Dispatch** (zones: likely corp or market)
   - [CardArt] should show the card's zones
   - [CardArt Noise] primaryZone should match the first zone
   - [CardArt Gradient] should log gradient(s) for those zones

---

## Debugging Steps

1. **Open DevTools (F12)** → Console tab
2. **Play the Tutorial** → Interact with cards to render them
3. **Look for [CardArt] logs** → Check `zoneColor` and `allZoneColors`
   - If `zoneColor` is "#888", the zone is missing from the dict
   - If `allZoneColors` has fewer than 7 keys, zones aren't being provided correctly
4. **Look for [CardArt Gradient] logs** → Check `pos` and `color` for each zone
   - If `pos` is the fallback `[95, 135]`, that zone is missing from ZONE_ART_POS
   - If `color` is "#888", that zone is missing from zoneColors
5. **Look for [CardArt Noise] logs** → Check if the noise personality is changing per primaryZone
   - If all cards show the same `noiseType` and frequency ranges, the zone-specific config isn't working

---

## Common Issues & Solutions

### Issue: All cards look the same (same color blend, same noise)

**Suspect:** zoneColors not being provided or incomplete.

**Check:**
```js
// In console, after a card renders:
console.log(window.__cardArtDebugLogged);  // See what cards logged
console.table(window.__cardArtDebugLogged);  // Easier to read
```

Look for `allZoneColors` in the CardArt logs. If it's missing zones, the problem is in CardComp's zoneColors derivation.

### Issue: Spatial gradients are all the same (gray fallback)

**Suspect:** ZONE_ART_POS is missing entries or zoneColors is missing zones.

**Check in console:**
```js
// See the gradient logs for a card
console.log(window.__cardArtGradDebugLogged);
```

Look for cards where `hasZoneArtPos: false` or `hasZoneColor: false`.

### Issue: Noise all looks like market zone (same frequency)

**Suspect:** All cards are using the market fallback config.

**Check:**
```js
// In console:
console.log(window.__cardArtNoiseDebugLogged);
```

Look for `primaryZone` — if all cards show `primaryZone: "market"`, then either:
- Cards have no zones (zones array is empty)
- Card.zones are not being set correctly in game-data.ts

---

## Disabling Debug Logs

To remove debug logs after you're done investigating, delete or comment out the three debug sections in CardArt.tsx:

1. Lines 155–167 (main [CardArt] log)
2. Lines 196–208 (noise [CardArt Noise] log)
3. Lines 216–227 (gradients [CardArt Gradient] log)

Or set `process.env.NODE_ENV` to "production" (but you're in dev mode).
