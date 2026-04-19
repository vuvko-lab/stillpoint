"""
One-shot: render a blueprint-style contour map of Helene from the raw JPG.

Implements the marching-squares pipeline from docs/contour-blueprint-SKILL.md:
 - Scalar field = luminance of the source image.
 - 20 contour levels, step=4 (cell size in source pixels).
 - Hybrid render: filled elevation bands underneath, contour lines on top.
 - Major every 5th line, thicker + brighter.

Output: src/assets/images/helene-contour.png (1040x1040, blueprint base baked in).
"""

from PIL import Image, ImageDraw
import numpy as np
import os

SRC = "src/assets/images/PIA12773~orig.jpg"
DST = "src/assets/images/helene-contour.png"

STEP = 4
LEVELS = 20

BG = (7, 14, 28)  # #070e1c


def load_field(path):
    im = Image.open(path).convert("L")
    arr = np.asarray(im, dtype=np.float32) / 255.0
    h, w = arr.shape
    cols = (w + STEP - 1) // STEP + 1
    rows = (h + STEP - 1) // STEP + 1
    field = np.zeros((rows, cols), dtype=np.float32)
    for r in range(rows):
        for c in range(cols):
            y = min(r * STEP, h - 1)
            x = min(c * STEP, w - 1)
            field[r, c] = arr[y, x]
    return field, w, h


def safe_lerp(t, a, b):
    d = b - a
    return (t - a) / d if d != 0 else 0.0


def march(field, threshold, draw, rgba, width):
    rows, cols = field.shape
    lines = []
    for r in range(rows - 1):
        for c in range(cols - 1):
            tl = field[r, c]
            tr = field[r, c + 1]
            bl = field[r + 1, c]
            br = field[r + 1, c + 1]
            x = c * STEP
            y = r * STEP
            cfg = (
                (8 if tl >= threshold else 0)
                | (4 if tr >= threshold else 0)
                | (2 if br >= threshold else 0)
                | (1 if bl >= threshold else 0)
            )
            if cfg == 0 or cfg == 15:
                continue
            top_x = x + safe_lerp(threshold, tl, tr) * STEP
            bot_x = x + safe_lerp(threshold, bl, br) * STEP
            left_y = y + safe_lerp(threshold, tl, bl) * STEP
            right_y = y + safe_lerp(threshold, tr, br) * STEP
            s = STEP

            def seg(a, b):
                lines.append((a, b))

            if cfg in (1, 14):
                seg((x, left_y), (bot_x, y + s))
            elif cfg in (2, 13):
                seg((bot_x, y + s), (x + s, right_y))
            elif cfg in (3, 12):
                seg((x, left_y), (x + s, right_y))
            elif cfg in (4, 11):
                seg((top_x, y), (x + s, right_y))
            elif cfg == 5:
                seg((x, left_y), (top_x, y))
                seg((bot_x, y + s), (x + s, right_y))
            elif cfg in (6, 9):
                seg((top_x, y), (bot_x, y + s))
            elif cfg in (7, 8):
                seg((x, left_y), (top_x, y))
            elif cfg == 10:
                seg((x, left_y), (bot_x, y + s))
                seg((top_x, y), (x + s, right_y))
    for a, b in lines:
        draw.line([a, b], fill=rgba, width=width)


def fill_bands(field, canvas, w, h):
    """Fill elevation bands with translucent blueprint-tinted rectangles."""
    rows, cols = field.shape
    overlay = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    px = overlay.load()
    for r in range(rows - 1):
        for c in range(cols - 1):
            # Average the 4 corners for this cell's elevation.
            v = (
                field[r, c] + field[r, c + 1] + field[r + 1, c] + field[r + 1, c + 1]
            ) * 0.25
            # Tint: deep blue at low elevation → paler blue at peaks.
            rr = int(30 + v * 70)
            gg = int(70 + v * 120)
            bb = int(140 + v * 100)
            aa = int(40 + v * 70)  # 40..110
            color = (rr, gg, bb, aa)
            x0 = c * STEP
            y0 = r * STEP
            for dy in range(STEP):
                if y0 + dy >= h:
                    break
                for dx in range(STEP):
                    if x0 + dx >= w:
                        break
                    px[x0 + dx, y0 + dy] = color
    canvas.alpha_composite(overlay)


def main():
    field, w, h = load_field(SRC)
    canvas = Image.new("RGBA", (w, h), BG + (255,))

    fill_bands(field, canvas, w, h)

    lines_layer = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    ld = ImageDraw.Draw(lines_layer)
    for lev in range(LEVELS):
        t = (lev + 1) / (LEVELS + 1)
        is_major = lev % 5 == 0
        rr = int(60 + t * 80)
        gg = int(130 + t * 70)
        bb = int(200 + t * 55)
        a = 0.4 + t * 0.5 if is_major else 0.1 + t * 0.25
        rgba = (rr, gg, bb, int(a * 255))
        width = 2 if is_major else 1
        march(field, t, ld, rgba, width)
    canvas.alpha_composite(lines_layer)

    os.makedirs(os.path.dirname(DST), exist_ok=True)
    canvas.convert("RGB").save(DST, "PNG", optimize=True)
    print(f"wrote {DST} ({os.path.getsize(DST) / 1024:.1f} KiB)")


if __name__ == "__main__":
    main()
