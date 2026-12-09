import fs from "node:fs";
import path from "node:path";
import { BOOKS, PACK_URL, ROOT } from "./core.mjs";

/* Audit public de la boutique Gumroad, sans identifiants.
 *
 * Ce que l'API publique expose : le prix, la devise, la date de dernière
 * modification du produit, les avis, is_published. Ce qu'elle n'expose pas :
 * la liste des fichiers et leur taille. On ne peut donc pas comparer les
 * octets, mais on peut détecter les deux dérives qui comptent :
 *   - un prix affiché différent du prix annoncé sur le site ;
 *   - un produit plus ancien que le PDF recomposé (fichiers non ré-uploadés).
 *
 *   node _build/verify-gumroad.mjs            rapport + code de sortie
 *   node _build/verify-gumroad.mjs --json     sortie machine uniquement
 */

const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36";

const PDF_DIR = path.resolve(ROOT, "..", "book", "pdf");
const OUT_DIR = path.join(ROOT, "_audit");

const pdfDate = (slug) => {
  const f = path.join(PDF_DIR, `EDN-${slug}.pdf`);
  if (!fs.existsSync(f)) return null;
  return fs.statSync(f).mtime.toISOString();
};

const fetchJson = async (url) => {
  const res = await fetch(url + ".json", { headers: { "user-agent": UA } });
  if (!res.ok) throw new Error(`HTTP ${res.status} on ${url}`);
  return res.json();
};

const urls = new Map();
for (const b of BOOKS) {
  if (!urls.has(b.gumroad_url)) urls.set(b.gumroad_url, []);
  urls.get(b.gumroad_url).push(b);
}

const rows = [];
for (const [url, books] of urls) {
  const isPack = url === PACK_URL;
  let j;
  try {
    j = await fetchJson(url);
  } catch (err) {
    rows.push({ url, error: String(err.message), books: books.map((b) => b.slug) });
    continue;
  }
  const listed = j.price_cents != null ? j.price_cents / 100 : null;
  const currency = (j.currency_code || "").toUpperCase();
  const site = isPack ? 79 : books[0].price;
  const mismatch = listed == null ? "inconnu" : listed !== site ? `${listed} vs ${site}` : null;
  const newestPdf = books.map((b) => pdfDate(b.slug)).filter(Boolean).sort().pop() || null;
  const stale = newestPdf && j.updated_at && new Date(j.updated_at) < new Date(newestPdf);

  rows.push({
    permalink: j.permalink,
    name: j.name,
    books: books.map((b) => b.slug),
    isPack,
    url,
    currency,
    listed,
    site,
    priceDiffers: Boolean(mismatch),
    priceNote: mismatch,
    updatedAt: j.updated_at,
    newestPdf,
    filesOlderThanPdf: Boolean(stale),
    isPublished: j.is_published,
    salesCount: j.sales_count ?? null,
    ratingCount: j.ratings?.count ?? 0,
    ratingAverage: j.ratings?.average ?? 0,
  });
  await new Promise((r) => setTimeout(r, 350));
}

const critical = rows.filter((r) => r.error || r.priceDiffers || r.filesOlderThanPdf || r.isPublished === false);
const report = {
  checkedAt: new Date().toISOString(),
  products: rows.length,
  critical: critical.length,
  publishedFalse: rows.filter((r) => r.isPublished === false).length,
  priceMismatch: rows.filter((r) => r.priceDiffers).length,
  staleFiles: rows.filter((r) => r.filesOlderThanPdf).length,
  sales: rows.reduce((a, r) => a + (r.salesCount || 0), 0),
  rows,
};

fs.mkdirSync(OUT_DIR, { recursive: true });
fs.writeFileSync(path.join(OUT_DIR, "gumroad.json"), JSON.stringify(report, null, 2), "utf8");

if (process.argv.includes("--json")) {
  console.log(JSON.stringify(report, null, 2));
} else {
  console.log("Audit Gumroad — " + new Date().toISOString().slice(0, 10));
  console.log(
    "produits".padEnd(10) + "prix affiché".padEnd(16) + "prix site".padEnd(12) +
    "ré-uploadé".padEnd(12) + "publié".padEnd(9) + "nom"
  );
  for (const r of rows) {
    if (r.error) {
      console.log(r.url.padEnd(10) + "ERREUR".padEnd(16) + "".padEnd(12) + "".padEnd(12) + "".padEnd(9) + r.error);
      continue;
    }
    console.log(
      (r.isPack ? "PACK" : r.books[0]).padEnd(10) +
      (`${r.listed} ${r.currency}`).padEnd(16) +
      (`${r.site} EUR`).padEnd(12) +
      (r.filesOlderThanPdf ? "NON" : "oui").padEnd(12) +
      (r.isPublished === false ? "non" : "oui").padEnd(9) +
      r.name.slice(0, 46)
    );
  }
  console.log("");
  console.log(`${report.products} produits · ${report.priceMismatch} prix différents · ${report.staleFiles} fichiers antérieurs au PDF · ${report.publishedFalse} non publiés`);
  console.log("détail : _audit/gumroad.json");
}

process.exitCode = critical.length ? 1 : 0;
