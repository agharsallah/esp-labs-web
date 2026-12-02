import type { HtmlTagDescriptor } from "vite";
import type { ManifestOptions } from "vite-plugin-pwa";
import { LOCALE_INFO, LOCALES, SOURCE_LOCALE } from "../../src/i18n/locales.ts";
import { localeHref } from "../../src/i18n/url-locale.ts";
import { OG_LOCALE, type Site } from "./site.ts";

// Pure builders for what index.html, robots.txt, sitemap.xml and the web app manifest say about
// the guide. Every language has its own address (?lang=xx, read before the hash), so each one is
// listed as an hreflang alternate and in the sitemap; the bare address is English and the default.

const meta = (attrs: Record<string, string>): HtmlTagDescriptor => ({ tag: "meta", attrs, injectTo: "head" });
const link = (attrs: Record<string, string>): HtmlTagDescriptor => ({ tag: "link", attrs, injectTo: "head" });

/** Every language's address, the source language first. */
export function languageAddresses(site: Site): { hreflang: string; href: string }[] {
  return LOCALES.map((locale) => ({ hreflang: LOCALE_INFO[locale].tag, href: localeHref(site.url, locale) }));
}

/** schema.org facts: the site, the guide as a free learning resource, and its author. */
export function structuredData(site: Site): object {
  const languages = LOCALES.map((locale) => LOCALE_INFO[locale].tag);
  const author = { "@id": `${site.url}#author` };
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${site.url}#website`,
        url: site.url,
        name: site.name,
        description: site.description,
        inLanguage: languages,
        publisher: author,
      },
      {
        "@type": "LearningResource",
        "@id": `${site.url}#guide`,
        url: site.url,
        name: site.name,
        description: site.description,
        image: new URL(site.image.path, site.url).href,
        inLanguage: languages,
        learningResourceType: ["Tutorial", "Simulation", "Reference"],
        educationalLevel: "Beginner",
        teaches: ["ESP32-S3", "Microcontroller programming", "Electronics wiring", "Arduino C++"],
        about: { "@type": "Thing", name: "ESP32-S3" },
        isAccessibleForFree: true,
        license: "https://opensource.org/license/mit",
        codeRepository: site.repo,
        author,
      },
      {
        "@type": "Person",
        "@id": `${site.url}#author`,
        name: site.author.name,
        url: site.author.url,
        sameAs: site.author.sameAs,
      },
    ],
  };
}

/** The tags index.html gets at build time: search, link previews, languages, browser colours. */
export function headTags(site: Site): HtmlTagDescriptor[] {
  const image = new URL(site.image.path, site.url).href;
  const json = JSON.stringify(structuredData(site)).replaceAll("<", "\\u003c");
  return [
    { tag: "title", children: site.title, injectTo: "head" },
    meta({ name: "description", content: site.description }),
    meta({ name: "robots", content: "index, follow, max-image-preview:large" }),
    meta({ name: "author", content: site.author.name }),
    meta({ name: "application-name", content: site.shortName }),
    meta({ name: "apple-mobile-web-app-title", content: site.shortName }),
    meta({ name: "theme-color", media: "(prefers-color-scheme: light)", content: site.colours.light }),
    meta({ name: "theme-color", media: "(prefers-color-scheme: dark)", content: site.colours.dark }),

    ...languageAddresses(site).map((a) => link({ rel: "alternate", hreflang: a.hreflang, href: a.href })),
    link({ rel: "alternate", hreflang: "x-default", href: site.url }),

    meta({ property: "og:type", content: "website" }),
    meta({ property: "og:site_name", content: site.name }),
    meta({ property: "og:title", content: site.title }),
    meta({ property: "og:description", content: site.description }),
    meta({ property: "og:url", content: site.url }),
    meta({ property: "og:image", content: image }),
    meta({ property: "og:image:type", content: "image/png" }),
    meta({ property: "og:image:width", content: String(site.image.width) }),
    meta({ property: "og:image:height", content: String(site.image.height) }),
    meta({ property: "og:image:alt", content: site.image.alt }),
    meta({ property: "og:locale", content: OG_LOCALE[SOURCE_LOCALE] }),
    ...LOCALES.filter((l) => l !== SOURCE_LOCALE).map((l) =>
      meta({ property: "og:locale:alternate", content: OG_LOCALE[l] }),
    ),

    meta({ name: "twitter:card", content: "summary_large_image" }),
    meta({ name: "twitter:creator", content: site.author.x }),
    meta({ name: "twitter:title", content: site.title }),
    meta({ name: "twitter:description", content: site.description }),
    meta({ name: "twitter:image", content: image }),
    meta({ name: "twitter:image:alt", content: site.image.alt }),

    { tag: "script", attrs: { type: "application/ld+json" }, children: json, injectTo: "head" },
    // For crawlers and readers without scripts: what the page is, in plain HTML.
    {
      tag: "noscript",
      children: [
        { tag: "h1", children: site.name },
        { tag: "p", children: site.description },
      ],
      injectTo: "body-prepend",
    },
  ];
}

export function robotsTxt(site: Site): string {
  return `User-agent: *\nAllow: /\n\nSitemap: ${new URL("sitemap.xml", site.url).href}\n`;
}

const escapeXml = (text: string) =>
  text.replace(/[<>&"']/g, (c) => `&${{ "<": "lt", ">": "gt", "&": "amp", '"': "quot", "'": "apos" }[c] ?? ""};`);

/** One entry per language's address, each listing all the others (Google's hreflang sitemap form). */
export function sitemapXml(site: Site, lastmod: string): string {
  const addresses = languageAddresses(site);
  const alternates = [...addresses, { hreflang: "x-default", href: site.url }]
    .map((a) => `    <xhtml:link rel="alternate" hreflang="${a.hreflang}" href="${escapeXml(a.href)}"/>`)
    .join("\n");
  const urls = addresses
    .map((a) => `  <url>\n    <loc>${escapeXml(a.href)}</loc>\n    <lastmod>${lastmod}</lastmod>\n${alternates}\n  </url>`)
    .join("\n");
  return (
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n` +
    `${urls}\n</urlset>\n`
  );
}

/** The web app manifest: installs the guide (it already works offline) with its own icon. */
export function webManifest(site: Site): Partial<ManifestOptions> {
  return {
    id: "./",
    name: site.name,
    short_name: site.shortName,
    description: site.description,
    lang: LOCALE_INFO[SOURCE_LOCALE].tag,
    dir: "ltr",
    start_url: "./",
    scope: "./",
    display: "standalone",
    background_color: site.colours.light,
    theme_color: site.colours.board,
    categories: ["education"],
    icons: [
      { src: "favicon.svg", sizes: "any", type: "image/svg+xml" },
      { src: "icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
