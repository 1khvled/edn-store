import {
  ASSET_VER,
  BOOKS,
  FREE_BOOKS,
  SITE,
  SOLO_VALUE,
  SUPPORT_EMAIL,
  TOTAL_PAGES,
  SHORT_COLLEGE,
  catOf,
  cover,
  emailCaptureStrip,
  embeddedReaderHtml,
  eur,
  icon,
  isFree,
  isPackOnly,
  page,
  pad,
  preview,
  writePage,
  escapeHtml,
} from "./core.mjs";

const SAVING = Math.round((1 - 79 / SOLO_VALUE) * 100);
const PER_BOOK = (79 / BOOKS.length).toFixed(2).replace(".", ",");

const homeSchema = JSON.stringify({
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      name: "EDN — Référence médicale",
      url: SITE,
      logo: `${SITE}/logo.svg`,
    },
    {
      "@type": "WebSite",
      name: "EDN — Référence médicale",
      url: SITE,
      inLanguage: "fr",
    },
    {
      "@type": "Product",
      name: "Pack intégral EDN & ECOS 2026 — 28 référentiels des Collèges",
      description:
        "Les 28 référentiels des Collèges réécrits en Édition 2.0 (PDF couleur interactif iPad, ePub 3, Word) + Guide 15 stations ECOS + 100 QCM corrigés.",
      image: `${SITE}/covers/04-cardiologie.jpg`,
      offers: {
        "@type": "Offer",
        price: "79.00",
        priceCurrency: "EUR",
        availability: "https://schema.org/InStock",
        url: `${SITE}/pack`,
      },
    },
  ],
});

const FILTER_TABS = [
  ["all", "Tous", BOOKS.length],
  ["medecine", "Médecine", BOOKS.filter((b) => catOf(b) === "medecine").length],
  ["chirurgie", "Chirurgie & sens", BOOKS.filter((b) => catOf(b) === "chirurgie").length],
  ["femme", "Femme & enfant", BOOKS.filter((b) => catOf(b) === "femme").length],
  ["transversal", "Transversal", BOOKS.filter((b) => catOf(b) === "transversal").length],
  ["free", "Offerts", FREE_BOOKS.length],
];

const volumeCards = BOOKS.map((b) => {
  const cat = catOf(b);
  const priceLabel = isFree(b) ? "Offert" : isPackOnly(b) ? "Au pack" : eur(b.price);
  const base = `covers/${b.slug}`;
  return `<a class="lp-vol" href="livre-${b.slug}.html" data-cat="${cat}">
    <span class="lp-vol__cover">
      <picture class="cover-pic">
        <source type="image/webp" srcset="${base}-640.webp?v=${ASSET_VER} 640w" sizes="190px">
        <img src="${base}.jpg?v=${ASSET_VER}" alt="Couverture — ${escapeHtml(b.title)}" width="1600" height="2560" decoding="async">
      </picture>
    </span>
    <span class="lp-vol__meta">
      <span>Tome ${pad(b.n)} · ${b.pages} p.</span>
      <span class="lp-vol__price${isFree(b) ? " is-free" : ""}">${priceLabel}</span>
    </span>
    <span class="lp-vol__title">${escapeHtml(b.title)}</span>
  </a>`;
}).join("");

const freeShowcase = FREE_BOOKS.map((b) => {
  const base = `covers/${b.slug}`;
  return `<article class="lp-free-card">
    <a class="lp-free-card__cover" href="livre-${b.slug}.html" aria-label="${escapeHtml(b.title)}">
      <picture class="cover-pic">
        <source type="image/webp" srcset="${base}-640.webp?v=${ASSET_VER} 640w" sizes="140px">
        <img src="${base}.jpg?v=${ASSET_VER}" alt="Couverture — ${escapeHtml(b.title)}" width="1600" height="2560" decoding="async">
      </picture>
    </a>
    <div>
      <h3 class="lp-free-card__title">Tome ${pad(b.n)} · ${escapeHtml(b.title)}</h3>
      <p class="lp-free-card__desc">${escapeHtml(SHORT_COLLEGE[b.slug] || b.college || "")} — le volume complet (${b.pages} pages), offert sans formulaire ni carte bancaire.</p>
      <div class="lp-free-card__actions">
        <a class="btn btn--sm" href="${b.free_pdf || preview(b)}" download data-track="free_download">Télécharger (PDF) ${icon("download")}</a>
        <a class="link-arrow" href="reader.html?book=${b.slug}">Lire en ligne ${icon("arrow")}</a>
      </div>
    </div>
  </article>`;
}).join("");

