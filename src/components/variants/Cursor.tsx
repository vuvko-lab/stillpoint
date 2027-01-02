/** A drawn pointer for the looping scenes. */

interface CursorProps {
  className: string;
  left: number;
  top: number;
}

export function Cursor({ className, left, top }: CursorProps) {
  return (
    <svg className={className} viewBox="0 0 20 24" width={22} height={26} aria-hidden style={{ position: "absolute", left, top, zIndex: 9, pointerEvents: "none" }}>
      <path d="M2 2 L2 19 L7 15 L10 22 L13.5 20.5 L10.5 14 L17 13.5 Z" fill="#fff" stroke="#030230" strokeWidth={1.6} strokeLinejoin="round" />
    </svg>
  );
}
