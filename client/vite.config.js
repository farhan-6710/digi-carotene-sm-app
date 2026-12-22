import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "path";
import { execFileSync } from "child_process";
import { BRAND } from "./brand_manifest.js";

function escapeHtmlAttr(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function brandIndexHtmlPlugin() {
  return {
    name: "brand-index-html",
    transformIndexHtml(html) {
      const { title, description } = BRAND.seo;
      return html
        .replaceAll("%BRAND_SEO_TITLE%", escapeHtmlAttr(title))
        .replaceAll("%BRAND_SEO_DESCRIPTION%", escapeHtmlAttr(description));
    },
  };
}

/** Dev server: answers /php/public-config.php by running the same PHP file (needs the php CLI). */
function phpPublicConfigPlugin() {
  const script = path.resolve(import.meta.dirname, "../scripts/php/public-config.php");
  return {
    name: "php-public-config",
    configureServer(server) {
      server.middlewares.use("/php/public-config.php", (_req, res) => {
        try {
          res.setHeader("Content-Type", "application/javascript; charset=utf-8");
          res.end(execFileSync("php", [script], { encoding: "utf8" }));
        } catch (error) {
          res.statusCode = 500;
          res.end(`console.error(${JSON.stringify(`public-config.php failed: ${String(error)}`)});`);
        }
      });
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), brandIndexHtmlPlugin(), phpPublicConfigPlugin()],
  // Nothing needs client/.env, and the sandbox denies reading it. VITE_API_URL comes from the shell.
  envDir: false,
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "./src"),
    },
  },
  test: {
    // The edge function test stays with its TypeScript code and still imports "bun:test".
    include: ["test/**/*.test.js", "../supabase/functions/**/*.test.ts"],
    alias: { "bun:test": path.resolve(import.meta.dirname, "node_modules/vitest") },
  },
});
