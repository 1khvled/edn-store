import fs from "node:fs";
import path from "node:path";
import { BOOKS, ROOT, SITE } from "./core.mjs";
import { checkGate, reportGate } from "./gate.mjs";

/* --strict : refuse de construire si la boutique Gumroad a dérivé du site
   (prix, fichiers, publication). Sans --strict : construit, mais écrit le
   verdict dans _audit/gate.json et l'affiche. */
if (process.argv.includes("--strict")) {
  const g = checkGate();
  if (!g.ok) {
    console.error("\nConstruction refusée — la boutique ne correspond plus au site :");
    for (const r of g.reasons) console.error("  · " + r);
    console.error("\nRelancer node _build/verify-gumroad.mjs, corriger Gumroad, ou construire sans --strict.");
    process.exit(1);
  }
}

/* Les pages sont générées à l'import : elles doivent donc être chargées
   APRÈS le portier, sinon --strict écrirait les fichiers avant de refuser. */
for (const mod of [
  "./home.mjs",
  "./catalogue.mjs",
  "./book-pages.mjs",
  "./guides.mjs",
  "./why-pack.mjs",
  "./bilan.mjs",
  "./pack.mjs",
  "./gratuit.mjs",
  "./qcm.mjs",
  "./reader-page.mjs",
  "./partenariats.mjs",
  "./legal.mjs",
  "./notfound.mjs",
]) {
  await import(mod);
}

/* Concatène les styles des chantiers : un fichier par zone, zéro conflit
   d'édition sur style.css. */
{
  const cssDir = path.join(ROOT, "_build", "css");
  if (fs.existsSync(cssDir)) {
    const files = fs.readdirSync(cssDir).filter((f) => f.endsWith(".css")).sort();
    const css = files
      .map((f) => `/* ---- ${f} ---- */\n` + fs.readFileSync(path.join(cssDir, f), "utf8"))
      .join("\n");
    fs.writeFileSync(path.join(ROOT, "style-extra.css"), css, "utf8");
    console.log("wrote style-extra.css (" + files.length + " fichiers)");
  }
}

const pages = [
  ["/", "1.0"],
  ["/catalogue", "0.9"],
  ["/pack", "0.9"],
  ["/reader", "0.7"],
  ["/qcm", "0.7"],
  ["/gratuit", "0.7"],
  ["/partenariats", "0.7"],
  ["/cgv", "0.3"],
  ["/remboursement", "0.3"],
  ["/confidentialite", "0.3"],
  /* one URL per tome: 28 doors instead of one */
  ...BOOKS.map((b) => [`/livre-${b.slug}`, "0.8"]),
  /* the acquisition hub */
  ["/pourquoi-le-pack", "0.8"],
  ["/guides", "0.7"],
  ...["reviser-les-edn", "rangs-a-et-b", "preparer-les-ecos", "28-referentiels-des-colleges", "lca-lire-un-article"].map(
    (s) => [`/guide-${s}`, "0.7"]
  ),
];

const today = new Date().toISOString().slice(0, 10);
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages
  .map(
    ([p, priority]) => `  <url>
    <loc>${SITE}${p}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>${priority}</priority>
  </url>`
  )
  .join("\n")}
</urlset>
`;

fs.writeFileSync(path.join(ROOT, "sitemap.xml"), sitemap, "utf8");
console.log("wrote sitemap.xml");

const robots = `User-agent: *
Allow: /

Sitemap: ${SITE}/sitemap.xml
`;
fs.writeFileSync(path.join(ROOT, "robots.txt"), robots, "utf8");
console.log("wrote robots.txt");

const gate = reportGate();
if (!gate.ok) {
  console.log("");
  console.log("⚠ boutique non alignée (" + gate.reasons.join(" ; ") + ")");
  console.log("  verdict : _audit/gate.json — build --strict refusera de construire");
} else {
  console.log("boutique alignée (audit du " + String(gate.auditDate).slice(0, 10) + ")");
}
