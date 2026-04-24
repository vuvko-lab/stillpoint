/**
 * Spend-phase action button — labeled row with a Req diamond cost.
 * Disabled when `ok` is false; otherwise triggers `fn`.
 */

import { usePalette } from "../../stores/settings-store";
import { Tip } from "../atoms/Tip";
import { Diamond } from "../atoms/Diamond";
import { fs } from "../../lib/fs";

interface SpBtnProps {
  label: string;
  cost: number;
  ok: boolean;
  fn: () => void;
  tip?: string;
}

export function SpBtn({ label, cost, ok, fn, tip }: SpBtnProps) {
  const C = usePalette();
  return (
    <Tip tip={tip}>
      <button
        onClick={fn}
        disabled={!ok}
        style={{
          padding: "4px 10px",
          borderRadius: 6,
          fontSize: fs("sm"),
          fontWeight: 600,
          width: "100%",
          textAlign: "left",
          fontFamily: "inherit",
          cursor: ok ? "pointer" : "default",
          background: ok ? C.pri + "12" : "transparent",
          border: `1px solid ${ok ? C.pri + "44" : C.bd + "33"}`,
          color: ok ? C.pri : C.muted + "66",
          transition: "all 0.15s",
        }}
      >
        {label}{" "}
        <span style={{ opacity: 0.6 }}>
          (<Diamond value={cost} size={14} />)
        </span>
      </button>
    </Tip>
  );
}
