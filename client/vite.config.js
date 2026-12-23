import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "path";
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

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), brandIndexHtmlPlugin()],
  // Nothing needs client/.env, and the sandbox denies reading it. VITE_API_URL comes from the shell.
  envDir: false,
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "./src"),
    },
  },
  test: {
    include: ["test/**/*.test.js"],
  },
});
