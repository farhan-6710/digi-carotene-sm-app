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

// The %BRAND_…% words in index.html
const BRAND_WORDS = {
  LOCALE: BRAND.seo.locale,
  FAVICON: BRAND.logo.favicon,
  APPLE_TOUCH_ICON: BRAND.logo.appleTouchIcon,
  NAME: BRAND.name,
  TITLE: BRAND.seo.title,
  DESCRIPTION: BRAND.seo.description,
  IMAGE_URL: BRAND.siteUrl + BRAND.seo.image.url,
  IMAGE_TYPE: BRAND.seo.image.type,
  IMAGE_WIDTH: BRAND.seo.image.width,
  IMAGE_HEIGHT: BRAND.seo.image.height,
  IMAGE_ALT: BRAND.seo.image.alt,
};

// Fills index.html from the brand manifest, before Vite looks for the files that it links to
function brandIndexHtmlPlugin() {
  return {
    name: "brand-index-html",
    transformIndexHtml: {
      order: "pre",
      handler: (html) => html.replace(/%BRAND_([A-Z_]+)%/g, (_, word) => escapeHtmlAttr(BRAND_WORDS[word])),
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
