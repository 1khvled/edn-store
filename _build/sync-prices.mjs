import fs from "node:fs";
import path from "node:path";
import { BOOKS, PACK_URL, ROOT } from "./core.mjs";

/* Rapproche les prix du site de ceux que la boutique liste réellement.
 *
 *   node _build/sync-prices.mjs            aperçu (aucune écriture)
 *   node _build/sync-prices.mjs --apply    écrit books_data.json
 *
 * Lit _audit/gumroad.json (verify-gumroad.mjs). Ne touche ni aux tomes
 * offerts, ni au pack (dont le prix est une décision commerciale distincte).
 * Après --apply : node _build/build.mjs && node _build/verify-gumroad.mjs
 */

const auditFile = path.join(ROOT, "_audit", "gumroad.json");
if (!fs.existsSync(auditFile)) {
  console.error("Pas d'audit. Lancer node _build/verify-gumroad.mjs.");
  process.exit(1);
}
const audit = JSON.parse(fs.readFileSync(auditFile, "utf8"));
const bySlug = new Map();
for (const r of audit.rows) {
  if (r.error || r.isPack) continue;
  for (const slug of r.books) bySlug.set(slug, r);
}

const apply = process.argv.includes("--apply");
const changes = [];

for (const b of BOOKS) {
  if (b.free_download_url) continue;              // offert : 0 €, on n'y touche pas
  if (b.gumroad_url === PACK_URL) continue;       // au pack : pas de prix solo
  const r = bySlug.get(b.slug);
  if (!r || r.listed == null) continue;
  const sameCurrency = (r.currency || "EUR") === (b.price_currency || "EUR");
  const sameAmount = Math.abs(Number(r.listed) - Number(b.price)) < 0.005;
  if (sameCurrency && sameAmount) continue;
  changes.push({
    n: b.n, slug: b.slug, title: b.title,
    from: `${b.price.toFixed(2)} ${b.price_currency || "EUR"}`,
    to: `${Number(r.listed).toFixed(2)} ${r.currency}`,
    listed: Number(r.listed),
    currency: r.currency || "EUR",
  });
}

console.log(`${changes.length} prix à rapprocher (sur ${BOOKS.length} tomes)`);
for (const c of changes) {
  console.log(String(c.n).padStart(2) + "  " + c.slug.padEnd(32) + c.from.padEnd(14) + "-> " + c.to);
}

const sums = {
  before: BOOKS.filter((b) => !b.free_download_url && b.gumroad_url !== PACK_URL).reduce((a, b) => a + b.price, 0),
  after: BOOKS.filter((b) => !b.free_download_url && b.gumroad_url !== PACK_URL)
    .reduce((a, b) => a + (changes.find((c) => c.slug === b.slug)?.listed ?? b.price), 0),
};
console.log(`\nvaleur à l'unité : ${sums.before.toFixed(2)} -> ${sums.after.toFixed(2)}`);
if (sums.after > 0) console.log(`économie du pack (79) : ${Math.round((1 - 79 / sums.after) * 100)} %`);

if (!apply) {
  console.log("\nAperçu seulement. Relancer avec --apply pour écrire books_data.json.");
  process.exit(0);
}

const dataFile = path.join(ROOT, "books_data.json");
const books = JSON.parse(fs.readFileSync(dataFile, "utf8"));
for (const b of books) {
  const c = changes.find((x) => x.slug === b.slug);
  if (!c) continue;
  b.price = c.listed;
  b.price_currency = c.currency;
}
fs.writeFileSync(dataFile, JSON.stringify(books, null, 2) + "\n", "utf8");
console.log(`\nbooks_data.json écrit — ${changes.length} prix alignés sur la boutique.`);
