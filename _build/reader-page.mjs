import { BOOKS, NEWSLETTER_URL, PACK_URL, icon, pageBare, pad, writePage } from "./core.mjs";

const bookMap = BOOKS.map((b) => ({
  slug: b.slug,
  n: b.n,
  title: b.title,
  college: b.college || "",
  pages: b.pages,
  file: b.preview_pdf || `previews/preview-${pad(b.n)}.pdf`,
  buy: b.gumroad_url,
  free: Boolean(b.free_download_url),
  price: b.price,
  packOnly: !b.free_download_url && b.gumroad_url === PACK_URL,
  download: b.free_download_url || "",
  pdf: b.free_pdf || "",
  page: `livre-${b.slug}.html`,
}));

const options = BOOKS.map(
  (b) => `<option value="${b.slug}">${pad(b.n)} — ${b.title.replace(/&/g, "&amp;")}</option>`
).join("");

/* Sans JS, le lecteur ouvre le premier tome : les textes ci-dessous
   reprennent donc celui-là. Le JS les remplacera par le tome ouvert. */
const DEFAULT_BOOK = BOOKS[0];
const textFr = (value) =>
  String(value).replace(/&/g, "&amp;").replace(/'/g, "’");
const defaultTome = `Tome ${pad(DEFAULT_BOOK.n)} — ${textFr(DEFAULT_BOOK.title)}`;
const defaultCollege = textFr(DEFAULT_BOOK.college || "");
const defaultProductPage = `livre-${DEFAULT_BOOK.slug}.html`;

const body = `
<div class="rd-app" data-reader>
  <header class="rd-bar">
    <div class="rd-bar__left">
      <a class="rd-wordmark" href="index.html" aria-label="Retour à l'accueil">
        <svg class="rd-wordmark__seal" viewBox="0 0 64 64" width="28" height="28" aria-hidden="true">
          <rect width="64" height="64" rx="12" fill="#6a1c1c"/>
          <rect x="4.5" y="4.5" width="55" height="55" rx="8.5" fill="none" stroke="#d4af68" stroke-width="1" stroke-opacity="0.55"/>
          <path d="M13 21.5c6.5-2.2 13-1.8 19 2.2 6-4 12.5-4.4 19-2.2v23.2c-6.2-2-12.5-1.6-19 2.6-6.5-4.2-12.8-4.6-19-2.6V21.5z" fill="none" stroke="#f6f1e6" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>
          <line x1="32" y1="23.5" x2="32" y2="47.2" stroke="#d4af68" stroke-width="2" stroke-linecap="round"/>
          <path d="M32 10.5v7.5M28.25 14.25h7.5" stroke="#d4af68" stroke-width="2.3" stroke-linecap="round"/>
          <path d="M36 34.6h3.2l1.6-4.1 2.2 7.2 1.8-3.1H47" fill="none" stroke="#d4af68" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
          <rect x="23" y="52.5" width="18" height="1.6" rx="0.8" fill="#d4af68"/>
        </svg>
        <span>EDN</span>
      </a>
      <span class="rd-sep" aria-hidden="true"></span>
      <div class="rd-doc">
        <label class="rd-select">
          <span class="sr-only">Choisir un volume</span>
          <select data-rd-book>${options}</select>
        </label>
        <span class="rd-doc__meta" data-rd-meta>Extrait · 8 pages</span>
      </div>
    </div>

    <div class="rd-bar__center">
      <button class="rd-icon" type="button" data-rd-prev aria-label="Page précédente">${icon("chevronLeft")}</button>
      <label class="rd-pageinput">
        <input type="number" min="1" value="1" data-rd-page aria-label="Numéro de page">
        <span>/ <b data-rd-total>-</b></span>
      </label>
      <button class="rd-icon" type="button" data-rd-next aria-label="Page suivante">${icon("chevronRight")}</button>
    </div>

    <div class="rd-bar__right">
      <button class="rd-icon" type="button" data-rd-sidebar aria-label="Afficher le sommaire" aria-expanded="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h11" stroke-linecap="round"/></svg>
      </button>
      <span class="rd-sep" aria-hidden="true"></span>
      <button class="rd-settings-toggle" type="button" data-rd-settings aria-expanded="false" aria-controls="rd-settings-panel">Réglages</button>
      <div class="rd-settings" id="rd-settings-panel" data-rd-settings-panel role="group" aria-label="Réglages de lecture" hidden>
        <button class="rd-icon" type="button" data-rd-zoomout aria-label="Réduire">−</button>
        <button class="rd-zoomval" type="button" data-rd-fit title="Ajuster à la page">100 %</button>
        <button class="rd-icon" type="button" data-rd-zoomin aria-label="Agrandir">+</button>
        <button class="rd-icon" type="button" data-rd-mode aria-label="Changer de mode de lecture" title="Page simple / double page / défilement">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><rect x="3" y="4" width="7.5" height="16"/><rect x="13.5" y="4" width="7.5" height="16"/></svg>
        </button>
        <button class="rd-icon" type="button" data-rd-search aria-label="Rechercher dans le texte">
          ${icon("search")}
        </button>
        <button class="rd-icon" type="button" data-rd-fullscreen aria-label="Plein écran">
          ${icon("expand")}
        </button>
      </div>
      <button class="rd-icon rd-night-toggle" type="button" data-rd-night aria-label="Mode nuit" aria-pressed="false" title="Mode nuit">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M20 14.5A8.5 8.5 0 019.5 4a8.5 8.5 0 1010.5 10.5z" stroke-linecap="round" stroke-linejoin="round"/></svg>
      </button>
      <a class="rd-buy" href="pack.html" data-paddle-product="pack" data-paddle-label="Pack intégral 28 tomes — 79 €">Le pack — 79 €</a>
    </div>
  </header>

  <p class="rd-docline" data-rd-docline>
    <span class="rd-docline__tome" data-rd-docline-tome>${defaultTome}</span>
    <span class="rd-docline__sep" aria-hidden="true">·</span>
    <span class="rd-docline__college" data-rd-docline-college>${defaultCollege}</span>
  </p>

  <div class="rd-main" id="main">
    <aside class="rd-side" data-rd-side>
      <div class="rd-tabs" role="tablist">
        <button class="rd-tab is-active" type="button" role="tab" data-rd-tab="outline" aria-selected="true">Sommaire</button>
        <button class="rd-tab" type="button" role="tab" data-rd-tab="thumbs" aria-selected="false">Pages</button>
        <button class="rd-tab" type="button" role="tab" data-rd-tab="search" aria-selected="false">Recherche</button>
      </div>

      <div class="rd-panel" data-panel="outline" role="tabpanel">
        <p class="rd-panel__hint" data-rd-outline-hint>Le sommaire se construit à partir des titres de page.</p>
        <ol class="rd-outline" data-rd-outline></ol>
      </div>

      <div class="rd-panel" data-panel="thumbs" role="tabpanel" hidden>
        <ol class="rd-thumbs" data-rd-thumbs></ol>
      </div>

      <div class="rd-panel rd-panel--search" data-panel="search" role="tabpanel" hidden>
        <label class="rd-search">
          ${icon("search")}
          <input type="search" placeholder="Un mot, un item…" data-rd-search-input aria-label="Rechercher dans le document">
        </label>
        <p class="rd-panel__hint" data-rd-search-hint>Entrez au moins trois caractères.</p>
        <ol class="rd-results" data-rd-results></ol>
      </div>

      <div class="rd-side__foot">
        <p data-rd-side-title>—</p>
        <a href="reader.html">Changer de volume</a>
      </div>
    </aside>

    <div class="rd-stage" data-rd-stage>
      <div class="rd-pages" data-rd-pages></div>

      <div class="rd-end" data-rd-end hidden>
        <div class="rd-end__inner">
          <p class="rd-end__kicker">Fin de l'extrait</p>
          <p class="rd-end__title" data-rd-end-title>La suite est dans le volume complet.</p>
          <p class="rd-end__text" data-rd-end-text></p>
          <div class="rd-end__actions">
            <a class="btn btn--sm" data-rd-end-buy href="#">Acheter le tome</a>
            <a class="rd-end__pack" data-rd-end-pack href="pack.html">Les 28 tomes — 79 €</a>
            <a class="rd-end__guide" href="${NEWSLETTER_URL}" target="_blank" rel="noopener noreferrer" data-track="newsletter">Guide ECOS offert</a>
            <button class="rd-end__close" type="button" data-rd-end-close aria-label="Masquer">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" stroke-linecap="round"/></svg>
            </button>
          </div>
        </div>
      </div>
      <div class="rd-loading" data-rd-loading>
        <span class="rd-loading__mark">EDN</span>
        <span data-rd-loading-text>Ouverture du volume…</span>
      </div>
    </div>
  </div>

  <footer class="rd-foot">
    <div class="rd-progress" aria-hidden="true"><span data-rd-progress></span></div>
    <p class="rd-foot__note" data-rd-footnote>Extrait de prévisualisation.</p>
    <div class="rd-foot__links">
      <a class="rd-foot__why" href="${defaultProductPage}" data-rd-why-book>Pourquoi ce tome</a>
      <a href="gratuit.html">Ressources offertes</a>
      <a href="pack.html">Les 28 volumes — 79 €</a>
    </div>
  </footer>
</div>

<script type="application/json" id="reader-books">${JSON.stringify(bookMap).replace(/</g, "\\u003c")}</script>`;

writePage(
  "reader.html",
  pageBare({
    title: "Le lecteur — EDN · Référence médicale",
    description:
      "Lisez les extraits des 28 référentiels EDN dans un lecteur PDF intégré : sommaire, vignettes, recherche, double page et zoom.",
    canonical: "/reader",
    body,
    bodyClass: "reader",
    extraCss: '<script src="vendor/pdfjs/pdf.min.js"></script><link rel="stylesheet" href="reader.css">',
    extraHead: '<script src="reader.js" defer></script>',
  })
);
