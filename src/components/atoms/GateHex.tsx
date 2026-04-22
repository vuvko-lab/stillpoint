/**
 * Red hexagon gate indicator — shown on slots that require a faction
 * influence level. Parses the level number and faction name out of the
 * gate string (e.g. "Corp 3") for the hover tooltip.
 */

import { usePalette } from "../../stores/settings-store";
import { fs } from "../../lib/fs";
import { Tip } from "./Tip";

interface GateHexProps {
  gate?: string | null;
}

export function GateHex({ gate }: GateHexProps) {
  const C = usePalette();
  const num = gate ? gate.match(/\d+/)?.[0] || "?" : "?";
  const faction = gate ? gate.split(/\s/)[0] : "";
  return (
    <Tip
      tip={`Requires ${gate}. Dispatch to the ${faction} faction zone to raise influence.`}
    >
      <span
        style={{
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          width: 22,
          height: 24,
          fontSize: fs(10),
          fontWeight: 800,
          color: "#fff",
          position: "relative",
          flexShrink: 0,
        }}
      >
        <svg
          viewBox="0 0 26 30"
          width="22"
          height="24"
          style={{ position: "absolute", inset: 0 }}
        >
          <polygon
            points="13,0 25,7.5 25,22.5 13,30 1,22.5 1,7.5"
            fill={C.err0 + "cc"}
            stroke={C.err1}
            strokeWidth="1.5"
          />
        </svg>
        <span style={{ position: "relative", zIndex: 1 }}>{num}</span>
      </span>
    </Tip>
  );
}
