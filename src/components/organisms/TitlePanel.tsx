/**
 * Panel displaying a title and optional subtitle, matching main menu styling.
 */

import { usePalette, useSettingsStore } from "../../stores/settings-store";
import { fs } from "../../lib/fs";

interface TitlePanelProps {
  title: string;
  subtitle?: string;
}

export function TitlePanel({ title, subtitle }: TitlePanelProps) {
  const C = usePalette();
  const fontFamily = useSettingsStore((x) => x.fontFamily);

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        minHeight: 300,
        padding: "60px 40px",
        textAlign: "center",
        fontFamily,
      }}
    >
      <div
        style={{
          fontSize: fs("hero"),
          fontWeight: 800,
          color: C.pri5,
          letterSpacing: "0.04em",
          lineHeight: 1.05,
          textShadow: `0 2px 24px ${C.bg}, 0 0 60px ${C.pri}44`,
          marginBottom: subtitle ? 24 : 0,
        }}
      >
        {title}
      </div>
      {subtitle && (
        <div
          style={{
            fontSize: fs("base"),
            fontWeight: 500,
            color: C.muted,
            letterSpacing: "0.25em",
            textTransform: "uppercase",
            textShadow: `0 1px 8px ${C.bg}`,
            lineHeight: 1.6,
          }}
        >
          {subtitle}
        </div>
      )}
    </div>
  );
}
