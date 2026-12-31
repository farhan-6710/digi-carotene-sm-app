import { BRAND } from "./brand_manifest.js";

// The addresses that search engines may show
const PUBLIC_PAGES = ["/", "/about"];

// The addresses that they stay out of: share links, public forms, sign-in and the portals
const PRIVATE_PATHS = ["/share/", "/form/", "/auth", "/team-portal", "/client-portal", "/user-portal"];

// The %BRAND_…% words in index.html
const BRAND_WORDS = {
  LOCALE: BRAND.seo.locale,
  FAVICON: BRAND.logo.favicon,
  APPLE_TOUCH_ICON: BRAND.logo.appleTouchIcon,
  COLOR: BRAND.color,
  NAME: BRAND.name,
  TITLE: BRAND.seo.title,
  DESCRIPTION: BRAND.seo.description,
  IMAGE_URL: BRAND.siteUrl + BRAND.seo.image.url,
  IMAGE_TYPE: BRAND.seo.image.type,
  IMAGE_WIDTH: BRAND.seo.image.width,
  IMAGE_HEIGHT: BRAND.seo.image.height,
  IMAGE_ALT: BRAND.seo.image.alt,
};

// Name, colour and icons for a phone that saves the site on its home screen. It opens in the browser, like a bookmark
const WEB_MANIFEST = {
  name: BRAND.name,
  short_name: BRAND.name,
  description: BRAND.seo.description,
  start_url: "/",
  display: "browser",
  theme_color: BRAND.color,
  icons: [
    { src: BRAND.logo.icon192, sizes: "192x192", type: "image/png" },
    { src: BRAND.logo.icon512, sizes: "512x512", type: "image/png" },
  ],
};

const SITEMAP = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${PUBLIC_PAGES.map((page) => `  <url><loc>${BRAND.siteUrl}${page}</loc></url>`).join("\n")}
</urlset>
`;

const ROBOTS = `User-agent: *
${PRIVATE_PATHS.map((path) => `Disallow: ${path}`).join("\n")}

Sitemap: ${BRAND.siteUrl}/sitemap.xml
`;

// The files that are made from the brand manifest
const BRAND_FILES = [
  { name: "site.webmanifest", type: "application/manifest+json", text: JSON.stringify(WEB_MANIFEST, null, 2) },
  { name: "sitemap.xml", type: "application/xml", text: SITEMAP },
  { name: "robots.txt", type: "text/plain", text: ROBOTS },
];

function escapeHtmlAttr(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

// Brings the brand manifest to the files that can't import it: index.html, site.webmanifest, sitemap.xml and robots.txt
export function brandPlugin() {
  return {
    name: "brand",
    // Fills index.html, before Vite looks for the files that it links to
    transformIndexHtml: {
      order: "pre",
      handler: (html) => html.replace(/%BRAND_([A-Z_]+)%/g, (_, word) => escapeHtmlAttr(BRAND_WORDS[word])),
    },
    // `bun run dev` answers with the files
    configureServer(server) {
      for (const { name, type, text } of BRAND_FILES) {
        server.middlewares.use(`/${name}`, (_, response) => {
          response.setHeader("Content-Type", type);
          response.end(text);
        });
      }
    },
    // `bun run build` writes them next to index.html
    generateBundle() {
      for (const { name, text } of BRAND_FILES) this.emitFile({ type: "asset", fileName: name, source: text });
    },
  };
}
