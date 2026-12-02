import { beforeEach, describe, expect, it } from "vitest";
import { applyHead } from "./document-head";

const descriptions = () => document.head.querySelectorAll('meta[name="description"]');
const canonicals = () => document.head.querySelectorAll<HTMLLinkElement>('link[rel="canonical"]');

// The test setup starts i18n, which has already written a description: start from an empty <head>.
beforeEach(() => {
  document.head.replaceChildren();
});

describe("applyHead", () => {
  it("updates the description index.html ships, and adds the canonical address", () => {
    const meta = document.createElement("meta");
    meta.name = "description";
    meta.content = "English";
    document.head.append(meta);

    applyHead(document, { locale: "fr", description: "Français", href: "https://x.dev/#/lessons/02?lang=fr" });

    expect(descriptions()).toHaveLength(1);
    expect(meta.content).toBe("Français");
    expect(canonicals()).toHaveLength(1);
    expect(canonicals()[0]?.href).toBe("https://x.dev/?lang=fr");
  });

  it("keeps one of each when the language changes again", () => {
    applyHead(document, { locale: "ja", description: "日本語", href: "https://x.dev/guide/?lang=ja" });
    applyHead(document, { locale: "en", description: "English", href: "https://x.dev/guide/?lang=ja" });

    expect(descriptions()).toHaveLength(1);
    expect(descriptions()[0]?.getAttribute("content")).toBe("English");
    expect(canonicals()).toHaveLength(1);
    expect(canonicals()[0]?.href).toBe("https://x.dev/guide/");
  });
});
