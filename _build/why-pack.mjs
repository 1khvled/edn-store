import fs from "node:fs";
import path from "node:path";
import {
  BOOKS,
  PACK_URL,
  ROOT,
  SITE,
  SOLO_VALUE,
  SOLO_BOOKS,
  PACK_ONLY,
  FREE_BOOKS,
  TOTAL_CHAPTERS,
  TOTAL_FIGURES,
  TOTAL_PAGES,
  TOTAL_TABLES,
  SHORT_COLLEGE,
  cover,
  escapeHtml,
  eur,
  icon,
  isFree,
  isPackOnly,
  pad,
  page,
  writePage,
} from "./core.mjs";

/* La page de comparaison : celle que la boutique n'avait pas.
   Elle ne vend pas un argument, elle pose une soustraction — et l'inventaire
   vient de books_data.json, pas d'une liste écrite à la main. */

const SAVING = Math.round((1 - 79 / SOLO_VALUE) * 100);

/* Provenance des prix : la date du dernier relevé sur la boutique.
   Si le relevé manque, on n'invente pas de date — on n'affiche rien. */
let priceNote = "";
try {
  const audit = JSON.parse(
    fs.readFileSync(path.join(ROOT, "_audit", "gumroad.json"), "utf8")
  );
  const d = new Date(audit.checkedAt);
  const date = d.toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });
  priceNote = audit.priceMismatch
    ? `Prix affichés ici : ceux de l'édition 2026. Relevé boutique du ${date} — l'écart éventuel est suivi et publié sur /bilan.`
    : `Prix vérifiés sur la boutique Gumroad le ${date}.`;
} catch (err) {
  priceNote = "";
}
const SOLO_PRICES = SOLO_BOOKS.map((b) => b.price).sort((a, b) => a - b);
const PRICE_MIN = eur(SOLO_PRICES[0]);
const PRICE_MAX = eur(SOLO_PRICES[SOLO_PRICES.length - 1]);
const PER_TOME = (79 / BOOKS.length).toFixed(2).replace(".", ",");
const UNIT_EQUIV = (SOLO_VALUE / 79).toFixed(1).replace(".", ",");
/* Prix moyen au tome : à l’unité, SOLO_VALUE divisé par les tomes vendus séparément ; avec le pack, 79 € divisé par tous les tomes. */
const SOLO_AVG = eur(SOLO_VALUE / SOLO_BOOKS.length);
const PACK_PER_TOME = eur(79 / BOOKS.length);
const PACK_BAR_PCT = ((79 / BOOKS.length) / (SOLO_VALUE / SOLO_BOOKS.length) * 100).toFixed(1);

const rowPrice = (b) =>
  isFree(b) ? '<span class="cmp-free">offert</span>'
  : isPackOnly(b) ? '<span class="cmp-packonly">au pack</span>'
  : eur(b.price);

const rows = BOOKS.map(
  (b) => `<tr>
    <td class="cmp-n">${pad(b.n)}</td>
    <td class="cmp-t"><a href="livre-${b.slug}.html">${escapeHtml(b.title)}</a></td>
    <td class="cmp-c">${escapeHtml(SHORT_COLLEGE[b.slug] || "")}</td>
    <td class="cmp-p">${b.pages.toLocaleString("fr-FR")}</td>
    <td class="cmp-v">${rowPrice(b)}</td>
  </tr>`
).join("");

