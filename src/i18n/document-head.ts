import type { Locale } from "./locales";
import { localeHref } from "./url-locale";

// What the page tells search engines about the language on screen: the description in that
// language, and the address that serves it (rel=canonical, matching the hreflang alternates that
// tools/seo writes into index.html). index.html carries the English description for crawlers
// that do not run scripts.

type HeadTag = { meta: HTMLMetaElement; link: HTMLLinkElement };

/** The <meta name=…> or <link rel=…> in <head>, made if missing. */
function headTag<K extends keyof HeadTag>(doc: Document, tag: K, attr: "name" | "rel", value: string): HeadTag[K] {
  const found = doc.head.querySelector<HeadTag[K]>(`${tag}[${attr}="${value}"]`);
  if (found) return found;
  const made = doc.createElement(tag);
  made.setAttribute(attr, value);
  doc.head.append(made);
  return made;
}

export interface HeadFacts {
  readonly locale: Locale;
  /** The guide's description, in that language. */
  readonly description: string;
  /** The address the page was opened at; its route (the hash) and query are dropped. */
  readonly href: string;
}

export function applyHead(doc: Document, { locale, description, href }: HeadFacts): void {
  headTag(doc, "meta", "name", "description").content = description;
  headTag(doc, "link", "rel", "canonical").href = localeHref(href, locale);
}
