/**
 * Tutorial spotlight: dims everything outside a target element's bounding
 * rect (4-rect cutout) and floats a caption pill beside it. The target is
 * found by `data-tutorial-id` on a DOM node; the banner re-measures on
 * window resize and on every store-driven step change.
 */

import { useEffect, useMemo, useState, useCallback } from "react";
import type { Card } from "../../lib/types";
import { usePalette } from "../../stores/settings-store";
import { useUIStore, type TutHighlight } from "../../stores/ui-store";
import { useGameStore } from "../../stores/game-store";
import { fs } from "../../lib/fs";

interface TutorialBannerProps {
  highlight: TutHighlight | null;
  sel: Card | null;
}

interface Rect { x: number; y: number; w: number; h: number; }

const PADDING = 8;

function measure(targetId: string): Rect | null {
  const el = document.querySelector(`[data-tutorial-id="${targetId}"]`);
  if (!el) return null;
  const r = el.getBoundingClientRect();
  if (!r.width && !r.height) return null;
  return {
    x: r.left - PADDING,
    y: r.top - PADDING,
    w: r.width + PADDING * 2,
    h: r.height + PADDING * 2,
  };
}

export function TutorialBanner({ highlight, sel }: TutorialBannerProps) {
  const C = usePalette();
  const setTutHighlight = useUIStore((x) => x.setTutHighlight);
  const apply = useGameStore((x) => x.apply);
  const [rect, setRect] = useState<Rect | null>(null);

  const [glowRects, setGlowRects] = useState<Rect[]>([]);

  // When the highlight requires picking a card first (cardId set) and
  // the player has selected it, switch the spotlight to the slot anchor
  // so the second half of the action is visible. `slotTargetId` may be
  // an array — multi-target mode highlights each slot with a glow and
  // skips the dim cutout so the player can compare the options.
  const cardSelected =
    !!sel && !!highlight?.cardId && sel.id === highlight.cardId;

  // Stable derivations: memoize so effect dep arrays don't see a fresh
  // reference on every render (which would trigger an infinite loop —
  // each tick calls setRect/setGlowRects, re-running the effect).
  const slotIdsKey = (() => {
    if (!highlight || !cardSelected || !highlight.slotTargetId) return "";
    return Array.isArray(highlight.slotTargetId)
      ? highlight.slotTargetId.join("|")
      : highlight.slotTargetId;
  })();
  const slotIds = useMemo<string[] | null>(() => {
    if (!slotIdsKey) return null;
    return slotIdsKey.split("|");
  }, [slotIdsKey]);
  const isMultiSlot = !!slotIds && slotIds.length > 1;
  const activeTargetId =
    slotIds && !isMultiSlot
      ? slotIds[0]
      : !slotIds
        ? highlight?.targetId ?? null
        : null;

  const remeasure = useCallback(() => {
    if (slotIds && isMultiSlot) {
      const rs: Rect[] = [];
      for (const id of slotIds) {
        const r = measure(id);
        if (r) rs.push(r);
      }
      setGlowRects(rs);
      setRect(null);
      return;
    }
    setGlowRects([]);
    if (!activeTargetId) {
      setRect(null);
      return;
    }
    setRect(measure(activeTargetId));
  }, [activeTargetId, slotIds, isMultiSlot]);

  useEffect(() => {
    if (!highlight) return;
    // Try once now; if the target hasn't mounted yet, retry on the next
    // few frames. Phase transitions often unmount/mount the anchor.
    let raf = 0;
    let attempts = 0;
    const tick = () => {
      remeasure();
      const ready = isMultiSlot
        ? !!slotIds && slotIds.length > 0
        : !!measure(activeTargetId ?? "");
      if (ready || attempts > 30) return;
      attempts++;
      raf = requestAnimationFrame(tick);
    };
    tick();
    return () => cancelAnimationFrame(raf);
  }, [highlight, activeTargetId, isMultiSlot, slotIds, remeasure]);

  useEffect(() => {
    if (!highlight) return;
    const onResize = () => remeasure();
    window.addEventListener("resize", onResize);
    window.addEventListener("scroll", onResize, true);
    // Faster cadence so the spotlight tracks DOM reflows (e.g. SyncScreen
    // tab switches that change the panel's height) without leaving a
    // stale rect over the previous button position.
    const id = window.setInterval(remeasure, 150);
    // Also remeasure on click so the user gets immediate feedback if the
    // target moved between frames.
    const onClick = () => remeasure();
    window.addEventListener("click", onClick, true);
    return () => {
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scroll", onResize, true);
      window.removeEventListener("click", onClick, true);
      window.clearInterval(id);
    };
  }, [highlight, remeasure]);

  if (!highlight) return null;

  const isInteractive =
    typeof highlight.advanceTo === "number" || !!highlight.requireClick;

  const onAdvance = () => {
    if (typeof window !== "undefined" && window.__TUTORIAL_DEBUG__) {
      // eslint-disable-next-line no-console
      console.log("[tut] banner.click", {
        targetId: highlight.targetId,
        advanceTo: highlight.advanceTo,
      });
    }
    if (typeof highlight.advanceTo === "number") {
      const next = highlight.advanceTo;
      apply((s) => ({ ...s, tutStep: next }));
    }
    setTutHighlight(null);
  };

  const dim = "rgba(3,2,48,0.55)";

  // Caption position: prefer below, fall back to above when there isn't
  // room. Center-x is clamped to keep the pill on screen. In multi-slot
  // mode we use the bounding box around every glow rect.
  const captionAnchor = (() => {
    if (rect) return rect;
    if (!glowRects.length) return null;
    const x1 = Math.min(...glowRects.map((r) => r.x));
    const y1 = Math.min(...glowRects.map((r) => r.y));
    const x2 = Math.max(...glowRects.map((r) => r.x + r.w));
    const y2 = Math.max(...glowRects.map((r) => r.y + r.h));
    return { x: x1, y: y1, w: x2 - x1, h: y2 - y1 };
  })();
  let captionLeft = window.innerWidth / 2;
  let captionTop = window.innerHeight / 2;
  let captionTransform = "translate(-50%, -50%)";
  if (captionAnchor) {
    const below = captionAnchor.y + captionAnchor.h + 16;
    const above = captionAnchor.y - 16;
    const fitsBelow = below + 100 < window.innerHeight;
    captionLeft = Math.max(180, Math.min(window.innerWidth - 180, captionAnchor.x + captionAnchor.w / 2));
    if (fitsBelow) {
      captionTop = below;
      captionTransform = "translateX(-50%)";
    } else {
      captionTop = above;
      captionTransform = "translate(-50%, -100%)";
    }
  }

  // Determine if we should suggest "click target" copy (cardId selection
  // workflow). Otherwise show a generic prompt.
  const hasCard = !!highlight.cardId;
  let helper = "";
  if (hasCard && !cardSelected) helper = "Click the highlighted card";
  else if (hasCard && cardSelected) helper = "Click the highlighted slot";
  else if (highlight.requireClick) helper = "Click to continue";

  // Multi-slot mode: skip the dim cutout entirely so the player can see
  // every option. SyncScreen targets: skip dim too — the modal already
  // has its own backdrop, and the 4-rect cutout lags behind tab reflows
  // (the Next button shifts vertically when tab content height changes,
  // and the cutout briefly covers the new position with stale geometry).
  const skipDim =
    isMultiSlot ||
    (highlight.targetId.startsWith("sync-") || highlight.targetId.startsWith("dispatch-confirm"));
  const dimRects = skipDim
    ? []
    : rect
      ? [
          { left: 0, top: 0, width: window.innerWidth, height: Math.max(0, rect.y) },
          { left: 0, top: rect.y + rect.h, width: window.innerWidth, height: Math.max(0, window.innerHeight - rect.y - rect.h) },
          { left: 0, top: rect.y, width: Math.max(0, rect.x), height: rect.h },
          { left: rect.x + rect.w, top: rect.y, width: Math.max(0, window.innerWidth - rect.x - rect.w), height: rect.h },
        ]
      : [{ left: 0, top: 0, width: "100%", height: "100%" }];

  return (
    <>
      {dimRects.map((r, i) => (
        <div
          key={i}
          style={{
            position: "fixed",
            left: r.left,
            top: r.top,
            width: r.width,
            height: r.height,
            zIndex: 800,
            background: dim,
            pointerEvents: "none",
            transition: "all 0.25s ease",
          }}
        />
      ))}
      {rect && (
        <div
          style={{
            position: "fixed",
            left: rect.x,
            top: rect.y,
            width: rect.w,
            height: rect.h,
            zIndex: 805,
            border: `2px solid ${C.pri}`,
            borderRadius: 10,
            boxShadow: `0 0 24px ${C.pri}88, inset 0 0 24px ${C.pri}33`,
            pointerEvents: "none",
            animation: "tutPulse 1.5s ease-in-out infinite",
          }}
        />
      )}
      {glowRects.map((r, i) => (
        <div
          key={i}
          style={{
            position: "fixed",
            left: r.x,
            top: r.y,
            width: r.w,
            height: r.h,
            zIndex: 805,
            border: `2px solid ${C.pri}`,
            borderRadius: 10,
            boxShadow: `0 0 24px ${C.pri}aa, inset 0 0 24px ${C.pri}44`,
            pointerEvents: "none",
            animation: "tutPulse 1.5s ease-in-out infinite",
          }}
        />
      ))}
      <div
        onClick={isInteractive ? onAdvance : undefined}
        style={{
          position: "fixed",
          left: captionLeft,
          top: captionTop,
          transform: captionTransform,
          zIndex: 830,
          maxWidth: 360,
          minWidth: 240,
          padding: "12px 18px",
          borderRadius: 10,
          background: C.bg1 + "ee",
          border: `2px solid ${C.pri}55`,
          backdropFilter: "blur(8px)",
          boxShadow: `0 0 32px ${C.pri}22, 0 8px 24px ${C.bg}cc`,
          cursor: isInteractive ? "pointer" : "default",
          // Action-driven steps (LOG, END, dispatch, …) must let clicks
          // through to the real button — the spotlight is informational.
          pointerEvents: isInteractive ? "auto" : "none",
        }}
      >
        <div
          style={{
            fontSize: fs("base"),
            fontWeight: 600,
            color: C.pri5,
            lineHeight: 1.4,
          }}
        >
          {highlight.text}
        </div>
        {helper && (
          <div style={{ fontSize: fs("xs"), color: C.muted, marginTop: 4 }}>
            {helper}
          </div>
        )}
        {(highlight.requireClick || highlight.advanceTo !== undefined) && !hasCard && (
          <div
            style={{
              fontSize: fs("xs"),
              color: C.pri,
              marginTop: 8,
              fontWeight: 700,
              textTransform: "uppercase",
              letterSpacing: "0.08em",
            }}
          >
            Got it →
          </div>
        )}
      </div>
    </>
  );
}
