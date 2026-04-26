/**
 * Resource readout: icon + count with a tooltip drawn from the central
 * RESOURCE_ICONS registry, so the description text lives in one place.
 */

import { G } from "../atoms/G";
import { RESOURCE_ICONS } from "../atoms/icons";
import { Tip } from "../atoms/Tip";

interface ResourceChipProps {
  code: "S" | "P" | "T" | "M" | "R";
  value: number;
  size?: string | number;
  testId?: string;
}

export function ResourceChip({ code, value, size = "19px", testId }: ResourceChipProps) {
  const entry = RESOURCE_ICONS[code];
  const tip = `${entry.name}: ${value}. ${entry.desc}`;
  return (
    <Tip tip={tip}>
      <span
        data-testid={testId}
        data-value={value}
        style={{ display: "inline-flex", alignItems: "center", lineHeight: 1 }}
      >
        <G t={code} n={value} size={size} />
      </span>
    </Tip>
  );
}
