/**
 * The ship under contract, drawn as a blueprint. The hull is cut into one
 * plate per repair, so the picture is also the progress bar. Drawn in code:
 * no art files to maintain.
 */

const HULLS = [
  {
    hull: "M18 46 L42 30 L108 30 L118 18 L168 18 L180 30 L248 34 L284 60 L248 86 L62 92 L28 80 Z",
    lines: "M42 30 L42 84 M108 30 L108 90 M180 30 L180 88 M248 34 L248 86 M62 60 H240",
    window: "M252 46 L270 60 L252 64 Z",
    engines: [52, 70],
  },
  {
    hull: "M14 58 L44 44 L52 14 L86 14 L112 38 L228 42 L290 60 L228 78 L140 88 L44 78 Z",
    lines: "M44 44 L44 78 M112 38 L112 84 M172 40 L172 84 M228 42 L228 78 M52 62 H220",
    window: "M234 50 L262 59 L234 62 Z",
    engines: [60],
  },
  {
    hull: "M12 32 L60 20 L88 20 L94 6 L152 6 L158 20 L240 26 L288 50 L288 72 L240 98 L40 106 L12 92 Z",
    lines: "M60 20 L60 104 M94 20 L94 102 M158 20 L158 100 M240 26 L240 98 M20 62 H284",
    window: "M250 42 L280 54 L280 62 L250 58 Z",
    engines: [44, 62, 80],
  },
] as const;

export const HULL_COUNT = HULLS.length;

const LEFT = 10;
const WIDTH = 280;
/** Past this many plates the gaps between them would eat the picture. */
const MAX_GAPS = 30;

interface ShipHullProps {
  shape: number;
  target: number;
  progress: number;
  /** Progress after the play the player is considering. */
  preview?: number;
  lineColor: string;
  doneColor: string;
  brokenColor: string;
  previewColor: string;
  bg: string;
}

export function ShipHull({
  shape,
  target,
  progress,
  preview = progress,
  lineColor,
  doneColor,
  brokenColor,
  previewColor,
  bg,
}: ShipHullProps) {
  const { hull, lines, window: glass, engines } = HULLS[shape % HULL_COUNT];
  const clip = `hull-${shape % HULL_COUNT}`;
  const plate = WIDTH / target;
  const gap = target > MAX_GAPS ? 0 : 1.5;
  const done = progress >= target;
  return (
    <svg
      viewBox="-26 0 326 112"
      role="img"
      aria-label={`Ship: ${progress} of ${target} repairs done`}
      className="block w-full overflow-visible"
    >
      <clipPath id={clip}>
        <path d={hull} />
      </clipPath>
      {done &&
        engines.map((y) => (
          <path key={y} className="ship-flame" d={`M16 ${y - 6} L-22 ${y} L16 ${y + 6} Z`} fill={doneColor} />
        ))}
      <path d={hull} fill={bg} />
      <g clipPath={`url(#${clip})`}>
        {Array.from({ length: target }, (_, i) => {
          const repaired = i < progress;
          const next = !repaired && i < preview;
          const fill = repaired ? doneColor : next ? previewColor : brokenColor;
          return (
            <rect
              key={`${i}-${repaired}`}
              className={repaired ? "ship-plate-in" : next ? "ship-plate-next" : undefined}
              x={LEFT + i * plate}
              y={0}
              width={plate - gap}
              height={112}
              fill={fill}
              fillOpacity={repaired ? 0.62 : next ? 0.75 : 0.3}
            />
          );
        })}
        <path d={lines} stroke={lineColor} strokeOpacity={0.45} strokeWidth={1} fill="none" />
      </g>
      <path d={glass} fill={done ? doneColor : lineColor} fillOpacity={0.85} />
      <path d={hull} fill="none" stroke={done ? doneColor : lineColor} strokeWidth={2} strokeLinejoin="round" />
    </svg>
  );
}
