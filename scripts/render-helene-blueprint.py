"""
One-shot: render a blueprint-style contour map of Helene from the raw JPG.

Implements the marching-squares pipeline from docs/contour-blueprint-SKILL.md:
 - Scalar field = gamma-lifted luminance of the source image.
 - 28 contour levels, step=4 (cell size in render-resolution pixels).
 - Hybrid render: filled elevation bands underneath, contour lines on top.
 - Major every 5th line, thicker + brighter.
 - Rendered at 2× supersample then Lanczos-downsampled for antialiased edges.
 - Fill bands get a light gaussian blur so elevation tinting reads smooth
   rather than as blocky cells.

Output: src/assets/images/helene-contour.webp (OUTPUT_SIZE², blueprint baked).
"""

from PIL import Image, ImageDraw, ImageFilter
import numpy as np
import os
import sys

if len(sys.argv) < 3:
    print(f"Usage: {sys.argv[0]} <src_image> <dst_webp>")
    sys.exit(1)

SRC = sys.argv[1]
DST = sys.argv[2]

# Final output size. Rendering happens at OUTPUT_SIZE*SUPERSAMPLE, then we
# Lanczos-downsample to OUTPUT_SIZE for antialiased contour lines.
OUTPUT_SIZE = 2048
SUPERSAMPLE = 2
RENDER_SIZE = OUTPUT_SIZE * SUPERSAMPLE

STEP = 4  # contour grid stride in render-resolution pixels
LEVELS = 28
# Fraction of the subject dimension to leave as margin on each side.
CROP_MARGIN = 0.04
# Brightness threshold (0..255) used to detect the moon silhouette.
MOON_THRESHOLD = 10
# Gamma exponent applied to the normalised luminance before contouring. 0.5
# pulls up the terminator band (which carries real signal) without inflating
# the pure-black interior of the unlit hemisphere.
GAMMA = 0.5
# Blur radius applied to the elevation-fill layer (in render-res pixels) to
# soften per-cell colour jumps into smooth gradients.
FILL_BLUR = 2.5

BG = (7, 14, 28)  # #070e1c


def extract_moon(path, size=RENDER_SIZE):
    """Crop to the moon's square bounding box + margin, rescale, then apply a
    gamma lift so the terminator zone contributes more contour detail.
    """
    im = Image.open(path).convert("L")
    src = np.asarray(im)
    mask = src > MOON_THRESHOLD
    ys, xs = np.where(mask)
    if ys.size == 0:
        im = im.resize((size, size), Image.LANCZOS)
        return np.power(np.asarray(im, dtype=np.float32) / 255.0, GAMMA)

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
    arr = np.asarray(cropped, dtype=np.float32) / 255.0
    return np.power(arr, GAMMA)


def load_field(path):
    arr = extract_moon(path)
    h, w = arr.shape
    # Downsample with stride=STEP; arr is already rescaled to RENDER_SIZE.
    field = arr[::STEP, ::STEP].copy()
    # Ensure we cover the far edge — pad one extra row/col by repeating.
    if field.shape[0] * STEP < h:
        field = np.vstack([field, arr[h - 1 :: STEP, ::STEP][:1]])
    if field.shape[1] * STEP < w:
        field = np.hstack([field, arr[::STEP, w - 1 :: STEP][:, :1]])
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


def fill_bands(field, w, h):
    """Build a blurred elevation-fill RGBA overlay sized to (w, h).

    Numpy-vectorised: compute per-cell average, map to tinted colour, upsample
    by STEP with np.repeat, then apply gaussian blur to erase cell boundaries.
    """
    # Per-cell elevation = mean of 4 corners.
    cell = (
        field[:-1, :-1] + field[:-1, 1:] + field[1:, :-1] + field[1:, 1:]
    ) * 0.25
    # Tint: deep blue at low elevation → paler blue at peaks.
    r = (30 + cell * 70).astype(np.uint8)
    g = (70 + cell * 120).astype(np.uint8)
    b = (140 + cell * 100).astype(np.uint8)
    a = (40 + cell * 70).astype(np.uint8)
    rgba = np.stack([r, g, b, a], axis=-1)  # (rows-1, cols-1, 4)
    # Upsample by STEP with np.repeat, then crop to (h, w) in case of over-shoot.
    up = np.repeat(np.repeat(rgba, STEP, axis=0), STEP, axis=1)
    up = up[:h, :w]
    # Pad if under — fill with the last row/col.
    if up.shape[0] < h:
        pad_rows = h - up.shape[0]
        up = np.vstack([up, np.repeat(up[-1:], pad_rows, axis=0)])
    if up.shape[1] < w:
        pad_cols = w - up.shape[1]
        up = np.hstack([up, np.repeat(up[:, -1:], pad_cols, axis=1)])
    overlay = Image.fromarray(up, mode="RGBA")
    return overlay.filter(ImageFilter.GaussianBlur(radius=FILL_BLUR))


def main():
    field, w, h = load_field(SRC)
    canvas = Image.new("RGBA", (w, h), BG + (255,))

    canvas.alpha_composite(fill_bands(field, w, h))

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
        # Widths are in render-resolution px; SUPERSAMPLE=2 means final widths
        # of ~1px minor / ~2px major after downsample.
        width = 4 if is_major else 2
        march(field, t, ld, rgba, width)
    canvas.alpha_composite(lines_layer)

    # Antialiased downsample to final output size.
    final = canvas.resize((OUTPUT_SIZE, OUTPUT_SIZE), Image.LANCZOS)

    os.makedirs(os.path.dirname(DST), exist_ok=True)
    final.convert("RGB").save(DST, "WEBP", quality=88, method=6)
    print(f"wrote {DST} ({os.path.getsize(DST) / 1024:.1f} KiB)")


if __name__ == "__main__":
    main()
