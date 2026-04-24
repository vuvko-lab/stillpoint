/**
 * Procedural card-background art.
 *
 * Seven SVG layers composed per-card from its id (→ seed), zones
 * (→ gradient, clip shape, structural-line type), type (→ line style),
 * OH (→ pattern density), and glyph codes (→ focal shape).
 *
 * Spec: docs/ds4-stillpoint-design-reference/CARD-DESIGN-SYSTEM.md §2.
 */

import type { ReactNode } from "react";
import type { Card, GlyphPart } from "../../lib/types";
import type { ColorPalette, HexColor } from "../../lib/colors";

const ART_W = 190;
const ART_H = 270;

// Zone positions projected from MapBoard ZONE_POS into card art canvas (190×270)
const ZONE_ART_POS: Record<string, [number, number]> = {
  explore: [19, 16],
  corp: [133, 11],
  local: [8, 108],
  connect: [68, 97],
  market: [125, 97],
  shop: [19, 189],
  docks: [76, 189],
};

// Zone-specific noise turbulence parameters
interface NoiseConfig {
  type: "fractalNoise" | "turbulence";
  freqXRange: [number, number];
  freqYRange: [number, number];
  octavesRange: [number, number];
  sharpen: boolean;
  displace: number;
  contrast: boolean;
}