const faq = [
  [
    "Pourquoi 79 € et pas moins ?",
    `Parce que c'est le prix de onze tomes vendus séparément, pour vingt-huit. Le contenu n'est pas une sélection : ${BOOKS.length} référentiels, ${TOTAL_PAGES.toLocaleString("fr-FR")} pages, ${TOTAL_TABLES.toLocaleString("fr-FR")} tableaux. Le prix bas vient du volume et de la vente directe, pas d'un contenu réduit.`,
  ],
  [
    "Puis-je acheter un seul tome ?",
    `Oui — ${SOLO_BOOKS.length} tomes sont vendus à l'unité, de ${PRICE_MIN} à ${PRICE_MAX} selon le volume. Les ${PACK_ONLY.length} autres n'existent que dans le pack, et les tomes ${FREE_BOOKS.map((b) => pad(b.n)).join(" et ")} sont offerts.`,
  ],
  [
    "Les fichiers restent-ils à moi ?",
    "Oui. Un paiement unique via Paddle, pas d'abonnement ni de renouvellement. Vous recevez PDF, ePub 3 et Word éditable immédiatement après la commande.",
  ],
  [
    "Et si le contenu ne me convient pas ?",
    "Remboursement sous 30 jours via Paddle si le contenu ne correspond pas à la description. Les deux tomes gratuits et les extraits en ligne vous permettent déjà de juger la qualité avant d'acheter.",
  ],
  [
    "Le pack est-il mis à jour ?",
    "L'édition 2026 est la version vendue. Les corrections de composition sont apportées aux fichiers sans surcoût ; un nouveau millésime ferait l'objet d'une nouvelle édition.",
  ],
];

const faqHtml = faq
  .map(
    ([q, a]) => `<details class="faq__item">
      <summary>${escapeHtml(q)}</summary>
      <div class="faq__a"><p>${escapeHtml(a)}</p></div>
    </details>`
  )
  .join("");

const schema = JSON.stringify({
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Product",
      name: "Le pack des 28 référentiels EDN — édition 2026",
      description: `Les ${BOOKS.length} référentiels des Collèges pour les EDN et les ECOS : ${TOTAL_PAGES.toLocaleString("fr-FR")} pages, ${TOTAL_TABLES.toLocaleString("fr-FR")} tableaux, en Word, PDF et ePub.`,
      image: `${SITE}/${cover(BOOKS[0])}`,
      brand: { "@type": "Brand", name: "EDN — Référence médicale" },
      category: "Révision médicale",
      offers: {
        "@type": "Offer",
        price: "79.00",
        priceCurrency: "EUR",
        availability: "https://schema.org/InStock",
        url: PACK_URL,
        hasMerchantReturnPolicy: {
          "@type": "MerchantReturnPolicy",
          applicableCountry: "FR",
          returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow",
          merchantReturnDays: 30,
        },
      },
      isRelatedTo: BOOKS.slice(0, 4).map((b) => ({
        "@type": "Book",
        name: b.title,
        url: `${SITE}/livre-${b.slug}`,
      })),
    },
    {
      "@type": "FAQPage",
      mainEntity: faq.map(([q, a]) => ({
        "@type": "Question",
        name: q,
        acceptedAnswer: { "@type": "Answer", text: a },
      })),
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Accueil", item: SITE },
        { "@type": "ListItem", position: 2, name: "Le pack", item: `${SITE}/pack` },
        { "@type": "ListItem", position: 3, name: "Pourquoi le pack", item: `${SITE}/pourquoi-le-pack` },
      ],
    },
  ],
});

