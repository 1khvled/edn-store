import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { SITE, BRAND_NAME, SUPPORT_EMAIL, NEWSLETTER_ENDPOINT, ASSET_VER } from "./site-config.mjs";
export { SITE, BRAND_NAME, SUPPORT_EMAIL, NEWSLETTER_ENDPOINT, ASSET_VER };

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const ROOT = path.resolve(HERE, "..");

export const NEWSLETTER_URL = "Guide-Officiel-Stations-ECOS-2026.pdf";
export const NEWSLETTER_LABEL = "Télécharger le guide ECOS";

/* La réassurance au moment de décider : formats, remboursement, immédiateté.
   Placée juste sous le bouton d'achat, pas dans une FAQ à trois écrans. */
export function trustRow({ refund = true } = {}) {
  const items = [
    ["PDF · ePub 3 · Word", "trois formats"],
    refund ? ["30 jours", "remboursé"] : ["Sans inscription", "0 €"],
    ["Immédiat", "paiement Paddle"],
  ];
  return `<ul class="trust">
    ${items.map(([b, s]) => `<li><b>${b}</b><span>${s}</span></li>`).join("")}
  </ul>`;
}

export function emailCaptureStrip({ id = "edn-updates" } = {}) {
  return `<aside class="lp-capture" aria-labelledby="${id}-title">
    <div class="lp-capture__copy">
      <h3 id="${id}-title">Mises à jour R2C 2026 &amp; 1 mini-cas ECOS par semaine</h3>
      <p>Optionnel et gratuit — les téléchargements ci-dessus restent 100 % ouverts sans adresse e-mail.</p>
    </div>
    <form class="lp-capture__form" data-newsletter-form data-endpoint="${escapeHtml(NEWSLETTER_ENDPOINT)}" data-fallback-email="${escapeHtml(SUPPORT_EMAIL)}">
      <label class="sr-only" for="${id}-input">Votre adresse e-mail</label>
      <input id="${id}-input" type="email" name="email" placeholder="prenom.nom@etu.fr" required autocomplete="email">
      <button type="submit" class="lp-btn">S'inscrire</button>
      <p class="lp-capture__msg" data-newsletter-msg role="status" aria-live="polite" hidden></p>
    </form>
  </aside>`;
}

export function captureBlock({ compact = false } = {}) {
  return `<aside class="capture${compact ? " capture--compact" : ""}">
    <div class="capture__copy">
      <p class="capture__kicker">Offert · accès direct 0 €</p>
      <p class="capture__title">Le guide des 15 stations ECOS 2026 + 2 tomes complets.</p>
      <p class="capture__text">Téléchargez gratuitement le guide ECOS (17 pages, grilles sur 20 points, points éliminatoires) ainsi que deux volumes entiers pour juger la nouvelle Édition 2.0 avant d'acheter le pack.</p>
    </div>
    <div class="capture__actions">
      <a class="btn btn--sm" href="Guide-Officiel-Stations-ECOS-2026.pdf" download data-track="free_download">Télécharger le guide ECOS ${icon("arrow")}</a>
      <span class="capture__note">PDF · 17 pages · téléchargement direct</span>
    </div>
  </aside>`;
}
export const PACK_URL = "pack.html";
export const AFFILIATE_URL = "partenariats.html";

const BRAND_MARK_SVG = `<svg class="wordmark__seal" viewBox="0 0 64 64" width="36" height="36" aria-hidden="true">
  <rect width="64" height="64" rx="12" fill="#6a1c1c"/>
  <rect x="4.5" y="4.5" width="55" height="55" rx="8.5" fill="none" stroke="#d4af68" stroke-width="1" stroke-opacity="0.55"/>
  <path d="M13 21.5c6.5-2.2 13-1.8 19 2.2 6-4 12.5-4.4 19-2.2v23.2c-6.2-2-12.5-1.6-19 2.6-6.5-4.2-12.8-4.6-19-2.6V21.5z" fill="none" stroke="#f6f1e6" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>
  <line x1="32" y1="23.5" x2="32" y2="47.2" stroke="#d4af68" stroke-width="2" stroke-linecap="round"/>
  <path d="M32 10.5v7.5M28.25 14.25h7.5" stroke="#d4af68" stroke-width="2.3" stroke-linecap="round"/>
  <path d="M18.5 29.2c3.2-.5 6.4-.3 9 .8M18.5 34.4c3.2-.5 6.4-.3 9 .8M18.5 39.6c3.2-.5 6.4-.3 9 .8" fill="none" stroke="#f6f1e6" stroke-width="1.5" stroke-opacity="0.72" stroke-linecap="round"/>
  <path d="M36 34.6h3.2l1.6-4.1 2.2 7.2 1.8-3.1H47" fill="none" stroke="#d4af68" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
  <rect x="23" y="52.5" width="18" height="1.6" rx="0.8" fill="#d4af68"/>
</svg>`;

