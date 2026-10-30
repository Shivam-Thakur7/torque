import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { copyFileSync, mkdirSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = path.dirname(fileURLToPath(import.meta.url));

function copyLegacyRuntimeAssets() {
  return {
    name: "copy-legacy-runtime-assets",
    apply: "build",
    closeBundle() {
      const output = path.join(projectRoot, "dist");
      const runtimeFiles = [
        "script.js",
        "port-navigator.js",
        "style.css",
        path.join("mayday", "mayday.js"),
        path.join("mayday", "mayday.css")
      ];
      for (const file of runtimeFiles) {
        const destination = path.join(output, file);
        mkdirSync(path.dirname(destination), { recursive: true });
        copyFileSync(path.join(projectRoot, file), destination);
      }

      const sourceAssets = path.join(projectRoot, "assets");
      const destinationAssets = path.join(output, "assets");
      mkdirSync(destinationAssets, { recursive: true });
      for (const file of readdirSync(sourceAssets)) {
        copyFileSync(path.join(sourceAssets, file), path.join(destinationAssets, file));
      }
    }
  };
}

export default defineConfig({
  plugins: [react(), copyLegacyRuntimeAssets()],
  server: {
    proxy: {
      "/api": "http://localhost:3001"
    }
  },
  build: {
    rollupOptions: {
      input: {
        main: "index.html",
        environment: "environment.html",
        mayday: "mayday/mayday.html",
        roadmap: "roadmap.html"
      }
    }
  }
});
