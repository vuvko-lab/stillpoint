/**
 * Colored resource letter. `t` selects the resource key (S/P/T/M/R/…),
 * `n` is an optional quantity. Requisition renders as a Diamond; every
 * other resource is a bare colored letter with a tooltip.
 */

import { RDESC } from "../../lib/game-data";
import {
  usePalette,
  useResourceColors,
} from "../../stores/settings-store";
import { Tip } from "./Tip";
import { Diamond } from "./Diamond";

interface GProps {
  t: string;
  n?: number;
}

export function G({ t, n }: GProps) {
  const C = usePalette();
  const RC = useResourceColors();
  if (t === "R")
    return (
      <Tip tip="Requisition — Per-cycle currency from zone slots and logging. Spend on market cards.">
        <Diamond value={n !== undefined ? n : "?"} size={16} />
      </Tip>
    );
  const color = (RC as Record<string, string>)[t] ?? C.pri5;
  return (
    <Tip tip={(RDESC as Record<string, string>)[t] || t}>
      <span style={{ fontWeight: 700, color }}>
        {n !== undefined && n}
        {t}
      </span>
    </Tip>
  );
}
