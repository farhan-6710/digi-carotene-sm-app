import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "path";
import { readFileSync } from "fs";

type BrandSeo = { title: string; description: string };

function escapeHtmlAttr(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function brandIndexHtmlPlugin(): Plugin {
  const manifestPath = path.resolve(__dirname, "brandManifest.json");
  const manifest = JSON.parse(readFileSync(manifestPath, "utf8")) as {
    seo: BrandSeo;
  };

  return {
    name: "brand-index-html",
    transformIndexHtml(html) {
      const title = manifest.seo?.title?.trim() ?? "";
      const description = manifest.seo?.description?.trim() ?? "";
      if (!title || !description) {
        throw new Error(
          "brandManifest.json seo.title and seo.description must be non-empty.",
        );
      }
      return html
        .replaceAll("%BRAND_SEO_TITLE%", escapeHtmlAttr(title))
        .replaceAll("%BRAND_SEO_DESCRIPTION%", escapeHtmlAttr(description));
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), brandIndexHtmlPlugin()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