const ZONE_NOISE: Record<string, NoiseConfig> = {
  corp: {
    type: "fractalNoise",
    freqXRange: [0.008, 0.018],
    freqYRange: [0.035, 0.06],
    octavesRange: [2, 3],
    sharpen: true,
    displace: 0,
    contrast: false,
  },
  local: {
    type: "turbulence",
    freqXRange: [0.015, 0.025],
    freqYRange: [0.015, 0.025],
    octavesRange: [4, 6],
    sharpen: false,
    displace: 0,
    contrast: false,
  },
  explore: {
    type: "fractalNoise",
    freqXRange: [0.04, 0.08],
    freqYRange: [0.04, 0.08],
    octavesRange: [5, 7],
    sharpen: false,
    displace: 8,
    contrast: false,
  },
  market: {
    type: "turbulence",
    freqXRange: [0.03, 0.05],
    freqYRange: [0.008, 0.016],
    octavesRange: [2, 4],
    sharpen: false,
    displace: 0,
    contrast: false,
  },
  connect: {
    type: "fractalNoise",
    freqXRange: [0.006, 0.012],
    freqYRange: [0.006, 0.012],
    octavesRange: [2, 3],
    sharpen: false,
    displace: 0,
    contrast: false,
  },
  shop: {
    type: "turbulence",
    freqXRange: [0.05, 0.09],
    freqYRange: [0.05, 0.09],
    octavesRange: [2, 3],
    sharpen: false,
    displace: 0,
    contrast: true,
  },
  docks: {
    type: "turbulence",
    freqXRange: [0.02, 0.04],
    freqYRange: [0.04, 0.08],
    octavesRange: [3, 5],
    sharpen: false,
    displace: 12,
    contrast: false,
  },
};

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
  const primaryZone = card.zones[0] ?? "market";
  const zc = zoneColors[primaryZone] ?? "#888";
  const oh = Math.max(1, card.rc || 1);
  const isCrew = card.type === "CREW";
  const W = ART_W;
  const H = ART_H;
  const filterId = `cturb-${card.id}`;

  // Debug logging
  if (typeof window !== "undefined" && process.env.NODE_ENV === "development") {
    const w = window as any;
    if (!w.__cardArtDebugLogged) w.__cardArtDebugLogged = {};
    if (!w.__cardArtDebugLogged[card.id]) {
      console.log(`[CardArt] ${card.id}:`, {
        card: { id: card.id, name: card.name, zones: card.zones, type: card.type },
        primaryZone,
        zoneColor: zc,
        allZoneColors: zoneColors,
        zoneColorKeys: Object.keys(zoneColors),
        palette: { pri: palette.pri, dim: palette.dim, bg1: palette.bg1 },
      });
      w.__cardArtDebugLogged[card.id] = true;
    }
  }

  // Glyph-derived action flags (drives focal shape).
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

  // ── Turbulence (zone-specific noise persona) ──
  const noiseConfig = ZONE_NOISE[primaryZone] ?? ZONE_NOISE.market;
  const [freqXMin, freqXMax] = noiseConfig.freqXRange;
  const [freqYMin, freqYMax] = noiseConfig.freqYRange;
  const [octMin, octMax] = noiseConfig.octavesRange;
  const freq1 = (freqXMin + rng() * (freqXMax - freqXMin)).toFixed(3);
  const freq2 = (freqYMin + rng() * (freqYMax - freqYMin)).toFixed(3);
  const octaves = Math.floor(octMin + rng() * (octMax - octMin));

  if (typeof window !== "undefined" && process.env.NODE_ENV === "development") {
    const w = window as any;
    if (!w.__cardArtNoiseDebugLogged) w.__cardArtNoiseDebugLogged = {};
    if (!w.__cardArtNoiseDebugLogged[card.id]) {
      console.log(`[CardArt Noise] ${card.id}:`, {
        primaryZone,
        noiseType: noiseConfig.type,
        freqX: `${freq1}`,
        freqY: `${freq2}`,
        octaves,
        config: noiseConfig,
      });
      w.__cardArtNoiseDebugLogged[card.id] = true;
    }
  }

  // ── Spatial zone gradients (one radial per zone) ──
  const diagonal = Math.sqrt(W * W + H * H);
  const gradientDefs: ReactNode[] = card.zones.slice(0, 4).map((z, i) => {
    const pos = ZONE_ART_POS[z] ?? [W / 2, H / 2];
    const gradColor = zoneColors[z] ?? "#888";
    if (typeof window !== "undefined" && process.env.NODE_ENV === "development") {
      const w = window as any;
      if (!w.__cardArtGradDebugLogged) w.__cardArtGradDebugLogged = {};
      const logKey = `${card.id}-${z}`;
      if (!w.__cardArtGradDebugLogged[logKey]) {
        console.log(`[CardArt Gradient] ${card.id} zone ${z}:`, {
          zone: z,
          pos,
          color: gradColor,
          hasZoneArtPos: z in ZONE_ART_POS,
          hasZoneColor: z in zoneColors,
        });
        w.__cardArtGradDebugLogged[logKey] = true;
      }
    }
    return (
      <radialGradient
        key={`zgr-${z}-${i}`}
        id={`zgr-${card.id}-${i}`}
        cx={`${pos[0]}`}
        cy={`${pos[1]}`}
        r={diagonal}
      >
        <stop offset="0%" stopColor={gradColor} stopOpacity="1.0" />
        <stop offset="100%" stopColor={gradColor} stopOpacity="0" />
      </radialGradient>
    );
  });

  // ── Pattern lines (OH → density, type → style) ──
  const patternLines: ReactNode[] = [];
  const spacing = Math.max(8, 24 - oh * 2);
  for (let y = 0; y < H; y += spacing) {
    patternLines.push(
      <line
        key={`p${y}`}
        x1="0"
        y1={y + rng() * 4}
        x2={W}
        y2={y + rng() * 4}
        stroke={zc}
        strokeWidth={isCrew ? 0.6 : 0.35}
        strokeDasharray={isCrew ? undefined : "3 5"}
        opacity={0.04 + rng() * 0.04}
      />,
    );
  }

  // ── Structural lines (zone-specific) ──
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
    for (let y = 15; y < H; y += 12 + rng() * 10) {
      structLines.push(
        <line
          key={`s${y}`}
          x1="0"
          y1={y}
          x2={W}
          y2={y}
          stroke={zc}
          strokeWidth="0.4"
          opacity={0.08 + rng() * 0.06}
        />,
      );
    }
  } else if (lineType === "radial") {
    for (let a = 0; a < 360; a += 25 + rng() * 15) {
      const rad = (a * Math.PI) / 180;
      structLines.push(
        <line
          key={`s${a}`}
          x1={W / 2}
          y1={130}
          x2={W / 2 + Math.cos(rad) * 100}
          y2={130 + Math.sin(rad) * 85}
          stroke={zc}
          strokeWidth="0.4"
          opacity="0.06"
        />,
      );
    }
  } else if (lineType === "concentric") {
    for (let r = 12; r < 90; r += 9 + rng() * 6) {
      structLines.push(
        <circle
          key={`s${r}`}
          cx={W / 2}
          cy={130}
          r={r}
          fill="none"
          stroke={zc}
          strokeWidth="0.35"
          opacity="0.06"
        />,
      );
    }
  } else {
    for (let x = 0; x < W; x += 16) {
      structLines.push(
        <line
          key={`sv${x}`}
          x1={x}
          y1="0"
          x2={x}
          y2={H}
          stroke={zc}
          strokeWidth="0.25"
          opacity="0.05"
        />,
      );
    }
    for (let y = 0; y < H; y += 16) {
      structLines.push(
        <line
          key={`sh${y}`}
          x1="0"
          y1={y}
          x2={W}
          y2={y}
          stroke={zc}
          strokeWidth="0.25"
          opacity="0.05"
        />,
      );
    }
  }

  // ── Scattered geometry ──
  const shapeCount = 3 + Math.floor(rng() * 4);
  const shapes: ReactNode[] = [];
  for (let i = 0; i < shapeCount; i++) {
    const r = rng();
    const cx = 15 + rng() * (W - 30);
    const cy = 65 + rng() * 110;
    const size = 14 + rng() * 35;
    const opacity = 0.05 + rng() * 0.12;
    if (r < 0.33) {
      shapes.push(
        <circle
          key={`g${i}`}
          cx={cx}
          cy={cy}
          r={size / 2}
          fill="none"
          stroke={zc}
          strokeWidth={0.6 + rng() * 0.8}
          opacity={opacity}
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
          stroke={zc}
          strokeWidth={0.6 + rng() * 0.8}
          opacity={opacity}
          transform={`rotate(${rng() * 45} ${cx} ${cy})`}
        />,
      );
    } else {
      const s = size * 0.45;
      shapes.push(
        <polygon
          key={`g${i}`}
          points={`${cx},${cy - s} ${cx + s * 0.87},${cy + s * 0.5} ${cx - s * 0.87},${cy + s * 0.5}`}
          fill="none"
          stroke={zc}
          strokeWidth={0.6 + rng() * 0.8}
          opacity={opacity}
        />,
      );
    }
  }

  // ── Focal shape (action → shape) ──
  const fcx = W * 0.25 + rng() * W * 0.45;
  const fcy = 75 + rng() * 90;
  let focal: ReactNode = null;
  if (hasTrade) {
    const secondary =
      card.zones[1] && zoneColors[card.zones[1]] ? zoneColors[card.zones[1]] : palette.pri;
    focal = (
      <>
        <line
          x1={fcx - 35}
          y1={fcy}
          x2={fcx + 35}
          y2={fcy}
          stroke={zc}
          strokeWidth="2.5"
          opacity="0.3"
        />
        <line
          x1={fcx}
          y1={fcy - 28}
          x2={fcx}
          y2={fcy + 28}
          stroke={secondary}
          strokeWidth="2.5"
          opacity="0.3"
        />
        <circle cx={fcx} cy={fcy} r="8" fill={zc} opacity="0.2" />
      </>
    );
  } else if (hasBurn) {
    const s = 32 + rng() * 14;
    focal = (
      <>
        <polygon
          points={`${fcx},${fcy + s * 0.7} ${fcx - s * 0.6},${fcy - s * 0.3} ${fcx + s * 0.6},${fcy - s * 0.3}`}
          fill={palette.err1}
          fillOpacity="0.06"
          stroke={palette.err1}
          strokeWidth="2.5"
          opacity="0.4"
        />
        <line
          x1={fcx - s * 0.35}
          y1={fcy - s * 0.1}
          x2={fcx + s * 0.35}
          y2={fcy + s * 0.4}
          stroke={palette.err1}
          strokeWidth="2"
          opacity="0.3"
          strokeLinecap="round"
        />
        <line
          x1={fcx + s * 0.35}
          y1={fcy - s * 0.1}
          x2={fcx - s * 0.35}
          y2={fcy + s * 0.4}
          stroke={palette.err1}
          strokeWidth="2"
          opacity="0.3"
          strokeLinecap="round"
        />
      </>
    );
  } else if (hasCycle) {
    focal = (
      <>
        {[0, 120, 240].map((a) => {
          const rad = (a * Math.PI) / 180;
          const r = 28;
          return (
            <path
              key={`f${a}`}
              d={`M${fcx + Math.cos(rad) * r} ${fcy + Math.sin(rad) * r} A${r} ${r} 0 0 1 ${fcx + Math.cos(((a + 90) * Math.PI) / 180) * r} ${fcy + Math.sin(((a + 90) * Math.PI) / 180) * r}`}
              fill="none"
              stroke={zc}
              strokeWidth="2.5"
              opacity="0.35"
              strokeLinecap="round"
            />
          );
        })}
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
            fill={zc}
            opacity={0.12 + i * 0.07}
            rx="2"
            transform={`rotate(${-8 + i * 5} ${fcx - 8 + i * 13 + 8} ${fcy - 26 + i * 9 + 12})`}
          />
        ))}
      </>
    );
  } else if (hasGain) {
    focal = (
      <>
        {[0, 1, 2, 3].map((i) => (
          <circle
            key={`f${i}`}
            cx={fcx}
            cy={fcy}
            r={18 + i * 14 + rng() * 6}
            fill="none"
            stroke={zc}
            strokeWidth={2.5 - i * 0.4}
            opacity={0.35 - i * 0.06}
          />
        ))}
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
            fill={zc}
            opacity={0.15 + rng() * 0.12}
          />
        ))}
      </>
    );
  }

  // ── Clip shape ──
  const clipShape: "rect" | "circle" | "poly" = ["corp", "market"].includes(
    primaryZone,
  )
    ? "rect"
    : ["local", "connect"].includes(primaryZone)
      ? "circle"
      : "poly";

  // ── OH dots (bottom row) ──
  const ohDots: ReactNode[] = [];
  for (let i = 0; i < Math.min(oh, 7); i++) {
    ohDots.push(
      <circle
        key={`oh${i}`}
        cx={12 + i * 10}
        cy={H - 8}
        r="2.5"
        fill={zc}
        opacity={0.1 + i * 0.02}
      />,
    );
  }

  const clipPoints = `${W / 2},10 ${W - 12},${H * 0.25} ${W - 18},${H - 22} ${18},${H - 22} ${12},${H * 0.25}`;

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      width="100%"
      height="100%"
      preserveAspectRatio="xMidYMid slice"
      style={{ display: "block" }}
    >
      <defs>
        <filter id={filterId} x="0" y="0" width="100%" height="100%">
          <feTurbulence
            type={noiseConfig.type}
            baseFrequency={`${freq1} ${freq2}`}
            numOctaves={octaves}
            seed={seed % 9999}
            result="noise"
          />
          {noiseConfig.displace > 0 && (
            <feDisplacementMap
              in="noise"
              in2="noise"
              scale={noiseConfig.displace}
              xChannelSelector="R"
              yChannelSelector="G"
              result="displaced"
            />
          )}
          <feColorMatrix
            type="matrix"
            in={noiseConfig.displace > 0 ? "displaced" : "noise"}
            result="colored"
            values={`0 0 0 0 ${(parseInt(zc.slice(1, 3), 16) / 255) * 0.25}
                     0 0 0 0 ${(parseInt(zc.slice(3, 5), 16) / 255) * 0.25}
                     0 0 0 0 ${(parseInt(zc.slice(5, 7), 16) / 255) * 0.25}
                     0 0 0.5 0`}
          />
          {noiseConfig.sharpen && (
            <feConvolveMatrix
              in="colored"
              kernelMatrix="0 -1 0 -1 5 -1 0 -1 0"
              divisor="1"
              result="sharpened"
            />
          )}
          {noiseConfig.contrast && (
            <feComponentTransfer
              in={noiseConfig.sharpen ? "sharpened" : "colored"}
              result="contrasted"
            >
              <feFuncR type="linear" slope="1.2" intercept="-0.1" />
              <feFuncG type="linear" slope="1.2" intercept="-0.1" />
              <feFuncB type="linear" slope="1.2" intercept="-0.1" />
            </feComponentTransfer>
          )}
        </filter>
        {gradientDefs}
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
      {/* L2: spatial zone gradients */}
      {card.zones.slice(0, 4).map((_, i) => (
        <rect
          key={`zgr-${i}`}
          width={W}
          height={H}
          fill={`url(#zgr-${card.id}-${i})`}
          style={{ mixBlendMode: "screen" }}
        />
      ))}
      {/* L3: turbulence noise */}
      <rect
        width={W}
        height={H}
        filter={`url(#${filterId})`}
        opacity="0.7"
      />
      {/* L4: clipped content */}
      <g clipPath={`url(#cc-${card.id})`}>
        {patternLines}
        {structLines}
        {focal}
      </g>
      {/* L5: clip outline */}
      {clipShape === "rect" ? (
        <rect
          x="10"
          y="10"
          width={W - 20}
          height={H - 20}
          rx="6"
          fill="none"
          stroke={zc}
          strokeWidth="0.5"
          opacity="0.08"
        />
      ) : clipShape === "circle" ? (
        <circle
          cx={W / 2}
          cy={130}
          r="78"
          fill="none"
          stroke={zc}
          strokeWidth="0.5"
          opacity="0.08"
        />
      ) : (
        <polygon
          points={clipPoints}
          fill="none"
          stroke={zc}
          strokeWidth="0.5"
          opacity="0.08"
        />
      )}
      {/* L6: scattered geometry (unclipped) */}
      {shapes}
      {/* L7: indicators */}
      {ohDots}
      {isCrew && (
        <>
          <path
            d="M3 18 L3 3 L18 3"
            fill="none"
            stroke={palette.pri}
            strokeWidth="1"
            opacity="0.18"
          />
          <path
            d={`M${W - 3} ${H - 18} L${W - 3} ${H - 3} L${W - 18} ${H - 3}`}
            fill="none"
            stroke={palette.pri}
            strokeWidth="1"
            opacity="0.18"
          />
        </>
      )}
    </svg>
  );
}