export const BOOKS = JSON.parse(fs.readFileSync(path.join(ROOT, "books_data.json"), "utf8"));

/* the @font-face block, read once and inlined into every page */
export const FONTS_CSS = fs.readFileSync(path.join(ROOT, "fonts.css"), "utf8");

export const TOTAL_PAGES = BOOKS.reduce((a, b) => a + b.pages, 0);
export const TOTAL_TABLES = 2400;
export const TOTAL_FIGURES = 1406;
export const TOTAL_CHAPTERS = 440;
export const TOTAL_PARTS = 28;

/* Books 1 and 2 are the only ones with a full free download. */
export const FREE_BOOKS = BOOKS.filter((b) => b.free_download_url);
export const PAID_BOOKS = BOOKS.filter((b) => !b.free_download_url);

/* Six volumes have no individual standalone SKU: included in the 79 EUR pack. */
const LEGACY_PACK_URL = "https://edgettrading.gumroad.com/l/ycfkfa";
export const PACK_ONLY = BOOKS.filter((b) => !b.free_download_url && b.gumroad_url === LEGACY_PACK_URL);
export const SOLO_BOOKS = BOOKS.filter((b) => !b.free_download_url && b.gumroad_url !== LEGACY_PACK_URL);
export const SOLO_VALUE = SOLO_BOOKS.reduce((a, b) => a + b.price, 0);

export const SHORT_COLLEGE = {
  "01-lca": "CUESP",
  "02-neurologie": "CEN",
  "03-infectiologie": "CMIT",
  "04-cardiologie": "CNEC",
  "05-pneumologie": "CEP",
  "06-urgences": "CFMU",
  "07-medecine-interne": "CEMI",
  "08-hematologie": "SFH",
  "09-dermatologie": "CEDF",
  "10-geriatrie": "CNEG",
  "11-digestif": "CDU-HGE",
  "12-urologie": "CFEU",
  "13-nephrologie": "CUEN",
  "14-douleur-anesthesie": "CNEAR / SFETD",
  "15-endocrinologie": "CEEDMM",
  "16-nutrition-activite-physique": "Collège Nutrition",
  "17-rhumatologie": "COFER",
  "18-orthopedie": "CFCOT",
  "19-ophtalmologie": "COUF",
  "20-mt-sp-ml-therapeutique": "CUESP / Thérapeutique",
  "21-oncologie": "CNEC Cancérologie",
  "22-mpr": "COFEMER",
  "23-psychiatrie": "CNUP",
  "24-orl": "ORL",
  "25-cmf": "CMF",
  "26-gynecologie": "CNGOF",
  "27-pediatrie": "Collège Pédiatrie",
  "28-genetique": "Génétique",
};

export const CATEGORIES = [
  { id: "all", label: "Tous les volumes", count: 28 },
  { id: "free", label: "Offerts", count: FREE_BOOKS.length },
  { id: "medecine", label: "Médecine", count: 17 },
  { id: "chirurgie", label: "Chirurgie & sens", count: 5 },
  { id: "femme", label: "Femme & enfant", count: 2 },
  { id: "transversal", label: "Transversal", count: 1 },
];

export function catOf(book) {
  const c = book.category || "";
  if (book.free_download_url) return "free";
  if (c.includes("Chirurgie")) return "chirurgie";
  if (c.includes("Femme")) return "femme";
  if (c.includes("Transversal")) return "transversal";
  return "medecine";
}

