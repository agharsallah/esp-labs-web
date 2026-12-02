import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { packIco } from "./ico.ts";

// Renders the guide's icons and link preview into public/ (`pnpm art`). The outputs are committed:
// run this only after changing the art in public/favicon.svg or tools/seo/art/.
// Needs rsvg-convert (`brew install librsvg`) and Chrome (CHROME=/path/to/chrome elsewhere).

const ROOT = join(import.meta.dirname, "..", "..");
const PUBLIC = join(ROOT, "public");
const ART = join(import.meta.dirname, "art");
const CHROME =
  process.env.CHROME ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

/** The rounded mark (tabs, install prompts) and the full-bleed one (iOS, maskable: the OS crops it). */
const MARK = join(PUBLIC, "favicon.svg");
const FULL = join(ART, "icon-full.svg");

function svgToPng(svg: string, size: number): Buffer {
  return execFileSync("rsvg-convert", ["-w", String(size), "-h", String(size), svg]);
}

function write(path: string, bytes: Uint8Array): void {
  writeFileSync(join(PUBLIC, path), bytes);
  console.log(`  public/${path}  ${(bytes.byteLength / 1024).toFixed(1)} kB`);
}

mkdirSync(join(PUBLIC, "icons"), { recursive: true });
write("favicon.ico", packIco([16, 32, 48].map((size) => ({ size, png: svgToPng(MARK, size) }))));
write("apple-touch-icon.png", svgToPng(FULL, 180));
write("icons/icon-192.png", svgToPng(MARK, 192));
write("icons/icon-512.png", svgToPng(MARK, 512));
write("icons/icon-maskable-512.png", svgToPng(FULL, 512));

// The link preview: a page with the guide's own fonts, screenshotted at 1200 × 630.
const shots = mkdtempSync(join(tmpdir(), "esp-og-"));
try {
  const shot = join(shots, "og.png");
  execFileSync(CHROME, [
    "--headless=new",
    "--hide-scrollbars",
    "--force-device-scale-factor=1",
    "--window-size=1200,630",
    "--virtual-time-budget=8000",
    `--screenshot=${shot}`,
    pathToFileURL(join(ART, "og-image.html")).href,
  ], { stdio: "ignore" });
  write("og-image.png", readFileSync(shot));
} finally {
  rmSync(shots, { recursive: true, force: true });
}
