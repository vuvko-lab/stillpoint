/**
 * Blueprint render of Helene with the survey grid and corner brackets.
 * Shared by the story board and the endless board; fills its parent.
 */

import heleneContour from "../../assets/images/helene-contour.webp";

export const FRAME_COLOR = "rgba(80, 160, 230, 0.3)";
const GRID_MINOR = "rgba(60, 130, 200, 0.08)";
const GRID_MAJOR = "rgba(60, 130, 200, 0.05)";
const GRID_BG = `
  repeating-linear-gradient(0deg, ${GRID_MINOR} 0 1px, transparent 1px 40px),
  repeating-linear-gradient(90deg, ${GRID_MINOR} 0 1px, transparent 1px 40px),
  repeating-linear-gradient(0deg, ${GRID_MAJOR} 0 1px, transparent 1px 200px),
  repeating-linear-gradient(90deg, ${GRID_MAJOR} 0 1px, transparent 1px 200px)
`;

const CORNER_SIZE = 14;
const CORNER_WIDTH = 1.5;
const CORNER_INSET = 6;

function Corner({
  position,
}: {
  position: "tl" | "tr" | "bl" | "br";
}) {
  const base = {
    position: "absolute" as const,
    width: CORNER_SIZE,
    height: CORNER_SIZE,
    borderColor: FRAME_COLOR,
    borderStyle: "solid",
    pointerEvents: "none" as const,
    zIndex: 3,
  };
  if (position === "tl")
    return (
      <div
        style={{
          ...base,
          top: CORNER_INSET,
          left: CORNER_INSET,
          borderWidth: `${CORNER_WIDTH}px 0 0 ${CORNER_WIDTH}px`,
        }}
      />
    );
  if (position === "tr")
    return (
      <div
        style={{
          ...base,
          top: CORNER_INSET,
          right: CORNER_INSET,
          borderWidth: `${CORNER_WIDTH}px ${CORNER_WIDTH}px 0 0`,
        }}
      />
    );
  if (position === "bl")
    return (
      <div
        style={{
          ...base,
          bottom: CORNER_INSET,
          left: CORNER_INSET,
          borderWidth: `0 0 ${CORNER_WIDTH}px ${CORNER_WIDTH}px`,
        }}
      />
    );
  return (
    <div
      style={{
        ...base,
        bottom: CORNER_INSET,
        right: CORNER_INSET,
        borderWidth: `0 ${CORNER_WIDTH}px ${CORNER_WIDTH}px 0`,
      }}
    />
  );
}

export function MapBackdrop() {
  return (
    <>
      <div
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          backgroundImage: `url(${heleneContour})`,
          backgroundSize: "contain",
          backgroundRepeat: "no-repeat",
          backgroundPosition: "center",
          transform: "translateX(-5%) scale(2.0)",
          transformOrigin: "center",
          pointerEvents: "none",
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: GRID_BG,
          pointerEvents: "none",
        }}
      />
      <Corner position="tl" />
      <Corner position="tr" />
      <Corner position="bl" />
      <Corner position="br" />
    </>
  );
}
