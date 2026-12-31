import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "path";
import { brandPlugin } from "./brandPlugin.js";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), brandPlugin()],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "./src"),
      "@brand": path.resolve(import.meta.dirname, "./brand_manifest.js"),
    },
  },
  // Cargo writes thousands of files there
  server: { watch: { ignored: ["**/src-tauri/**"] } },
  test: {
    include: ["test/**/*.test.js"],
  },
});
