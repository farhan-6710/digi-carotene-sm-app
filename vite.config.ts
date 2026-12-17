import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "path";
import { execFileSync } from "child_process";
import { BRAND } from "./brand_manifest";

function escapeHtmlAttr(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function brandIndexHtmlPlugin(): Plugin {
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
function phpPublicConfigPlugin(): Plugin {
  const script = path.resolve(__dirname, "scripts/php/public-config.php");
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
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
