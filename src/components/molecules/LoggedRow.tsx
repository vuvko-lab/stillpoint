/**
 * Horizontal strip of cards logged this cycle. Each entry is a compact
 * badge with name, optional Requisition diamond, and log-effect glyphs.
 * Renders nothing when the logged list is empty.
 */

import type { Card } from "../../lib/types";
import { usePalette } from "../../stores/settings-store";
import { Tip } from "../atoms/Tip";
import { RenderGlyphs } from "../atoms/RenderGlyphs";
import { fs } from "../../lib/fs";

interface LoggedRowProps {
  logged: Card[];
}

export function LoggedRow({ logged }: LoggedRowProps) {
  const C = usePalette();
  if (logged.length === 0) return null;
  return (
    <div
      data-tutorial-id="logged-row"
      style={{
        display: "flex",
        gap: 6,
        justifyContent: "center",
        flexWrap: "wrap",
        padding: "2px 0",
      }}
    >
      <span
        style={{
          fontSize: fs("sm"),
          fontWeight: 600,
          color: C.muted,
          alignSelf: "center",
        }}
      >
        LOGGED:
      </span>
      {logged.map((c, i) => (
        <Tip key={c.id + i} tip={`${c.name}: logged this cycle.`}>
          <span
            style={{
              fontSize: fs("sm"),
              fontWeight: 500,
              color: C.dim,
              padding: "2px 8px",
              background: C.bg1,
              borderRadius: 4,
              border: `1px solid ${C.tn3}44`,
              display: "inline-flex",
              alignItems: "center",
              gap: 4,
            }}
          >
            {c.name}
            {c.logE && (
              <span style={{ color: C.dim }}>
                {" · "}
                <RenderGlyphs parts={c.logE} />
              </span>
            )}
          </span>
        </Tip>
      ))}
    </div>
  );
}
