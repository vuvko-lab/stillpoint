import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// itch.io serves the game from a subpath inside an iframe, so every asset
// reference must be relative. `base: "./"` makes Vite emit relative URLs
// in the built index.html and asset manifest.
export default defineConfig({
  base: "./",
  plugins: [react(), tailwindcss()],
  build: {
    outDir: "dist",
    target: "es2020",
    sourcemap: false,
    assetsInlineLimit: 4096,
  },
});
