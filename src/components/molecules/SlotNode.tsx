/**
 * Fixed-width slot node used on the spatial map board. Left half shows
 * the cost (or gate hex), right half the reward. Hover expands a
 * verbose popover; locked slots render a translucent "🔒 Locked" pill
 * during the tutorial cycle.
 */

import { useState } from "react";
import type { CSSProperties } from "react";
import type { Card, GameState, Slot, Zone } from "../../lib/types";
import { usePalette } from "../../stores/settings-store";
import { fs } from "../../lib/fs";
import { RenderGlyphs } from "../atoms/RenderGlyphs";
import { GateHex } from "../atoms/GateHex";
import { DescribeGlyphs } from "../atoms/DescribeGlyphs";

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
  const [expanded, setExpanded] = useState(false);
  const sk = `${zone.id}:${slotIdx}`;
  const occupied = state.usedSlots[sk];
  const eventLocked = state.lockedSlots[sk];
  const extraCost = state.zoneExtraCosts[zone.id];
  const locked =
    state.cycle === 0 && (zone.type === "faction" || zone.id === "docks");
  const canAccess =
    !locked && !eventLocked && !!sel && (zone.id === "docks" || sel.zones.includes(zone.id));
  const workshopBlocked = zone.id === "shop" && !!sel && sel.type !== "CREW";
  const ok =
    canAccess &&
    !workshopBlocked &&
    !occupied &&
    slot.check(state) &&
    state.used < state.actions;
  const gated = !!slot.gate && !slot.check(state);
  const zc = zoneColor || "#888";
  const hasCost = slot.costTxt && slot.costTxt !== "Free";
  const hasGate = !!slot.gate;

  if (locked) {
    return (
      <div
        onMouseEnter={() => setExpanded(true)}
        onMouseLeave={() => setExpanded(false)}
        style={{ position: "relative", zIndex: expanded ? 50 : 1 }}
      >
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
          <span style={{ fontSize: fs(10), color: C.muted, fontWeight: 600 }}>
            🔒 Locked
          </span>
        </div>
        {expanded && (
          <div
            style={{
              position: "absolute",
              left: "50%",
              top: "calc(100% + 6px)",
              transform: "translateX(-50%)",
              minWidth: 180,
              padding: "8px 12px",
              borderRadius: 8,
              background: C.bg1 + "f8",
              border: `1px solid ${C.bd}55`,
              backdropFilter: "blur(8px)",
              boxShadow: `0 8px 24px ${C.bg}cc`,
              zIndex: 60,
              pointerEvents: "none",
            }}
          >
            <div
              style={{
                fontSize: fs(12),
                fontWeight: 700,
                color: C.muted,
                marginBottom: 3,
              }}
            >
              {slot.name}
            </div>
            <div style={{ fontSize: fs(11), color: C.muted, fontStyle: "italic" }}>
              Unavailable this cycle. Corporate permissions still configuring.
            </div>
          </div>
        )}
      </div>
    );
  }

  if (eventLocked) {
    return (
      <div
        onMouseEnter={() => setExpanded(true)}
        onMouseLeave={() => setExpanded(false)}
        style={{ position: "relative", zIndex: expanded ? 50 : 1 }}
      >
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
          <span style={{ fontSize: fs(10), color: C.err1, fontWeight: 600 }}>
            🔒 {eventLocked}
          </span>
        </div>
        {expanded && (
          <div
            style={{
              position: "absolute",
              left: "50%",
              top: "calc(100% + 6px)",
              transform: "translateX(-50%)",
              minWidth: 180,
              padding: "8px 12px",
              borderRadius: 8,
              background: C.bg1 + "f8",
              border: `1px solid ${C.bd}55`,
              backdropFilter: "blur(8px)",
              boxShadow: `0 8px 24px ${C.bg}cc`,
              zIndex: 60,
              pointerEvents: "none",
            }}
          >
            <div style={{ fontSize: fs(12), fontWeight: 700, color: C.err1, marginBottom: 3 }}>
              {slot.name}
            </div>
            <div style={{ fontSize: fs(11), color: C.muted, fontStyle: "italic" }}>
              {eventLocked}: slot restricted until next sync.
            </div>
          </div>
        )}
      </div>
    );
  }

  const nodeStyle: CSSProperties = {
    width: SLOT_W,
    height: 40,
    display: "flex",
    alignItems: "center",
    borderRadius: 6,
    overflow: "hidden",
    background: occupied ? zc + "20" : ok || tutTarget ? zc + "12" : C.bg + "dd",
    border: `2px solid ${tutTarget ? zc : ok ? zc : occupied ? zc + "77" : gated ? C.err0 + "44" : C.bd + "55"}`,
    boxShadow: ok ? `0 0 14px ${zc}44` : "none",
    transition: "all 0.2s",
    backdropFilter: "blur(4px)",
    opacity: sel && !canAccess && !occupied && !tutTarget ? 0.25 : 1,
    ["--tut-color" as keyof CSSProperties]: zc,
  } as CSSProperties;

  return (
    <div
      data-testid={`slot-${zone.id}-${slotIdx}`}
      data-slot-occupied={occupied ? "true" : "false"}
      data-slot-ok={ok ? "true" : "false"}
      onMouseEnter={() => setExpanded(true)}
      onMouseLeave={() => setExpanded(false)}
      onClick={() => (ok || tutTarget) && onPlace(zone.id, slotIdx)}
      style={{
        position: "relative",
        cursor: ok || tutTarget ? "pointer" : "default",
        zIndex: tutTarget ? 810 : expanded ? 50 : 1,
      }}
    >
      <div className={tutTarget ? "tut-glow" : ""} style={nodeStyle}>
        {occupied ? (
          <div
            style={{
              flex: 1,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: fs(12),
              fontWeight: 700,
              color: zc,
            }}
          >
            ✓ {occupied}
          </div>
        ) : (
          <>
            {hasGate && (
              <div
                style={{
                  width: 30,
                  height: "100%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  background: "#d94a4a44",
                  borderRight: `1px solid ${C.bd}33`,
                  flexShrink: 0,
                }}
              >
                <GateHex gate={slot.gate} />
              </div>
            )}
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
                fontSize: fs(12),
                fontWeight: 700,
                background: hasCost || extraCost ? "#e8944a28" : "transparent",
              }}
            >
              {hasCost && (
                <RenderGlyphs
                  parts={Array.isArray(slot.costTxt) ? slot.costTxt : []}
                />
              )}
              {extraCost && (
                <span style={{ fontSize: fs(10), color: "#e8944a", fontWeight: 700 }}>
                  +{extraCost.label}
                </span>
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
                fontSize: fs(12),
                fontWeight: 700,
              }}
            >
              <RenderGlyphs parts={slot.reward} />
            </div>
          </>
        )}
      </div>
      {expanded && (
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: "calc(100% + 6px)",
            transform: "translateX(-50%)",
            minWidth: 220,
            padding: "8px 12px",
            borderRadius: 8,
            background: C.bg1 + "f8",
            border: `1px solid ${zc}55`,
            backdropFilter: "blur(8px)",
            boxShadow: `0 8px 24px ${C.bg}cc`,
            zIndex: 60,
            pointerEvents: "none",
          }}
        >
          <div
            style={{
              fontSize: fs(13),
              fontWeight: 700,
              color: zc,
              marginBottom: 6,
            }}
          >
            {slot.name}
          </div>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 4,
              fontSize: fs(12),
            }}
          >
            {hasCost && (
              <DescribeGlyphs
                prefix="Pay"
                parts={Array.isArray(slot.costTxt) ? slot.costTxt : []}
              />
            )}
            {extraCost && (
              <div style={{ fontSize: fs(11), color: "#e8944a", fontWeight: 600 }}>
                + {extraCost.label} (event surcharge)
              </div>
            )}
            <DescribeGlyphs prefix="Get" parts={slot.reward} />
          </div>
          {hasGate && (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 4,
                fontSize: fs(10),
                fontWeight: 600,
                color: C.err1,
                marginTop: 5,
              }}
            >
              <GateHex gate={slot.gate} /> <span>Requires: {slot.gate}</span>
            </div>
          )}
          {occupied && (
            <div style={{ fontSize: fs(11), color: zc, marginTop: 4 }}>
              Dispatched: {occupied}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
