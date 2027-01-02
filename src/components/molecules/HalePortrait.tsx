/** Inspector Hale, drawn in the same blueprint line style as the ships. */

export type HaleMood = "watching" | "pleased" | "annoyed";

const BROWS: Record<HaleMood, string> = {
  watching: "M26 35 L40 35 M50 35 L64 35",
  pleased: "M26 35 L40 32 M50 32 L64 35",
  annoyed: "M26 31 L40 37 M50 37 L64 31",
};
const MOUTH: Record<HaleMood, string> = {
  watching: "M37 61 L53 61",
  pleased: "M36 59 Q46 66 55 57",
  annoyed: "M37 63 Q45 57 53 63",
};

interface HalePortraitProps {
  mood: HaleMood;
  color: string;
  bg: string;
  width: number;
}

export function HalePortrait({ mood, color, bg, width }: HalePortraitProps) {
  return (
    <svg
      viewBox="0 0 90 104"
      width={width}
      role="img"
      aria-label={`Inspector Hale, ${mood}`}
      className="block shrink-0 rounded-md"
      style={{ background: bg, border: `1px solid ${color}88` }}
    >
      <g fill="none" stroke={color} strokeWidth={2.2} strokeLinejoin="round" strokeLinecap="round">
        <path d="M4 104 L10 86 L34 77 L45 90 L56 77 L80 86 L86 104" fill={`${color}33`} />
        <path d="M45 90 L40 104 M45 90 L50 104" />
        <path d="M34 77 L34 70 M56 77 L56 70" />
        <path d="M22 28 L24 56 L34 70 L56 70 L66 56 L68 28 Z" fill={`${color}1f`} />
        <path d="M14 64 L13 28 L24 11 L45 5 L66 11 L77 28 L76 64 L67 62 L68 30 L56 19 L30 24 L22 32 L23 62 Z" fill={`${color}88`} />
        <path d={BROWS[mood]} strokeWidth={3} />
        <path d="M25 40 H41 V49 H27 Z M49 40 H65 L63 49 H49 Z M41 43 H49" fill={`${color}55`} />
        <path d="M45 48 L43 55 L47 55" strokeWidth={1.6} />
        <path d={MOUTH[mood]} strokeWidth={2.6} />
      </g>
    </svg>
  );
}