export const isFree = (book) => Boolean(book.free_download_url);
export const isPackOnly = (book) => !isFree(book) && book.gumroad_url === LEGACY_PACK_URL;

export const pad = (n) => String(n).padStart(2, "0");
export const eur = (n) =>
  new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(n);

export const cover = (book) => `covers/${book.slug}.jpg?v=${ASSET_VER}`;
export const preview = (book) => book.preview_pdf || `previews/preview-${pad(book.n)}.pdf`;
export const readerUrl = (book) => `reader.html?book=${book.slug}`;

export function chaptersOf(book, limit = 4) {
  const src = Array.isArray(book.preview_sample) ? book.preview_sample : [];
  const chapters = src
    .filter((line) => /^chapitre\s+\d+/i.test(String(line).trim()))
    .map((line) => String(line).replace(/\s+/g, " ").trim());
  const unique = [...new Set(chapters)];
  return unique.slice(0, limit);
}

export function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

const ICONS = {
  arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  arrowLeft: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M20 12H5M11 6l-6 6 6 6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  chevronLeft: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M15 5l-7 7 7 7" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  chevronRight: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M9 5l7 7-7 7" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5" stroke-linecap="round"/></svg>',
  download: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M12 4v11M7 10l5 5 5-5M5 19h14" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  expand: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" stroke-linecap="round"/></svg>',
  external: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 01-1 1H5a1 1 0 01-1-1V7a1 1 0 011-1h5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M4 5.5A2.5 2.5 0 016.5 3H12v18H6.5A2.5 2.5 0 004 18.5v-13zM20 5.5A2.5 2.5 0 0017.5 3H12v18h5.5a2.5 2.5 0 012.5-2.5v-13z" stroke-linejoin="round"/></svg>',
};

/* Responsive cover: WebP at 640/960 for every browser that reads srcset,
   the 1600 px JPEG as the fallback. The biggest slot on the site is 340 px. */
export function coverPic(book, { sizes = "200px", eager = false } = {}) {
  const base = `covers/${book.slug}`;
  return `<picture class="cover-pic">
    <source type="image/webp" srcset="${base}-640.webp?v=${ASSET_VER} 640w, ${base}-960.webp?v=${ASSET_VER} 960w" sizes="${sizes}">
    <img src="${base}.jpg?v=${ASSET_VER}" alt="Couverture — ${escapeHtml(book.title)}" width="1600" height="2560" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">
  </picture>`;
}

export function icon(name) {
  return ICONS[name] || "";
}

