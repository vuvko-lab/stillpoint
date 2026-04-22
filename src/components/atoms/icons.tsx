/**
 * Inline SVG icon registry for resources, actions, factions, and zones.
 *
 * Resource / faction / zone artwork is sourced from game-icons.net under
 * CC BY 3.0 (see CLAUDE.md "Icon attribution"). Action icons are
 * hand-authored 16×16 silhouettes that share a "card outline" family so
 * players read Draw / Discard / Burn as a set.
 *
 * Spec: docs/ds4-stillpoint-design-reference/CARD-DESIGN-SYSTEM.md §3.
 */

import type { ComponentType } from "react";

export interface IconProps {
  color?: string;
  size?: string | number;
}

const baseStyle = { display: "inline-block", verticalAlign: "middle" } as const;

function Svg512({ path, color, size }: { path: string; color: string; size: string | number }) {
  return (
    <svg viewBox="0 0 512 512" width={size} height={size} style={baseStyle}>
      <path d={path} fill={color} />
    </svg>
  );
}

// ── Action icons (16×16, hand-authored) ────────────────────────────────

export function IconDraw({ color = "#47d5a6", size = "1em" }: IconProps) {
  return (
    <svg viewBox="0 0 16 16" width={size} height={size} style={baseStyle}>
      <rect x="2.5" y="1.5" width="11" height="13" rx="1.5" fill="none" stroke={color} strokeWidth="1.4" />
      <path d="M8 11 L8 5" stroke={color} strokeWidth="1.5" strokeLinecap="round" />
      <path d="M5.5 7 L8 4 L10.5 7" fill="none" stroke={color} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function IconDiscard({ color = "#d94a4a", size = "1em" }: IconProps) {
  return (
    <svg viewBox="0 0 16 16" width={size} height={size} style={baseStyle}>
      <rect x="2.5" y="1.5" width="11" height="13" rx="1.5" fill="none" stroke={color} strokeWidth="1.4" />
      <path d="M8 5 L8 11" stroke={color} strokeWidth="1.5" strokeLinecap="round" />
      <path d="M5.5 9 L8 12 L10.5 9" fill="none" stroke={color} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function IconBurn({ color = "#d94a4a", size = "1em" }: IconProps) {
  return (
    <svg viewBox="0 0 16 16" width={size} height={size} style={baseStyle}>
      <rect x="2.5" y="1.5" width="11" height="13" rx="1.5" fill="none" stroke={color} strokeWidth="1.4" />
      <line x1="5" y1="5" x2="11" y2="11" stroke={color} strokeWidth="1.5" strokeLinecap="round" />
      <line x1="11" y1="5" x2="5" y2="11" stroke={color} strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

/** Random discard — dashed border signals the target is chosen randomly. */
export function IconRandomDiscard({ color = "#d94a4a", size = "1em" }: IconProps) {
  return (
    <svg viewBox="0 0 16 16" width={size} height={size} style={baseStyle}>
      <rect x="2.5" y="1.5" width="11" height="13" rx="1.5" fill="none" stroke={color} strokeWidth="1.4" strokeDasharray="2.5 1.5" />
      <path d="M8 5 L8 11" stroke={color} strokeWidth="1.5" strokeLinecap="round" />
      <path d="M5.5 9 L8 12 L10.5 9" fill="none" stroke={color} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Self-burn (burns after play) — same X shape as burn, muted to signal it targets this card. */
export function IconBurnSelf({ color = "#88869d", size = "1em" }: IconProps) {
  return (
    <svg viewBox="0 0 16 16" width={size} height={size} style={baseStyle}>
      <rect x="2.5" y="1.5" width="11" height="13" rx="1.5" fill="none" stroke={color} strokeWidth="1.4" />
      <line x1="5" y1="5" x2="11" y2="11" stroke={color} strokeWidth="1.5" strokeLinecap="round" />
      <line x1="11" y1="5" x2="5" y2="11" stroke={color} strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

export function IconCycle({ color = "#a86dd9", size = "1em" }: IconProps) {
  return (
    <svg viewBox="0 0 16 16" width={size} height={size} style={baseStyle}>
      <rect x="1" y="1.5" width="7" height="9.5" rx="1" fill="none" stroke={color} strokeWidth="1.2" />
      <rect x="5" y="5.5" width="7" height="9.5" rx="1" fill="none" stroke={color} strokeWidth="1.2" />
      <path d="M10.5 3.5 A3 3 0 1 1 14 7" fill="none" stroke={color} strokeWidth="1.2" strokeLinecap="round" />
      <path d="M13 6 L14.5 7.5 L14 5" fill="none" stroke={color} strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function IconAction({ color = "#47d5a6", size = "1em" }: IconProps) {
  return (
    <svg viewBox="0 0 16 16" width={size} height={size} style={baseStyle}>
      <circle cx="8" cy="8" r="6.5" fill="none" stroke={color} strokeWidth="1.3" />
      <path d="M9.5 3 L6.5 8.5 H9.5 L7 13" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function IconProgress({ color = "#d45b5b", size = "1em" }: IconProps) {
  return (
    <svg viewBox="0 0 16 16" width={size} height={size} style={baseStyle}>
      <path d="M3 3 L9 8 L3 13" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M8 3 L14 8 L8 13" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function IconMenu({ color = "currentColor", size = "1em" }: IconProps) {
  return (
    <svg viewBox="0 0 16 16" width={size} height={size} style={baseStyle}>
      <rect y="2" width="16" height="2" rx="1" fill={color} />
      <rect y="7" width="16" height="2" rx="1" fill={color} />
      <rect y="12" width="16" height="2" rx="1" fill={color} />
    </svg>
  );
}

// ── Resource icons (game-icons.net, CC BY 3.0) ─────────────────────────

// bouncing-spring — Lorc
export const SCRAP_PATH =
  "M256 23.07c-58.1 0-110.7 6.28-149.4 16.71-19.39 5.22-35.31 11.4-47.09 18.9-5.67 3.61-10.62 7.73-14.25 12.39C38.9 97.64 39.09 142.1 39 152c0 12.2 8.74 21.9 20.51 29.4 7.93 5 17.73 9.5 29.2 13.5-2.7 6.9-3.89 14.5-3.89 22.1 0 11.4 2.67 23 9.22 32-6.55 9-9.22 20.6-9.22 32 0 11.4 2.67 23 9.22 32-6.55 9-9.22 20.6-9.22 32 0 11.4 2.67 23 9.22 32-6.55 9-9.22 20.6-9.22 32 0 14.6 4.31 29.7 15.68 39 45.6 37.4 127.2 47.9 198.6 36.6 35.8-5.7 69.1-17 94.1-34.6 8.7-6.2 16.4-13.2 22.7-21 .8 3.8 1.3 7.8 1.3 12h18c0-11.5-2.4-22.2-6.8-32 4.4-9.8 6.8-20.5 6.8-32s-2.4-22.2-6.8-32c4.4-9.8 6.8-20.5 6.8-32s-2.4-22.2-6.8-32c4.4-9.8 6.8-20.5 6.8-32s-2.4-22.2-6.8-32c3.7-8.3 6-17.1 6.6-26.6 6.6-2.8 12.4-5.8 17.5-9 11.8-7.5 20.5-17.2 20.5-29.4-.2-11.2-2.2-64.7-6.2-80.93-3.7-4.66-8.6-8.78-14.3-12.39-11.8-7.5-27.7-13.68-47.1-18.9-38.7-10.43-91.3-16.71-149.4-16.71zm-9 18.23c29.3.16 59.8 1.15 71.2 2.72-23.9 21.22-54.7 65.38-55.3 90.28-49.3 1.1-88.2-2.6-115.6-7.2 7.8-10.5 19.7-22.9 33.9-35.48 19.2-16.97 42.5-34.6 65.8-50.32zm-31.7.2c-16.4 11.88-32.2 24.34-46 36.65-17.8 15.72-32.4 30.85-41.4 45.25-18.6-4.2-28.18-8.1-28.09-9.1 18.39-29.69 50.29-54.89 85.49-71.06 5.1-.89 16.2-1.45 30-1.74zM57 115.7c.82.6 1.65 1.2 2.51 1.7 11.78 7.5 27.7 13.7 47.09 18.9C145.3 146.7 197.9 153 256 153c58.1 0 110.7-6.3 149.4-16.7 19.4-5.2 35.3-11.4 47.1-18.9.9-.5 1.7-1.1 2.5-1.7.7 12.2.4 29.2 0 36.3 0 3.2-2.9 8.3-12.2 14.2-9.3 5.9-23.8 11.8-42.1 16.7-36.5 9.8-87.9 16.1-144.7 16.1-56.8 0-108.2-6.3-144.7-16.1-18.3-4.9-32.85-10.8-42.12-16.7C52.68 156.7 57 134.4 57 115.7zm49.3 84.5c.1 0 .2.1.3.1 14.1 3.3 32 10.6 39.4 16.7-14.1 5.2-27.1 11.7-38.3 19.6-2.9-5.1-4.9-12.1-4.9-19.6 0-6.2 1.4-12.1 3.5-16.8zm290.6 2.3c4.5 4.5 8.4 9.4 11.5 14.5-4.6 7.6-10.8 14.5-18.5 20.9-12.8-8.5-27.5-15.4-43.5-20.9 23-5.8 33.8-10.7 50.5-14.5zm-84.8 23.7c23.3 5.1 44.6 12.7 61.8 22.8-17.2 10.1-38.5 17.7-61.8 22.8-4.3-.9-8.6-1.7-13-2.4-39.4-6.2-81.9-5.8-119.7 2.1-22.2-5-42.2-12.5-57.7-22.5 15.5-10 35.5-17.5 57.7-22.5 37.8 7.9 80.3 8.3 119.7 2.1 4.4-.7 8.7-1.5 13-2.4zM415.9 237c.8 3.8 1.3 7.8 1.3 12s-.5 8.2-1.3 12c-3.4-4.2-7.3-8.2-11.5-12 4.2-3.8 8.1-7.8 11.5-12zm-26 23.1c7.7 6.4 13.9 13.3 18.5 20.9-4.6 7.6-10.8 14.5-18.5 20.9-12.8-8.5-27.5-15.4-43.5-20.9 16-5.5 30.7-12.4 43.5-20.9zm-282.2 1.3c11.2 7.9 24.2 14.4 38.3 19.6-14.1 5.2-27.1 11.7-38.3 19.6-2.9-5.1-4.9-12.1-4.9-19.6 0-7.5 2-14.5 4.9-19.6zm204.4 28.8c23.3 5.1 44.6 12.7 61.8 22.8-17.2 10.1-38.5 17.7-61.8 22.8-4.3-.9-8.6-1.7-13-2.4-39.4-6.2-81.9-5.8-119.7 2.1-22.2-5-42.2-12.5-57.7-22.5 15.5-10 35.5-17.5 57.7-22.5 37.8 7.9 80.3 8.3 119.7 2.1 4.4-.7 8.7-1.5 13-2.4zM415.9 301c.8 3.8 1.3 7.8 1.3 12s-.5 8.2-1.3 12c-3.4-4.2-7.3-8.2-11.5-12 4.2-3.8 8.1-7.8 11.5-12zm-26 23.1c7.7 6.4 13.9 13.3 18.5 20.9-4.6 7.6-10.8 14.5-18.5 20.9-12.8-8.5-27.5-15.4-43.5-20.9 16-5.5 30.7-12.4 43.5-20.9zm-282.2 1.3c11.2 7.9 24.2 14.4 38.3 19.6-14.1 5.2-27.1 11.7-38.3 19.6-2.9-5.1-4.9-12.1-4.9-19.6 0-7.5 2-14.5 4.9-19.6zm204.4 28.8c23.3 5.1 44.6 12.7 61.8 22.8-21 12.3-48.2 21.1-77.6 25.8-62.2 9.9-133.7.5-174.6-25.8 15.5-10 35.5-17.5 57.7-22.5 37.8 7.9 80.3 8.3 119.7 2.1 4.4-.7 8.7-1.5 13-2.4zM415.9 365c.8 3.8 1.3 7.8 1.3 12s-.5 8.2-1.3 12c-3.4-4.2-7.3-8.2-11.5-12 4.2-3.8 8.1-7.8 11.5-12zm-26 23.1c7.7 6.4 13.9 13.3 18.5 20.9-5.9 9.8-14.5 18.5-25.6 26.2-21.8 15.4-52.7 26.2-86.5 31.6-67.5 10.7-145.9-1.2-184.4-32.8-5.1-4.2-9.1-14.3-9.1-25 0-7.5 2-14.5 4.9-19.6 46.7 33 123.6 41.9 191.4 31.2 34.3-5.5 66.1-16.1 90.8-32.5z";

// pokecog — Delapouite
export const PARTS_PATH =
  "m235.045 25.752-41.775 8.215 6.894 35.947c-19.303 5.91-37.997 14.43-54.643 25.852l-23.834-27.78L89.04 96.158l24.433 27.988c-13.495 14.454-25.328 31.203-34.16 49.78L44.64 161.813l-14.203 40.652 34.674 12.11c-4.54 19.832-5.6 40.113-4.057 59.624l-36.547 6.685 8.006 42.37 35.947-6.896c5.91 19.303 15.235 37.61 26.657 54.255L67.34 394.45l27.572 32.44 27.78-23.837c14.537 13.64 31.05 25.255 49.78 34.158l-12.115 34.675 40.653 14.2 12.11-34.67c20.202 4.695 40.354 5.885 60.222 4.267l6.894 35.947 41.774-8.214-6.895-35.947c19.304-5.912 38-14.43 54.645-25.853l23.836 27.778 32.646-28.17-24.433-27.99c13.355-14.305 25.153-30.836 33.948-49.18l34.674 12.113 14.2-40.652-34.673-12.112c4.654-20.034 5.825-40.508 4.27-60.22l36.543-6.688-8.003-42.37-35.948 6.894c-5.91-19.304-15.237-37.608-26.66-54.254l27.78-23.836-27.573-32.438-27.78 23.836c-14.538-13.64-31.05-25.257-49.78-34.16l11.905-34.076-40.65-14.2v.003L302.16 65.97c-20.2-4.698-40.35-5.887-60.22-4.27l-6.895-35.948zm23.178 87.603c28.01.105 56.29 8.287 81.183 25.24 59.008 40.186 79.122 116.127 51.112 179.13l-57.065-38.862c8.25-31.382-3.378-65.89-31.715-85.19-28.34-19.3-64.227-17.152-90.408 2.02l-57.316-39.033c27.96-28.41 65.826-43.448 104.21-43.305zM124.7 199.582l56.89 38.744c-8.423 31.474 2.948 66.307 31.39 85.676 28.44 19.37 65.5 17.52 91.7-1.848l56.625 38.565c-48.347 49.327-126.52 58.51-185.614 18.266C116.6 338.742 96.51 262.64 124.7 199.582zm132.87 14.29a44.75 44.75 0 0 1 25.102 7.798c20.516 13.973 25.83 41.964 11.857 62.48-13.972 20.517-41.967 25.827-62.483 11.856-20.516-13.972-25.827-41.964-11.856-62.48 8.734-12.823 22.942-19.707 37.38-19.655z";

// credits-currency — Skoll
export const CREDITS_PATH =
  "M224 22v63.46c-31.9 7.25-58.7 20.94-80.3 41.14-33.7 31.5-50.53 74.7-50.53 129.6 0 54.3 16.53 97.3 49.63 129 21.9 20.9 49 35 81.2 42.1V492h64v-59.4c21.5-.6 42.3-3.2 62.7-7.9 23.5-5.3 56.3-13.2 78.2-23.9l-16-163.8H302l-36 58.8h69.6l8 66.2c-16.2 6.2-36.3 7.1-54.6 7.1-33.5 0-59.4-9.8-77.7-29.5-18.3-19.6-27.4-47.4-27.4-83.4 0-36.4 9.4-64.3 28.3-83.8 19-19.6 46-29.4 80.9-29.4 18.9 0 37.7 2.7 56.4 8 18.9 5.3 33.8 13.4 52.8 24.2l-8-72.5c-18.4-8.35-26-12.66-46.9-16.94-18.9-3.94-38.7-6.06-59.4-6.38V22h-64z";

export const TECH_SVG = (color: string, size: number): string =>
  `<svg viewBox="0 0 16 16" width="${size}" height="${size}" style="display:inline-block">` +
  `<rect x="4" y="4" width="8" height="8" rx="1.5" fill="none" stroke="${color}" stroke-width="1.3"/>` +
  `<circle cx="8" cy="8" r="1.5" fill="${color}"/>` +
  `<line x1="8" y1="1" x2="8" y2="4" stroke="${color}" stroke-width="1.2" stroke-linecap="round"/>` +
  `<line x1="8" y1="12" x2="8" y2="15" stroke="${color}" stroke-width="1.2" stroke-linecap="round"/>` +
  `<line x1="1" y1="8" x2="4" y2="8" stroke="${color}" stroke-width="1.2" stroke-linecap="round"/>` +
  `<line x1="12" y1="8" x2="15" y2="8" stroke="${color}" stroke-width="1.2" stroke-linecap="round"/></svg>`;

export function IconScrap({ color = "#47d5a6", size = "1em" }: IconProps) {
  return <Svg512 path={SCRAP_PATH} color={color} size={size} />;
}

export function IconParts({ color = "#4077d1", size = "1em" }: IconProps) {
  return <Svg512 path={PARTS_PATH} color={color} size={size} />;
}

export function IconTech({ color = "#ade2ff", size = "1em" }: IconProps) {
  return (
    <svg viewBox="0 0 16 16" width={size} height={size} style={baseStyle}>
      <rect x="4" y="4" width="8" height="8" rx="1.5" fill="none" stroke={color} strokeWidth="1.3" />
      <circle cx="8" cy="8" r="1.5" fill={color} />
      <line x1="8" y1="1" x2="8" y2="4" stroke={color} strokeWidth="1.2" strokeLinecap="round" />
      <line x1="8" y1="12" x2="8" y2="15" stroke={color} strokeWidth="1.2" strokeLinecap="round" />
      <line x1="1" y1="8" x2="4" y2="8" stroke={color} strokeWidth="1.2" strokeLinecap="round" />
      <line x1="12" y1="8" x2="15" y2="8" stroke={color} strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  );
}

export function IconCredits({ color = "#d7ac61", size = "1em" }: IconProps) {
  return <Svg512 path={CREDITS_PATH} color={color} size={size} />;
}

export function IconReq({ color = "#ade2ff", size = "1em" }: IconProps) {
  return (
    <svg viewBox="0 0 16 16" width={size} height={size} style={baseStyle}>
      <rect
        x="3.5"
        y="3.5"
        width="9"
        height="9"
        rx="1.5"
        fill="none"
        stroke={color}
        strokeWidth="1.3"
        transform="rotate(45 8 8)"
      />
    </svg>
  );
}

// ── Faction icons (game-icons.net, CC BY 3.0, 512×512) ─────────────────

// riposte — Lorc (Corporate: thrust/defense emblem)
const CORP_PATH =
  "M264.8 14.86 243.5 130.7 133.8 98.86l64.3 83.04C8.624 261.7 55.82 556 383 486.7 274.4 499.9 66.42 382 240.6 284.1l7.2 73.1L305 258l114.4 26.8-74.7-85.2 80.3-69.2-111 5.5z";

// divided-square — Delapouite (Locals: quartered territory)
const LOCAL_PATH =
  "m247.196 26-104.38 104.358 104.38 104.391V26zm17.608 0v208.75l104.39-104.392L264.805 26zm116.838 116.805L277.25 247.196H486l-104.358-104.39zm-251.284.011L26 247.196h208.75l-104.392-104.38zM26 264.804l104.358 104.39 104.391-104.39H26zm251.25 0 104.392 104.38L486 264.804H277.25zm-30.054 12.447L142.782 381.64 247.196 486V277.25zm17.608 0V486l104.358-104.358L264.804 277.25z";

// microscope — Delapouite (Explorers: science/research)
const EXPLORE_PATH =
  "M367.717 25.318 325.94 63.475l49.953 38.296 26.002-50.247-34.178-26.205zm-62.71 41.608-38.562 49.242 70.936 55.66 38.604-49.12-70.978-55.782zm-50.495 64.28-58.035 73.85 118.628 88.885s3.513 2.384 5.48 5.904c2.02 3.612 1.81 6.935 1.81 6.935v128.544H297.14v-24.56H89.255v24.56H61.51v59.358h371.453V338.184a66.493 66.493 0 0 1-29.817 7.084c-36.706 0-66.463-29.758-66.462-66.465a66.462 66.462 0 0 1 33.26-57.48L254.51 131.206zM185 220.175l-68.21 87.103 112.83 1.668 27.495-34.984L185 220.175zm218.146 11.285a47.344 47.344 0 0 0-47.34 47.343 47.344 47.344 0 0 0 47.34 47.343 47.344 47.344 0 0 0 47.344-47.343 47.344 47.344 0 0 0-47.344-47.344zm0 17.67a29.674 29.674 0 0 1 29.676 29.673 29.674 29.674 0 0 1-29.676 29.674 29.674 29.674 0 0 1-29.673-29.674 29.674 29.674 0 0 1 29.673-29.674z";

const FACTION_PATHS: Record<string, string> = {
  corp: CORP_PATH,
  local: LOCAL_PATH,
  explore: EXPLORE_PATH,
};

export type FactionKey = "corp" | "local" | "explore";

export interface IconFactionProps extends IconProps {
  faction: FactionKey;
}

export function IconFaction({ faction, color = "#d7ac61", size = "1em" }: IconFactionProps) {
  const p = FACTION_PATHS[faction];
  if (!p) return null;
  return <Svg512 path={p} color={color} size={size} />;
}

export type InfluenceMode = "gain" | "spend";

export interface IconInfluenceProps {
  faction: FactionKey;
  color: string;
  mode: InfluenceMode;
  size?: number;
}

/**
 * Faction influence with a gain/spend arrow cap. The cap is a filled
 * triangle 5 viewBox-units above (gain) or below (spend) the faction
 * icon — rendered outside the SVG bounds via `overflow: visible`.
 */
export function IconInfluence({
  faction,
  color,
  mode,
  size = 16,
}: IconInfluenceProps) {
  const p = FACTION_PATHS[faction];
  if (!p) return null;
  const isGain = mode === "gain";
  const capColor = isGain ? "#47d5a6" : "#d94a4a";
  const F = 20;
  return (
    <svg
      viewBox={`0 0 ${F} ${F}`}
      width={`${size}px`}
      height={`${size}px`}
      style={{
        display: "inline-block",
        verticalAlign: "middle",
        overflow: "visible",
      }}
    >
      <svg x="0" y="0" width={F} height={F} viewBox="0 0 512 512">
        <path d={p} fill={color} fillOpacity="0.85" />
      </svg>
      {isGain ? (
        <path d={`M1 0 L${F / 2} -5 L${F - 1} 0 Z`} fill={capColor} />
      ) : (
        <path d={`M1 ${F} L${F / 2} ${F + 5} L${F - 1} ${F} Z`} fill={capColor} />
      )}
    </svg>
  );
}

// ── Zone icons (game-icons.net, CC BY 3.0, 512×512) ────────────────────

// defense-satellite — Delapouite (Open Market: trade station)
const MARKET_PATH =
  "m256 26.816-39 26v23.455L243.729 103h24.542L295 76.271V52.816l-39-26zM119.027 41l-11.5 46H151V41h-31.973zM361 41v46h43.473l-11.5-46H361zM169 55v18h30V55h-30zm144 0v18h30V55h-30zm-86.734 55.994c-.06.03-.123.057-.182.086-7.048 3.524-9.084 7.157-9.084 8.92s2.036 5.396 9.084 8.92S243.961 135 256 135c12.039 0 22.868-2.556 29.916-6.08 7.048-3.524 9.084-7.157 9.084-8.92s-2.036-5.396-9.084-8.92c-.059-.03-.123-.057-.182-.086L275.73 121h-39.46l-10.005-10.006zM199 143.977c-61.739 6.488-118.528 23.478-154.256 49.627 7.202 8.662 15.23 16.686 23.967 24.052 15.382-8.683 32.294-16.008 50.289-21.996V192c0-6.438 2.95-12.44 7.168-16.457 4.218-4.018 9.452-6.435 15.021-7.914 5.57-1.48 11.577-2.058 17.666-1.74a64.318 64.318 0 0 1 18.166 3.632l.12.043 21.859 8.49v-34.077zm114 0v34.078l21.86-8.49.119-.044a64.318 64.318 0 0 1 18.166-3.632c6.09-.318 12.096.26 17.666 1.74s10.803 3.896 15.021 7.914S393 185.563 393 192v3.66c17.995 5.988 34.907 13.313 50.29 21.996 8.737-7.366 16.764-15.39 23.966-24.052-35.728-26.15-92.517-43.139-154.256-49.627zm-96 .5v80.908c13.604 10.234 26.464 15.115 39 15.115 12.536 0 25.396-4.881 39-15.115v-80.908c-.344.18-.685.369-1.033.543C283.643 150.182 270.47 153 256 153c-14.47 0-27.643-2.818-37.967-7.98-.348-.174-.689-.362-1.033-.543zm-62.371 39.437c-3.215.05-6.246.428-8.818 1.111-2.588.688-4.44 1.661-5.85 2.623L199 215.2v-17.834l-28.037-10.89c-4.094-1.457-8.664-2.277-13.068-2.502a48.853 48.853 0 0 0-3.266-.059zm202.742 0a48.853 48.853 0 0 0-3.266.059c-4.404.225-8.974 1.045-13.068 2.502L313 197.365V215.2l59.04-27.55c-1.41-.963-3.263-1.936-5.85-2.624-2.573-.683-5.604-1.06-8.819-1.11zM41 216.217v42.86C79.07 314.612 167.082 344.5 256 344.5s176.93-29.887 215-85.424v-42.86C418.828 270.5 337.25 297 256 297S93.172 270.499 41 216.217zm164.191 23.023-57.197 22.217c13.515 4.655 27.557 8.377 41.916 11.186l40.64-18.965c-8.619-3.254-17.095-8.104-25.359-14.438zm101.618 0c-8.264 6.334-16.74 11.184-25.36 14.438l40.64 18.965c14.36-2.81 28.402-6.531 41.917-11.186l-57.197-22.217zM256 261.666l-33.646 15.701A349.784 349.784 0 0 0 256 279c11.255 0 22.498-.555 33.646-1.633L256 261.666zm-39 99.047v52.746c6.479 10.81 22.181 17.541 39 17.541s32.521-6.732 39-17.541v-52.746a428.936 428.936 0 0 1-39 1.787c-13.033 0-26.077-.606-39-1.787zm16 85.06V464c0 20 46 20 46 0v-18.227c-7.402 2.19-15.267 3.227-23 3.227-7.733 0-15.598-1.036-23-3.227z";

// shaking-hands — Delapouite (Connections: favors, back channels)
const CONNECT_PATH =
  "m494 61.363-82.58 77.934 78.994 132.96 3.586-4.458V61.362zM18 62.5v225.893c4.48.582 9.863.903 15.295.96 11.87.125 21.654-.65 27.15-1.144L113.1 154.974 18 62.5zm389.154 104.86-7.04 4.556c-.15.097-5.362 3.336-6.893 4.29l-10.605 6.42.15.09c-4.914 3.057-6.28 3.917-11.857 7.38-2.83 1.757-2.9 1.798-5.584 3.465-20.29-10.907-42.306-19.29-67.998-25.882-32.312 9.762-66.542 23.888-100.722 37.142 14.19 17.087 29.96 22.651 45.845 22.85 18.42.23 37.25-7.78 50.218-16.754l7.4-5.12 7.426 10.73 115.453 83.33 45.112-29.987-60.906-102.51zm-280.677 2.74L81.11 284.887l16.65 12.803 30.795-34.905 2.467-2.795 3.72-.232c1.5-.094 2.98-.138 4.44-.13 10.212.066 19.342 2.716 26.19 8.76 5.072 4.472 8.444 10.426 10.4 17.32l2.28-.142c11.995-.75 22.802 1.725 30.63 8.63 7.827 6.907 11.63 17.323 12.38 29.32l.07 1.08c6.44 1.216 12.205 3.752 16.893 7.888 7.828 6.906 11.63 17.32 12.38 29.317l.197 3.12a37.65 37.65 0 0 1 1.9.658l2.033-2.853 5.47-7.678 2.813-3.95 7.33 5.223 59.428 42.336c6.464-1.594 10.317-4.075 12.46-7.086 2.147-3.012 3.233-7.47 2.624-14.107l-71.258-51.03-7.318-5.24 5.19-7.246 6.67-9.365 7.33 5.223 80.335 57.226c6.464-1.593 10.32-4.074 12.463-7.085 2.144-3.01 3.23-7.457 2.625-14.082l-92.398-65.55-7.34-5.21 10.414-14.68 7.343 5.208 92.414 65.565c6.47-1.594 10.327-4.075 12.473-7.088 2.148-3.015 3.233-7.476 2.62-14.125l-110.44-79.71c-14.655 8.688-33.402 15.648-53.557 15.396-23.587-.295-48.817-11.566-67.377-40.05a9 9 0 0 1 4.343-13.327c13.014-4.945 26.163-10.17 39.343-15.354l-92.056-6.834zm12.902 107.62-47.564 53.91c.927 6.746 3.04 10.942 5.887 13.454 2.847 2.512 7.275 4.085 14.084 4.164l47.563-53.908c-.927-6.747-3.04-10.945-5.887-13.457-2.847-2.512-7.274-4.084-14.084-4.162zm43.308 25.81-53.713 60.88c.926 6.747 3.04 10.945 5.886 13.457 2.85 2.51 7.275 4.083 14.085 4.16l53.713-60.878c-.926-6.748-3.04-10.944-5.887-13.457-2.846-2.512-7.273-4.085-14.083-4.164zm29.34 38.286-47.56 53.91c.927 6.746 3.04 10.943 5.887 13.456 2.848 2.512 7.275 4.083 14.084 4.162L232 359.44c-.927-6.75-3.04-10.947-5.887-13.46-2.847-2.512-7.274-4.083-14.084-4.162zm24.702 39.137-38.794 44.28c.925 6.76 3.038 10.962 5.888 13.476 2.845 2.51 7.267 4.082 14.067 4.163l38.796-44.28c-.926-6.758-3.04-10.96-5.89-13.476-2.844-2.51-7.266-4.08-14.066-4.162zm35.342 4.79c1.694 4.62 2.673 9.74 3.014 15.192l.232 3.704-8.277 9.448 26.724 19.037c6.464-1.594 10.316-4.075 12.46-7.086 2.145-3.01 3.233-7.464 2.628-14.093l-36.78-26.2z";

// soldering-iron — Caro Asercion (Workshop: fabrication)
const WORKSHOP_PATH =
  "M372.5 33.27c-24.9.2-51.8 13.41-70.6 46.03l-.2.4 14.4 8.3.2-.4c16.2-27.8 39.1-38.9 60.2-37.6 30.6 1.9 56.5 29.9 47.6 66.4-2 8.4-5.9 17.3-11.8 26.4-33 50.5-73 84.1-103.3 116.7-32.3 34.8-53.8 68.7-47.4 117.9C268.1 428 317 458 371.4 461c39.3 3 81-8 110.1-33v-23c-25.3 30-68.7 43-108.9 40-46.1-3-89-27-94.5-69.7-5.6-43.8 14.4-73.5 43.1-104.4 30.8-33.2 71.5-67.6 105-119 7.1-10.9 11.7-21.5 14.1-31.6 11.7-47.8-22.5-84.4-62.8-86.9-1.6-.1-3.3-.14-5-.13zM84.26 41.44C-6.511 138.9 158.5 160.1 75.56 268.1c-62.2 80.9-10.68 102.6-.96 195.1 0 0 .32-1.7.86-4.4 4.77-23.9 1.58-48.8-9.12-70.8-26.01-53.4-5.18-74.8 56.26-143.4 71.9-80.4-58.81-126.2-38.34-203.16zM287.3 90.3s-17.6 29.9-38.9 62.9c-13.8 21.4-30.8 42.9-41.4 61.4-4.9 8.5-8.7 16-11.3 21.8l-10-5.8-9.3 16 57.8 33.4 9.2-16-10-5.8c3.7-5.2 8.3-12.3 13.2-20.7 10.7-18.4 20.9-43.9 32.5-66.6 17.9-35 35-65.1 35-65.1l-26.8-15.5zM180.5 264.5l-5.4 9.4 36.1 20.8 5.4-9.4-36.1-20.8zm-4.6 24.7-55 95.2 21.7 12.5 54.9-95.2-21.6-12.5zm-60.4 107.3-3.7 12.2 14.8 8.6 8.8-9.3-19.9-11.5zm-7.8 23.4-15.53 26.9-3.11 17.9L103 453l15.5-26.8-10.8-6.3z";

// life-buoy — Delapouite (Docks: harbor / rescue)
const DOCKS_PATH =
  "M367.35 80.512a208 208 0 0 0-222.64.074l54.33 69.853a120 120 0 0 1 113.893.035l54.416-69.963zm64.064 64.197-69.853 54.33a120 120 0 0 1-.035 113.893l69.963 54.416a208 208 0 0 0-.074-222.64zm-280.94 54.357L80.513 144.65a208 208 0 0 0 .074 222.64l69.853-54.33a120 120 0 0 1 .035-113.893zM312.962 361.56a120 120 0 0 1-113.893-.035l-54.416 69.963a208 208 0 0 0 222.64-.074l-54.33-69.853z";

export function IconMarket({ color = "#e8944a", size = "1em" }: IconProps) {
  return <Svg512 path={MARKET_PATH} color={color} size={size} />;
}

export function IconConnect({ color = "#a86dd9", size = "1em" }: IconProps) {
  return <Svg512 path={CONNECT_PATH} color={color} size={size} />;
}

export function IconWorkshop({ color = "#8ba85c", size = "1em" }: IconProps) {
  return <Svg512 path={WORKSHOP_PATH} color={color} size={size} />;
}

export function IconDocks({ color = "#d45b5b", size = "1em" }: IconProps) {
  return <Svg512 path={DOCKS_PATH} color={color} size={size} />;
}

// ── Registries ─────────────────────────────────────────────────────────

export interface IconEntry {
  comp: ComponentType<IconProps>;
  color: string;
  name: string;
  desc: string;
}

export const RESOURCE_ICONS: Record<string, IconEntry> = {
  S: {
    comp: IconScrap,
    color: "#47d5a6",
    name: "Scrap",
    desc: "Common salvage material. Gathered from locals and connections.",
  },
  P: {
    comp: IconParts,
    color: "#4077d1",
    name: "Parts",
    desc: "Refined components. Fabricated from Scrap at the Workshop.",
  },
  T: {
    comp: IconTech,
    color: "#ade2ff",
    name: "Tech",
    desc: "Rare advanced components. Source: Premium Stock, Explorers.",
  },
  M: {
    comp: IconCredits,
    color: "#d7ac61",
    name: "Credits",
    desc: "Station currency. Earned from Corporate. Pays overhead at sync.",
  },
  R: {
    comp: IconReq,
    color: "#ade2ff",
    name: "Requisition",
    desc: "Per-cycle currency. Spend on market cards or dock progress.",
  },
};

export const ACTION_ICONS: Record<string, IconEntry> = {
  D: {
    comp: IconDraw,
    color: "#47d5a6",
    name: "Draw",
    desc: "Draw cards from draw pile into your hand.",
  },
  X: {
    comp: IconBurn,
    color: "#d94a4a",
    name: "Burn",
    desc: "Remove a card from your deck permanently. Cannot be recovered.",
  },
  Y: {
    comp: IconRandomDiscard,
    color: "#d94a4a",
    name: "Discard (random)",
    desc: "Discard a random card from hand to the discard pile.",
  },
  Z: {
    comp: IconDiscard,
    color: "#d94a4a",
    name: "Discard",
    desc: "Discard a card from hand (your choice). Reshuffled into deck later.",
  },
  B: {
    comp: IconBurnSelf,
    color: "#88869d",
    name: "Burns itself",
    desc: "This card removes itself from your deck permanently after use.",
  },
  W: {
    comp: IconCycle,
    color: "#a86dd9",
    name: "Cycle",
    desc: "Discard a card then draw a replacement.",
  },
  A: {
    comp: IconAction,
    color: "#47d5a6",
    name: "+Action",
    desc: "Gain an extra dispatch action this cycle.",
  },
  V: {
    comp: IconProgress,
    color: "#d45b5b",
    name: "Progress",
    desc: "Dock job progress toward sync target.",
  },
};

export const FACTION_META: Record<FactionKey, { color: string; name: string; desc: string }> = {
  corp: {
    color: "#d7ac61",
    name: "Corporate",
    desc: "Station administration. Controls money and contracts.",
  },
  local: {
    color: "#47d5a6",
    name: "Locals",
    desc: "Community of workers. Scrap and social support.",
  },
  explore: {
    color: "#a86dd9",
    name: "Explorers",
    desc: "Science teams. Tech research and field data.",
  },
};

function IconCorp(props: IconProps) {
  return <IconFaction faction="corp" {...props} />;
}
function IconLocal(props: IconProps) {
  return <IconFaction faction="local" {...props} />;
}
function IconExplore(props: IconProps) {
  return <IconFaction faction="explore" {...props} />;
}

/**
 * Per-zone icon component registry. Keyed by zone id — use this instead
 * of emoji strings so zone chrome stays on the same SVG icon family as
 * resources, actions, and factions.
 */
export const ZONE_ICONS: Record<string, ComponentType<IconProps>> = {
  corp: IconCorp,
  local: IconLocal,
  explore: IconExplore,
  market: IconMarket,
  connect: IconConnect,
  shop: IconWorkshop,
  docks: IconDocks,
};
