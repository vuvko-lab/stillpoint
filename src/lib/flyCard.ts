import gsap from "gsap";

const CARD_W = 44;
const CARD_H = 60;

let layer: HTMLDivElement | null = null;
function getLayer(): HTMLDivElement {
  if (!layer || !document.body.contains(layer)) {
    layer = document.createElement("div");
    layer.style.cssText =
      "position:fixed;inset:0;z-index:1090;pointer-events:none;overflow:visible;";
    document.body.appendChild(layer);
  }
  return layer;
}

function rectOf(target: Element | DOMRect | null | undefined): DOMRect | null {
  if (!target) return null;
  if ("getBoundingClientRect" in target) return target.getBoundingClientRect();
  return target as DOMRect;
}

interface FlyCardOpts {
  delay?: number;
  duration?: number;
  /** Card-back colour stops. Defaults to indigo blueprint look. */
  colors?: { bg: string; bd: string };
  /** Multiply the default 44x60 card-back size. */
  scale?: number;
}

/**
 * Flies a small card-back rectangle from a source rect to a target rect
 * via a GSAP timeline. Returns immediately; the element cleans itself up
 * when the timeline completes. Safe to call with null targets (no-op).
 */
export function flyCard(
  from: Element | DOMRect | null | undefined,
  to: Element | DOMRect | null | undefined,
  opts: FlyCardOpts = {},
): void {
  const fromR = rectOf(from);
  const toR = rectOf(to);
  if (!fromR || !toR) return;

  const fromX = fromR.left + fromR.width / 2;
  const fromY = fromR.top + fromR.height / 2;
  const toX = toR.left + toR.width / 2;
  const toY = toR.top + toR.height / 2;

  const w = CARD_W * (opts.scale ?? 1);
  const h = CARD_H * (opts.scale ?? 1);
  const colors = opts.colors ?? { bg: "#1a2247", bd: "#ade2ff" };

  const el = document.createElement("div");
  el.style.cssText =
    `position:absolute;left:${fromX}px;top:${fromY}px;` +
    `width:${w}px;height:${h}px;translate:-50% -50%;` +
    `border-radius:4px;background:linear-gradient(135deg, ${colors.bg} 0%, #030230 100%);` +
    `border:1px solid ${colors.bd}88;` +
    `box-shadow:0 4px 12px rgba(0,0,0,0.4);` +
    `opacity:0;`;
  getLayer().appendChild(el);

  const dx = toX - fromX;
  const dy = toY - fromY;
  const duration = opts.duration ?? 0.45;
  const delay = (opts.delay ?? 0) / 1000;

  const tl = gsap.timeline({ delay, onComplete: () => el.remove() });
  tl.to(el, { opacity: 1, duration: 0.08, ease: "power1.out" });
  tl.to(
    el,
    {
      x: dx,
      y: dy,
      rotate: dx > 0 ? 12 : -12,
      duration,
      ease: "power2.inOut",
    },
    "<",
  );
  tl.to(el, { opacity: 0, duration: 0.12, ease: "power1.in" }, `-=0.12`);
}

export function rectFromTestId(testId: string): DOMRect | null {
  const el = document.querySelector(`[data-testid="${testId}"]`);
  return el ? el.getBoundingClientRect() : null;
}