export function head({ title, description, canonical, extraCss = "", schema = "", bodyClass = "", robots = "index, follow" }) {
  let schemaOut = schema;
  let hasOrg = false;
  if (schema) {
    try {
      const parsed = JSON.parse(schema);
      const findOrg = (node) => {
        if (Array.isArray(node)) node.forEach(findOrg);
        else if (node && typeof node === "object") {
          if (node["@type"] === "Organization") hasOrg = true;
          Object.values(node).forEach(findOrg);
        }
      };
      findOrg(parsed);
    } catch {}
  }
  const orgSchema = hasOrg ? "" : JSON.stringify({
    "@context": "https://schema.org",
    "@type": "Organization",
    name: BRAND_NAME,
    url: SITE,
    logo: `${SITE}/logo.svg`,
    email: SUPPORT_EMAIL,
  });
  return `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(title)}</title>
  <meta name="description" content="${escapeHtml(description)}">
  <meta name="author" content="EDN — Référence médicale">
  <meta name="robots" content="${robots}">
  <meta name="theme-color" content="#f4f0e7">
  <link rel="canonical" href="${SITE}${canonical}">
  <link rel="icon" href="favicon.svg" type="image/svg+xml">
  <link rel="icon" href="favicon.ico" sizes="any">
  <link rel="apple-touch-icon" href="covers/01-lca.jpg">

  <meta property="og:type" content="${bodyClass === "book" ? "book" : "website"}">
  <meta property="og:site_name" content="EDN — Référence médicale">
  <meta property="og:locale" content="fr_FR">
  <meta property="og:url" content="${SITE}${canonical}">
  <meta property="og:title" content="${escapeHtml(title)}">
  <meta property="og:description" content="${escapeHtml(description)}">
  <meta property="og:image" content="${SITE}/og-card.jpg?v=${ASSET_VER}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="EDN — Les 28 référentiels des Collèges, Édition 2.0">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${escapeHtml(title)}">
  <meta name="twitter:description" content="${escapeHtml(description)}">
  <meta name="twitter:image" content="${SITE}/og-card.jpg?v=${ASSET_VER}">

  <!-- Les trois familles sont hébergées ici, et leurs @font-face sont
       inlinés : plus de DNS vers fonts.gstatic.com, plus de requête CSS
       bloquante pour les polices. Les woff2 se chargent en swap. -->
  <style>${FONTS_CSS}</style>
  <link rel="stylesheet" href="style.css">
  <link rel="stylesheet" href="style-extra.css">
  <script>
    /* Deux compteurs, un seul point d'entrée.
       1. Vercel Web Analytics (window.va) : inerte tant qu'il n'est pas
          activé dans le dashboard.
       2. Un journal local (localStorage) qui compte les mêmes événements
          sur l'appareil du visiteur, pour pouvoir lire le tunnel sans
          backend : window.ednReport() dans la console, ou window.ednEvents()
          pour le détail. Plafonné à 300 lignes. */
    window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };

    (function () {
      var KEY = "edn:events";
      function log(name, book) {
        try {
          var list = JSON.parse(localStorage.getItem(KEY) || "[]");
          list.push({ t: Date.now(), n: name, b: book || "", p: location.pathname });
          if (list.length > 300) list = list.slice(-300);
          localStorage.setItem(KEY, JSON.stringify(list));
        } catch (err) {}
      }
      window.ednEvents = function () {
        try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch (err) { return []; }
      };
      window.ednReport = function () {
        var out = {}, list = window.ednEvents();
        for (var i = 0; i < list.length; i++) out[list[i].n] = (out[list[i].n] || 0) + 1;
        return { since: list.length ? new Date(list[0].t).toISOString() : null, total: list.length, counts: out };
      };

      log("view", "");

      document.addEventListener("click", function (e) {
        var el = e.target.closest && e.target.closest("[data-track], a[href]");
        if (!el) return;
        var name = el.getAttribute("data-track");
        var href = el.getAttribute("href") || "";
        if (!name) {
          if (el.hasAttribute("data-paddle-product")) name = el.getAttribute("data-paddle-product") === "pack" ? "cta_pack" : "cta_buy";
          else if (href.indexOf("reader.html") > -1) name = "extract_open";
          else if (/\.(docx|pdf|epub)$/i.test(href)) name = "free_download";
          else return;
        }
        var book = el.getAttribute("data-book") || "";
        log(name, book);
        try {
          window.va("event", { name: name, data: { book: book } });
        } catch (err) {}
      }, true);
    })();
  </script>
  <script defer src="/_vercel/insights/script.js"></script>
  ${extraCss}
  ${schemaOut ? `<script type="application/ld+json">${schemaOut}</script>` : ""}
  ${orgSchema ? `<script type="application/ld+json">${orgSchema}</script>` : ""}
</head>
<body class="${bodyClass}">
<a class="skip" href="#main">Aller au contenu</a>`;
}

