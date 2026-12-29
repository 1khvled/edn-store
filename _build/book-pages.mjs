import fs from "node:fs";
import path from "node:path";
import {
  BOOKS,
  PACK_URL,
  ROOT,
  SITE,
  SOLO_VALUE,
  SHORT_COLLEGE,
  TOTAL_PAGES,
  TOTAL_TABLES,
  chaptersOf,
  cover,
  embeddedReaderHtml,
  escapeHtml,
  eur,
  icon,
  isFree,
  isPackOnly,
  page,
  pad,
  preview,
  readerUrl,
  trustRow,
} from "./core.mjs";

/* One indexable page per tome.
 *
 * A catalogue row says "24,99 €". A page says what the volume contains, what
 * the reader receives, what it costs next to the pack, and how to buy it —
 * and it is 28 separate doors from Google instead of one. */

const SAVING = Math.round((1 - 79 / SOLO_VALUE) * 100);

const buyUrl = (b) => (isPackOnly(b) ? PACK_URL : b.gumroad_url);
const priceLabel = (b) => (isFree(b) ? "Offert" : eur(b.price));

/* The pack price split over the 28 volumes — the figure that makes the
 * solo price legible right under it, in the buy column. */
const packPerTome = () =>
  `<p class="book-buy__per-tome">soit <b>${eur(79 / 28)}</b> le tome sur 28 dans le pack</p>`;
const comparePackLink = () =>
  `<a class="link-arrow book-buy__compare" href="pourquoi-le-pack.html">Comparer avec le pack ${icon("arrow")}</a>`;

function tomeSummary(b, college) {
  const collegeLine = college
    ? /^collège/i.test(college)
      ? college
      : "Collège — " + college
    : "";
  return `<div class="book-buy__summary">
        <p class="book-buy__summary-title">Ce tome en 3 lignes</p>
        <ul class="book-buy__summary-list">
          <li><b>${b.pages.toLocaleString("fr-FR")} pages</b></li>
          ${collegeLine ? `<li>${escapeHtml(collegeLine)}</li>` : ""}
          <li>Word · PDF · ePub</li>
        </ul>
      </div>`;
}

function chaptersBlock(b) {
  const list = chaptersOf(b, 12);
  if (!list.length) {
    return `<p class="book-empty">Le sommaire détaillé se découvre dans l'extrait : les huit premières pages reprennent la table des matières du volume.</p>
      <a class="link-arrow" href="${readerUrl(b)}">Ouvrir l'extrait ${icon("arrow")}</a>`;
  }
  return `<ol class="book-chapters">${list
    .map(
      (c, i) => `<li><span class="book-chapters__n">${pad(i + 1)}</span><span>${escapeHtml(
        c.replace(/^chapitre\s+\d+\s*[:—-]\s*/i, "")
      )}</span></li>`
    )
    .join("")}</ol>`;
}

function related(b) {
  const others = BOOKS.filter((x) => x.n !== b.n && x.category === b.category).slice(0, 3);
  const pool = others.length === 3 ? others : BOOKS.filter((x) => x.n !== b.n).slice(0, 3);
  return pool
    .map(
      (x) => `<a class="shelf__item" href="livre-${x.slug}.html">
        <span class="shelf__cover"><img src="${cover(x)}" alt="Couverture — ${escapeHtml(x.title)}" width="1600" height="2560" loading="lazy" decoding="async"></span>
        <span class="shelf__meta"><span class="shelf__num">${pad(x.n)}</span><span class="shelf__name">${escapeHtml(x.title)}</span></span>
      </a>`
    )
    .join("");
}

