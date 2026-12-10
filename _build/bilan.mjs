import fs from "node:fs";
import path from "node:path";
import { BOOKS, ROOT, TOTAL_PAGES, escapeHtml, icon, page } from "./core.mjs";

/* /bilan — la lecture du tunnel sans backend et sans dashboard.
 *
 * La page ne contient aucune donnée serveur : elle lit `edn:events` dans le
 * localStorage du navigateur qui l'ouvre, l'agrège, et propose un export
 * CSV/JSON. Elle est aussi le seul endroit où l'audit Gumroad est visible.
 * noindex, absente du sitemap. */

let audit = null;
try {
  audit = JSON.parse(fs.readFileSync(path.join(ROOT, "_audit", "gumroad.json"), "utf8"));
} catch (err) {
  audit = null;
}

const auditHtml = audit
  ? `<div class="bilan-grid bilan-grid--audit">
      <div class="bilan-stat"><b>${audit.products}</b><span>produits vérifiés</span></div>
      <div class="bilan-stat${audit.priceMismatch ? " is-warn" : ""}"><b>${audit.priceMismatch}</b><span>prix différents du site</span></div>
      <div class="bilan-stat${audit.staleFiles ? " is-warn" : ""}"><b>${audit.staleFiles}</b><span>fichiers antérieurs au PDF</span></div>
      <div class="bilan-stat${audit.publishedFalse ? " is-warn" : ""}"><b>${audit.publishedFalse}</b><span>produits non publiés</span></div>
    </div>
    <p class="bilan-note">Audit du ${escapeHtml(audit.checkedAt.slice(0, 10))} — <code>node _build/verify-gumroad.mjs</code>. Détail : <code>_audit/gumroad.json</code>. L'API publique de Gumroad n'expose pas la taille des fichiers : la détection porte sur la date de mise à jour et le prix.</p>`
  : `<p class="bilan-note">Aucun audit enregistré. Lancer <code>node _build/verify-gumroad.mjs</code> puis reconstruire.</p>`;

const body = `
<main id="main">
  <section class="page-hero">
    <div class="wrap">
      <p class="eyebrow"><span class="eyebrow__num">Bilan</span> Local · non indexé</p>
      <h1 class="display display--md">Ce que ce navigateur a vu.</h1>
      <p class="lede page-hero__lede">Chaque page vue et chaque clic du tunnel sont journalisés dans ce navigateur (<code>localStorage</code>, 300 lignes). Rien ne part sur un serveur. Exportez ce qu'il contient, ou activez Vercel Analytics pour le trafic réel.</p>
      <p class="bilan-note bilan-limit">Ce journal ne voit que ce navigateur : ni les visites faites sur un autre appareil, ni les achats finalisés chez Gumroad, ni les événements effacés ou au-delà des 300 lignes conservées.</p>
    </div>
  </section>

  <section class="section section--flush">
    <div class="wrap">
      <div class="bilan-toolbar">
        <p class="bilan-when" data-bilan-when>—</p>
        <div class="bilan-actions">
          <button class="btn btn--sm" type="button" data-export="csv">Exporter en CSV</button>
          <button class="link-arrow" type="button" data-copy-report>Copier le rapport</button>
          <button class="link-arrow" type="button" data-export="json">JSON</button>
          <button class="link-arrow" type="button" data-clear>Effacer</button>
        </div>
      </div>

      <div class="bilan-grid" data-bilan-counts></div>

      <div class="bilan-cols">
        <div>
          <h2 class="h3">Par tome</h2>
          <ol class="bilan-list" data-bilan-books></ol>
        </div>
        <div>
          <h2 class="h3">Par page</h2>
          <ol class="bilan-list" data-bilan-paths></ol>
        </div>
      </div>

      <h2 class="h3 bilan-last">Derniers événements</h2>
      <div class="bilan-table-wrap">
        <table class="cmp-table">
          <thead><tr><th>Date</th><th>Événement</th><th>Tome</th><th>Page</th></tr></thead>
          <tbody data-bilan-events></tbody>
        </table>
      </div>
    </div>
  </section>

  <section class="section">
    <div class="wrap">
      <div class="section__head">
        <p class="eyebrow"><span class="eyebrow__num">Boutique</span> Audit Gumroad</p>
        <h2 class="h2">Ce que la boutique en ligne dit vraiment.</h2>
        <p class="lede">Prix affiché, date de mise à jour, publication : ce que l'API publique expose, comparé aux PDF recomposés de <code>book/pdf</code>.</p>
      </div>
      ${auditHtml}
      <div class="section__foot">
        <a class="link-arrow" href="pourquoi-le-pack.html">La comparaison des prix ${icon("arrow")}</a>
        <a class="link-arrow" href="index.html">Retour à l'accueil ${icon("arrow")}</a>
      </div>
    </div>
  </section>
</main>`;

const script = `<script src="bilan.js" defer></script>`;

fs.writeFileSync(
  path.join(ROOT, "bilan.html"),
  page({
    title: "Bilan local du tunnel | EDN",
    description: "Lecture locale des événements du tunnel : pages vues, clics d'achat, extraits ouverts. Export CSV/JSON.",
    canonical: "/bilan",
    active: "",
    body,
    extraHead: script,
    robots: "noindex, nofollow",
    bodyClass: "bilan",
  }),
  "utf8"
);
console.log("wrote bilan.html");
