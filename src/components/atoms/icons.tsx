/**
 * Inline SVG icon registry for resources, actions, and factions.
 *
 * All icons accept `color` and `size` props. Action icons share a
 * "card outline" silhouette so players read them as a family (Draw /
 * Discard / Burn). Resource and faction icons from game-icons.net
 * (CC BY 3.0) use the 512×512 viewBox; custom icons use 16×16.
 *
 * Spec: docs/ds4-stillpoint-design-reference/CARD-DESIGN-SYSTEM.md §3.
 */

import type { ComponentType } from "react";

export interface IconProps {
  color?: string;
  size?: string | number;
}

const baseStyle = { display: "inline-block", verticalAlign: "middle" } as const;

// ── Action icons (16×16) ───────────────────────────────────────────────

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

// ── Resource icons ─────────────────────────────────────────────────────

const SCRAP_PATH =
  "M256 23.07c-58.1 0-110.7 6.28-149.4 16.71-19.39 5.22-35.31 11.4-47.09 18.9-5.67 3.61-10.62 7.73-14.25 12.39C38.9 97.64 39.09 142.1 39 152c0 12.2 8.74 21.9 20.51 29.4 7.93 5 17.73 9.5 29.2 13.5-2.7 6.9-3.89 14.5-3.89 22.1 0 11.4 2.67 23 9.22 32-6.55 9-9.22 20.6-9.22 32 0 11.4 2.67 23 9.22 32-6.55 9-9.22 20.6-9.22 32 0 11.4 2.67 23 9.22 32-6.55 9-9.22 20.6-9.22 32 0 14.6 4.31 29.7 15.68 39 45.6 37.4 127.2 47.9 198.6 36.6 35.8-5.7 69.1-17 94.1-34.6 8.7-6.2 16.4-13.2 22.7-21 .8 3.8 1.3 7.8 1.3 12h18c0-11.5-2.4-22.2-6.8-32 4.4-9.8 6.8-20.5 6.8-32s-2.4-22.2-6.8-32c4.4-9.8 6.8-20.5 6.8-32s-2.4-22.2-6.8-32c4.4-9.8 6.8-20.5 6.8-32s-2.4-22.2-6.8-32c3.7-8.3 6-17.1 6.6-26.6 6.6-2.8 12.4-5.8 17.5-9 11.8-7.5 20.5-17.2 20.5-29.4-.2-11.2-2.2-64.7-6.2-80.93-3.7-4.66-8.6-8.78-14.3-12.39-11.8-7.5-27.7-13.68-47.1-18.9-38.7-10.43-91.3-16.71-149.4-16.71zm-9 18.23c29.3.16 59.8 1.15 71.2 2.72-23.9 21.22-54.7 65.38-55.3 90.28-49.3 1.1-88.2-2.6-115.6-7.2 7.8-10.5 19.7-22.9 33.9-35.48 19.2-16.97 42.5-34.6 65.8-50.32zm-31.7.2c-16.4 11.88-32.2 24.34-46 36.65-17.8 15.72-32.4 30.85-41.4 45.25-18.6-4.2-28.18-8.1-28.09-9.1 18.39-29.69 50.29-54.89 85.49-71.06 5.1-.89 16.2-1.45 30-1.74zM57 115.7c.82.6 1.65 1.2 2.51 1.7 11.78 7.5 27.7 13.7 47.09 18.9C145.3 146.7 197.9 153 256 153c58.1 0 110.7-6.3 149.4-16.7 19.4-5.2 35.3-11.4 47.1-18.9.9-.5 1.7-1.1 2.5-1.7.7 12.2.4 29.2 0 36.3 0 3.2-2.9 8.3-12.2 14.2-9.3 5.9-23.8 11.8-42.1 16.7-36.5 9.8-87.9 16.1-144.7 16.1-56.8 0-108.2-6.3-144.7-16.1-18.3-4.9-32.85-10.8-42.12-16.7C52.68 156.7 57 134.4 57 115.7zm49.3 84.5c.1 0 .2.1.3.1 14.1 3.3 32 10.6 39.4 16.7-14.1 5.2-27.1 11.7-38.3 19.6-2.9-5.1-4.9-12.1-4.9-19.6 0-6.2 1.4-12.1 3.5-16.8zm290.6 2.3c4.5 4.5 8.4 9.4 11.5 14.5-4.6 7.6-10.8 14.5-18.5 20.9-12.8-8.5-27.5-15.4-43.5-20.9 23-5.8 33.8-10.7 50.5-14.5zm-84.8 23.7c23.3 5.1 44.6 12.7 61.8 22.8-17.2 10.1-38.5 17.7-61.8 22.8-4.3-.9-8.6-1.7-13-2.4-39.4-6.2-81.9-5.8-119.7 2.1-22.2-5-42.2-12.5-57.7-22.5 15.5-10 35.5-17.5 57.7-22.5 37.8 7.9 80.3 8.3 119.7 2.1 4.4-.7 8.7-1.5 13-2.4zM415.9 237c.8 3.8 1.3 7.8 1.3 12s-.5 8.2-1.3 12c-3.4-4.2-7.3-8.2-11.5-12 4.2-3.8 8.1-7.8 11.5-12zm-26 23.1c7.7 6.4 13.9 13.3 18.5 20.9-4.6 7.6-10.8 14.5-18.5 20.9-12.8-8.5-27.5-15.4-43.5-20.9 16-5.5 30.7-12.4 43.5-20.9zm-282.2 1.3c11.2 7.9 24.2 14.4 38.3 19.6-14.1 5.2-27.1 11.7-38.3 19.6-2.9-5.1-4.9-12.1-4.9-19.6 0-7.5 2-14.5 4.9-19.6zm204.4 28.8c23.3 5.1 44.6 12.7 61.8 22.8-17.2 10.1-38.5 17.7-61.8 22.8-4.3-.9-8.6-1.7-13-2.4-39.4-6.2-81.9-5.8-119.7 2.1-22.2-5-42.2-12.5-57.7-22.5 15.5-10 35.5-17.5 57.7-22.5 37.8 7.9 80.3 8.3 119.7 2.1 4.4-.7 8.7-1.5 13-2.4zM415.9 301c.8 3.8 1.3 7.8 1.3 12s-.5 8.2-1.3 12c-3.4-4.2-7.3-8.2-11.5-12 4.2-3.8 8.1-7.8 11.5-12zm-26 23.1c7.7 6.4 13.9 13.3 18.5 20.9-4.6 7.6-10.8 14.5-18.5 20.9-12.8-8.5-27.5-15.4-43.5-20.9 16-5.5 30.7-12.4 43.5-20.9zm-282.2 1.3c11.2 7.9 24.2 14.4 38.3 19.6-14.1 5.2-27.1 11.7-38.3 19.6-2.9-5.1-4.9-12.1-4.9-19.6 0-7.5 2-14.5 4.9-19.6zm204.4 28.8c23.3 5.1 44.6 12.7 61.8 22.8-21 12.3-48.2 21.1-77.6 25.8-62.2 9.9-133.7.5-174.6-25.8 15.5-10 35.5-17.5 57.7-22.5 37.8 7.9 80.3 8.3 119.7 2.1 4.4-.7 8.7-1.5 13-2.4zM415.9 365c.8 3.8 1.3 7.8 1.3 12s-.5 8.2-1.3 12c-3.4-4.2-7.3-8.2-11.5-12 4.2-3.8 8.1-7.8 11.5-12zm-26 23.1c7.7 6.4 13.9 13.3 18.5 20.9-5.9 9.8-14.5 18.5-25.6 26.2-21.8 15.4-52.7 26.2-86.5 31.6-67.5 10.7-145.9-1.2-184.4-32.8-5.1-4.2-9.1-14.3-9.1-25 0-7.5 2-14.5 4.9-19.6 46.7 33 123.6 41.9 191.4 31.2 34.3-5.5 66.1-16.1 90.8-32.5z";

