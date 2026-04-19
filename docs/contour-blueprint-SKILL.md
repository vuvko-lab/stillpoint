---
name: contour-blueprint
description: Process photographs into topographic contour line visualizations and create blueprint-style grid backgrounds. Use this skill when the user wants to convert an image into contour lines, height maps, topographic maps, elevation maps, isoline visualizations, or blueprint-style renderings. Also use when the user asks for blueprint grid backgrounds, engineering drawing aesthetics, or technical schematic styling. Triggers on terms like "contour", "topographic", "height lines", "elevation map", "isoline", "blueprint", "schematic background", or any request to make a photo look like a technical drawing.
---

# Contour & Blueprint Visualization

Convert raster images into topographic contour line art and render them on blueprint-style backgrounds. Pure Canvas2D — no WebGL, no GPU, no external dependencies.

## Architecture

Two independent techniques that combine well:

1. **Contour extraction** — marching squares on a luminance scalar field
2. **Blueprint grid** — layered CSS repeating-linear-gradients

---

## 1. Contour Image Processing

### Pipeline

```
Source image → Canvas drawImage → getImageData → luminance field → marching squares per level → stroke paths
```

### Step-by-step

#### A. Load image and extract brightness

```javascript
const SIZE = img.naturalWidth;
canvas.width = SIZE;
canvas.height = SIZE;
ctx.drawImage(img, 0, 0, SIZE, SIZE);
const imgData = ctx.getImageData(0, 0, SIZE, SIZE);

function getBrightness(x, y) {
  if (x < 0 || x >= SIZE || y < 0 || y >= SIZE) return 0;
  const i = (y * SIZE + x) * 4;
  // For grayscale: R channel suffices
  // For color: use luminance = 0.299*R + 0.587*G + 0.114*B
  return imgData.data[i];
}
```

#### B. Build scalar field at reduced resolution

The `step` parameter controls resolution vs. performance. Use 3-5 for detail, 6-10 for speed.

```javascript
function buildField(step) {
  const cols = Math.ceil(SIZE / step) + 1;
  const rows = Math.ceil(SIZE / step) + 1;
  const field = new Float32Array(cols * rows);
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      field[r * cols + c] = getBrightness(
        Math.min(c * step, SIZE - 1),
        Math.min(r * step, SIZE - 1)
      ) / 255; // normalize to 0..1
    }
  }
  return { field, cols, rows };
}
```

#### C. Marching squares algorithm

For each contour level, walk every 2×2 cell in the grid. Classify corners as above/below threshold (4 corners = 4 bits = 16 cases). Interpolate edge crossings linearly.

```javascript
function marchContour(field, cols, rows, step, threshold, ctx) {
  for (let r = 0; r < rows - 1; r++) {
    for (let c = 0; c < cols - 1; c++) {
      const tl = field[r * cols + c];
      const tr = field[r * cols + c + 1];
      const bl = field[(r + 1) * cols + c];
      const br = field[(r + 1) * cols + c + 1];
      const x = c * step, y = r * step;

      const config =
        (tl >= threshold ? 8 : 0) |
        (tr >= threshold ? 4 : 0) |
        (br >= threshold ? 2 : 0) |
        (bl >= threshold ? 1 : 0);

      if (config === 0 || config === 15) continue;

      // Interpolate crossing positions
      const topX    = x + safeLerp(threshold, tl, tr) * step;
      const bottomX = x + safeLerp(threshold, bl, br) * step;
      const leftY   = y + safeLerp(threshold, tl, bl) * step;
      const rightY  = y + safeLerp(threshold, tr, br) * step;

      // 16-case lookup (symmetric pairs share logic)
      switch (config) {
        case 1: case 14: ctx.moveTo(x, leftY); ctx.lineTo(bottomX, y + step); break;
        case 2: case 13: ctx.moveTo(bottomX, y + step); ctx.lineTo(x + step, rightY); break;
        case 3: case 12: ctx.moveTo(x, leftY); ctx.lineTo(x + step, rightY); break;
        case 4: case 11: ctx.moveTo(topX, y); ctx.lineTo(x + step, rightY); break;
        case 5:
          ctx.moveTo(x, leftY); ctx.lineTo(topX, y);
          ctx.moveTo(bottomX, y + step); ctx.lineTo(x + step, rightY); break;
        case 6: case 9: ctx.moveTo(topX, y); ctx.lineTo(bottomX, y + step); break;
        case 7: case 8: ctx.moveTo(x, leftY); ctx.lineTo(topX, y); break;
        case 10:
          ctx.moveTo(x, leftY); ctx.lineTo(bottomX, y + step);
          ctx.moveTo(topX, y); ctx.lineTo(x + step, rightY); break;
      }
    }
  }
}

function safeLerp(threshold, a, b) {
  const d = b - a;
  return d !== 0 ? (threshold - a) / d : 0;
}
```