function ctaBlock(b) {
  if (isFree(b)) {
    return `
      <div class="book-buy__price"><b>Offert</b><span>tome complet · ${b.pages.toLocaleString("fr-FR")} pages</span></div>
      ${packPerTome()}
      <a class="btn book-buy__cta" href="${b.free_pdf || b.free_download_url}" download data-track="free_download" data-book="${b.slug}">Télécharger le PDF complet ${icon("arrow")}</a>
      ${trustRow({ refund: false })}
      <p class="book-buy__note">Le tome entier — pas un extrait — sans inscription ni carte bancaire. Word éditable et ePub disponibles aussi.</p>
      ${b.free_pdf ? `<a class="link-arrow book-buy__second" href="${b.free_download_url}" download>Télécharger le Word</a>` : ""}
      <a class="link-arrow book-buy__second" href="${readerUrl(b)}">Lire l'extrait en ligne ${icon("arrow")}</a>
      <div class="book-buy__pack">
        <p>Le pack des 28 tomes, <b>79 €</b> — au lieu de ${eur(SOLO_VALUE)} à l'unité</p>
        <a class="link-arrow" href="pack.html" data-track="cta_pack" data-book="${b.slug}">Voir le pack — ${SAVING} % d'économie ${icon("arrow")}</a>
      ${comparePackLink()}
      <a class="link-arrow book-buy__calc" href="pourquoi-le-pack.html">Le calcul, tome par tome ${icon("arrow")}</a>
      </div>`;
  }
  if (isPackOnly(b)) {
    return `
      <div class="book-buy__price"><b>79 €</b><span>les 28 tomes</span></div>
      ${packPerTome()}
      <a class="btn book-buy__cta" href="pack.html" data-paddle-product="pack" data-paddle-label="Pack intégral 28 tomes — 79 €" data-track="cta_pack" data-book="${b.slug}">Acheter le pack — 79 € ${icon("arrow")}</a>
      ${trustRow()}
      <p class="book-buy__note">Ce tome n'est pas vendu séparément. Il est inclus dans le pack des 28, avec les deux tomes offerts et les outils de révision.</p>
      <a class="link-arrow book-buy__second" href="${readerUrl(b)}">Lire l'extrait en ligne ${icon("arrow")}</a>
      ${comparePackLink()}`;
  }
  return `
    <div class="book-buy__price"><b>${priceLabel(b)}</b><span>le tome</span></div>
    ${packPerTome()}
    <a class="btn book-buy__cta" href="pack.html" data-paddle-product="${b.slug}" data-paddle-label="Tome ${pad(b.n)} · ${escapeHtml(b.title)} — ${priceLabel(b)}" data-track="cta_buy" data-book="${b.slug}">Acheter ce tome ${icon("arrow")}</a>
    ${trustRow()}
    <p class="book-buy__note">Paiement unique via Paddle, TVA incluse · <a href="remboursement.html">remboursé 30 jours</a>.</p>
    <a class="link-arrow book-buy__second" href="${readerUrl(b)}">Lire l'extrait en ligne ${icon("arrow")}</a>
    <div class="book-buy__pack">
      <p>Ou les 28 tomes, <b>79 €</b> au lieu de ${eur(SOLO_VALUE)}</p>
      <a class="link-arrow" href="pack.html" data-paddle-product="pack" data-paddle-label="Pack intégral 28 tomes — 79 €" data-track="cta_pack" data-book="${b.slug}">Prendre le pack — ${SAVING} % d'économie ${icon("arrow")}</a>
      ${comparePackLink()}
      <a class="link-arrow book-buy__calc" href="pourquoi-le-pack.html">Le calcul, tome par tome ${icon("arrow")}</a>
    </div>`;
}

function buyBar(b) {
  const href = isFree(b) ? (b.free_pdf || b.free_download_url) : "pack.html";
  const label = isFree(b) ? "Télécharger" : isPackOnly(b) ? "Pack 79 €" : "Acheter";
  const price = isFree(b) ? "Offert" : isPackOnly(b) ? "79 €" : priceLabel(b);
  const paddleKey = isPackOnly(b) ? "pack" : b.slug;
  const attrs = isFree(b)
    ? 'download data-track="free_download"'
    : `data-paddle-product="${paddleKey}" data-paddle-label="${isPackOnly(b) ? "Pack intégral 28 tomes — 79 €" : escapeHtml(b.title)}" data-track="${isPackOnly(b) ? "cta_pack" : "cta_buy"}"`;
  return `<div class="buybar" data-buybar>
  <div class="buybar__inner">
    <div class="buybar__meta">
      <span class="buybar__price">${price}</span>
      <span class="buybar__label">Tome ${pad(b.n)} · ${escapeHtml(b.title)}</span>
    </div>
    <a class="btn btn--sm buybar__cta" href="${href}" ${attrs} data-book="${b.slug}">${label}</a>
  </div>
</div>`;
}

function lookStrip(b) {
  const pages = [1, 2, 3]
    .map(
      (n) => `<a class="look__page" href="${readerUrl(b)}&p=${n}" data-track="extract_open" data-book="${b.slug}">
        <img src="previews/pages/${b.slug}-${n}.webp" alt="Page ${n} du tome ${pad(b.n)}" width="560" height="792" loading="lazy" decoding="async">
        <span class="look__num">p. ${n}</span>
      </a>`
    )
    .join("");
  return `<div class="look" data-look>${pages}<a class="look__more" href="${readerUrl(b)}" data-track="extract_open" data-book="${b.slug}">
    <span>Lire les<br>8 pages</span>
  </a></div>`;
}