const PARTS_PATH =
  "m235.045 25.752-41.775 8.215 6.894 35.947c-19.303 5.91-37.997 14.43-54.643 25.852l-23.834-27.78L89.04 96.158l24.433 27.988c-13.495 14.454-25.328 31.203-34.16 49.78L44.64 161.813l-14.203 40.652 34.674 12.11c-4.54 19.832-5.6 40.113-4.057 59.624l-36.547 6.685 8.006 42.37 35.947-6.896c5.91 19.303 15.235 37.61 26.657 54.255L67.34 394.45l27.572 32.44 27.78-23.837c14.537 13.64 31.05 25.255 49.78 34.158l-12.115 34.675 40.653 14.2 12.11-34.67c20.202 4.695 40.354 5.885 60.222 4.267l6.894 35.947 41.774-8.214-6.895-35.947c19.304-5.912 38-14.43 54.645-25.853l23.836 27.778 32.646-28.17-24.433-27.99c13.355-14.305 25.153-30.836 33.948-49.18l34.674 12.113 14.2-40.652-34.673-12.112c4.654-20.034 5.825-40.508 4.27-60.22l36.543-6.688-8.003-42.37-35.948 6.894c-5.91-19.304-15.237-37.608-26.66-54.254l27.78-23.836-27.573-32.438-27.78 23.836c-14.538-13.64-31.05-25.257-49.78-34.16l11.905-34.076-40.65-14.2v.003L302.16 65.97c-20.2-4.698-40.35-5.887-60.22-4.27l-6.895-35.948zm23.178 87.603c28.01.105 56.29 8.287 81.183 25.24 59.008 40.186 79.122 116.127 51.112 179.13l-57.065-38.862c8.25-31.382-3.378-65.89-31.715-85.19-28.34-19.3-64.227-17.152-90.408 2.02l-57.316-39.033c27.96-28.41 65.826-43.448 104.21-43.305zM124.7 199.582l56.89 38.744c-8.423 31.474 2.948 66.307 31.39 85.676 28.44 19.37 65.5 17.52 91.7-1.848l56.625 38.565c-48.347 49.327-126.52 58.51-185.614 18.266C116.6 338.742 96.51 262.64 124.7 199.582zm132.87 14.29a44.75 44.75 0 0 1 25.102 7.798c20.516 13.973 25.83 41.964 11.857 62.48-13.972 20.517-41.967 25.827-62.483 11.856-20.516-13.972-25.827-41.964-11.856-62.48 8.734-12.823 22.942-19.707 37.38-19.655z";