#### D. Render contour levels

Draw 15-25 levels. Make every 5th level a "major" line (thicker, brighter). Color by elevation intensity.

```javascript
function renderContours(levels = 20) {
  const step = 4;
  const { field, cols, rows } = buildField(step);

  ctx.fillStyle = '#070e1c'; // dark blueprint base
  ctx.fillRect(0, 0, SIZE, SIZE);

  for (let lev = 0; lev < levels; lev++) {
    const t = (lev + 1) / (levels + 1);
    const isMajor = lev % 5 === 0;

    // Color: dim blue → bright blue as elevation increases
    const r = Math.round(60 + t * 80);
    const g = Math.round(130 + t * 70);
    const b = Math.round(200 + t * 55);
    const a = isMajor ? 0.4 + t * 0.5 : 0.1 + t * 0.25;

    ctx.beginPath();
    ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${a})`;
    ctx.lineWidth = isMajor ? 1.2 : 0.5;
    marchContour(field, cols, rows, step, t, ctx);
    ctx.stroke();
  }
}
```

### Render modes

Support three modes for user toggle:

| Mode | Description |
|------|-------------|
| `contour` | Lines only. Clean technical drawing look. |
| `filled` | Colored elevation bands. Fill each brightness band with a translucent rectangle at `step` resolution. |
| `hybrid` | Both — filled bands underneath, contour lines on top with increased opacity. |

### Optional enhancements

- **Glow on peaks**: use `globalCompositeOperation = 'screen'` to add subtle glow on high-brightness areas
- **Crosshair markers**: find the brightest point, draw dashed crosshair lines and a small circle
- **Coordinate labels**: render degree marks along canvas edges using small monospace text
- **Scanline overlay**: CSS `repeating-linear-gradient` over the canvas for CRT/technical feel

---

## 2. Blueprint Grid Background

### CSS-only implementation (preferred)

Layer two sets of repeating gradients — minor grid + major grid. Apply to `body::before` and `body::after` as fixed pseudo-elements.

```css
:root {
  --bg: #0a1628;
  --grid-minor: rgba(60, 130, 200, 0.06);
  --grid-major: rgba(60, 130, 200, 0.03);
  --grid-step-minor: 40px;
  --grid-step-major: 200px;
}

body {
  background: var(--bg);
}

/* Minor grid */
body::before {
  content: '';
  position: fixed;
  inset: 0;
  background:
    repeating-linear-gradient(
      0deg,
      var(--grid-minor) 0px, var(--grid-minor) 1px,
      transparent 1px, transparent var(--grid-step-minor)
    ),
    repeating-linear-gradient(
      90deg,
      var(--grid-minor) 0px, var(--grid-minor) 1px,
      transparent 1px, transparent var(--grid-step-minor)
    );
  pointer-events: none;
  z-index: 0;
}