export function header(active = "") {
  const links = [
    ["catalogue", "La collection", "catalogue.html"],
    ["reader", "Le lecteur", "reader.html?book=01-lca"],
    ["qcm", "Questions", "qcm.html"],
    ["guides", "Guides", "guides.html"],
    ["gratuit", "Extraits offerts", "gratuit.html"],
  ];
  const nav = links
    .map(
      ([id, label, href]) =>
        `<a class="nav__link" href="${href}"${active === id ? ' aria-current="page"' : ""}>${label}</a>`
    )
    .join("");
  const drawer = links
    .map(
      ([id, label, href], i) =>
        `<a class="drawer__link" href="${href}"${active === id ? ' aria-current="page"' : ""}><span>0${i + 1}</span>${label}</a>`
    )
    .join("");

  return `
<header class="masthead" data-masthead>
  <div class="masthead__inner">
    <a class="wordmark" href="index.html" aria-label="EDN — Référence médicale, accueil">
      ${BRAND_MARK_SVG}
      <span class="wordmark__mark">EDN</span>
      <span class="wordmark__sub">Référence<br>médicale</span>
    </a>
    <nav class="nav" aria-label="Navigation principale">
      ${nav}
      <a class="nav__cta" href="pack.html">Le pack — 79 €</a>
    </nav>
    <button class="menu-toggle" type="button" data-menu-toggle aria-expanded="false" aria-controls="drawer">
      <span class="menu-toggle__lines" aria-hidden="true"><span></span><span></span></span>
      <span data-menu-label>Menu</span>
    </button>
  </div>
</header>

<div class="drawer" id="drawer" data-drawer aria-hidden="true">
  <nav class="drawer__links" aria-label="Navigation mobile">
    ${drawer}
  </nav>
  <div class="drawer__foot">
    <a class="btn" href="pack.html">Le pack intégral — 79 € ${icon("arrow")}</a>
    <p class="caption">28 volumes · ${TOTAL_PAGES.toLocaleString("fr-FR")} pages · Word, PDF, ePub</p>
  </div>
</div>`;
}

export function footer() {
  return `
<footer class="footer">
  <div class="wrap">
    <div class="footer__grid">
      <div>
        <a class="wordmark" href="index.html" aria-label="EDN — Référence médicale">
          ${BRAND_MARK_SVG}
          <span class="wordmark__mark">EDN</span>
          <span class="wordmark__sub">Référence<br>médicale</span>
        </a>
        <p class="footer__pitch">Les 28 référentiels des Collèges, composés comme un livre. Lecture en ligne, fichiers Word, PDF et ePub.</p>
      </div>
      <div class="footer__col">
        <h3>Collection</h3>
        <ul>
          <li><a href="catalogue.html">Les 28 volumes</a></li>
          <li><a href="reader.html?book=01-lca">Le lecteur</a></li>
          <li><a href="gratuit.html">Extraits offerts</a></li>
          <li><a href="qcm.html">Questions corrigées</a></li>
        </ul>
      </div>
      <div class="footer__col">
        <h3>Édition</h3>
        <ul>
          <li><a href="pack.html">Le pack intégral (79 €)</a></li>
          <li><a href="pourquoi-le-pack.html">Comparatif &amp; calcul</a></li>
          <li><a href="partenariats.html">Partenariats Corpos &amp; Créateurs</a></li>
          <li><a href="pack.html#questions">Questions fréquentes</a></li>
        </ul>
      </div>
      <div class="footer__col">
        <h3>Informations légales</h3>
        <ul>
          <li><a href="cgv.html">CGV &amp; Mentions légales</a></li>
          <li><a href="remboursement.html">Remboursement 30 jours</a></li>
          <li><a href="confidentialite.html">Confidentialité (RGPD)</a></li>
          <li><a href="mailto:${SUPPORT_EMAIL}">${SUPPORT_EMAIL}</a></li>
        </ul>
      </div>
    </div>
    <div class="footer__capture">
      <p><b>Le guide des 15 stations ECOS 2026</b> est offert — déroulé, points éliminatoires, grille sur 20.</p>
      <a class="link-arrow" href="Guide-Officiel-Stations-ECOS-2026.pdf" download data-track="free_download">Télécharger le guide ECOS ${icon("arrow")}</a>
    </div>
    <div class="footer__mark" aria-hidden="true">EDN</div>
    <div class="footer__bottom">
      <span>© 2026 EDN — Référence médicale. Paiement sécurisé et facturation par Paddle.com (Merchant of Record).</span>
      <span>Édition 2.0 · R2C / ECOS · <a href="pack.html">79 €</a></span>
    </div>
  </div>
</footer>`;
}

