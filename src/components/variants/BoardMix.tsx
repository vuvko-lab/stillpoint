/**
 * The whole endless screen at 1280 by 720 in any mix of variants, so a piece
 * is judged among its neighbours and not alone.
 */

import type { ComponentType, ReactNode } from "react";
import { usePalette, useSettingsStore } from "../../stores/settings-store";
import { CardComp } from "../molecules/CardComp";
import { IconAction, IconReq, RESOURCE_ICONS, ZONE_ICONS } from "../atoms/icons";
import { MapBackdrop } from "../molecules/MapBackdrop";
import { KitScope } from "./KitScope";
import { corner, DISPLAY, NUMERAL, tint } from "./kits";
import { Panel } from "./Panel";
import { AUDITORS, GOALS, MARKETS, SLOTS, ZONE_BLOCKS, type BoardMixChoice } from "./registry";
import { CONTRACT, CORPORATE, DOCKS, FOR_SALE, HALE, HAND, OPEN_MARKET, REQ_REACH, WORKSHOP, type ZoneSample } from "./sample";

const CARD_SCALE = 0.8;
const STOCK: [string, number][] = [["S", 3], ["P", 4], ["T", 0], ["M", 2]];

type Group = Exclude<keyof BoardMixChoice, "kit">;

/** Shows one variant of a group. The canvas export swaps in all of them. */
export type Pick = (group: Group, draw: (id: string) => ReactNode) => ReactNode;

interface BoardMixProps extends BoardMixChoice {
  pick?: Pick;
}

// Each group's views share their props, which a lookup by string cannot show.
const view = <P,>(all: Record<string, { view: ComponentType<P> }>, id: string) => all[id].view;

