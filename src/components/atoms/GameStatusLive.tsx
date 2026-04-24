/**
 * Screen-reader live region that announces phase/cycle/resource changes.
 * Visually hidden — meaningful only to assistive tech. Subscribes directly
 * to game-store, so GamePage only has to mount it once.
 */

import { useEffect, useRef, useState } from "react";
import { useGameStore } from "../../stores/game-store";

const SR_ONLY: React.CSSProperties = {
  position: "absolute",
  width: 1,
  height: 1,
  padding: 0,
  margin: -1,
  overflow: "hidden",
  clip: "rect(0,0,0,0)",
  whiteSpace: "nowrap",
  border: 0,
};

function describe(s: ReturnType<typeof useGameStore.getState>["state"]): string {
  return `Cycle ${s.cycle}, ${s.phase} phase. Scrap ${s.scrap}, parts ${s.parts}, tech ${s.tech}, credits ${s.credits}. Strikes ${s.strikes} of 3.`;
}

export function GameStatusLive() {
  const s = useGameStore((x) => x.state);
  const [msg, setMsg] = useState("");
  const prevKeyRef = useRef("");
  useEffect(() => {
    const key = `${s.cycle}|${s.phase}|${s.scrap}|${s.parts}|${s.tech}|${s.credits}|${s.strikes}`;
    if (key === prevKeyRef.current) return;
    prevKeyRef.current = key;
    setMsg(describe(s));
  }, [s]);
  return (
    <div role="status" aria-live="polite" aria-atomic="true" style={SR_ONLY}>
      {msg}
    </div>
  );
}
