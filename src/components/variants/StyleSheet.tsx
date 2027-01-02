/** One style kit on a single sheet: type, corners, edges, buttons, a zone. */

import type { ReactNode } from "react";
import { usePalette, useSettingsStore } from "../../stores/settings-store";
import { IconAction, IconReq } from "../atoms/icons";
import { Glyphs } from "./Glyphs";
import { KitScope } from "./KitScope";
import { corner, DISPLAY, KITS, NUMERAL, tint, type KitId } from "./kits";
import { Panel } from "./Panel";
import { CORPORATE, WORKSHOP } from "./sample";
import { SlotBayRepair } from "./SlotBayRepair";
import { ZoneSpine } from "./ZoneSpine";

interface StyleSheetProps {
  kit: KitId;
}

function Row({ title, children }: { title: string; children: ReactNode }) {
  const C = usePalette();
  return (
    <div style={{ display: "flex", alignItems: "center", minHeight: 40 }}>
      <span style={{ width: 96, flexShrink: 0, fontSize: 13, color: C.pri3 }}>{title}</span>
      <div style={{ display: "flex", flex: 1, alignItems: "center", gap: 14 }}>{children}</div>
    </div>
  );
}

export function StyleSheet({ kit }: StyleSheetProps) {
  const C = usePalette();
  const zoneColors = useSettingsStore((s) => s.zoneColors);
  const { name, idea, vars } = KITS[kit];
  const font = (v: string) => v.split(",")[0].replaceAll('"', "");
  const fonts = [...new Set([font(vars["--v-display"]), font(vars["--v-body"])])].join(" and ");
  const button = { height: 46, padding: "0 20px", cursor: "pointer", fontSize: 17, fontWeight: 700, ...DISPLAY, ...corner("m") } as const;
  return (
    <KitScope kit={kit} style={{ width: 600, boxSizing: "border-box", padding: "26px 30px 32px", background: "#08083a", display: "flex", flexDirection: "column", gap: 16 }}>
      <div>
        <h2 style={{ margin: 0, fontSize: 32, fontWeight: 700, lineHeight: 1.15, ...DISPLAY }}>{name}</h2>
        <div style={{ marginTop: 5, fontSize: 14, color: C.pri3 }}>{idea}</div>
      </div>
      <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", paddingTop: 14, borderTop: `1px solid ${tint(C.pri, 25)}` }}>
        <div>
          <div style={{ fontSize: 26, fontWeight: 700, lineHeight: 1.2, ...DISPLAY, textTransform: "var(--v-title-case)" as "none" }}>Repair the Mule</div>
          <div style={{ marginTop: 2, fontSize: 15 }}>Hale closes the Workshop in cycle 3.</div>
          <div style={{ marginTop: 2, fontSize: 12, color: C.pri3 }}>Small text at 12 px: Bargain Bin, Il1 O0 S5 B8</div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <span style={{ ...NUMERAL, fontSize: 58 }}>5/8</span>
          <span style={{ ...NUMERAL, fontSize: 24, lineHeight: 1.25 }}>1234<br />5678</span>
        </div>
      </div>
      <Row title="Font"><span style={{ fontSize: 15, fontWeight: 600 }}>{fonts}</span></Row>
      <Row title="Corners">
        {(["s", "m", "l"] as const).map((size) => (
          <span key={size} style={{ display: "flex", alignItems: "center", gap: 7, fontSize: 13 }}>
            <Panel tone={C.pri} size={size} strong style={{ width: 54, height: 44 }} />
            {vars[`--v-r-${size}`]}
          </span>
        ))}
      </Row>
      <Row title="Edges">
        {[{ strong: false, label: vars["--v-bw"] }, { strong: true, label: `${vars["--v-bw-strong"]} when it matters` }].map(({ strong, label }) => (
          <span key={label} style={{ display: "flex", alignItems: "center", gap: 7, fontSize: 13 }}>
            <Panel tone={strong ? C.warn1 : C.pri} size="m" strong={strong} style={{ width: 82, height: 44 }} />
            {label}
          </span>
        ))}
      </Row>
      <Row title="Buttons">
        <button type="button" style={{ ...button, color: C.bg, background: C.pri, border: "none", boxShadow: "var(--v-raise)" }}>LOG</button>
        <button type="button" style={{ ...button, color: C.pri, background: tint(C.pri, 12), border: `var(--v-bw-strong) solid ${C.pri}` }}>Undo</button>
        <button type="button" disabled style={{ ...button, cursor: "default", color: C.dim, background: "transparent", border: `var(--v-bw-strong) solid ${C.bd}` }}>Sold out</button>
      </Row>
      <Row title="Counters">
        <Panel tone={C.ok1} size="l" strong style={{ display: "flex", alignItems: "center", gap: 5, padding: "9px 15px", color: C.ok1 }}>
          <IconAction color={C.ok1} size={26} /><span style={{ ...NUMERAL, fontSize: 32 }}>2</span>
        </Panel>
        <Panel tone={C.pri} size="l" style={{ display: "flex", alignItems: "center", gap: 5, padding: "9px 15px" }}>
          <IconReq color={C.pri} size={26} /><span style={{ ...NUMERAL, fontSize: 32 }}>7</span>
        </Panel>
        <Glyphs parts={[["S", 3], ["P", 4], ["M", 2]]} size={25} />
      </Row>
      <div style={{ display: "flex", flexDirection: "column", gap: 14, alignItems: "flex-start" }}>
        {[CORPORATE, WORKSHOP].map((zone) => (
          <ZoneSpine key={zone.id} zone={zone} color={zoneColors[zone.id]}>
            {zone.slots.map((slot) => <SlotBayRepair key={slot.name} slot={slot} zone={zone.id} color={zoneColors[zone.id]} />)}
          </ZoneSpine>
        ))}
      </div>
    </KitScope>
  );
}