export function embeddedReaderHtml({ defaultSlug = "01-lca", showSwitcher = true } = {}) {
  const defaultBook = BOOKS.find((b) => b.slug === defaultSlug) || BOOKS[0];
  const featuredSlugs = [
    "01-lca",
    "09-dermatologie",
    "18-orthopedie",
    "06-urgences",
    "03-infectiologie",
    "15-endocrinologie",
    "17-rhumatologie",
    "10-geriatrie",
  ];
  const featured = featuredSlugs.map((s) => BOOKS.find((b) => b.slug === s)).filter(Boolean);
  const shortTabLabel = {
    "01-lca": "LCA (Offert)",
    "09-dermatologie": "Dermatologie",
    "18-orthopedie": "Orthopédie",
    "06-urgences": "Urgences",
    "03-infectiologie": "Infectiologie",
    "15-endocrinologie": "Endocrino",
    "17-rhumatologie": "Rhumato",
    "10-geriatrie": "Gériatrie",
  };
  const dataJson = JSON.stringify(
    BOOKS.map((b) => ({
      n: b.n,
      slug: b.slug,
      title: b.title,
      college: SHORT_COLLEGE[b.slug] || b.college || "",
      pages: b.pages,
      price: b.price,
      free: isFree(b),
      packOnly: isPackOnly(b),
      pdf: b.free_pdf || "",
      file: preview(b),
    }))
  ).replace(/</g, "\\u003c");

  const switcher = showSwitcher
    ? `<div class="pr__tabs-bar">
        <div class="pr__tabs" role="tablist" aria-label="Choisir une spécialité à feuilleter">
          ${featured
            .map(
              (b) => `<button type="button" class="pr__tab" role="tab" aria-selected="${b.slug === defaultBook.slug}" data-pr-tab="${b.slug}">${escapeHtml(shortTabLabel[b.slug] || b.title)}</button>`
            )
            .join("")}
        </div>
        <div class="pr__select-wrap">
          <label class="sr-only" for="pr-select-${defaultBook.slug}">Tous les 28 tomes</label>
          <select id="pr-select-${defaultBook.slug}" class="pr__select" data-pr-select aria-label="Choisir parmi les 28 tomes">
            ${BOOKS.map((b) => `<option value="${b.slug}"${b.slug === defaultBook.slug ? " selected" : ""}>${pad(b.n)} · ${escapeHtml(b.title)}</option>`).join("")}
          </select>
        </div>
      </div>`
    : "";

  return `
<div class="pr" data-pdf-reader data-slug="${defaultBook.slug}" data-src="${preview(defaultBook)}" data-start-page="3" tabindex="0" aria-label="Lecteur PDF interactif EDN">
  ${switcher}
  <div class="pr__toolbar">
    <div class="pr__doc">
      <span class="pr__doc-title" data-pr-title>Tome ${pad(defaultBook.n)} — ${escapeHtml(defaultBook.title)}</span>
      <span class="pr__doc-meta" data-pr-meta>${escapeHtml(SHORT_COLLEGE[defaultBook.slug] || defaultBook.college || "")} · Extrait 8 pages</span>
    </div>
    <div class="pr__controls">
      <div class="pr__group" role="group" aria-label="Navigation des pages">
        <button class="pr__btn" type="button" data-pr-prev aria-label="Page précédente">${icon("chevronLeft")}</button>
        <span class="pr__count" data-pr-count aria-live="polite">3–4 / 8</span>
        <button class="pr__btn" type="button" data-pr-next aria-label="Page suivante">${icon("chevronRight")}</button>
      </div>
      <div class="pr__group" role="group" aria-label="Zoom">
        <button class="pr__btn" type="button" data-pr-zoomout aria-label="Dézoomer">−</button>
        <button class="pr__btn" type="button" data-pr-zoom title="Réinitialiser le zoom">100 %</button>
        <button class="pr__btn" type="button" data-pr-zoomin aria-label="Zoomer">+</button>
      </div>
      <button class="pr__btn" type="button" data-pr-mode aria-pressed="true">Double page</button>
      <button class="pr__btn" type="button" data-pr-night aria-pressed="false" title="Mode lecture nuit">Nuit</button>
      <button class="pr__btn" type="button" data-pr-fullscreen aria-label="Plein écran">${icon("expand")}</button>
      <a class="pr__btn pr__btn--cta" href="pack.html" data-paddle-product="pack" data-paddle-label="Pack intégral 28 tomes — 79 €">Pack 79 €</a>
    </div>
  </div>
  <div class="pr__stage" data-pr-stage>
    <div class="pr__spread" data-pr-spread>
      <canvas class="pr__canvas" data-pr-canvas aria-label="Page PDF de gauche"></canvas>
      <canvas class="pr__canvas" data-pr-canvas aria-label="Page PDF de droite"></canvas>
    </div>
    <img class="pr__fallback" data-pr-fallback src="${showSwitcher ? "previews/preview-01-lca-spread.webp" : `previews/pages/${defaultBook.slug}-2.webp`}" alt="Aperçu PDF — ${escapeHtml(defaultBook.title)}" decoding="async">
    <div class="pr__status" data-pr-status>Chargement du lecteur PDF…</div>
    <div class="pr__end" data-pr-end hidden>
      <span class="pr__end-title" data-pr-end-title>Envie de la suite ?</span>
      <div class="pr__end-actions">
        <a class="pr__btn pr__btn--cta" data-pr-end-buy href="pack.html" data-paddle-product="pack">Débloquer les 28 tomes — 79 €</a>
        <button class="pr__btn" type="button" data-pr-end-close aria-label="Fermer">×</button>
      </div>
    </div>
  </div>
  <div class="pr__footer">
    <div class="pr__dots" data-pr-dots aria-label="Accès rapide aux pages"></div>
    <span class="pr__hint">Flèches ← → pour tourner · Ctrl + molette, double-clic ou glisser pour zoomer</span>
  </div>
</div>
${showSwitcher ? `<script type="application/json" id="embedded-reader-books">${dataJson}</script>` : ""}`;
}

