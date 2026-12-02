import type { Locale } from "../../src/i18n/locales.ts";

// What the guide says about itself to search engines, link previews and install prompts: the one
// place these facts live. The English title and description must match the `common` catalogue
// (titles.home, app.description), which the page switches to the reader's language at runtime.

export interface Site {
  /** The production address, ending in "/" (SITE_URL overrides it at build time). */
  readonly url: string;
  readonly name: string;
  /** Under an installed app's icon: 12 characters or fewer. */
  readonly shortName: string;
  readonly title: string;
  readonly description: string;
  readonly repo: string;
  readonly author: { readonly name: string; readonly url: string; readonly x: string; readonly sameAs: readonly string[] };
  /** The link preview, in public/ (rendered by `pnpm art`). */
  readonly image: { readonly path: string; readonly width: number; readonly height: number; readonly alt: string };
  /** The page background in each theme (src/styles/tokens.css --bg), and the board's green. */
  readonly colours: { readonly light: string; readonly dark: string; readonly board: string };
}

export const SITE: Site = {
  url: "https://esp-labs-web.vercel.app/",
  name: "ESP32-S3 Bench Guide",
  shortName: "ESP32 Labs",
  title: "ESP32-S3 Bench Guide · Hands-on labs, simulators and pinout",
  description:
    "Learn the ESP32-S3 hands-on: labs you wire and flash, live simulators, a 3D board and pinout, the firmware explained line by line, and a readable datasheet.",
  repo: "https://github.com/agharsallah/esp-labs-web",
  author: {
    name: "Abderrahmen Gharsallah",
    url: "https://github.com/agharsallah",
    x: "@abderrahmen_g",
    sameAs: [
      "https://github.com/agharsallah",
      "https://www.linkedin.com/in/gharsallah/",
      "https://x.com/abderrahmen_g",
    ],
  },
  image: {
    path: "og-image.png",
    width: 1200,
    height: 630,
    alt: "ESP32-S3 Bench Guide: a gold chip on a green circuit board, with hands-on labs, live simulators, a 3D board and pinout, the firmware explained and the datasheet made readable.",
  },
  colours: { light: "#eef1f0", dark: "#0f1513", board: "#14201c" },
};

/** Open Graph locales (language_TERRITORY), one per language the guide speaks. */
export const OG_LOCALE: Readonly<Record<Locale, string>> = {
  en: "en_US",
  fr: "fr_FR",
  es: "es_ES",
  it: "it_IT",
  de: "de_DE",
  pl: "pl_PL",
  tr: "tr_TR",
  zh: "zh_CN",
  "zh-TW": "zh_TW",
  ja: "ja_JP",
  ar: "ar_AR",
  fa: "fa_IR",
};

/** SITE_URL from the environment, as an absolute address ending in "/"; the default otherwise. */
export function siteUrl(fromEnv: string | undefined): string {
  if (!fromEnv) return SITE.url;
  const url = new URL(fromEnv);
  if (!url.pathname.endsWith("/")) url.pathname += "/";
  url.search = "";
  url.hash = "";
  return url.href;
}
