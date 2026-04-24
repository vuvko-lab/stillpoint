import * as Tooltip from "@radix-ui/react-tooltip";
import type { CSSProperties, ReactNode } from "react";
import { usePalette } from "../../stores/settings-store";
import { fs } from "../../lib/fs";

interface TipProps {
  tip?: ReactNode;
  children: ReactNode;
  style?: CSSProperties;
  block?: boolean;
  wide?: boolean;
  maxWidth?: number;
}

export function Tip({
  tip,
  children,
  style = {},
  block = false,
  wide = false,
  maxWidth,
}: TipProps) {
  const C = usePalette();

  if (!tip)
    return (
      <span style={{ display: block ? "block" : "inline-flex", ...style }}>
        {children}
      </span>
    );

  return (
    <Tooltip.Root delayDuration={350}>
      <Tooltip.Trigger asChild>
        <span
          style={{
            display: block ? "block" : "inline-flex",
            ...style,
          }}
        >
          {children}
        </span>
      </Tooltip.Trigger>
      <Tooltip.Portal>
        <Tooltip.Content
          style={{
            padding: wide ? "10px 12px" : "5px 10px",
            borderRadius: 6,
            fontSize: fs("sm"),
            fontWeight: 500,
            lineHeight: 1.4,
            background: C.bg2,
            border: `1px solid ${C.pri}55`,
            color: C.pri5,
            boxShadow: `0 4px 16px ${C.bg}cc`,
            maxWidth: maxWidth ?? (wide ? 340 : 260),
            zIndex: 2000,
          }}
        >
          {tip}
          <Tooltip.Arrow style={{ fill: C.bg2 }} />
        </Tooltip.Content>
      </Tooltip.Portal>
    </Tooltip.Root>
  );
}
