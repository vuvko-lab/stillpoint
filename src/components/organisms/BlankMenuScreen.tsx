/**
 * Clean background screen using the main menu aesthetic.
 * Just the rings background, no text or panels.
 */

import ringsImg from "../../assets/images/rings.png";

export function BlankMenuScreen() {
  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 0,
        backgroundImage: `url(${ringsImg})`,
        backgroundSize: "cover",
        backgroundPosition: "60% center",
        filter: "sepia(1) hue-rotate(195deg) saturate(2.5) brightness(0.45)",
      }}
    />
  );
}
