/**
 * Fixed-width slot node used on the spatial map board. Left half shows
 * the cost (or gate hex), right half the reward. Hovering shows a Tip
 * with full cost/reward descriptions; locked slots show a brief note.
 */

import type { CSSProperties } from "react";
import type { Card, GameState, Slot, Zone } from "../../lib/types";
import { DEFAULT_ZONE_COLORS, usePalette, useSettingsStore } from "../../stores/settings-store";
import { getActiveLastingLines } from "../../lib/sync-rewards";
import { fs } from "../../lib/fs";
import { RenderGlyphs } from "../atoms/RenderGlyphs";
import { DescribeGlyphs } from "../atoms/DescribeGlyphs";
import { IconPadlock, IconFaction, type FactionKey } from "../atoms/icons";
import { Tip } from "../atoms/Tip";

const GATE_RED = "#d94a4a";

function parseGate(gate: string): { faction: FactionKey | null; n: number } {
  const n = parseInt(gate.match(/\d+/)?.[0] ?? "0", 10);
  const lower = gate.toLowerCase();
  const faction: FactionKey | null = lower.startsWith("corp")
    ? "corp"
    : lower.startsWith("local")
      ? "local"
      : lower.startsWith("exp")
        ? "explore"
        : null;
  return { faction, n };
}

export const SLOT_W = 140;

interface SlotNodeProps {
  zone: Zone;
  slot: Slot;
  slotIdx: number;
  state: GameState;
  sel: Card | null;
  zoneColor: string;
  onPlace: (zoneId: string, slotIdx: number) => void;
  tutTarget?: boolean;
}

export function SlotPopoverBody({
  slot,
  zoneColor,
  occupied,
  affecting,
}: {
  slot: Slot;
  zoneColor: string;
  occupied: string | undefined;
  /** Description lines from active events / lasting rewards. */
  affecting?: string[];
}) {
  const C = usePalette();
  const hasCost = slot.costTxt && slot.costTxt !== "Free";
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      <div style={{ fontSize: fs("sm"), fontWeight: 700, color: zoneColor }}>
        {slot.name}
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 4, fontSize: fs("micro") }}>
        {hasCost && (
          <DescribeGlyphs
            prefix="Pay"
            parts={Array.isArray(slot.costTxt) ? slot.costTxt : []}
          />
        )}
        <DescribeGlyphs prefix="Get" parts={slot.reward} />
      </div>
      {!!slot.gate && (
        <div style={{ fontSize: fs("xs"), fontWeight: 600, color: C.err1 }}>
          Requires: {slot.gate}
        </div>
      )}
      {affecting && affecting.length > 0 && (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 2,
            paddingTop: 4,
            borderTop: `1px solid ${C.bd}33`,
          }}
        >
          {affecting.map((line, i) => (
            <div
              key={i}
              style={{
                fontSize: fs("xs"),
                fontWeight: 600,
                color: "#FFA348",
                display: "flex",
                gap: 4,
              }}
            >
              <span>✶</span>
              <span>{line}</span>
            </div>
          ))}
        </div>
      )}
      {occupied && (
        <div style={{ fontSize: fs("xs"), color: zoneColor }}>
          Dispatched: {occupied}
        </div>
      )}
    </div>
  );
}

