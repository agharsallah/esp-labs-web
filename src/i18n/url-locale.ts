import { isLocale, type Locale, SOURCE_LOCALE } from "./locales";

// The language rides in the URL as ?lang=fr, so a shared link opens in the language it was
// shared in. The guide uses hash URLs (#/lessons/02?lang=fr); a plain ?lang=fr before the hash
// is read too, for links typed by hand. Pure: the router glue lives in app/locale-url.ts.

export const LANG_PARAM = "lang";

/** The supported language a URL asks for, if any. */
export function localeInUrl(href: string): Locale | undefined {
  const url = new URL(href);
  const hashQuery = url.hash.includes("?") ? url.hash.slice(url.hash.indexOf("?")) : "";
  const asked =
    new URLSearchParams(hashQuery).get(LANG_PARAM) ?? url.searchParams.get(LANG_PARAM);
  return isLocale(asked) ? asked : undefined;
}

/** A router search string carrying the language, every other parameter kept in its place. */
export function searchWithLocale(search: string, locale: Locale): string {
  const params = new URLSearchParams(search);
  params.set(LANG_PARAM, locale);
  return `?${params.toString()}`;
}

/**
 * The guide's address in a language, for search engines: `base` (the page, no query or hash) with
 * ?lang= before the hash, where crawlers see it. The source language is the bare address.
 */
export function localeHref(base: string, locale: Locale): string {
  const url = new URL(base);
  url.search = "";
  url.hash = "";
  if (locale !== SOURCE_LOCALE) url.searchParams.set(LANG_PARAM, locale);
  return url.href;
}
