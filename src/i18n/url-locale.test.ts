import { describe, expect, it } from "vitest";
import { localeHref, localeInUrl, searchWithLocale } from "./url-locale";

describe("localeInUrl", () => {
  it("reads ?lang from the hash route, then from the page URL", () => {
    expect(localeInUrl("https://x.dev/#/lessons/02?variant=a&lang=ar")).toBe("ar");
    expect(localeInUrl("https://x.dev/?lang=ja#/lessons/02")).toBe("ja");
    expect(localeInUrl("https://x.dev/?lang=ja#/?lang=de")).toBe("de");
  });

  it("ignores missing and unsupported languages", () => {
    expect(localeInUrl("https://x.dev/#/lessons/02")).toBeUndefined();
    expect(localeInUrl("https://x.dev/#/?lang=pt")).toBeUndefined();
  });
});

describe("searchWithLocale", () => {
  it("sets the language and keeps the other parameters", () => {
    expect(searchWithLocale("?variant=b&lang=fr", "de")).toBe("?variant=b&lang=de");
    expect(searchWithLocale("", "zh")).toBe("?lang=zh");
  });
});

describe("localeHref", () => {
  it("puts the language before the hash, and leaves the source language bare", () => {
    expect(localeHref("https://x.dev/guide/", "fr")).toBe("https://x.dev/guide/?lang=fr");
    expect(localeHref("https://x.dev/guide/", "zh-TW")).toBe("https://x.dev/guide/?lang=zh-TW");
    expect(localeHref("https://x.dev/", "en")).toBe("https://x.dev/");
  });

  it("drops the query and the route the page was opened at", () => {
    expect(localeHref("https://x.dev/?lang=de&utm=a#/lessons/02?lang=de", "ja")).toBe(
      "https://x.dev/?lang=ja",
    );
  });
});