export function SlotNode({
  zone,
  slot,
  slotIdx,
  state,
  sel,
  zoneColor,
  onPlace,
  tutTarget = false,
}: SlotNodeProps) {
  const C = usePalette();
  const allZoneColors = useSettingsStore((s) => s.zoneColors);
  const sk = `${zone.id}:${slotIdx}`;
  const occupied = state.usedSlots[sk];
  const eventLocked = state.lockedSlots[sk];
  const extraCost = state.zoneExtraCosts[zone.id];
  const locked =
    state.cycle === 0 && (zone.type === "faction" || zone.id === "docks");
  const canAccess =
    !locked && !eventLocked && !!sel && sel.zones.includes(zone.id);
  const workshopBlocked = zone.id === "shop" && !!sel && sel.type !== "CREW";
  const ok =
    canAccess &&
    !workshopBlocked &&
    !occupied &&
    slot.check(state) &&
    state.used < state.energy;
  const gated = !!slot.gate && !slot.check(state);
  const zc = zoneColor || "#888";
  const hasCost = slot.costTxt && slot.costTxt !== "Free";

  // Lines describing every event/lasting reward that touches this slot.
  // Used to render the ★ corner indicator and the affecting-effects
  // section in the hover tooltip.
  const affectingLines: string[] = [];
  if (extraCost) {
    affectingLines.push(`Surcharge: +${extraCost.label} per dispatch`);
  }
  if (eventLocked) {
    affectingLines.push(`Locked: ${eventLocked}`);
  }
  if (state.freedSlotCosts[sk]) {
    affectingLines.push("Cost waived this period");
  }
  affectingLines.push(...getActiveLastingLines(state, zone.id));
  const isAffected = affectingLines.length > 0;

  if (locked) {
    return (
      <Tip tip={`${slot.name} — unavailable this cycle. Corporate permissions still configuring.`}>
        <div
          style={{
            width: SLOT_W,
            height: 40,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            borderRadius: 6,
            background: C.bg + "ee",
            border: `2px solid ${C.bd}33`,
            backdropFilter: "blur(4px)",
            opacity: 0.35,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
            <IconPadlock color={C.muted} size={fs("xs")} />
            <span style={{ fontSize: fs("xs"), color: C.muted, fontWeight: 600 }}>
              Locked
            </span>
          </div>
        </div>
      </Tip>
    );
  }

  if (eventLocked) {
    return (
      <Tip tip={`${slot.name} — ${eventLocked}: slot restricted until next sync.`}>
        <div
          style={{
            width: SLOT_W,
            height: 40,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            borderRadius: 6,
            background: C.bg + "ee",
            border: `2px solid ${C.err0}44`,
            backdropFilter: "blur(4px)",
            opacity: 0.5,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
            <IconPadlock color={C.err1} size={fs("xs")} />
            <span style={{ fontSize: fs("xs"), color: C.err1, fontWeight: 600 }}>
              {eventLocked}
            </span>
          </div>
        </div>
      </Tip>
    );
  }

  const borderColor = tutTarget ? zc : ok ? zc : occupied ? zc + "77" : C.bd + "55";
  const outerBorder = gated
    ? `2px dotted ${GATE_RED}`
    : `2px solid ${borderColor}`;
  const wrapperStyle: CSSProperties = {
    position: "relative",
    cursor: (ok || tutTarget) ? "pointer" : "default",
    zIndex: tutTarget ? 810 : 1,
    width: SLOT_W,
    height: 40,
    borderRadius: 6,
    border: outerBorder,
    boxShadow: ok ? `0 0 14px ${zc}44` : "none",
    transition: "all 0.2s",
    ["--tut-color" as keyof CSSProperties]: zc,
  } as CSSProperties;

  const nodeStyle: CSSProperties = {
    width: "100%",
    height: "100%",
    display: "flex",
    alignItems: "center",
    borderRadius: 5,
    overflow: "hidden",
    background: occupied ? zc + "20" : ok || tutTarget ? zc + "12" : C.bg + "dd",
    backdropFilter: "blur(4px)",
    opacity: sel && !canAccess && !occupied && !tutTarget ? 0.25 : 1,
    position: "relative",
  };

  const gateInfo = gated && slot.gate ? parseGate(slot.gate) : null;
  const iconSize = 14;

  const popover = (
    <SlotPopoverBody
      slot={slot}
      zoneColor={zc}
      occupied={occupied}
      affecting={affectingLines}
    />
  );

  const interactive = ok || tutTarget;
  const rewardLabel = Array.isArray(slot.reward) ? slot.reward.map((p) => (Array.isArray(p) ? p.join("") : String(p))).join(" ") : "";
  const ariaLabel = occupied
    ? `${slot.name}, ${zone.name} zone, occupied by ${occupied}`
    : `${slot.name}, ${zone.name} zone${rewardLabel ? `, reward ${rewardLabel}` : ""}${interactive ? "" : gated ? ", gated" : ", unavailable"}`;
  const handleActivate = () => interactive && onPlace(zone.id, slotIdx);

  return (
    <Tip tip={popover} wide>
      <div
        data-testid={`slot-${zone.id}-${slotIdx}`}
        data-tutorial-id={`slot-${zone.id}-${slotIdx}`}
        data-slot-occupied={occupied ? "true" : "false"}
        data-slot-ok={ok ? "true" : "false"}
        role="button"
        tabIndex={interactive ? 0 : -1}
        aria-disabled={!interactive}
        aria-label={ariaLabel}
        onClick={handleActivate}
        onKeyDown={(e) => {
          if (!interactive) return;
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            handleActivate();
          }
        }}
        className={tutTarget ? "tut-glow" : ""}
        style={wrapperStyle}
      >
        {isAffected && (
          <span
            aria-label="affected by event or lasting reward"
            style={{
              position: "absolute",
              top: -6,
              left: -2,
              color: "#FFA348",
              fontSize: fs("md"),
              fontWeight: 800,
              lineHeight: 1,
              pointerEvents: "none",
              textShadow: `0 0 4px ${C.bg}, 0 0 6px ${C.bg}`,
              zIndex: 2,
            }}
          >
            ✶
          </span>
        )}
        <div style={nodeStyle}>
          {occupied ? (
            <div
              style={{
                flex: 1,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: fs("sm"),
                fontWeight: 700,
                color: zc,
              }}
            >
              ✓ {occupied}
            </div>
          ) : (
            <>
              <div
                style={{
                  minWidth: 38,
                  padding: "0 4px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 2,
                  height: "100%",
                  borderRight: `1px solid ${C.bd}33`,
                  fontSize: fs("sm"),
                  fontWeight: 700,
                  background: hasCost ? "#e8944a28" : "transparent",
                }}
              >
                {hasCost && (
                  <RenderGlyphs
                    parts={Array.isArray(slot.costTxt) ? slot.costTxt : []}
                  />
                )}
              </div>
              <div
                style={{
                  flex: 1,
                  padding: "0 6px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 2,
                  fontSize: fs("sm"),
                  fontWeight: 700,
                }}
              >
                <RenderGlyphs parts={slot.reward} />
              </div>
            </>
          )}
          {gated && (
            <div
              style={{
                position: "absolute",
                inset: 0,
                background: C.bg + "80",
                pointerEvents: "none",
                borderRadius: 5,
              }}
            />
          )}
        </div>
        {gated && gateInfo && (() => {
          const factionColor = gateInfo.faction
            ? (allZoneColors[gateInfo.faction] ??
              DEFAULT_ZONE_COLORS[gateInfo.faction] ??
              zc)
            : zc;
          return (
            <div
              style={{
                position: "absolute",
                top: "100%",
                left: -1,
                display: "flex",
                alignItems: "center",
                background: C.bg1 + "ee",
                border: `1px solid ${factionColor}44`,
                borderRadius: "0 4px 4px 4px",
                overflow: "hidden",
                pointerEvents: "none",
                lineHeight: 1,
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  background: GATE_RED + "44",
                  padding: "2px 4px",
                  borderRight: `1px solid ${C.bd}33`,
                }}
              >
                <IconPadlock color={GATE_RED} size={iconSize - 2} />
              </div>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 2,
                  padding: "2px 5px",
                  color: factionColor,
                  fontWeight: 700,
                  fontSize: iconSize - 3,
                }}
              >
                {gateInfo.faction && (
                  <IconFaction faction={gateInfo.faction} color={factionColor} size={iconSize - 2} />
                )}
                <span>≥{gateInfo.n}</span>
              </div>
            </div>
          );
        })()}
      </div>
    </Tip>
  );
}
