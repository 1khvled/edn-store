import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { ROOT } from "./core.mjs";

/* Build-time assets: responsive covers and a self-hosted font set.
 *
 * A 1600 x 2560 JPEG is 100 KB; the biggest slot on the site is 340 px wide.
 * We keep the JPEG as the fallback and add two WebP steps, then let the
 * browser choose with srcset. Fonts move from fonts.gstatic.com to our own
 * origin: one DNS lookup less on the critical path, and a preload that can
 * actually name the file. */

const COVERS = path.join(ROOT, "covers");
const WIDTHS = [640, 960];

let made = 0;
for (const file of fs.readdirSync(COVERS).filter((f) => /^[a-z0-9-]+\.jpg$/.test(f))) {
  const slug = file.replace(/\.jpg$/, "");
  const src = path.join(COVERS, file);
  for (const w of WIDTHS) {
    const out = path.join(COVERS, `${slug}-${w}.webp`);
    const fresh = fs.existsSync(out) && fs.statSync(out).mtimeMs > fs.statSync(src).mtimeMs;
    if (fresh) continue;
    execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-i", src,
      "-vf", `scale=${w}:-1:flags=lanczos`, "-c:v", "libwebp", "-quality", "82", out]);
    made++;
  }
}
console.log(`covers: ${made} variant(s) written`);

/* ---- fonts ---------------------------------------------------------------- */

const FONTS = path.join(ROOT, "fonts");
const CSS_OUT = path.join(ROOT, "fonts.css");
const GOOGLE =
  "https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1" +
  "&family=Inter+Tight:wght@400;500;600" +
  "&family=Newsreader:ital,opsz,wght@0,6..72,300..500;1,6..72,300..500&display=swap";

const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36";

if (!fs.existsSync(FONTS)) fs.mkdirSync(FONTS);

const css = await (await fetch(GOOGLE, { headers: { "user-agent": UA } })).text();
const blocks = [...css.matchAll(/\/\* ([a-z-]+) \*\/\s*(@font-face\s*\{[^}]+\})/g)];
console.log(`google css: ${blocks.length} faces`);

let downloaded = 0;
const kept = [];
for (const [, subset, block] of blocks) {
  if (subset !== "latin" && subset !== "latin-ext") continue;
  const family = (block.match(/font-family:\s*'([^']+)'/) || [])[1] || "font";
  const style = (block.match(/font-style:\s*([a-z]+)/) || [])[1] || "normal";
  const weight = (block.match(/font-weight:\s*([0-9 ]+);/) || [])[1] || "400";
  const url = (block.match(/url\((https:[^)]+)\)/) || [])[1];
  if (!url) continue;
  const name = `${family.toLowerCase().replace(/\s+/g, "-")}-${style}-${weight.trim().replace(/\s+/g, "_")}-${subset}.woff2`;
  const dest = path.join(FONTS, name);
  if (!fs.existsSync(dest)) {
    const buf = Buffer.from(await (await fetch(url, { headers: { "user-agent": UA } })).arrayBuffer());
    fs.writeFileSync(dest, buf);
    downloaded++;
  }
  kept.push(block.replace(/src:\s*url\([^)]+\)[^;]*;/, `src: url("fonts/${name}") format("woff2");`).replace(/:\s*'([^']+)'/g, ": '$1'"));
}
/* Google serves the same variable file for 400, 500 and 600. Emitting one
   @font-face with a weight range keeps the browser from fetching the same
   44 KB three times. */
const crypto = await import("node:crypto");
const byHash = new Map();
const merged = [];
for (const block of kept) {
  const file = (block.match(/url\("fonts\/([^"]+)"\)/) || [])[1];
  if (!file) continue;
  const h = crypto.createHash("sha1").update(fs.readFileSync(path.join(FONTS, file))).digest("hex");
  const weight = (block.match(/font-weight:\s*([0-9 ]+);/) || [])[1];
  if (byHash.has(h)) {
    const prev = byHash.get(h);
    const w1 = Number(String(prev.weight).trim().split(/\s+/)[0]);
    const w2 = Number(String(weight).trim().split(/\s+/)[0]);
    prev.weight = `${Math.min(w1, w2)} ${Math.max(w1, w2)}`;
    continue;
  }
  const entry = { block, weight, file };
  byHash.set(h, entry);
  merged.push(entry);
}
for (const e of merged) {
  e.block = e.block.replace(/font-weight:\s*[0-9 ]+;/, `font-weight: ${e.weight.trim()};`);
  // drop duplicate files that another face already covers
  for (const [, other] of byHash) {
    if (other !== e && other.file !== e.file && /inter-tight/.test(e.file) && /inter-tight/.test(other.file)) {
      if (fs.existsSync(path.join(FONTS, e.file)) && other.file !== e.file && e.weight === other.weight) {
        /* keep */
      }
    }
  }
}
fs.writeFileSync(CSS_OUT, merged.map((e) => e.block).join("\n\n") + "\n", "utf8");
console.log(`fonts: ${downloaded} downloaded, ${kept.length} faces -> ${merged.length} rules`);
