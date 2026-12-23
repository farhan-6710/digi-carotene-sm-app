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
      const { title, description, themeColor, image } = BRAND.seo;
      return html
        .replaceAll("%BRAND_SEO_TITLE%", escapeHtmlAttr(title))
        .replaceAll("%BRAND_SEO_DESCRIPTION%", escapeHtmlAttr(description))
        .replaceAll("%BRAND_NAME%", escapeHtmlAttr(BRAND.name))
        .replaceAll("%BRAND_THEME_COLOR%", escapeHtmlAttr(themeColor))
        .replaceAll("%BRAND_IMAGE_URL%", escapeHtmlAttr(BRAND.siteUrl + image.url))
        .replaceAll("%BRAND_IMAGE_TYPE%", escapeHtmlAttr(image.type))
        .replaceAll("%BRAND_IMAGE_WIDTH%", escapeHtmlAttr(image.width))
        .replaceAll("%BRAND_IMAGE_HEIGHT%", escapeHtmlAttr(image.height))
        .replaceAll("%BRAND_IMAGE_ALT%", escapeHtmlAttr(image.alt));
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
