import type { Plugin } from "vite";
import { headTags, robotsTxt, sitemapXml } from "./head.ts";
import type { Site } from "./site.ts";

// The guide's metadata, built from tools/seo/site.ts: index.html gets the title, description, link
// preview, hreflang alternates and structured data (dev server too); a build also writes
// robots.txt and sitemap.xml. The icons and the link preview image are static files in public/.

export function seoPlugin(options: { site: Site }): Plugin {
  const { site } = options;
  return {
    name: "bench-seo",
    transformIndexHtml: () => headTags(site),
    generateBundle() {
      this.emitFile({ type: "asset", fileName: "robots.txt", source: robotsTxt(site) });
      const today = new Date().toISOString().slice(0, 10);
      this.emitFile({ type: "asset", fileName: "sitemap.xml", source: sitemapXml(site, today) });
    },
  };
}