export function page({ title, description, canonical, active, body, extraCss = "", extraHead = "", schema = "", bodyClass = "", robots }) {
  return `${head({ title, description, canonical, extraCss, schema, bodyClass, robots })}
${header(active)}
${body}
${footer()}
${extraHead}
<script src="paddle-config.js" defer></script>
<script src="paddle-checkout.js" defer></script>
<script src="embedded-reader.js" defer></script>
<script src="site.js" defer></script>
</body>
</html>
`;
}

export function pageBare({ title, description, canonical, body, extraCss = "", extraHead = "", schema = "", bodyClass = "" }) {
  return `${head({ title, description, canonical, extraCss, schema, bodyClass })}
${body}
${extraHead}
<script src="paddle-config.js" defer></script>
<script src="paddle-checkout.js" defer></script>
</body>
</html>
`;
}

export function writePage(name, html) {
  // Typographie française : un prix ne se coupe jamais avant son symbole, et
  // le séparateur de milliers garde une espace insécable assez large pour se
  // voir dans un titre (« 10 490 », pas « 10490 »).
  const out = html
    .replace(/(\d)[ \u202f]€/g, "$1\u00a0€")
    .replace(/(\d)\u202f(\d{3})/g, "$1\u00a0$2");
  fs.writeFileSync(path.join(ROOT, name), out, "utf8");
  console.log(`wrote ${name} (${(Buffer.byteLength(out) / 1024).toFixed(0)} KB)`);
}

export function bookListSchema() {
  return JSON.stringify({
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Les 28 référentiels EDN — Référence médicale",
    numberOfItems: BOOKS.length,
    itemListElement: BOOKS.map((b) => ({
      "@type": "ListItem",
      position: b.n,
      item: {
        "@type": "Book",
        name: b.title,
        numberOfPages: b.pages,
        bookFormat: "https://schema.org/EBook",
        inLanguage: "fr",
        url: `${SITE}/reader?book=${b.slug}`,
        image: `${SITE}/covers/${b.slug}.jpg`,
        offers: {
          "@type": "Offer",
          price: b.price.toFixed(2),
          priceCurrency: "EUR",
          availability: "https://schema.org/InStock",
          url: b.gumroad_url || PACK_URL,
        },
      },
    })),
  });
}
