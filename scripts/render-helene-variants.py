"""
Render three contrast-variant contour maps of Helene so we can compare
terminator-detail strategies against the current mirror-based baseline.

Variants (all share the same marching-squares + fill-band pipeline as the
baseline script — only the scalar field preprocessing differs):

 - gamma  → arr ** 0.5 (brighten terminator, leave clipped interior ~black)
 - clahe  → cv2.CLAHE on the 8-bit crop, then normalise
 - hybrid → keep the real scalar where arr > 5/255, fill the rest with the
            mirrored hemisphere (so pure-shadow pixels get fabricated,
            terminator pixels keep their original signal)

Outputs:
  src/assets/images/helene-contour-gamma.png
  src/assets/images/helene-contour-clahe.png
  src/assets/images/helene-contour-hybrid.png
"""

from PIL import Image, ImageDraw
import numpy as np
import cv2
import os

SRC = "src/assets/images/PIA12773~orig.jpg"
OUT_DIR = "src/assets/images"

STEP = 4
LEVELS = 20
OUTPUT_SIZE = 1040
CROP_MARGIN = 0.04
MOON_THRESHOLD = 10
DARK_SIDE_FLOOR = 0.12
REAL_SIGNAL_CUTOFF = 5 / 255.0  # pixels above this keep the original scalar in hybrid mode

BG = (7, 14, 28)


def crop_moon(path, size=OUTPUT_SIZE):
    """Square-crop around the moon silhouette + rescale. Returns uint8 image."""
    im = Image.open(path).convert("L")
    src = np.asarray(im)
    mask = src > MOON_THRESHOLD
    ys, xs = np.where(mask)
    if ys.size == 0:
        return np.asarray(im.resize((size, size), Image.LANCZOS))

    y0, y1 = ys.min(), ys.max()
    x0, x1 = xs.min(), xs.max()
    subject_side = max(y1 - y0, x1 - x0)
    pad = int(subject_side * CROP_MARGIN)
    side = subject_side + pad * 2

    cx = (x0 + x1) // 2
    cy = (y0 + y1) // 2
    sh, sw = src.shape
    side = min(side, min(sw, sh))
    half = side // 2
    left = max(0, min(sw - side, cx - half))
    top = max(0, min(sh - side, cy - half))

    cropped = im.crop((left, top, left + side, top + side))
    cropped = cropped.resize((size, size), Image.LANCZOS)
    return np.asarray(cropped)


def field_gamma(u8):
    """Gamma lift: pulls terminator up without exploding the clipped interior."""
    arr = u8.astype(np.float32) / 255.0
    return np.power(arr, 0.5)


def field_clahe(u8):
    """CLAHE on the 8-bit crop, then normalise to [0,1]."""
    clahe = cv2.createCLAHE(clipLimit=3.0, tileGridSize=(16, 16))
    boosted = clahe.apply(u8)
    return boosted.astype(np.float32) / 255.0


def field_hybrid(u8):
    """Keep the real scalar where signal exists; mirror-fill pure shadow."""
    arr = u8.astype(np.float32) / 255.0
    mirrored = np.fliplr(arr)
    real = arr > REAL_SIGNAL_CUTOFF
    combined = np.where(real, arr, mirrored)
    silhouette = np.maximum(arr, mirrored) > (MOON_THRESHOLD / 255.0)
    return np.where(silhouette, np.maximum(combined, DARK_SIDE_FLOOR), combined)


def to_field(arr):
    """Downsample the per-pixel scalar into the marching-squares grid."""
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
    rows, cols = field.shape
    overlay = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    px = overlay.load()
    for r in range(rows - 1):
        for c in range(cols - 1):
            v = (
                field[r, c] + field[r, c + 1] + field[r + 1, c] + field[r + 1, c + 1]
            ) * 0.25
            rr = int(30 + v * 70)
            gg = int(70 + v * 120)
            bb = int(140 + v * 100)
            aa = int(40 + v * 70)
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


def render(arr, dst):
    field, w, h = to_field(arr)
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

    canvas.convert("RGB").save(dst, "PNG", optimize=True)
    print(f"wrote {dst} ({os.path.getsize(dst) / 1024:.1f} KiB)")


def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    u8 = crop_moon(SRC)

    render(field_gamma(u8), f"{OUT_DIR}/helene-contour-gamma.png")
    render(field_clahe(u8), f"{OUT_DIR}/helene-contour-clahe.png")
    render(field_hybrid(u8), f"{OUT_DIR}/helene-contour-hybrid.png")


if __name__ == "__main__":
    main()