export function BoardMix({ kit, pick, ...choice }: BoardMixProps) {
  const C = usePalette();
  const colors = useSettingsStore((s) => s.zoneColors);
  const show: Pick = pick ?? ((group, draw) => draw(choice[group]));

  const zone = (sample: ZoneSample) =>
    show("zone", (zoneId) => {
      const Zone = view(ZONE_BLOCKS, zoneId);
      const color = colors[sample.id];
      return (
        <Zone zone={sample} color={color}>
          {show("slot", (slotId) => {
            const Slot = view(SLOTS, slotId);
            return sample.slots.map((slot) => <Slot key={slot.name} slot={slot} zone={sample.id} color={color} />);
          })}
        </Zone>
      );
    });

  const hale = (paper: boolean) =>
    show("auditor", (id) => {
      if ((id === "notice") !== paper) return null;
      const Auditor = view(AUDITORS, id);
      return <Auditor headline={HALE.headline} zone={HALE.zone} lands={HALE.cycle} cycle={CONTRACT.cycle} cycles={CONTRACT.cycles} callOff={HALE.callOff} />;
    });

  const column = { position: "absolute", top: 6, bottom: 3, display: "flex", flexDirection: "column", justifyContent: "space-between" } as const;

  return (
    <KitScope kit={kit} style={{ position: "relative", width: 1280, height: 720, overflow: "hidden", background: C.bg }}>
      <header style={{ position: "absolute", top: 0, left: 16, right: 16, height: 42, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <span style={{ display: "flex", width: 300, alignItems: "center", gap: 12, fontSize: 16, fontWeight: 700, ...DISPLAY }}>
          Audit 1 of 6
          <span style={{ display: "flex", gap: 4 }}>
            {Array.from({ length: CONTRACT.cycles }, (_, i) => (
              <span key={i} style={{ width: 18, height: 10, background: i + 1 < CONTRACT.cycle ? C.ok1 : i + 1 === CONTRACT.cycle ? C.warn1 : C.bg2, ...corner("s"), borderRadius: 2 }} />
            ))}
          </span>
        </span>
        <span style={{ display: "flex", gap: 24 }}>
          {STOCK.map(([code, n]) => {
            const { comp: Icon, color, name } = RESOURCE_ICONS[code];
            return (
              <span key={code} aria-label={`${name} ${n}`} style={{ display: "flex", alignItems: "center", gap: 5, color }}>
                <Icon color={color} size={24} />
                <span style={{ ...NUMERAL, fontSize: 21 }}>{n}</span>
              </span>
            );
          })}
        </span>
        <span style={{ display: "flex", width: 300, alignItems: "center", justifyContent: "flex-end", gap: 8, fontSize: 13, fontWeight: 600 }}>
          Strikes
          {[0, 1, 2].map((i) => (
            <span key={i} style={{ width: 15, height: 15, boxSizing: "border-box", border: `2px solid ${C.dim}`, ...corner("s"), borderRadius: 3 }} />
          ))}
        </span>
      </header>

      <main style={{ position: "absolute", top: 42, left: 16, right: 16, height: 444, overflow: "hidden", background: "#0a172e", ...corner("l") }}>
        <MapBackdrop />
        <div data-column="left" style={{ ...column, left: 8, alignItems: "flex-start" }}>
          {zone(CORPORATE)}
          <div style={{ display: "flex", gap: 10, marginLeft: 20 }}>
            {(["connect", "local"] as const).map((id) => {
              const Icon = ZONE_ICONS[id];
              return (
                <span key={id} style={{ display: "flex", alignItems: "center", gap: 5, padding: "3px 9px", fontSize: 12, fontWeight: 600, color: C.pri3, background: `${C.bg}99`, border: `1px dashed ${tint(C.pri3, 50)}`, ...corner("s") }}>
                  <Icon color={C.pri3} size={14} /> {id === "local" ? "Locals" : "Connections"}
                </span>
              );
            })}
          </div>
          <div style={{ position: "relative" }}>
            {zone(WORKSHOP)}
            <div style={{ position: "absolute", left: 196, bottom: 2, zIndex: 3 }}>{hale(true)}</div>
          </div>
        </div>
        <div data-column="middle" style={{ ...column, left: "50%", width: 320, marginLeft: -160, alignItems: "center", textShadow: `0 0 8px ${C.bg}` }}>
          <div aria-hidden style={{ position: "absolute", inset: "-10px -40px 90px", background: `radial-gradient(closest-side, ${C.bg}f2 55%, ${C.bg}a0 78%, transparent)` }} />
          <div style={{ position: "relative" }}>
            {show("goal", (id) => {
              const Goal = view(GOALS, id);
              return <Goal name={CONTRACT.name} target={CONTRACT.target} done={CONTRACT.done} cycle={CONTRACT.cycle} cycles={CONTRACT.cycles} pace={CONTRACT.pace} />;
            })}
          </div>
          <div style={{ position: "relative" }}>{zone(DOCKS)}</div>
        </div>
        <div data-column="right" style={{ ...column, right: 8, alignItems: "flex-end" }}>
          {zone(OPEN_MARKET)}
          {show("market", (id) => {
            const Market = view(MARKETS, id);
            return <Market cards={FOR_SALE} reach={REQ_REACH} />;
          })}
          {hale(false)}
        </div>
      </main>

      <footer style={{ position: "absolute", bottom: 5, left: 16, right: 16, height: 224, display: "flex", justifyContent: "space-between" }}>
        <Panel tone={C.ok1} size="l" strong style={{ display: "flex", width: 92, height: 104, flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 3 }}>
          <span style={{ display: "flex", alignItems: "center", gap: 3, color: C.ok1 }}>
            <IconAction color={C.ok1} size={25} />
            <span style={{ ...NUMERAL, fontSize: 36 }}>2</span>
          </span>
          <span style={{ fontSize: 13, fontWeight: 700, ...DISPLAY }}>Energy</span>
        </Panel>
        <div style={{ display: "flex", gap: 9 }}>
          {HAND.map((card, i) => (
            <div key={card.id} style={{ width: 200 * CARD_SCALE, height: 224 }}>
              <div style={{ width: 200, transform: `scale(${CARD_SCALE})`, transformOrigin: "0 0" }}>
                {/* `hidePrice` came with the endless hand; older cards ignore it. */}
                <CardComp {...{ hidePrice: true }} card={card} selected={i === HAND.length - 1} zoneColors={colors} />
              </div>
            </div>
          ))}
        </div>
        <div style={{ display: "flex", width: 92, flexDirection: "column", gap: 9 }}>
          <Panel tone={C.pri} size="l" style={{ display: "flex", height: 70, alignItems: "center", justifyContent: "center", gap: 6 }}>
            <IconReq color={C.pri} size={24} />
            <span style={{ ...NUMERAL, fontSize: 28 }}>0</span>
          </Panel>
          <button type="button" style={{ height: 62, cursor: "pointer", color: kit === "now" ? C.pri : C.bg, background: kit === "now" ? "transparent" : C.pri, border: `2px solid ${C.pri}`, boxShadow: "var(--v-raise)", fontSize: 21, fontWeight: 700, ...DISPLAY, ...corner("l") }}>
            LOG
          </button>
        </div>
      </footer>
    </KitScope>
  );
}
