import { fileURLToPath } from "node:url";
import babel from "@rolldown/plugin-babel";
import react, { reactCompilerPreset } from "@vitejs/plugin-react";
import { loadEnv } from "vite";
import { VitePWA } from "vite-plugin-pwa";
import { defineConfig } from "vitest/config";
import { contributorsPlugin } from "./tools/contributors/vite-plugin.ts";
import { firmwarePlugin } from "./tools/firmware/vite-plugin.ts";
import { referencePlugin } from "./tools/reference/vite-plugin.ts";
import { webManifest } from "./tools/seo/head.ts";
import { SITE, siteUrl } from "./tools/seo/site.ts";
import { seoPlugin } from "./tools/seo/vite-plugin.ts";

// SITE_URL: where the guide is served, for link previews, hreflang and the sitemap (tools/seo).
const siteFor = (mode: string) => ({ ...SITE, url: siteUrl(loadEnv(mode, process.cwd(), "").SITE_URL) });

// React Compiler memoizes components and hooks at build time, so the code stays free of
// hand-written useMemo/useCallback. `base: "./"` keeps every asset URL relative: the build
// works from any static host, in any subfolder, or a claude.ai artifact, with no rewrite rules.
// FIRMWARE_DIR: the firmware checkout whose sources the code reader shows (build-time only).
export default defineConfig(({ mode }) => ({
  base: "./",
  plugins: [
    react(),
    babel({ presets: [reactCompilerPreset()] }),
    firmwarePlugin({
      // VERCEL is set on Vercel's servers and by `vercel build`: a deployed guide must have its code.
      required: Boolean(process.env.VERCEL),
      root: fileURLToPath(
        new URL(loadEnv(mode, process.cwd(), "").FIRMWARE_DIR || "../esp-labs", import.meta.url),
      ),
    }),
    // REFERENCE_FILE: Espressif's reference for the citation reader; optional, committed for the deploy.
    referencePlugin({
      file: fileURLToPath(
        new URL(
          loadEnv(mode, process.cwd(), "").REFERENCE_FILE || "docs-llm/esp32-s3/ESP32-S3_REFERENCE.md",
          import.meta.url,
        ),
      ),
    }),
    // The about dialog thanks the repo's contributors, fetched from GitHub when the build starts.
    contributorsPlugin({ repo: "agharsallah/esp-labs-web" }),
    // Title, description, link previews, hreflang, structured data, robots.txt and sitemap.xml.
    seoPlugin({ site: siteFor(mode) }),
    // Offline: a service worker precaches the app (every route, lesson, widget and language), the
    // lab code, the bench data and the reference text (~0.9 MB gzipped). The reference figures
    // (10 MB of PNG) and the fonts are cached the first time they are shown.
    // `prompt`: a new deploy waits for the reader's "Reload" (features/offline), never mid-lesson.
    // The manifest makes the guide installable; its icons are precached, the link preview is not.
    VitePWA({
      registerType: "prompt",
      injectRegister: false,
      manifest: webManifest(siteFor(mode)),
      workbox: {
        globPatterns: [
          "index.html",
          // The manifest's icons are added by the plugin; these two are only in index.html.
          "favicon.ico",
          "apple-touch-icon.png",
          "assets/**/*.{js,css}",
          "firmware/*.json",
          "reference/index.json",
          "reference/sections/*.json",
        ],
        navigateFallback: "index.html",
        cleanupOutdatedCaches: true,
        runtimeCaching: [
          {
            urlPattern: /\/reference\/images\//,
            handler: "StaleWhileRevalidate",
            options: { cacheName: "reference-images", expiration: { maxEntries: 300 } },
          },
          {
            urlPattern: /^https:\/\/fonts\.googleapis\.com\//,
            handler: "StaleWhileRevalidate",
            options: { cacheName: "font-css", cacheableResponse: { statuses: [0, 200] } },
          },
          {
            urlPattern: /^https:\/\/fonts\.gstatic\.com\//,
            handler: "CacheFirst",
            options: {
              cacheName: "font-files",
              cacheableResponse: { statuses: [0, 200] },
              expiration: { maxEntries: 30, maxAgeSeconds: 365 * 24 * 60 * 60 },
            },
          },
        ],
      },
    }),
  ],
  // Web Analytics and Speed Insights only work on a Vercel deployment (it serves their scripts);
  // `vercel build` and Vercel's own builds set VERCEL, a plain `pnpm build` does not.
  define: { "import.meta.env.VITE_ON_VERCEL": JSON.stringify(process.env.VERCEL ? "1" : "") },
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  build: {
    target: "es2023",
    sourcemap: true,
    rolldownOptions: {
      output: {
        // Long-lived vendor chunks: lesson code changes far more often than React does.
        codeSplitting: {
          groups: [
            { name: "react", test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/ },
            { name: "router", test: /node_modules[\\/]react-router[\\/]/ },
            { name: "query", test: /node_modules[\\/]@tanstack[\\/]/ },
          ],
        },
      },
    },
  },
  server: { port: 5180 },
  test: {
    environment: "jsdom",
    setupFiles: ["./src/test/setup.ts"],
    // Route tests render whole pages and their lazy chunks; a cold run transforms them first.
    testTimeout: 15_000,
    css: { modules: { classNameStrategy: "non-scoped" } },
  },
}));
