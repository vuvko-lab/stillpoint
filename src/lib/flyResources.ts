import gsap from "gsap";
import type { GameState } from "./types";
import { SCRAP_PATH, PARTS_PATH, CREDITS_PATH, TECH_SVG } from "../components/atoms/icons";

type FlyResKey = "S" | "P" | "T" | "M";

const RES_COLORS: Record<FlyResKey, string> = {
  S: "#47d5a6",
  P: "#4077d1",
  T: "#ade2ff",
  M: "#d7ac61",
};

const RES_FIELDS: Array<{ key: FlyResKey; field: keyof GameState; testId: string }> = [
  { key: "S", field: "scrap", testId: "res-scrap" },
  { key: "P", field: "parts", testId: "res-parts" },
  { key: "T", field: "tech", testId: "res-tech" },
  { key: "M", field: "credits", testId: "res-money" },
];

// Lazy singleton — appended to body once, outlives React tree
let flyLayer: HTMLDivElement | null = null;
function getLayer(): HTMLDivElement {
  if (!flyLayer || !document.body.contains(flyLayer)) {
    flyLayer = document.createElement("div");
    flyLayer.style.cssText =
      "position:fixed;inset:0;z-index:1100;pointer-events:none;overflow:visible;";
    document.body.appendChild(flyLayer);
  }
  return flyLayer;
}

function iconHTML(res: FlyResKey, size: number): string {
  const c = RES_COLORS[res];
  if (res === "T") return TECH_SVG(c, size);
  const path = res === "S" ? SCRAP_PATH : res === "P" ? PARTS_PATH : CREDITS_PATH;
  return (
    `<svg viewBox="0 0 512 512" width="${size}" height="${size}" style="display:inline-block">` +
    `<path d="${path}" fill="${c}"/></svg>`
  );
}

function spawnParticle(
  res: FlyResKey,
  fromX: number,
  fromY: number,
  toX: number,
  toY: number,
  delay: number,
): void {
  const layer = getLayer();
  const el = document.createElement("div");
  el.dataset.flyResource = res;
  el.style.cssText =
    `position:absolute;left:${fromX}px;top:${fromY}px;` +
    `translate:-50% -50%;width:16px;height:16px;`;
  el.innerHTML = iconHTML(res, 16);
  layer.appendChild(el);

  const dx = toX - fromX;
  const dy = toY - fromY;
  const tl = gsap.timeline({ delay: delay / 1000, onComplete: () => el.remove() });
  // Phase 1: scale up at source (0–500ms)
  tl.to(el, { scale: 2, duration: 0.5, ease: "power2.out" });
  // Phase 2: travel to target while shrinking (500–1500ms)
  tl.to(el, { x: dx, y: dy, scale: 1, duration: 1.0, ease: "power2.inOut" });
  // Phase 3: fade out overlapping last 200ms of phase 2
  tl.to(el, { opacity: 0, duration: 0.2 }, "-=0.2");
}

export function emitResourceFlies(
  prev: GameState,
  next: GameState,
  sourceRect: DOMRect,
): void {
  const srcCx = sourceRect.left + sourceRect.width / 2;
  const srcCy = sourceRect.top + sourceRect.height / 2;
  let stagger = 0;

  for (const { key, field, testId } of RES_FIELDS) {
    const delta = (next[field] as number) - (prev[field] as number);
    if (delta === 0) continue;
    const tgtEl = document.querySelector(`[data-testid="${testId}"]`);
    if (!tgtEl) continue;
    const tgtRect = tgtEl.getBoundingClientRect();
    const tgtCx = tgtRect.left + tgtRect.width / 2;
    const tgtCy = tgtRect.top + tgtRect.height / 2;
    const isGain = delta > 0;
    const count = Math.min(Math.abs(delta), 6);
    for (let i = 0; i < count; i++) {
      spawnParticle(
        key,
        isGain ? srcCx : tgtCx,
        isGain ? srcCy : tgtCy,
        isGain ? tgtCx : srcCx,
        isGain ? tgtCy : srcCy,
        stagger,
      );
      stagger += 50;
    }
  }
}
