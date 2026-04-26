/**
 * Procedural card-background art.
 *
 * Implements Art_Combined approach: gradient strategy adapts to zone count,
 * zone colors cycle through geometry, radial glow, seeded RNG for deterministic rendering.
 *
 * Ref: docs/new_art_reference/CARD-ART-COMBINED.md
 */

import type { ReactNode } from "react";
import type { Card, GlyphPart } from "../../lib/types";
import type { ColorPalette, HexColor } from "../../lib/colors";

const ART_W = 190;
const ART_H = 270;

function hashSeed(str: string): number {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = ((h << 5) - h + str.charCodeAt(i)) | 0;
  }
  return Math.abs(h);
}

function seededRand(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function collectCodes(parts: GlyphPart[] | null | undefined): Set<string> {
  const out = new Set<string>();
  if (!parts) return out;
  for (const p of parts) {
    if (Array.isArray(p) && typeof p[0] === "string") out.add(p[0]);
  }
  return out;
}

function hasArrow(parts: GlyphPart[] | null | undefined): boolean {
  if (!parts) return false;
  return parts.some((p) => typeof p === "string" && p.trim() === "=>");
}

interface CardArtProps {
  card: Card;
  palette: ColorPalette;
  zoneColors: Record<string, HexColor>;
}

export function CardArt({ card, palette, zoneColors }: CardArtProps) {
  const seed = hashSeed(card.id);
  const rng = seededRand(seed);
  // Cards without listed zones (rare; tutorial/fallback) borrow the
  // workshop palette purely for art tinting — they remain undispatchable.
  const artZones = card.zones.length > 0 ? card.zones : ["shop"];
  const primaryZone = artZones[0];
  const W = ART_W;
  const H = ART_H;

  const zc = zoneColors[primaryZone] ?? "#888";
  const zc2 = zoneColors[artZones[1]] ?? zc;
  const zc3 = zoneColors[artZones[2]] ?? zc2;
  const zoneCol = (i: number) => zoneColors[artZones[i % artZones.length]] ?? zc;
  const useRadial = artZones.length >= 4;

  const oh = Math.max(1, card.rc || 1);
  const isCrew = card.type === "CREW";

  // Glyph-derived action flags
  const dispCodes = collectCodes(card.disp);
  const logCodes = collectCodes(card.logE);
  const hasDraw = dispCodes.has("D") || logCodes.has("D");
  const hasBurn = dispCodes.has("X") || logCodes.has("X");
  const hasCycle = dispCodes.has("W") || logCodes.has("W");
  const hasGain =
    dispCodes.has("S") ||
    dispCodes.has("P") ||
    dispCodes.has("T") ||
    dispCodes.has("M") ||
    logCodes.has("S") ||
    logCodes.has("P") ||
    logCodes.has("T") ||
    logCodes.has("M");
  const hasTrade = hasArrow(card.disp);

  // ── Gradient strategy ──
  const angle = Math.floor(rng() * 4) * 90;
  const gd =
    angle === 0
      ? { x1: "0%", y1: "0%", x2: "100%", y2: "100%" }
      : angle === 90
        ? { x1: "100%", y1: "0%", x2: "0%", y2: "100%" }
        : angle === 180
          ? { x1: "100%", y1: "100%", x2: "0%", y2: "0%" }
          : { x1: "0%", y1: "100%", x2: "100%", y2: "0%" };

  const zones = artZones;
  const gradStops: ReactNode[] = [];
  const radialDefs: ReactNode[] = [];
  const radialRects: ReactNode[] = [];

  if (!useRadial) {
    // Linear gradient for 1–3 zones
    if (zones.length === 1) {
      gradStops.push(
        <stop key="a" offset="0%" stopColor={zc} stopOpacity="0.32" />,
        <stop key="b" offset="55%" stopColor={palette.bg1} stopOpacity="0.90" />,
        <stop key="c" offset="100%" stopColor={zc} stopOpacity="0.16" />,
      );
    } else {
      // 2–3 zones with dark separators
      zones.forEach((z, i) => {
        const pct = Math.round((i / (zones.length - 1)) * 100);
        const col = zoneColors[z] ?? "#888";
        if (i > 0) {
          const midPct = Math.round(((i - 0.5) / (zones.length - 1)) * 100);
          gradStops.push(
            <stop key={`d${i}`} offset={`${midPct}%`} stopColor={palette.bg1} stopOpacity="0.88" />,
          );
        }
        const isEdge = i === 0 || i === zones.length - 1;
        gradStops.push(
          <stop
            key={`z${i}`}
            offset={`${pct}%`}
            stopColor={col}
            stopOpacity={isEdge ? "0.30" : "0.22"}
          />,
        );
      });
    }
  } else {
    // Multi-radial gradient for 4+ zones
    const regions: [number, number][] = [
      [0.18, 0.22],
      [0.82, 0.22],
      [0.5, 0.42],
      [0.18, 0.62],
      [0.82, 0.62],
      [0.38, 0.78],
      [0.65, 0.82],
    ];

    zones.forEach((z, i) => {
      const col = zoneColors[z] ?? "#888";
      const rgn = regions[i % regions.length];
      const cx = Math.round((rgn[0] + (rng() - 0.5) * 0.3) * W);
      const cy = Math.round((rgn[1] + (rng() - 0.5) * 0.3) * H);
      const r = Math.round(70 + rng() * 50);

      const gcx = (cx / W).toFixed(4);
      const gcy = (cy / H).toFixed(4);
      const gr = Math.max(r / W, r / H).toFixed(4);
      const id = `crg-${card.id}-${i}`;

      radialDefs.push(
        <radialGradient
          key={id}
          id={id}
          cx={gcx}
          cy={gcy}
          r={gr}
          fx={gcx}
          fy={gcy}
          gradientUnits="objectBoundingBox"
        >
          <stop offset="0%" stopColor={col} stopOpacity="0.28" />
          <stop offset="55%" stopColor={col} stopOpacity="0.10" />
          <stop offset="100%" stopColor={col} stopOpacity="0.00" />
        </radialGradient>,
      );

      radialRects.push(<rect key={id} width={W} height={H} fill={`url(#${id})`} />);
    });
  }

  // ── Radial glow (Layer 3) ──
  const glowX = W * 0.2 + rng() * W * 0.6;
  const glowY = 70 + rng() * 110;
  const glowR = 55 + rng() * 35;

  // ── Structural lines (zone color cycling) ──
  const lineType: "horizontal" | "radial" | "concentric" | "grid" = [
    "corp",
    "market",
  ].includes(primaryZone)
    ? "horizontal"
    : primaryZone === "explore"
      ? "radial"
      : ["local", "connect"].includes(primaryZone)
        ? "concentric"
        : "grid";

  const structLines: ReactNode[] = [];

  if (lineType === "horizontal") {
    for (let y = 15; y < H; y += 10 + rng() * 8) {
      const lc = zoneCol(Math.floor(y / 40));
      structLines.push(
        <line
          key={`s${y}`}
          x1="0"
          y1={y}
          x2={W}
          y2={y}
          stroke={lc}
          strokeWidth="0.5"
          opacity={0.1 + rng() * 0.08}
        />,
      );
    }
  } else if (lineType === "radial") {
    const cx = W * 0.3 + rng() * W * 0.4;
    const cy = 80 + rng() * 80;
    for (let a = 0; a < 360; a += 20 + rng() * 12) {
      const rad = (a * Math.PI) / 180;
      const lc = zoneCol(Math.floor(a / 90));
      structLines.push(
        <line
          key={`s${a}`}
          x1={cx}
          y1={cy}
          x2={cx + Math.cos(rad) * 110}
          y2={cy + Math.sin(rad) * 90}
          stroke={lc}
          strokeWidth="0.45"
          opacity={0.09 + rng() * 0.05}
        />,
      );
    }
  } else if (lineType === "concentric") {
    const cx = W * 0.3 + rng() * W * 0.4;
    const cy = 80 + rng() * 80;
    for (let r = 14; r < 100; r += 8 + rng() * 6) {
      const lc = zoneCol(Math.floor(r / 30));
      structLines.push(
        <circle
          key={`s${r}`}
          cx={cx}
          cy={cy}
          r={r}
          fill="none"
          stroke={lc}
          strokeWidth="0.4"
          opacity={0.09 + rng() * 0.06}
        />,
      );
    }
  } else {
    for (let x = 0; x < W; x += 14) {
      structLines.push(
        <line
          key={`sv${x}`}
          x1={x}
          y1="0"
          x2={x}
          y2={H}
          stroke={zoneCol(Math.floor(x / 28))}
          strokeWidth="0.3"
          opacity="0.07"
        />,
      );
    }
    for (let y = 0; y < H; y += 14) {
      structLines.push(
        <line
          key={`sh${y}`}
          x1="0"
          y1={y}
          x2={W}
          y2={y}
          stroke={zoneCol(Math.floor(y / 28) + 1)}
          strokeWidth="0.3"
          opacity="0.07"
        />,
      );
    }
  }

  // ── Pattern lines (OH → density) ──
  const patternLines: ReactNode[] = [];
  const spacing = Math.max(9, 25 - oh * 2);
  for (let y = 0; y < H; y += spacing) {
    patternLines.push(
      <line
        key={`p${y}`}
        x1="0"
        y1={y + rng() * 3}
        x2={W}
        y2={y + rng() * 3}
        stroke={zoneCol(Math.floor(y / 60))}
        strokeWidth={isCrew ? "0.55" : "0.32"}
        strokeDasharray={isCrew ? undefined : "3 6"}
        opacity={0.05 + rng() * 0.04}
      />,
    );
  }

  // ── Scattered shapes ──
  const shapeCount = 4 + Math.floor(rng() * 4);
  const shapes: ReactNode[] = [];
  for (let i = 0; i < shapeCount; i++) {
    const r = rng();
    const cx = 12 + rng() * (W - 24);
    const cy = 60 + rng() * 115;
    const size = 16 + rng() * 38;
    const sc = zoneCol(i);
    const sw = 0.7 + rng() * 1.1;
    const op = 0.08 + rng() * 0.18;

    if (r < 0.33) {
      shapes.push(
        <circle
          key={`g${i}`}
          cx={cx}
          cy={cy}
          r={size / 2}
          fill="none"
          stroke={sc}
          strokeWidth={sw}
          opacity={op}
        />,
      );
    } else if (r < 0.66) {
      shapes.push(
        <rect
          key={`g${i}`}
          x={cx - size / 2}
          y={cy - size / 2}
          width={size}
          height={size}
          fill="none"
          stroke={sc}
          strokeWidth={sw}
          opacity={op}
          transform={`rotate(${rng() * 45} ${cx} ${cy})`}
        />,
      );
    } else {
      const s = size * 0.47;
      shapes.push(
        <polygon
          key={`g${i}`}
          points={`${cx},${cy - s} ${cx + s * 0.87},${cy + s * 0.5} ${cx - s * 0.87},${cy + s * 0.5}`}
          fill="none"
          stroke={sc}
          strokeWidth={sw}
          opacity={op}
        />,
      );
    }
  }

  // ── Focal shape (action-driven) ──
  const fcx = W * 0.25 + rng() * W * 0.45;
  const fcy = 75 + rng() * 90;

  let focal: ReactNode = null;
  if (hasGain) {
    focal = (
      <>
        {[0, 1, 2, 3].map((i) => (
          <circle
            key={`f${i}`}
            cx={fcx}
            cy={fcy}
            r={18 + i * 14 + rng() * 6}
            fill="none"
            stroke={zoneCol(i)}
            strokeWidth={2.5 - i * 0.4}
            opacity={0.38 - i * 0.07}
          />
        ))}
      </>
    );
  } else if (hasDraw) {
    focal = (
      <>
        {[0, 1, 2, 3].map((i) => (
          <rect
            key={`f${i}`}
            x={fcx - 8 + i * 13}
            y={fcy - 26 + i * 9}
            width={16}
            height={24}
            fill={zoneCol(i)}
            opacity={0.14 + i * 0.07}
            rx="2"
            transform={`rotate(${-8 + i * 5} ${fcx - 8 + i * 13 + 8} ${fcy - 26 + i * 9 + 12})`}
          />
        ))}
      </>
    );
  } else if (hasBurn) {
    const s = 32 + rng() * 14;
    focal = (
      <>
        <polygon
          points={`${fcx},${fcy + s * 0.7} ${fcx - s * 0.6},${fcy - s * 0.3} ${fcx + s * 0.6},${fcy - s * 0.3}`}
          fill={palette.err1}
          fillOpacity="0.07"
          stroke={palette.err1}
          strokeWidth="2.5"
          opacity="0.42"
        />
        <line
          x1={fcx - s * 0.35}
          y1={fcy - s * 0.1}
          x2={fcx + s * 0.35}
          y2={fcy + s * 0.4}
          stroke={palette.err1}
          strokeWidth="2"
          opacity="0.32"
          strokeLinecap="round"
        />
        <line
          x1={fcx + s * 0.35}
          y1={fcy - s * 0.1}
          x2={fcx - s * 0.35}
          y2={fcy + s * 0.4}
          stroke={palette.err1}
          strokeWidth="2"
          opacity="0.32"
          strokeLinecap="round"
        />
      </>
    );
  } else if (hasCycle) {
    focal = (
      <>
        {[0, 120, 240].map((a, i) => {
          const rad = (a * Math.PI) / 180;
          const r = 28;
          return (
            <path
              key={`f${a}`}
              d={`M${fcx + Math.cos(rad) * r} ${fcy + Math.sin(rad) * r} A${r} ${r} 0 0 1 ${fcx + Math.cos(((a + 90) * Math.PI) / 180) * r} ${fcy + Math.sin(((a + 90) * Math.PI) / 180) * r}`}
              fill="none"
              stroke={zoneCol(i)}
              strokeWidth="2.5"
              opacity="0.38"
              strokeLinecap="round"
            />
          );
        })}
      </>
    );
  } else if (hasTrade) {
    focal = (
      <>
        <line
          x1={fcx - 35}
          y1={fcy}
          x2={fcx + 35}
          y2={fcy}
          stroke={zc}
          strokeWidth="2.5"
          opacity="0.32"
        />
        <line
          x1={fcx}
          y1={fcy - 28}
          x2={fcx}
          y2={fcy + 28}
          stroke={zc2}
          strokeWidth="2.5"
          opacity="0.32"
        />
        <circle cx={fcx} cy={fcy} r="8" fill={zc3} opacity="0.22" />
      </>
    );
  } else {
    focal = (
      <>
        {[0, 1, 2, 3, 4].map((i) => (
          <circle
            key={`f${i}`}
            cx={fcx - 15 + i * 10 + rng() * 8}
            cy={fcy - 8 + rng() * 16}
            r={4 + rng() * 6}
            fill={zoneCol(i)}
            opacity={0.18 + rng() * 0.14}
          />
        ))}
      </>
    );
  }

  // ── Clip shape ──
  const clipShape: "rect" | "circle" | "poly" = ["corp", "market"].includes(primaryZone)
    ? "rect"
    : ["local", "connect"].includes(primaryZone)
      ? "circle"
      : "poly";

  const clipPoints = `${W / 2},10 ${W - 12},${H * 0.25} ${W - 18},${H - 22} ${18},${H - 22} ${12},${H * 0.25}`;

  // ── OH dots ──
  const ohDots: ReactNode[] = [];
  for (let i = 0; i < Math.min(oh, 7); i++) {
    ohDots.push(
      <circle key={`oh${i}`} cx={12 + i * 10} cy={H - 8} r="2.5" fill={zoneCol(i)} opacity={0.14 + i * 0.03} />,
    );
  }

  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" preserveAspectRatio="xMidYMid slice" style={{ display: "block" }}>
      <defs>
        {!useRadial && (
          <linearGradient id={`cg-${card.id}`} {...gd}>
            {gradStops}
          </linearGradient>
        )}
        {useRadial && radialDefs}
        <filter id={`cglow-${card.id}`}>
          <feGaussianBlur stdDeviation="14" />
        </filter>
        <clipPath id={`cc-${card.id}`}>
          {clipShape === "rect" ? (
            <rect x="10" y="10" width={W - 20} height={H - 20} rx="6" />
          ) : clipShape === "circle" ? (
            <circle cx={W / 2} cy={130} r="78" />
          ) : (
            <polygon points={clipPoints} />
          )}
        </clipPath>
      </defs>

      {/* L1: base */}
      <rect width={W} height={H} fill={palette.bg1} />

      {/* L2: gradient field */}
      {!useRadial ? <rect width={W} height={H} fill={`url(#cg-${card.id})`} /> : radialRects}

      {/* L3: radial glow */}
      <circle cx={glowX} cy={glowY} r={glowR} fill={zc} opacity="0.14" filter={`url(#cglow-${card.id})`} />

      {/* L4: clipped content */}
      <g clipPath={`url(#cc-${card.id})`}>
        {patternLines}
        {structLines}
        {focal}
      </g>

      {/* L5: clip outline */}
      {clipShape === "rect" ? (
        <rect x="10" y="10" width={W - 20} height={H - 20} rx="6" fill="none" stroke={zc} strokeWidth="0.6" opacity="0.12" />
      ) : clipShape === "circle" ? (
        <circle cx={W / 2} cy={130} r="78" fill="none" stroke={zc} strokeWidth="0.6" opacity="0.12" />
      ) : (
        <polygon points={clipPoints} fill="none" stroke={zc} strokeWidth="0.6" opacity="0.12" />
      )}

      {/* L6: scattered shapes (unclipped) */}
      {shapes}

      {/* L7: OH dots + CREW brackets */}
      {ohDots}
      {isCrew && (
        <>
          <path d="M3 18 L3 3 L18 3" fill="none" stroke={palette.pri} strokeWidth="1" opacity="0.20" />
          <path d={`M${W - 3} ${H - 18} L${W - 3} ${H - 3} L${W - 18} ${H - 3}`} fill="none" stroke={palette.pri} strokeWidth="1" opacity="0.20" />
        </>
      )}
    </svg>
  );
}
