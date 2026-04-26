/**
 * List-view zone panel. Renders a vertical list of slots for one zone; the
 * left rail shows an influence pip track for faction zones. Each slot row
 * is clickable when a valid card is selected and the slot is unused and
 * unlocked.
 */

import type { HexColor } from "../../lib/colors";
import { getZoneSlots, getDocksJobSlots } from "../../lib/game-logic";
import { INFLUENCE_CAP, GATED_SLOT_REQUIREMENTS } from "../../lib/game-config";
import type { Card, GameState, Zone } from "../../lib/types";
import { usePalette } from "../../stores/settings-store";
import { Tip } from "../atoms/Tip";
import { RenderGlyphs } from "../atoms/RenderGlyphs";
import { InfTrack } from "../molecules/InfTrack";
import { SlotPopoverBody } from "../molecules/SlotNode";
import { ZoneColorPicker } from "../molecules/ZoneColorPicker";
import { SquareTracker } from "../molecules/SquareTracker";
import { UntilSyncTracker } from "../molecules/UntilSyncTracker";
import { DeckBudget } from "../molecules/DeckBudget";
import { ZONE_ICONS } from "../atoms/icons";
import { fs } from "../../lib/fs";
import { iconSize } from "../../lib/icon-scale";

interface ZonePanelProps {
  zone: Zone;
  state: GameState;
  sel: Card | null;
  onPlace: (zoneId: string, slotIdx: number) => void;
  zoneColor: HexColor | string | undefined;
  onColorChange: (zoneId: string, color: HexColor) => void;
}

