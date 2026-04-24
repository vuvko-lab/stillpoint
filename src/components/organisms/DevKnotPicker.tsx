/**
 * Dev-only floating panel listing every Loreline beat. Clicking one calls
 * `previewKnot` on [../../hooks/useNarrative.ts](../../hooks/useNarrative.ts)
 * to render the narrative without waiting for its trigger predicate —
 * handy while iterating on [../../narrative/story.lor](../../narrative/story.lor).
 *
 * Tree-shaken out of production builds via `import.meta.env.DEV`.
 */

import { useMemo, useState } from "react";
import { listBeats } from "../../lib/loreline-runtime";
import { usePalette } from "../../stores/settings-store";
import { fs } from "../../lib/fs";

interface DevKnotPickerProps {
  onPreview: (knot: string) => void;
}

export function DevKnotPicker({ onPreview }: DevKnotPickerProps) {
  if (!import.meta.env.DEV) return null;
  return <DevKnotPickerInner onPreview={onPreview} />;
}

function DevKnotPickerInner({ onPreview }: DevKnotPickerProps) {
  const C = usePalette();
  const [open, setOpen] = useState(false);
  const knots = useMemo(() => listBeats(), []);

  return (
    <div
      style={{
        position: "fixed",
        bottom: 8,
        left: 8,
        zIndex: 1000,
        fontSize: fs("xs"),
        fontFamily: "inherit",
        background: C.bg + "e6",
        border: `1px solid ${C.bd}66`,
        borderRadius: 6,
        backdropFilter: "blur(4px)",
        maxWidth: 180,
      }}
    >
      <button
        data-testid="dev-knot-toggle"
        onClick={() => setOpen((x) => !x)}
        style={{
          width: "100%",
          padding: "4px 8px",
          border: "none",
          background: "transparent",
          color: C.muted,
          cursor: "pointer",
          textAlign: "left",
          fontSize: fs("xs"),
          fontWeight: 600,
          letterSpacing: 0.5,
          fontFamily: "inherit",
        }}
      >
        {open ? "▾" : "▸"} DEV: knots ({knots.length})
      </button>
      {open && (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            borderTop: `1px solid ${C.bd}44`,
            maxHeight: 260,
            overflowY: "auto",
          }}
        >
          {knots.map((k) => (
            <button
              key={k}
              data-testid={`dev-knot-${k}`}
              onClick={() => onPreview(k)}
              style={{
                padding: "4px 10px",
                border: "none",
                background: "transparent",
                color: C.pri5,
                cursor: "pointer",
                textAlign: "left",
                fontSize: fs("xs"),
                fontFamily: "inherit",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = C.pri + "22";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = "transparent";
              }}
            >
              {k}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
