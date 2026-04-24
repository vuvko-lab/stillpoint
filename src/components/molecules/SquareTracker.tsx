import { FilledSquare } from "../atoms/FilledSquare";

interface SquareTrackerProps {
  count: number;
  max: number;
  fillDirection: "left-to-right" | "right-to-left";
  filledColor: string;
  emptyColor: string;
  borderColor: string;
  size?: number;
  borderWidth?: number;
  gap?: number;
}

export function SquareTracker({
  count,
  max,
  fillDirection,
  filledColor,
  emptyColor,
  borderColor,
  size = 15,
  borderWidth = 2,
  gap = 3,
}: SquareTrackerProps) {
  const squares = Array.from({ length: max }, (_, i) => {
    if (fillDirection === "left-to-right") {
      return i < count;
    } else {
      return i >= max - count;
    }
  });

  return (
    <div style={{ display: "flex", gap }}>
      {squares.map((filled, i) => (
        <FilledSquare
          key={i}
          filled={filled}
          filledColor={filledColor}
          emptyColor={emptyColor}
          borderColor={borderColor}
          size={size}
          borderWidth={borderWidth}
        />
      ))}
    </div>
  );
}
