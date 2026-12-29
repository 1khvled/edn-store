import {
  BOOKS,
  CATEGORIES,
  PACK_URL,
  TOTAL_CHAPTERS,
  TOTAL_PAGES,
  TOTAL_TABLES,
  catOf,
  chaptersOf,
  cover,
  eur,
  icon,
  isFree,
  isPackOnly,
  page,
  pad,
  readerUrl,
  writePage,
  escapeHtml,
} from "./core.mjs";

const catData = BOOKS.map((b) => ({
  n: b.n,
  slug: b.slug,
  title: b.title,
  college: b.college || "",
  category: catOf(b),
  pages: b.pages,
  price: b.price,
  free: isFree(b),
  packOnly: isPackOnly(b),
  cover: cover(b),
  reader: readerUrl(b),
  buy: b.gumroad_url,
  freeDownload: b.free_download_url || "",
  chapters: chaptersOf(b, 10),
}));

const rows = BOOKS.map((b) => {
  const free = isFree(b);
  const pack = isPackOnly(b);
  const price = free ? "Offert" : pack ? "Au pack" : eur(b.price);
  const statusClass = free ? "is-free" : pack ? "is-pack" : "is-paid";
  return `<div class="cat-row" data-book="${b.slug}" data-cat="${catOf(b)}" data-title="${escapeHtml(
    b.title.toLowerCase()
  )}" data-pages="${b.pages}" data-search="${escapeHtml(
    `${b.n} ${b.title} ${b.college || ""}`.toLowerCase()
  )}">
    <span class="cat-row__num">${pad(b.n)}</span>
    <span class="cat-row__body">
      <a class="cat-row__title" href="livre-${b.slug}.html">${escapeHtml(b.title)}</a>
      <span class="cat-row__meta"><span>${escapeHtml(b.college || "")}</span></span>
    </span>
    <span class="cat-row__right">
      <span class="cat-row__price cat-row__status ${statusClass}">${price}</span>
      <span class="cat-row__pages">${b.pages.toLocaleString("fr-FR")} p.</span>
    </span>
    <button class="cat-row__peek" type="button" data-peek="${b.slug}" aria-haspopup="dialog"><span>Aperçu</span>${icon("chevronRight")}</button>
  </div>`;
}).join("");

const first = catData[0];

