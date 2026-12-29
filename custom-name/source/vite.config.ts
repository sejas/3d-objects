import { rmSync } from "fs";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";

// The build is served by GitHub Pages from custom-name/, so it lands one level up.
// Only the old hashed assets are cleared; README.md and source/ stay.
const outDir = path.resolve(__dirname, "..");

// https://vite.dev/config/
export default defineConfig({
  base: "./",
  plugins: [
    react(),
    {
      name: "clear-old-assets",
      apply: "build",
      buildStart() {
        rmSync(path.join(outDir, "assets"), { recursive: true, force: true });
      },
    },
  ],
  build: {
    outDir,
    emptyOutDir: false,
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