const body = `
<main id="main">
  <section class="lp-hero hero">
    <div class="wrap">
      <div class="lp-hero__grid">
        <div>
          <h1 class="lp-hero__title">Les 28 référentiels EDN, <em>enfin lisibles.</em></h1>
          <p class="lp-hero__lede">Toute la médecine des Collèges réécrite en Édition 2.0 : tableaux cliniques alignés, badges <strong>Rang A / B</strong>, encadrés <strong>Pièges EDN</strong> &amp; <strong>Red Flags</strong> — prêts pour iPad, GoodNotes, ePub 3 et Word.</p>
          <div class="lp-hero__anchor">
            <s>${eur(SOLO_VALUE)} à l'unité</s>
            <strong>79 €</strong>
            <span>paiement unique · ${PER_BOOK} € / tome · −${SAVING} %</span>
          </div>
          <div class="lp-hero__actions">
            <a class="lp-btn" href="pack.html" data-paddle-product="pack" data-paddle-label="Pack intégral 28 tomes — 79 €" data-track="cta_pack">Débloquer les 28 tomes — 79 € ${icon("arrow")}</a>
            <a class="link-arrow" href="gratuit.html">2 tomes gratuits (0 €) ${icon("arrow")}</a>
          </div>
          <div class="lp-hero__reassure">
            <span>PDF couleur + ePub 3 + Word</span>
            <span>Garantie 30 jours</span>
            <span>Accès immédiat</span>
          </div>
        </div>

        <div class="hero__fan" aria-label="Collection EDN Édition 2.0">
          <a class="hero__book hero__book--left" href="livre-02-neurologie.html" aria-label="Tome 02 · Neurologie">
            <picture class="cover-pic">
              <source type="image/webp" srcset="covers/02-neurologie-640.webp?v=${ASSET_VER} 640w, covers/02-neurologie-960.webp?v=${ASSET_VER} 960w" sizes="240px">
              <img src="covers/02-neurologie.jpg?v=${ASSET_VER}" alt="Couverture Tome 02 — Neurologie" width="1600" height="2560" fetchpriority="high" decoding="async">
            </picture>
          </a>
          <a class="hero__book hero__book--center" href="livre-04-cardiologie.html" aria-label="Tome 04 · Cardiologie">
            <picture class="cover-pic">
              <source type="image/webp" srcset="covers/04-cardiologie-640.webp?v=${ASSET_VER} 640w, covers/04-cardiologie-960.webp?v=${ASSET_VER} 960w" sizes="280px">
              <img src="covers/04-cardiologie.jpg?v=${ASSET_VER}" alt="Couverture Tome 04 — Cardiologie" width="1600" height="2560" fetchpriority="high" decoding="async">
            </picture>
          </a>
          <a class="hero__book hero__book--right" href="livre-09-dermatologie.html" aria-label="Tome 09 · Dermatologie">
            <picture class="cover-pic">
              <source type="image/webp" srcset="covers/09-dermatologie-640.webp?v=${ASSET_VER} 640w, covers/09-dermatologie-960.webp?v=${ASSET_VER} 960w" sizes="240px">
              <img src="covers/09-dermatologie.jpg?v=${ASSET_VER}" alt="Couverture Tome 09 — Dermatologie" width="1600" height="2560" fetchpriority="high" decoding="async">
            </picture>
          </a>
        </div>
      </div>

      <div class="lp-proof-bar" aria-label="Chiffres clés">
        <div><strong>28 Collèges</strong><span>Programme R2C &amp; ECOS 2026</span></div>
        <div><strong>${TOTAL_PAGES.toLocaleString("fr-FR")} pages</strong><span>PDF A4, ePub 3 et Word éditable</span></div>
        <div><strong>1 400+ visuels</strong><span>Schémas, tableaux &amp; photos</span></div>
        <div><strong>Zéro abonnement</strong><span>Un seul achat, à vie</span></div>
        <div><strong>30 jours garantis</strong><span>Remboursement intégral Paddle</span></div>
      </div>
    </div>
  </section>

  <section class="lp-dark" id="avant-apres">
    <div class="wrap">
      <div class="lp-dark__head">
        <h2 class="lp-dark__title">Arrêtez de réviser sur des <em>pavés bruts.</em></h2>
        <p class="lp-dark__lede">Faites glisser le curseur entre un export brut noir &amp; blanc et la nouvelle Édition 2.0 pensée pour retenir 2× plus vite.</p>
      </div>

      <div class="lp-ba">
        <div class="lp-ba__stage" data-ba>
          <img class="ba-stage__img" src="previews/apres-v2.webp" alt="Édition 2.0 couleur : tableaux alignés, badges Rang A/B et encadrés cliniques" decoding="async">
          <img class="ba-stage__img ba-stage__before" src="previews/avant-brut.webp" alt="Ancien PDF noir et blanc sans tableaux ni repères visuels" decoding="async">
          <div class="ba-stage__divider" aria-hidden="true"><span class="ba-stage__knob">↔</span></div>
          <span class="ba-stage__tag ba-stage__tag--before">Avant · Brut</span>
          <span class="ba-stage__tag ba-stage__tag--after">Édition 2.0</span>
          <input class="ba-stage__range" type="range" min="8" max="92" value="46" data-ba-range aria-label="Comparer l'ancien PDF brut et la nouvelle Édition 2.0">
        </div>

        <div>
          <div class="lp-ba__points">
            <div class="lp-ba__item">
              <h3>Badges Rang A &amp; Rang B sur chaque notion</h3>
              <p>Identifiez en une seconde le socle obligatoire et les points discriminants sans relire des dizaines de pages indigestes.</p>
            </div>
            <div class="lp-ba__item">
              <h3>Tableaux cliniques &amp; scores lisibles au zoom 400 %</h3>
              <p>Diagnostics différentiels, conduites à tenir, posologies, ECG et algorithmes vectoriels ultra-nets sur iPad comme à l'impression A4.</p>
            </div>
            <div class="lp-ba__item">
              <h3>Objectifs R2C, Red Flags &amp; Synthèse Express</h3>
              <p>Chaque chapitre s'ouvre sur les items attendus et se clôt par 5 points clés à relire la veille d'une conférence ou des ECOS.</p>
            </div>
            <div class="lp-ba__item">
              <h3>GoodNotes, Notability, Kindle &amp; Word inclus</h3>
              <p>Zéro DRM, sommaire paginé cliquable, annotation directe au stylet et recherche instantanée Ctrl+F sur les ${TOTAL_PAGES.toLocaleString("fr-FR")} pages.</p>
            </div>
          </div>

          <div class="lp-ba__cta">
            <a class="lp-btn lp-btn--gold" href="#lecteur">Feuilleter le lecteur PDF ↓</a>
            <a class="lp-ba__link" href="pack.html" data-paddle-product="pack" data-paddle-label="Pack intégral 28 tomes — 79 €">Débloquer les 28 tomes — 79 € →</a>
          </div>
        </div>
      </div>
    </div>
  </section>

  <section class="lp-section" id="lecteur">
    <div class="wrap">
      <div class="lp-head">
        <h2 class="lp-head__title">Testez les 28 livres <em>en direct.</em></h2>
        <p class="lp-head__lede">Changez de spécialité, zoomez jusqu'à 400 %, passez en double page ou en mode nuit : ce sont exactement les pages livrées après achat.</p>
      </div>

      ${embeddedReaderHtml({ defaultSlug: "01-lca", showSwitcher: true })}
    </div>
  </section>

  <section class="lp-section lp-section--tinted" id="offre">
    <div class="wrap">
      <div class="lp-head">
        <h2 class="lp-head__title">Un seul achat pour toute votre <em>DFASM.</em></h2>
        <p class="lp-head__lede">Dès 3 tomes achetés séparément, le pack intégral à 79 € revient moins cher et inclut tous les bonus ECOS &amp; QCM.</p>
      </div>

      <div class="lp-pricing">
        <div class="lp-tier">
          <h3 class="lp-tier__name">28 Collèges papier</h3>
          <p class="lp-tier__price">~950 €</p>
          <p class="lp-tier__sub">Achat neuf en librairie</p>
          <ul class="lp-tier__list">
            <li>18 kg de livres à transporter</li>
            <li>Aucune recherche instantanée</li>
            <li>Bonus ECOS &amp; QCM vendus à part</li>
            <li>Aucun essai complet avant achat</li>
          </ul>
          <div class="lp-tier__foot">
            <span class="caption">Format rigide non modifiable</span>
          </div>
        </div>

        <div class="lp-tier">
          <h3 class="lp-tier__name">Tomes à l'unité</h3>
          <p class="lp-tier__price">${eur(SOLO_VALUE)}</p>
          <p class="lp-tier__sub">Pour les 20 volumes individuels</p>
          <ul class="lp-tier__list">
            <li>De 14,99 € à 34,99 € par spécialité</li>
            <li>Les 6 tomes exclusifs ne sont pas inclus</li>
            <li>Mises à jour vendues séparément</li>
            <li>Idéal uniquement pour 1 ou 2 matières</li>
          </ul>
          <div class="lp-tier__foot">
            <a class="lp-btn lp-btn--ghost" href="#collection">Parcourir les tomes</a>
          </div>
        </div>

        <div class="lp-tier lp-tier--featured">
          <h3 class="lp-tier__name">Pack intégral · Édition 2.0</h3>
          <p class="lp-tier__price">79 €</p>
          <p class="lp-tier__sub">Paiement unique · ${PER_BOOK} € / tome · −${SAVING} %</p>
          <ul class="lp-tier__list">
            <li>Les 28 référentiels complets (${TOTAL_PAGES.toLocaleString("fr-FR")} pages)</li>
            <li>PDF couleur iPad + ePub 3 + Word éditable</li>
            <li>Guide des 15 stations ECOS 2026 inclus</li>
            <li>100 QCM corrigés + Carnet d'erreurs inclus</li>
            <li>Mises à jour 2026 gratuites à vie</li>
          </ul>
          <div class="lp-tier__foot">
            <a class="lp-btn lp-btn--gold" href="pack.html" data-paddle-product="pack" data-paddle-label="Pack intégral 28 tomes — 79 €" data-track="cta_pack">Acheter le pack — 79 € ${icon("arrow")}</a>
            <p class="lp-tier__fine">Paiement sécurisé Paddle (CB, Apple Pay, PayPal). TVA incluse · <a href="remboursement.html">Satisfait ou remboursé 30 jours</a>.</p>
          </div>
        </div>
      </div>
    </div>
  </section>

  <section class="lp-section" id="collection">
    <div class="wrap">
      <div class="lp-head">
        <h2 class="lp-head__title">Les 28 volumes du <em>programme R2C.</em></h2>
        <p class="lp-head__lede">Filtrez par discipline et ouvrez n'importe quel volume pour feuilleter son extrait PDF.</p>
      </div>

      <div class="lp-filters" data-lp-filter-group="#lp-volume-grid" role="group" aria-label="Filtrer les spécialités">
        ${FILTER_TABS.map(
          ([id, label, count], i) =>
            `<button type="button" class="lp-filter" data-lp-filter="${id}" aria-pressed="${i === 0}">${label} (${count})</button>`
        ).join("")}
      </div>

      <div class="lp-grid" id="lp-volume-grid">${volumeCards}</div>

      <div class="section__foot">
        <a class="link-arrow" href="catalogue.html">Rechercher par item ou Collège ${icon("arrow")}</a>
        <a class="link-arrow" href="pourquoi-le-pack.html">Voir le détail tome par tome ${icon("arrow")}</a>
      </div>
    </div>
  </section>

  <section class="lp-section lp-section--tinted" id="offerts">
    <div class="wrap">
      <div class="lp-head">
        <h2 class="lp-head__title">Commencez avec 2 tomes complets <em>à 0 €.</em></h2>
        <p class="lp-head__lede">Pas de carte bancaire, pas d'inscription. Téléchargez les PDF entiers et jugez la maquette directement sur votre iPad.</p>
      </div>

      <div class="lp-free-grid">${freeShowcase}</div>

      <div class="lp-bonus-strip">
        <span><strong>Inclus aussi gratuitement :</strong> Guide des 15 stations ECOS · 100 QCM corrigés · Carnet d'erreurs</span>
        <a class="link-arrow" href="gratuit.html">Voir les 7 ressources gratuites ${icon("arrow")}</a>
      </div>

      ${emailCaptureStrip({ id: "home-updates" })}

      <aside class="lp-beta">
        <p><strong>Lecteur des tomes offerts ?</strong> Nous publions uniquement des retours réels et vérifiés. Envoyez votre avis en 2 lignes (sans filtre) pour recevoir un code <strong>−15 €</strong> sur le pack intégral.</p>
        <a class="link-arrow" href="mailto:${SUPPORT_EMAIL}?subject=Avis%20lecteur%20EDN%202.0">Envoyer mon retour ${icon("arrow")}</a>
      </aside>
    </div>
  </section>

  <section class="lp-section" id="questions">
    <div class="wrap">
      <div class="lp-head">
        <h2 class="lp-head__title">Questions <em>fréquentes.</em></h2>
      </div>

      <div class="lp-faq-grid">
        <details open>
          <summary>Que contient exactement le pack à 79 € ?</summary>
          <p>Les 28 référentiels complets en PDF couleur Édition 2.0, ePub 3 et Word éditable, plus le guide des 15 stations ECOS, la banque de 100 QCM corrigés, le carnet d'erreurs et toutes les mises à jour 2026.</p>
        </details>
        <details>
          <summary>Est-ce un abonnement ou un paiement unique ?</summary>
          <p>Paiement unique de 79 € (TVA incluse) via Paddle (CB, Apple Pay, Google Pay, PayPal). Aucun renouvellement automatique : les fichiers vous appartiennent définitivement.</p>
        </details>
        <details>
          <summary>Compatible avec GoodNotes, Notability et l'impression A4 ?</summary>
          <p>Oui. Tous les PDF sont sans DRM, paginés et munis d'un sommaire cliquable pour annotation immédiate au stylet sur iPad ou impression personnelle A4.</p>
        </details>
        <details>
          <summary>Et si la collection ne me convient pas ?</summary>
          <p>Vous êtes couvert par une garantie satisfait ou remboursé de 30 jours gérée par Paddle (<a href="remboursement.html">voir la politique</a>). Et vous pouvez tester le lecteur et 2 tomes complets gratuitement avant d'acheter.</p>
        </details>
        <details>
          <summary>Puis-je acheter une seule spécialité ?</summary>
          <p>Oui, 20 volumes sont vendus à l'unité de 14,99 € à 34,99 €. Dès 3 tomes, le pack intégral à 79 € (${PER_BOOK} € par tome) est nettement plus avantageux.</p>
        </details>
        <details>
          <summary>Comment vais-je recevoir les fichiers après paiement ?</summary>
          <p>Livraison immédiate après validation Paddle, avec un lien de téléchargement sécurisé et une facture PDF envoyée automatiquement par e-mail.</p>
        </details>
      </div>
    </div>
  </section>

  <section class="lp-closing">
    <div class="wrap">
      <h2 class="lp-closing__title">Votre externat mérite mieux que des <em>pavés bruts.</em></h2>
      <p class="lp-closing__sub">28 référentiels réécrits, ${TOTAL_PAGES.toLocaleString("fr-FR")} pages prêtes pour iPad, bonus ECOS &amp; QCM inclus — garantis 30 jours.</p>
      <div class="lp-closing__actions">
        <a class="lp-btn lp-btn--gold" href="pack.html" data-paddle-product="pack" data-paddle-label="Pack intégral 28 tomes — 79 €" data-track="cta_pack">Débloquer les 28 tomes — 79 € ${icon("arrow")}</a>
        <a class="lp-ba__link" href="gratuit.html">Télécharger d'abord les 2 tomes gratuits</a>
      </div>
    </div>
  </section>
</main>

<div class="sticky-offer" data-home-sticky aria-hidden="true">
  <div class="sticky-offer__copy">
    <strong>Pack EDN 2026 — 28 tomes · 79 €</strong>
    <span>${PER_BOOK} € / tome · PDF + ePub 3 + Word · Garanti 30 jours</span>
  </div>
  <div class="sticky-offer__actions">
    <a class="sticky-offer__free" href="gratuit.html">2 tomes offerts</a>
    <a class="btn btn--sm btn--light" href="pack.html" data-paddle-product="pack" data-paddle-label="Pack intégral 28 tomes — 79 €">Acheter — 79 €</a>
  </div>
</div>`;

writePage(
  "index.html",
  page({
    title: "EDN 2026 — Les 28 référentiels des Collèges réécrits (PDF, ePub 3, Word)",
    description:
      "Les 28 référentiels des Collèges pour les EDN & ECOS réécrits en Édition 2.0 : tableaux couleur, badges Rang A/B, Pièges EDN, lecteur PDF interactif et 2 tomes gratuits. Pack complet à 79 €.",
    canonical: "/",
    active: "home",
    body,
    extraHead: '<script src="vendor/pdfjs/pdf.min.js" defer></script>',
    schema: homeSchema,
  })
);