function build(b) {
  const college = b.college || SHORT_COLLEGE[b.slug] || "";
  const canonical = `/livre-${b.slug}`;
  const url = `${SITE}${canonical}`;
  const title = `${b.title} — ${b.pages.toLocaleString("fr-FR")} pages | EDN`;
  const description = `${b.title} : ${b.pages.toLocaleString("fr-FR")} pages composées, ${escapeHtml(
    college
  )}. Extraits en ligne, fichier Word, PDF et ePub. ${isFree(b) ? "Offert." : priceLabel(b) + "."}`;

  const schema = JSON.stringify({
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Book",
        name: b.title,
        url,
        image: `${SITE}/${cover(b)}`,
        numberOfPages: b.pages,
        inLanguage: "fr",
        bookFormat: "https://schema.org/EBook",
        publisher: { "@type": "Organization", name: "EDN — Référence médicale" },
        offers: {
          "@type": "Offer",
          price: isFree(b) ? "0.00" : isPackOnly(b) ? "79.00" : b.price.toFixed(2),
          priceCurrency: "EUR",
          availability: "https://schema.org/InStock",
          url: buyUrl(b),
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Accueil", item: SITE },
          { "@type": "ListItem", position: 2, name: "La collection", item: `${SITE}/catalogue` },
          { "@type": "ListItem", position: 3, name: b.title, item: url },
        ],
      },
    ],
  });

  const body = `
<main id="main">
  <section class="page-hero book-hero">
    <div class="wrap">
      <nav class="crumbs" aria-label="Fil d'Ariane">
        <a href="index.html">Accueil</a><span aria-hidden="true">/</span>
        <a href="catalogue.html">La collection</a><span aria-hidden="true">/</span>
        <span aria-current="page">${escapeHtml(b.title)}</span>
      </nav>

      <div class="book-hero__grid">
        <div class="book-hero__copy">
          <div class="page-hero__top">
            <p class="eyebrow"><span class="eyebrow__num">${pad(b.n)}</span> ${escapeHtml(college)}</p>
            <p class="caption">Édition 2026 · R2C & ECOS</p>
          </div>
          <h1 class="display display--md book-hero__title">${escapeHtml(b.title)}</h1>
          <p class="lede book-hero__lede">${escapeHtml(college)} — ${b.pages.toLocaleString("fr-FR")} pages composées, mises en page comme un livre : marges, folios, tableaux alignés, sommaire.</p>
          <div class="page-hero__meta">
            <span><b>${b.pages.toLocaleString("fr-FR")}</b> pages</span>
            <span><b>Word</b> · PDF · ePub</span>
            <span><b>${isFree(b) ? "Offert" : isPackOnly(b) ? "Au pack" : priceLabel(b)}</b></span>
          </div>
        </div>
        <figure class="book-hero__cover">
          <picture class="cover-pic">
            <source type="image/webp" srcset="${cover(b).replace(/\.jpg$/, "")}-640.webp 640w, ${cover(b).replace(/\.jpg$/, "")}-960.webp 960w" sizes="(min-width: 900px) 340px, 260px">
            <img src="${cover(b)}" alt="Couverture — ${escapeHtml(b.title)}" width="1600" height="2560" fetchpriority="high" decoding="async">
          </picture>
        </figure>
      </div>
    </div>
  </section>

  <section class="section section--flush">
    <div class="wrap book-layout">
      <div class="book-main">
        <div class="book-block">
          <h2 class="h3">Sommaire de ce volume</h2>
          ${chaptersBlock(b)}
        </div>

        <div class="book-block">
          <h2 class="h3">Ce que vous recevez</h2>
          <ul class="book-receive">
            <li><b>Le Word</b> — éditable, pour surligner et annoter.</li>
            <li><b>Le PDF</b> — la maquette imprimée, lisible sur écran et sur papier.</li>
            <li><b>L'ePub</b> — pour lire sur téléphone ou liseuse, hors connexion.</li>
          </ul>
          <p class="book-note">Paiement unique sécurisé par Paddle (CB, Apple Pay, PayPal), sans abonnement ni renouvellement. <a href="remboursement.html">Remboursement sous 30 jours</a>.</p>
        </div>

        <div class="book-block">
          <h2 class="h3">Feuilleter l'extrait PDF (8 pages)</h2>
          <p class="book-note">Lisez directement les premières pages de ce volume ci-dessous — sommaire, début du cours, tableaux et encadrés. Utilisez les flèches ou passez en plein écran.</p>
          ${embeddedReaderHtml({ defaultSlug: b.slug, showSwitcher: false })}
        </div>
      </div>

      <aside class="book-buy">
        ${ctaBlock(b)}
        ${tomeSummary(b, college)}
        <div class="book-buy__facts">
          <span><b>${b.pages.toLocaleString("fr-FR")}</b> pages</span>
          <span><b>Édition 2026</b></span>
          <span><b>R2C & ECOS</b></span>
        </div>
      </aside>
    </div>
  </section>

  <section class="section">
    <div class="wrap">
      <div class="section__head">
        <h2 class="h2">Les tomes voisins.</h2>
        <p class="lede">${TOTAL_PAGES.toLocaleString("fr-FR")} pages et ${TOTAL_TABLES.toLocaleString("fr-FR")} tableaux au total, sur les 28 référentiels.</p>
      </div>
      <div class="shelf shelf--static">${related(b)}</div>
      <div class="section__foot">
        <a class="link-arrow" href="catalogue.html">Voir les 28 volumes ${icon("arrow")}</a>
        <a class="link-arrow" href="pack.html">Le pack complet — 79 € ${icon("arrow")}</a>
      </div>
    </div>
  </section>
</main>
${buyBar(b)}`;

  return page({
    title,
    description,
    canonical,
    active: "catalogue",
    body,
    schema,
    bodyClass: "book",
  });
}

let count = 0;
for (const b of BOOKS) {
  const html = build(b).replace(/(\d)[ \u202f]€/g, "$1\u00a0€");
  fs.writeFileSync(path.join(ROOT, `livre-${b.slug}.html`), html, "utf8");
  count++;
}
console.log(`wrote ${count} book pages`);
