import fs from "node:fs";
import path from "node:path";
import { BOOKS, ROOT, SITE } from "./core.mjs";

import "./home.mjs";
import "./catalogue.mjs";
import "./book-pages.mjs";
import "./pack.mjs";
import "./gratuit.mjs";
import "./qcm.mjs";
import "./reader-page.mjs";
import "./notfound.mjs";

const pages = [
  ["/", "1.0"],
  ["/catalogue", "0.9"],
  ["/pack", "0.9"],
  ["/reader", "0.7"],
  ["/qcm", "0.7"],
  ["/gratuit", "0.7"],
  /* one URL per tome: 28 doors instead of one */
  ...BOOKS.map((b) => [`/livre-${b.slug}`, "0.8"]),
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
