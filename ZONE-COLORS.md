# Zone Colors Reference

## All Zones with Current Colors

| Zone ID | Zone Name | Type | Current Color | Hex Value | Notes |
|---------|-----------|------|---------------|-----------|-------|
| `corp` | CORPORATE | Faction | Amber | `#FFA348` | Fixed identity color (user palette changes don't affect it) |
| `local` | LOCALS | Faction | Green | `#57E389` | Fixed identity color |
| `explore` | EXPLORERS | Faction | Purple | `#a86dd9` | Fixed identity color |
| `market` | OPEN MARKET | Common | Accent (primary) | `#62A0EA` | User-configurable; can be changed via Config panel |
| `connect` | CONNECTIONS | Common | Cream | `#F6F5F4` | User-configurable; can be changed via Config panel |
| `shop` | WORKSHOP | Special | Olive/Muted | `#8ba85c` | User-configurable; can be changed via Config panel |
| `docks` | DOCKS | Docks | Coral | `#d45b5b` | User-configurable; can be changed via Config panel |

## Color Source & Behavior

### Faction Zones (Fixed Identity)
These colors are hardcoded and never change, regardless of user palette or config selection:
- **corp**: `#FFA348` (amber/orange)
- **local**: `#57E389` (green)
- **explore**: `#a86dd9` (purple)

### Common & Special Zones (User-Configurable)
These colors are stored in `settings-store.ts` as `DEFAULT_ZONE_COLORS` and can be changed by the user via the Config panel:

**Default colors:**
- **market**: `#62A0EA` (light blue accent)
- **connect**: `#F6F5F4` (cream/off-white)
- **shop**: `#8ba85c` (olive/sage)
- **docks**: `#d45b5b` (coral red)

## How Colors Change

1. **User edits zone colors** via Configuration panel (Color Picker):
   - Each zone color can be independently customized
   - Changes are stored in `useSettingsStore().zoneColors`
   - Faction zones (corp, local, explore) appear read-only in the UI

2. **CardComp receives updated colors**:
   - Reads `zoneColors` prop from parent (GamePage)
   - Merges with defaults from CardComp if missing
   - Passes to CardArt for spatial gradient rendering

3. **Card art updates**:
   - Spatial gradients re-render with new colors
   - Noise personas remain zone-specific (unaffected by color changes)

## Card Art Gradients

Each card shows **spatial radial gradients** radiating from zone positions on the board:

| Zone | Position on Card (px) | Gradient Behavior |
|------|----------------------|-------------------|
| corp | (133, 11) | Radiates from top-right, fades to transparent |
| local | (8, 108) | Radiates from left-center, fades to transparent |
| explore | (19, 16) | Radiates from top-left, fades to transparent |
| market | (125, 97) | Radiates from right-center, fades to transparent |
| connect | (68, 97) | Radiates from center, fades to transparent |
| shop | (19, 189) | Radiates from bottom-left, fades to transparent |
| docks | (76, 189) | Radiates from bottom-center, fades to transparent |

**For multi-zone cards:** Multiple gradients are layered with `mix-blend-mode: "screen"`, creating a blend where the card shows full saturation at each zone's position, fading toward other zones.

## UI Element Color Usage

### Zone Icon Badges (left strip on cards)
- Background: `zoneColor + "44"` (44% opacity)
- Border: `zoneColor + "77"` (77% opacity)
- Icon color: `zoneColor` (100%)

### Slot Nodes (board map)
- Background tint: Zone color at ~20% opacity
- Border: Zone color at ~50% opacity
- Text: Zone color

### Right Panel Job Queue
- Dock zone label: `#d45b5b` (coral, fixed)
- Progress bar fill: `C.pri` when incomplete, `C.ok1` (green) when complete

## Customization

### For players (UI)

In-game Configuration panel → Zone Colors section:
- Click any zone swatch to open a color picker
- Faction zones appear but cannot be edited (locked)
- Changes apply immediately to all visible cards

### For developers

To change default zone colors, edit `src/stores/settings-store.ts`:
```ts
export const DEFAULT_ZONE_COLORS: Record<string, HexColor> = {
  corp: "#FFA348",        // Faction — do not change
  local: "#57E389",       // Faction — do not change
  explore: "#a86dd9",     // Faction — do not change
  market: "#62A0EA",      // Edit this to change default
  connect: "#F6F5F4",     // Edit this to change default
  shop: "#8ba85c",        // Edit this to change default
  docks: "#d45b5b",       // Edit this to change default
};
```

## Debug: Check Current Colors

In the browser console (during development):
```js
// CardArt logs current colors
console.log(window.__cardArtDebugLogged);

// Check a card's zone colors
const [cardId] = Object.keys(window.__cardArtDebugLogged);
const cardLog = window.__cardArtDebugLogged[cardId];
console.table(cardLog.zoneColors);  // All 7 zone colors
```

## All 7 Zones Summary

```
Faction (Fixed Identity — never change):
  corp    → #FFA348 (amber)
  local   → #57E389 (green)
  explore → #a86dd9 (purple)

Common (User-Configurable):
  market  → #62A0EA (light blue, default)
  connect → #F6F5F4 (cream, default)
  docks   → #d45b5b (coral red, default)

Special (User-Configurable):
  shop    → #8ba85c (olive, default)
```