/* Major grid */
body::after {
  content: '';
  position: fixed;
  inset: 0;
  background:
    repeating-linear-gradient(
      0deg,
      var(--grid-major) 0px, var(--grid-major) 1px,
      transparent 1px, transparent var(--grid-step-major)
    ),
    repeating-linear-gradient(
      90deg,
      var(--grid-major) 0px, var(--grid-major) 1px,
      transparent 1px, transparent var(--grid-step-major)
    );
  pointer-events: none;
  z-index: 0;
}
```

### Key rules

- Grid lines are always **1px wide** — never thicker
- Minor grid opacity: **0.04–0.08**. Major grid: **0.02–0.04**. Barely visible.
- Use `position: fixed` so the grid doesn't scroll with content
- Always set `pointer-events: none` on grid pseudo-elements
- Page content needs `position: relative; z-index: 1` to sit above the grid

### Blueprint color palette

```
Background:       #0a1628
Grid minor:       rgba(60, 130, 200, 0.06)
Grid major:       rgba(60, 130, 200, 0.03)
Line dim:         rgba(80, 160, 230, 0.25)
Line mid:         rgba(100, 180, 245, 0.5)
Line bright:      rgba(130, 200, 255, 0.85)
Accent:           #4da8da
Text primary:     rgba(200, 225, 250, 0.9)
Text secondary:   rgba(160, 200, 235, 0.7)
Text dim:         rgba(130, 180, 220, 0.4)
Section headers:  rgba(100, 180, 245, 0.45)
Borders:          rgba(80, 160, 230, 0.12)
Success/active:   rgba(100, 220, 160, 0.6)
```

### Blueprint UI elements

**Corner marks** — decorative L-shaped borders on frame corners:
```css
.corner {
  position: absolute;
  width: 12px; height: 12px;
  border-color: rgba(80, 160, 230, 0.3);
  border-style: solid; border-width: 0;
}
.corner.tl { top: 8px; left: 8px; border-top-width: 1px; border-left-width: 1px; }
.corner.tr { top: 8px; right: 8px; border-top-width: 1px; border-right-width: 1px; }
.corner.bl { bottom: 8px; left: 8px; border-bottom-width: 1px; border-left-width: 1px; }
.corner.br { bottom: 8px; right: 8px; border-bottom-width: 1px; border-right-width: 1px; }
```

**Scanline overlay** — subtle CRT horizontal lines:
```css
.scanlines {
  position: absolute;
  inset: 0;
  background: repeating-linear-gradient(
    0deg, transparent 0px, transparent 2px,
    rgba(0, 10, 30, 0.08) 2px, rgba(0, 10, 30, 0.08) 4px
  );
  pointer-events: none;
}
```

**Frame labels** — small text on border, positioned with negative top margin and background matching page bg to "cut" through the border line:
```css
.frame-label {
  position: absolute;
  top: -10px; left: 20px;
  background: var(--bg);
  padding: 0 12px;
  font-size: 9px;
  letter-spacing: 3px;
  color: rgba(100, 180, 245, 0.4);
}
```

**Data rows** — label/value pairs for technical sidebars:
```css
.data-row {
  display: flex;
  justify-content: space-between;
  font-family: 'IBM Plex Mono', monospace;
  font-size: 11px;
}
.data-row .label { color: rgba(130, 180, 220, 0.4); font-weight: 300; }
.data-row .value { color: rgba(200, 225, 250, 0.9); font-weight: 400; }
```

### Typography

Use `IBM Plex Mono` for data, labels, and technical text. Use `Instrument Sans` or similar clean sans-serif for section headers. Always uppercase section headers with `letter-spacing: 3–6px`.

```
@import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@300;400;500&family=Instrument+Sans:wght@400;500;600&display=swap');
```

---

## Performance notes

- **Contour rendering on a 1040×1040 image with step=4 and 20 levels**: ~50-100ms on modern hardware. No need for offscreen buffering at this scale.
- **For real-time animation** (drifting noise contours): render to offscreen canvas, update every 1-2 seconds, crossfade between front/back buffers. See wake-up-animation example.
- **For very large images** (4000px+): increase step to 6-8, reduce levels to 12-15, or downsample the image first.
- **Color images**: convert to luminance with `0.299*R + 0.587*G + 0.114*B` before building the scalar field.
