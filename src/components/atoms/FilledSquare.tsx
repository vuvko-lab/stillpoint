import type { CSSProperties } from "react";

interface FilledSquareProps {
  filled: boolean;
  filledColor: string;
  emptyColor: string;
  borderColor: string;
  size?: number;
  borderWidth?: number;
}

export function FilledSquare({
  filled,
  filledColor,
  emptyColor,
  borderColor,
  size = 15,
  borderWidth = 2,
}: FilledSquareProps) {
  const style: CSSProperties = {
    width: size,
    height: size,
    borderRadius: 3,
    background: filled ? filledColor : emptyColor,
    border: `${borderWidth}px solid ${borderColor}`,
  };

  return <div style={style} />;
}