export function IconScrap({ color = "#47d5a6", size = "1em" }: IconProps) {
  return (
    <svg viewBox="0 0 512 512" width={size} height={size} style={baseStyle}>
      <path d={SCRAP_PATH} fill={color} />
    </svg>
  );
}

export function IconParts({ color = "#4077d1", size = "1em" }: IconProps) {
  return (
    <svg viewBox="0 0 512 512" width={size} height={size} style={baseStyle}>
      <path d={PARTS_PATH} fill={color} />
    </svg>
  );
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

export function IconMoney({ color = "#d7ac61", size = "1em" }: IconProps) {
  return (
    <svg viewBox="0 0 16 16" width={size} height={size} style={baseStyle}>
      <circle cx="8" cy="8" r="6.5" fill="none" stroke={color} strokeWidth="1.3" />
      <line x1="8" y1="3.5" x2="8" y2="12.5" stroke={color} strokeWidth="1.2" strokeLinecap="round" />
      <path
        d="M5.5 6.5 Q5.5 5 8 5 Q10.5 5 10.5 6.5 Q10.5 8 8 8 Q5.5 8 5.5 9.5 Q5.5 11 8 11 Q10.5 11 10.5 9.5"
        fill="none"
        stroke={color}
        strokeWidth="1.1"
        strokeLinecap="round"
      />
    </svg>
  );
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

// ── Faction icons (512×512) ────────────────────────────────────────────

const FACTION_PATHS: Record<string, string> = {
  corp: "M256 32a224 224 0 0 0-161.393 69.035h323.045A224 224 0 0 0 256 32zM79.148 118.965a224 224 0 0 0-16.976 25.16H449.74a224 224 0 0 0-16.699-25.16H79.148zm-27.222 45.16A224 224 0 0 0 43.3 186.25h425.271a224 224 0 0 0-8.586-22.125H51.926zM36.783 210.25a224 224 0 0 0-3.02 19.125h444.368a224 224 0 0 0-3.113-19.125H36.783zm-4.752 45.125A224 224 0 0 0 32 256a224 224 0 0 0 .64 16.5h446.534A224 224 0 0 0 480 256a224 224 0 0 0-.021-.625H32.03zm4.67 45.125a224 224 0 0 0 3.395 15.125h431.578a224 224 0 0 0 3.861-15.125H36.701zm14.307 45.125a224 224 0 0 0 6.017 13.125H454.82a224 224 0 0 0 6.342-13.125H51.008zm26.316 45.125a224 224 0 0 0 9.04 11.125H425.86a224 224 0 0 0 8.727-11.125H77.324zm45.62 45.125A224 224 0 0 0 136.247 445h239.89a224 224 0 0 0 12.936-9.125h-266.13z",
  local:
    "m247.196 26-104.38 104.358 104.38 104.391V26zm17.608 0v208.75l104.39-104.392L264.805 26zm116.838 116.805L277.25 247.196H486l-104.358-104.39zm-251.284.011L26 247.196h208.75l-104.392-104.38zM26 264.804l104.358 104.39 104.391-104.39H26zm251.25 0 104.392 104.38L486 264.804H277.25zm-30.054 12.447L142.782 381.64 247.196 486V277.25zm17.608 0V486l104.358-104.358L264.804 277.25z",
  explore:
    "M367.717 25.318 325.94 63.475l49.953 38.296 26.002-50.247-34.178-26.205zm-62.71 41.608-38.562 49.242 70.936 55.66 38.604-49.12-70.978-55.782zm-50.495 64.28-58.035 73.85 118.628 88.885s3.513 2.384 5.48 5.904c2.02 3.612 1.81 6.935 1.81 6.935v128.544H297.14v-24.56H89.255v24.56H61.51v59.358h371.453V338.184a66.493 66.493 0 0 1-29.817 7.084c-36.706 0-66.463-29.758-66.462-66.465a66.462 66.462 0 0 1 33.26-57.48L254.51 131.206zM185 220.175l-68.21 87.103 112.83 1.668 27.495-34.984L185 220.175zm218.146 11.285a47.344 47.344 0 0 0-47.34 47.343 47.344 47.344 0 0 0 47.34 47.343 47.344 47.344 0 0 0 47.344-47.343 47.344 47.344 0 0 0-47.344-47.344zm0 17.67a29.674 29.674 0 0 1 29.676 29.673 29.674 29.674 0 0 1-29.676 29.674 29.674 29.674 0 0 1-29.673-29.674 29.674 29.674 0 0 1 29.673-29.674z",
};

export type FactionKey = "corp" | "local" | "explore";

export interface IconFactionProps extends IconProps {
  faction: FactionKey;
}

export function IconFaction({ faction, color = "#d7ac61", size = "1em" }: IconFactionProps) {
  const p = FACTION_PATHS[faction];
  if (!p) return null;
  return (
    <svg viewBox="0 0 512 512" width={size} height={size} style={baseStyle}>
      <path d={p} fill={color} fillOpacity="1" />
    </svg>
  );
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
    comp: IconMoney,
    color: "#d7ac61",
    name: "Money",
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
  Z: {
    comp: IconDiscard,
    color: "#d94a4a",
    name: "Discard",
    desc: "Send a card to the discard pile. Reshuffled into deck later.",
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
    color: "#8B5CF6",
    name: "Explorers",
    desc: "Science teams. Tech research and field data.",
  },
};
