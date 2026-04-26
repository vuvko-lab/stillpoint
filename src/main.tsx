import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import * as Tooltip from "@radix-ui/react-tooltip";
import GamePage from "./pages/GamePage";
import { useGameStore } from "./stores/game-store";
import "./index.css";

// Expose a read-only game-state probe for Playwright traces.
if (typeof window !== "undefined") {
  window.__GAME_STATE__ = () => useGameStore.getState().state;
}

const rootEl = document.getElementById("root");
if (!rootEl) throw new Error("Root element #root not found");

createRoot(rootEl).render(
  <StrictMode>
    <Tooltip.Provider>
      <GamePage />
    </Tooltip.Provider>
  </StrictMode>,
);