const body = `
<main id="main" data-catalogue>
  <section class="page-hero">
    <div class="wrap">
      <div class="page-hero__top">
        <p class="eyebrow"><span class="eyebrow__num">01</span> La collection</p>
        <p class="caption">Édition 2026 · R2C & ECOS</p>
      </div>
      <div class="page-hero__grid">
        <h1 class="display display--md page-hero__title">Vingt-huit volumes. Une table des matières.</h1>
        <p class="lede page-hero__lede">Chaque spécialité du programme, composée en volume autonome. Survolez un titre pour voir la couverture et les premiers chapitres ; cliquez pour ouvrir l'extrait dans le lecteur.</p>
      </div>
      <div class="page-hero__meta">
        <span><b>28</b> volumes</span>
        <span><b>${TOTAL_PAGES.toLocaleString("fr-FR")}</b> pages</span>
        <span><b>${TOTAL_TABLES.toLocaleString("fr-FR")}</b> tableaux</span>
        <span><b>${TOTAL_CHAPTERS}</b> chapitres</span>
      </div>
    </div>
  </section>

  <div class="cat-toolbar">
    <div class="cat-toolbar__inner">
      <label class="search">
        ${icon("search")}
        <input type="search" placeholder="Rechercher une spécialité, un Collège…" aria-label="Rechercher dans la collection" data-cat-search>
      </label>
      <div class="filters" role="group" aria-label="Filtrer par catégorie">
        ${CATEGORIES.map(
          (c) =>
            `<button class="filter${c.id === "all" ? " is-active" : ""}" type="button" data-cat-filter="${c.id}">${c.label}</button>`
        ).join("")}
      </div>
      <span class="cat-count" data-cat-count>28 volumes</span>
      <a class="cat-pack" href="pack.html" data-track="cta_pack">Les 28 tomes <b>79&nbsp;€</b> <span>84 % d'économie</span></a>
    </div>
  </div>

  <div class="wrap">
    <div class="cat-layout">
      <div>
        <div class="cat-listbar">
          <div class="cat-sort" data-cat-sort role="group" aria-label="Trier la liste">
            <span class="cat-sort__label">Trier</span>
            <button class="cat-sort__btn" type="button" data-sort="title" aria-pressed="false" aria-label="Trier par titre, de A à Z">A→Z</button>
            <button class="cat-sort__btn" type="button" data-sort="pages" aria-pressed="false" aria-label="Trier par nombre de pages">Pages</button>
          </div>
        </div>
        <div class="cat-list" data-cat-list>${rows}</div>
        <p class="cat-empty" data-cat-empty hidden>Aucun volume ne correspond à cette recherche.</p>
      </div>

      <aside class="cat-plate" data-cat-plate aria-live="polite">
        <img class="cat-plate__cover" src="${first.cover}" alt="Couverture — ${escapeHtml(first.title)}" width="1600" height="2560" data-plate-cover>
        <p class="cat-plate__num" data-plate-num>Tome ${pad(first.n)}</p>
        <h2 class="cat-plate__title" data-plate-title>${escapeHtml(first.title)}</h2>
        <p class="cat-plate__college" data-plate-college>${escapeHtml(first.college)}</p>
        <div class="cat-plate__facts">
          <span data-plate-pages>${first.pages.toLocaleString("fr-FR")} pages</span>
          <span data-plate-price>${isFree(first) ? "Offert" : isPackOnly(first) ? "Au pack" : eur(first.price)}</span>
        </div>
        <div class="cat-plate__chapters">
          <p class="cat-plate__label">Premiers chapitres</p>
          <ul data-plate-chapters>
            ${first.chapters
              .slice(0, 7)
              .map((c) => `<li>${escapeHtml(c)}</li>`)
              .join("")}
          </ul>
        </div>
        <div class="cat-plate__actions">
          <a class="btn btn--sm" href="${first.reader}" data-plate-read>Lire l'extrait ${icon("arrow")}</a>
          <a class="link-arrow" href="${first.buy}" target="_blank" rel="noopener noreferrer" data-plate-buy>${isFree(first) ? "Télécharger" : isPackOnly(first) ? "Voir le pack" : "Acheter"}</a>
        </div>
      </aside>
    </div>
  </div>

  <section class="section">
    <div class="wrap">
      <div class="section__head">
        <p class="eyebrow"><span class="eyebrow__num">02</span> L'édition complète</p>
        <h2 class="h2">Les 28 volumes pour 79 €.</h2>
        <p class="lede">Le prix des 20 tomes vendus à l'unité atteint ${eur(489.8)}. Le pack réunit ces 20 tomes, les 2 tomes offerts et les 6 tomes non vendus séparément.</p>
      </div>
      <div class="section__foot" style="margin-top:0">
        <a class="btn" href="pack.html" data-paddle-product="pack" data-paddle-label="Pack intégral 28 tomes — 79 €">Acheter le pack — 79 € ${icon("arrow")}</a>
        <a class="link-arrow" href="pack.html">Voir ce que contient le pack ${icon("arrow")}</a>
      </div>
    </div>
  </section>
</main>

<dialog class="qv" data-qv aria-labelledby="qv-title">
  <div class="qv__panel">
    <button class="qv__close" type="button" data-qv-close aria-label="Fermer l'aperçu">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" stroke-linecap="round"/></svg>
    </button>
    <figure class="qv__cover"><img data-qv-cover src="" alt="" width="1600" height="2560"></figure>
    <div class="qv__body">
      <p class="qv__num" data-qv-num></p>
      <h2 class="qv__title" id="qv-title" data-qv-title></h2>
      <p class="qv__college" data-qv-college></p>
      <div class="qv__facts">
        <span data-qv-pages></span>
        <span data-qv-price></span>
        <span data-qv-format>Word · PDF · ePub</span>
      </div>
      <h3 class="qv__label">Premiers chapitres</h3>
      <ol class="qv__chapters" data-qv-chapters></ol>
      <div class="qv__actions">
        <a class="btn btn--sm" data-qv-read>Lire l'extrait</a>
        <a class="link-arrow" data-qv-book>Voir le tome</a>
        <a class="link-arrow" data-qv-buy target="_blank" rel="noopener noreferrer">Acheter</a>
      </div>
    </div>
  </div>
</dialog>

<script type="application/json" id="cat-data">${JSON.stringify(catData).replace(/</g, "\\u003c")}</script>`;

writePage(
  "catalogue.html",
  page({
    title: "Les 28 référentiels EDN 2026 — Catalogue | EDN",
    description:
      `Le catalogue complet des 28 référentiels des Collèges pour les EDN et les ECOS : ${TOTAL_PAGES.toLocaleString("fr-FR")} pages, ${TOTAL_TABLES.toLocaleString("fr-FR")} tableaux, extraits en ligne et fichiers Word, PDF, ePub.`,
    canonical: "/catalogue",
    active: "catalogue",
    body,
    schema: JSON.stringify({
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: "Les 28 référentiels EDN 2026",
      url: "https://edn-store.vercel.app/catalogue",
      hasPart: BOOKS.map((b) => ({
        "@type": "Book",
        name: b.title,
        numberOfPages: b.pages,
        image: `https://edn-store.vercel.app/${cover(b)}`,
      })),
    }),
  })
);