const body = `
<main id="main">
  <section class="page-hero">
    <div class="wrap">
      <nav class="crumbs" aria-label="Fil d'Ariane">
        <a href="index.html">Accueil</a><span aria-hidden="true">/</span>
        <a href="pack.html">Le pack</a><span aria-hidden="true">/</span>
        <span aria-current="page">Pourquoi le pack</span>
      </nav>
      <p class="eyebrow"><span class="eyebrow__num">Le calcul</span> 28 tomes, un seul achat</p>
      <h1 class="display display--md cmp-title">Pourquoi 79 € pour 28 tomes.</h1>
      <p class="lede page-hero__lede">Parce que les mêmes tomes, achetés un par un, coûtent ${eur(SOLO_VALUE)}. Ce n'est pas une remise commerciale : c'est le prix du volume, vendu directement.</p>
    </div>
  </section>

  <section class="section section--flush">
    <div class="wrap">
      <div class="cmp-duo">
        <article class="cmp-panel">
          <p class="cmp-panel__label">À l'unité</p>
          <p class="cmp-panel__price">${eur(SOLO_VALUE)}</p>
          <ul class="cmp-panel__list">
            <li>${SOLO_BOOKS.length} tomes vendus séparément</li>
            <li>de ${PRICE_MIN} à ${PRICE_MAX} le volume</li>
            <li>les ${PACK_ONLY.length} autres tomes restent inaccessibles</li>
            <li>les bonus ne sont pas inclus</li>
          </ul>
        </article>
        <article class="cmp-panel cmp-panel--win">
          <p class="cmp-panel__label">Le pack</p>
          <p class="cmp-panel__price">79 €</p>
          <ul class="cmp-panel__list">
            <li>les ${BOOKS.length} référentiels, dont les ${PACK_ONLY.length} non vendus à l'unité</li>
            <li>les tomes ${FREE_BOOKS.map((b) => pad(b.n)).join(" et ")} offerts, en plus</li>
            <li>Word, PDF et ePub, téléchargement immédiat</li>
            <li>soit ${PER_TOME} € le tome — ${UNIT_EQUIV} fois moins cher</li>
          </ul>
          <a class="btn cmp-panel__cta" href="pack.html" data-paddle-product="pack" data-paddle-label="Pack intégral 28 tomes — 79 €" data-track="cta_pack">Acheter le pack — 79 € ${icon("arrow")}</a>
        </article>
      </div>

      <p class="cmp-saving"><b>${SAVING} % d'économie</b> — ${eur(SOLO_VALUE - 79)} gardés, pour ${TOTAL_PAGES.toLocaleString("fr-FR")} pages et ${TOTAL_TABLES.toLocaleString("fr-FR")} tableaux.</p>
      ${priceNote ? `<p class="cmp-provenance">${escapeHtml(priceNote)}</p>` : ""}
    </div>
  </section>

  <section class="section">
    <div class="wrap">
      <div class="section__head">
        <p class="eyebrow"><span class="eyebrow__num">Inventaire</span> Ce que contient le pack</p>
        <h2 class="h2">Les ${BOOKS.length} tomes, page par page.</h2>
        <p class="lede">Le nombre de pages composées et le prix à l'unité de chaque volume, tels qu'ils sont vendus séparément.</p>
      </div>

      <div class="cmp-table-wrap">
        <table class="cmp-table">
          <thead>
            <tr><th>N°</th><th>Tome</th><th>Collège</th><th class="cmp-num">Pages</th><th class="cmp-num">À l'unité</th></tr>
          </thead>
          <tbody>${rows}</tbody>
          <tfoot>
            <tr>
              <td></td>
              <td>${BOOKS.length} tomes</td>
              <td>${TOTAL_CHAPTERS} chapitres</td>
              <td class="cmp-num">${TOTAL_PAGES.toLocaleString("fr-FR")}</td>
              <td class="cmp-num">${eur(SOLO_VALUE)}</td>
            </tr>
          </tfoot>
        </table>
      </div>
      <p class="cmp-total">
        <b>${SOLO_BOOKS.length} tomes vendus à l’unité = ${eur(SOLO_VALUE)}</b><span class="cmp-total__sep" aria-hidden="true"> · </span>${PACK_ONLY.length} tomes au pack<span class="cmp-total__sep" aria-hidden="true"> · </span>${FREE_BOOKS.length} offerts
        <span class="cmp-total__sum">(${SOLO_BOOKS.length} + ${PACK_ONLY.length} + ${FREE_BOOKS.length} = ${BOOKS.length} tomes)</span>
      </p>

      <div class="cmp-pertome" role="radiogroup" aria-label="Ce que vous payez au tome">
        <p class="cmp-pertome__title">Ce que vous payez au tome</p>
        <input class="cmp-pertome__input" type="radio" name="cmp-pertome" id="cmp-pertome-solo" checked>
        <input class="cmp-pertome__input" type="radio" name="cmp-pertome" id="cmp-pertome-pack">
        <div class="cmp-pertome__selector">
          <label for="cmp-pertome-solo">À l’unité — ${SOLO_AVG} / tome</label>
          <label for="cmp-pertome-pack">Avec le pack — ${PACK_PER_TOME} / tome</label>
        </div>
        <p class="cmp-pertome__detail cmp-pertome__detail--solo"><b>${SOLO_AVG}</b> par tome vendu à l’unité : ${eur(SOLO_VALUE)} ÷ ${SOLO_BOOKS.length} tomes, le prix moyen du tableau ci-dessus.</p>
        <p class="cmp-pertome__detail cmp-pertome__detail--pack"><b>${PACK_PER_TOME}</b> par tome avec le pack : 79 € ÷ ${BOOKS.length} tomes, les ${PACK_ONLY.length} tomes au pack et les ${FREE_BOOKS.length} offerts inclus.</p>
        <div class="cmp-pertome__track" aria-hidden="true">
          <span class="cmp-pertome__bar cmp-pertome__bar--solo"></span>
          <span class="cmp-pertome__bar cmp-pertome__bar--pack" style="width:${PACK_BAR_PCT}%"></span>
        </div>
      </div>

      <p class="cmp-note">Prix à l'unité constatés sur la boutique. Les tomes marqués « offert » ou « au pack » ne sont pas vendus séparément.</p>
    </div>
  </section>

  <section class="section">
    <div class="wrap">
      <div class="section__head">
        <p class="eyebrow"><span class="eyebrow__num">Bonus</span> Ce qui vient avec</p>
        <h2 class="h2">Trois outils, pas trois argumentaires.</h2>
      </div>
      <ul class="cmp-bonus">
        <li><b>La banque de 100 QCM corrigés</b> — 50 pages, correction argumentée, distracteurs expliqués.</li>
        <li><b>Le carnet d'erreurs du Major</b> — 12 pages pour tenir le carnet qui fait la différence au 3e tour.</li>
        <li><b>Le guide des 15 stations ECOS</b> — 17 pages : déroulé, points éliminatoires, grille.</li>
      </ul>
      <div class="section__foot">
        <a class="link-arrow" href="gratuit.html">Voir les ressources offertes ${icon("arrow")}</a>
        <a class="link-arrow" href="catalogue.html">Comparer les tomes un par un ${icon("arrow")}</a>
      </div>
    </div>
  </section>

  <section class="section">
    <div class="wrap">
      <h2 class="h3 faq__title">Questions fréquentes</h2>
      <div class="faq">${faqHtml}</div>
      <div class="cmp-final">
        <p><b>${BOOKS.length} tomes, ${TOTAL_PAGES.toLocaleString("fr-FR")} pages, 79 €.</b> Un paiement, trois formats, trente jours pour changer d'avis.</p>
        <div class="cmp-final__action">
          <p class="cmp-guarantee">Garantie 30 jours : remboursement par Gumroad si le contenu ne correspond pas à la description.</p>
          <a class="btn" href="${PACK_URL}" target="_blank" rel="noopener noreferrer" data-track="cta_pack">Acheter le pack ${icon("arrow")}</a>
        </div>
      </div>
    </div>
  </section>
</main>`;

writePage(
  "pourquoi-le-pack.html",
  page({
    title: "Pourquoi le pack : 489,80 € à l'unité contre 79 € | EDN",
    description: `Les ${BOOKS.length} référentiels des Collèges coûtent ${eur(SOLO_VALUE)} achetés à l'unité. Le pack les réunit pour 79 €, soit ${SAVING} % d'économie : inventaire complet, page par page.`,
    canonical: "/pourquoi-le-pack",
    active: "catalogue",
    body,
    schema,
    bodyClass: "compare",
  })
);