export function ZonePanel({
  zone,
  state,
  sel,
  onPlace,
  zoneColor,
  onColorChange,
}: ZonePanelProps) {
  const C = usePalette();
  const locked =
    state.cycle === 0 && (zone.type === "faction" || zone.id === "docks");
  const canAccess =
    !locked && !!sel && (zone.id === "docks" || sel.zones.includes(zone.id));
  const workshopBlocked = zone.id === "shop" && !!sel && sel.type !== "CREW";
  const dimmed = locked || (!!sel && !canAccess) || workshopBlocked;
  const isFaction = zone.type === "faction";
  const zc = zoneColor || "#888";
  const zcBg = zc + "12";
  const zcBorder =
    canAccess && !workshopBlocked
      ? zc + "88"
      : dimmed
        ? C.err0 + "22"
        : zc + "44";

  const infValue = isFaction && zone.fk ? state[zone.fk] : 0;

  return (
    <Tip block>
      <div
        style={{
          display: "flex",
          width: "100%",
          background: zcBg,
          borderLeft: `3px solid ${zc}`,
          border: `1px solid ${zcBorder}`,
          borderLeftWidth: 3,
          borderLeftColor: zc,
          borderRadius: 8,
          opacity: dimmed ? 0.3 : 1,
          transition: "all 0.2s",
          overflow: "hidden",
        }}
      >
        {isFaction && (
          <InfTrack
            value={infValue}
            max={INFLUENCE_CAP}
            gate={zone.fk ? (GATED_SLOT_REQUIREMENTS[zone.fk as keyof typeof GATED_SLOT_REQUIREMENTS] ?? 5) : 5}
            color={zc}
            color0={zc}
            label={zone.name}
          />
        )}
        <div style={{ flex: 1, padding: "10px 12px" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              marginBottom: 2,
            }}
          >
            <Tip tip={zone.tip}>
              <span
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                  fontSize: fs("base"),
                  fontWeight: 700,
                  color: zc,
                }}
              >
                {(() => {
                  const Ic = ZONE_ICONS[zone.id];
                  return Ic ? <Ic color={zc} size={iconSize("md")} /> : null;
                })()}
                {zone.name}
              </span>
            </Tip>
            <ZoneColorPicker
              zoneId={zone.id}
              currentColor={zc}
              onChange={onColorChange}
            />
            {zone.id === "docks" && state.cycle > 0 && (
              <UntilSyncTracker cycle={state.cycle} size={12} />
            )}
          </div>
          {isFaction && (
            <div style={{ fontSize: fs("xs"), color: C.muted, marginBottom: 6 }}>
              +1 influence
            </div>
          )}
          {state.zoneExtraCosts[zone.id] && (
            <div style={{ fontSize: fs("xs"), color: "#e8944a", fontWeight: 600, marginBottom: 4 }}>
              ⚠ +{state.zoneExtraCosts[zone.id].label} surcharge (event)
            </div>
          )}

          {zone.id === "docks" ? (
            getDocksJobSlots(state).map((group) => (
              <div key={group.job.id} style={{ marginBottom: 8 }}>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                    marginBottom: 6,
                  }}
                >
                  <span style={{ fontSize: fs("xs"), fontWeight: 700, color: zc }}>
                    {group.job.name}
                  </span>
                  <SquareTracker
                    count={group.job.progress}
                    max={group.job.target}
                    fillDirection="left-to-right"
                    filledColor={zc}
                    emptyColor={C.bg}
                    borderColor={zc}
                    borderWidth={1}
                    size={9}
                    gap={3}
                  />
                </div>
                {group.slots.map((sl, j) => {
                  const i = group.slotOffset + j;
                  const sk = `${zone.id}:${i}`;
                  const occupied = state.usedSlots[sk];
                  const ok =
                    canAccess &&
                    !workshopBlocked &&
                    !occupied &&
                    sl.check(state) &&
                    state.used < state.energy;
                  const gated = !!sl.gate && !sl.check(state);

                  if (occupied) {
                    return (
                      <Tip
                        key={`${group.job.id}-${j}`}
                        block
                        tip={`${sl.name}: dispatched ${occupied} this cycle.`}
                      >
                        <div
                          style={{
                            padding: "6px 10px",
                            borderRadius: 6,
                            marginBottom: 4,
                            width: "100%",
                            background: zc + "18",
                            border: `1px solid ${zc}44`,
                          }}
                        >
                          <div
                            style={{
                              display: "flex",
                              justifyContent: "space-between",
                              alignItems: "center",
                            }}
                          >
                            <span
                              style={{ fontSize: fs("sm"), fontWeight: 600, color: zc }}
                            >
                              {sl.name}
                            </span>
                            <span
                              style={{
                                fontSize: fs("xs"),
                                fontWeight: 700,
                                color: zc,
                                background: zc + "22",
                                padding: "1px 8px",
                                borderRadius: 10,
                              }}
                            >
                              ✓ {occupied}
                            </span>
                          </div>
                          <div style={{ fontSize: fs("sm"), opacity: 0.3, color: C.bd }}>
                            {sl.costTxt ? (
                              <RenderGlyphs
                                parts={
                                  Array.isArray(sl.costTxt) ? sl.costTxt : ["Free"]
                                }
                              />
                            ) : (
                              "Free"
                            )}
                            <span> → </span>
                            <RenderGlyphs parts={sl.reward} />
                          </div>
                        </div>
                      </Tip>
                    );
                  }

                  return (
                    <Tip key={`${group.job.id}-${j}`} block tip={<SlotPopoverBody slot={sl} zoneColor={zc} occupied={occupied} extraCost={state.zoneExtraCosts[zone.id]} />} wide>
                      <div
                        onClick={() => ok && onPlace(zone.id, i)}
                        style={{
                          padding: "6px 10px",
                          borderRadius: 6,
                          marginBottom: 4,
                          width: "100%",
                          cursor: ok ? "pointer" : "default",
                          background: ok ? zc + "15" : C.tn1,
                          border: `1px solid ${ok ? zc + "55" : gated ? C.err0 + "33" : C.tn3 + "55"}`,
                          opacity: ok || !canAccess ? 1 : 0.3,
                          transition: "all 0.15s",
                        }}
                      >
                        <div
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                          }}
                        >
                          <span
                            style={{
                              fontSize: fs("sm"),
                              fontWeight: 600,
                              color: ok ? C.pri5 : gated ? C.muted : C.pri5,
                            }}
                          >
                            {sl.name}
                          </span>
                          {sl.gate && (
                            <span
                              style={{
                                fontSize: fs("xs"),
                                fontWeight: 600,
                                color: C.err1,
                                background: C.err0 + "22",
                                padding: "1px 6px",
                                borderRadius: 10,
                              }}
                            >
                              {sl.gate}
                            </span>
                          )}
                        </div>
                        <div style={{ fontSize: fs("sm"), color: C.muted }}>
                          {sl.costTxt ? (
                            <RenderGlyphs
                              parts={
                                Array.isArray(sl.costTxt) ? sl.costTxt : ["Free"]
                              }
                            />
                          ) : (
                            "Free"
                          )}
                          <span> → </span>
                          <span style={{ color: ok ? C.ok1 : C.muted }}>
                            <RenderGlyphs parts={sl.reward} />
                          </span>
                        </div>
                      </div>
                    </Tip>
                  );
                })}
              </div>
            ))
          ) : (
            getZoneSlots(state, zone).map((sl, i) => {
              const sk = `${zone.id}:${i}`;
              const occupied = state.usedSlots[sk];
              const ok =
                canAccess &&
                !workshopBlocked &&
                !occupied &&
                sl.check(state) &&
                state.used < state.energy;
              const gated = !!sl.gate && !sl.check(state);

              if (occupied) {
                return (
                  <Tip
                    key={i}
                    block
                    tip={`${sl.name}: dispatched ${occupied} this cycle.`}
                  >
                    <div
                      style={{
                        padding: "6px 10px",
                        borderRadius: 6,
                        marginBottom: 4,
                        width: "100%",
                        background: zc + "18",
                        border: `1px solid ${zc}44`,
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                        }}
                      >
                        <span
                          style={{ fontSize: fs("sm"), fontWeight: 600, color: zc }}
                        >
                          {sl.name}
                        </span>
                        <span
                          style={{
                            fontSize: fs("xs"),
                            fontWeight: 700,
                            color: zc,
                            background: zc + "22",
                            padding: "1px 8px",
                            borderRadius: 10,
                          }}
                        >
                          ✓ {occupied}
                        </span>
                      </div>
                      <div style={{ fontSize: fs("sm"), opacity: 0.3, color: C.bd }}>
                        {sl.costTxt ? (
                          <RenderGlyphs
                            parts={
                              Array.isArray(sl.costTxt) ? sl.costTxt : ["Free"]
                            }
                          />
                        ) : (
                          "Free"
                        )}
                        <span> → </span>
                        <RenderGlyphs parts={sl.reward} />
                      </div>
                    </div>
                  </Tip>
                );
              }

              return (
                <Tip key={i} block tip={<SlotPopoverBody slot={sl} zoneColor={zc} occupied={occupied} extraCost={state.zoneExtraCosts[zone.id]} />} wide>
                  <div
                    onClick={() => ok && onPlace(zone.id, i)}
                    style={{
                      padding: "6px 10px",
                      borderRadius: 6,
                      marginBottom: 4,
                      width: "100%",
                      cursor: ok ? "pointer" : "default",
                      background: ok ? zc + "15" : C.tn1,
                      border: `1px solid ${ok ? zc + "55" : gated ? C.err0 + "33" : C.tn3 + "55"}`,
                      opacity: ok || !canAccess ? 1 : 0.3,
                      transition: "all 0.15s",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                      }}
                    >
                      <span
                        style={{
                          fontSize: fs("sm"),
                          fontWeight: 600,
                          color: ok ? C.pri5 : gated ? C.muted : C.pri5,
                        }}
                      >
                        {sl.name}
                      </span>
                      {sl.gate && (
                        <span
                          style={{
                            fontSize: fs("xs"),
                            fontWeight: 600,
                            color: C.err1,
                            background: C.err0 + "22",
                            padding: "1px 6px",
                            borderRadius: 10,
                          }}
                        >
                          {sl.gate}
                        </span>
                      )}
                    </div>
                    <div style={{ fontSize: fs("sm"), color: C.muted }}>
                      {sl.costTxt ? (
                        <RenderGlyphs
                          parts={
                            Array.isArray(sl.costTxt) ? sl.costTxt : ["Free"]
                          }
                        />
                      ) : (
                        "Free"
                      )}
                      <span> → </span>
                      <span style={{ color: ok ? C.ok1 : C.muted }}>
                        <RenderGlyphs parts={sl.reward} />
                      </span>
                    </div>
                  </div>
                </Tip>
              );
            })
          )}
          {zone.id === "corp" && (
            <div style={{ marginTop: 6 }}>
              <DeckBudget state={state} />
            </div>
          )}
        </div>
      </div>
    </Tip>
  );
}
