import { useState, useEffect } from "react";
import { usePalette } from "../../stores/settings-store";
import { useUIStore } from "../../stores/ui-store";
import heleneUrl from "../../assets/images/helene-contour.webp";
import { fs } from "../../lib/fs";

export function LoadingScreen() {
  const [fading, setFading] = useState(false);
  const C = usePalette();
  const setScreen = useUIStore((x) => x.setScreen);

  useEffect(() => {
    const minWait = new Promise<void>((r) => setTimeout(r, 400));
    let loadedCount = 0;
    let totalCount = 0;

    const onImageLoad = () => {
      loadedCount++;
      checkDone();
    };

    const onImageError = () => {
      loadedCount++;
      checkDone();
    };

    const checkDone = () => {
      if (loadedCount >= totalCount) {
        minWait.then(() => {
          setFading(true);
          setTimeout(() => setScreen("menu"), 300);
        });
      }
    };

    // Preload critical images (Helene background used in MapBoard and card art)
    const images = [heleneUrl];
    totalCount = images.length;

    images.forEach((src) => {
      const img = new Image();
      img.src = src;
      img.onload = onImageLoad;
      img.onerror = onImageError;
    });

    // If no images to load, proceed immediately
    if (totalCount === 0) {
      minWait.then(() => {
        setFading(true);
        setTimeout(() => setScreen("menu"), 300);
      });
    }
  }, [setScreen]);

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 2000,
        background: C.bg,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        animation: fading ? "fadeOut 0.3s ease forwards" : "none",
        pointerEvents: fading ? "none" : "auto",
        fontFamily: "inherit",
      }}
    >
      <div style={{ textAlign: "center", marginBottom: 32 }}>
        <div
          style={{
            fontSize: fs("display"),
            fontWeight: 700,
            color: C.pri,
            letterSpacing: "-0.01em",
            marginBottom: 8,
          }}
        >
          DS-4 STILLPOINT
        </div>
        <div style={{ fontSize: fs("sm"), color: C.muted }}>Dock & Supply Station 4</div>
      </div>
      <div
        style={{
          width: 32,
          height: 32,
          borderRadius: "50%",
          border: `3px solid ${C.bd}`,
          borderTopColor: C.pri,
          animation: "spin 0.8s linear infinite",
        }}
      />
    </div>
  );
}
