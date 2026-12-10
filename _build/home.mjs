import {
  BOOKS,
  CATEGORIES,
  FREE_BOOKS,
  PACK_URL,
  SITE,
  SOLO_VALUE,
  TOTAL_CHAPTERS,
  TOTAL_FIGURES,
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
  preview,
  readerUrl,
  writePage,
  escapeHtml,
  trustRow,
} from "./core.mjs";

const homeSchema = JSON.stringify({
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      name: "EDN — Référence médicale",
      url: SITE,
      logo: `${SITE}/covers/01-lca.jpg`,
    },
    {
      "@type": "WebSite",
      name: "EDN — Référence médicale",
      url: SITE,
      inLanguage: "fr",
    },
    {
      "@type": "ItemList",
      name: "Les 28 référentiels EDN 2026",
      numberOfItems: 28,
      itemListElement: BOOKS.slice(0, 12).map((b) => ({
        "@type": "ListItem",
        position: b.n,
        name: b.title,
        url: `${SITE}/reader?book=${b.slug}`,
      })),
    },
  ],
});

const row = (b) => {
  const price = isFree(b) ? "Offert" : isPackOnly(b) ? "Au pack" : eur(b.price);
  return `<a class="index__row" href="livre-${b.slug}.html">
    <span class="index__num">${pad(b.n)}</span>
    <span class="index__title">${escapeHtml(b.title)}</span>
    <span class="index__college" title="${escapeHtml(b.college || "")}">${escapeHtml(b.college || "")}</span>
    <span class="index__pages">${b.pages.toLocaleString("fr-FR")} p.</span>
    <span class="index__price${isFree(b) ? " is-free" : ""}">${price}</span>
    <span class="index__action">Voir ${icon("arrow")}</span>
  </a>`;
};

/* trois tomes pour la section « À l'intérieur » : un transversal, un
   clinique, une spécialité lourde */
const lookBooks = ["01-lca", "04-cardiologie", "26-gynecologie"]
  .map((slug) => BOOKS.find((b) => b.slug === slug))
  .filter(Boolean);

const shelf = BOOKS.map(
  (b) => `<a class="shelf__item" href="livre-${b.slug}.html">
    <span class="shelf__cover"><picture class="cover-pic"><source type="image/webp" srcset="${cover(b).replace(/\.jpg$/, "")}-640.webp 640w, ${cover(b).replace(/\.jpg$/, "")}-960.webp 960w" sizes="(min-width: 900px) 200px, 150px"><img src="${cover(b)}" alt="Couverture — ${escapeHtml(b.title)}" width="1600" height="2560" loading="lazy" decoding="async"></picture></span>
    <span class="shelf__meta"><span class="shelf__num">${pad(b.n)}</span><span class="shelf__name">${escapeHtml(b.title)}</span></span>
  </a>`
).join("");

const freeCards = FREE_BOOKS.map(
  (b) => `<article class="free-item">
    <div class="free-item__num">${pad(b.n)}</div>
    <div>
      <div class="free-item__head">
        <h3 class="free-item__title">${escapeHtml(b.title)}</h3>
        <span class="tag tag--oxblood">Offert</span>
      </div>
      <p class="free-item__desc">Le tome entier — pas un extrait — en PDF et en Word éditable. ${b.pages.toLocaleString("fr-FR")} pages, ${chaptersOf(b, 2).length ? "chapitres et tableaux des Collèges" : "tableaux des Collèges"} : de quoi juger la mise en page avant d'acheter le reste.</p>
      <div class="free-item__meta">
        <span>${b.pages.toLocaleString("fr-FR")} pages</span>
        <span>PDF complet</span>
        <span>Word .docx</span>
        <span>0 €</span>
      </div>
    </div>
    <div class="free-item__actions">
      <a class="btn btn--sm" href="reader.html?book=${b.slug}">Lire l'extrait ${icon("arrow")}</a>
      <div class="free-item__links">
        <a href="${b.free_pdf || preview(b)}" download data-track="free_download">${b.free_pdf ? "Le tome entier en PDF" : "L'extrait en PDF"}</a>
        <a href="${b.free_download_url}" download>Télécharger le Word</a>
      </div>
    </div>
  </article>`
).join("");

const body = `
<main id="main">
  <section class="hero">
    <div class="wrap">
      <div class="hero__grid">
        <div class="hero__copy">
          <p class="eyebrow"><span class="eyebrow__num">01</span> Édition 2026 · R2C & ECOS</p>
          <h1 class="display hero__title">Les référentiels des Collèges, composés comme <em>un livre.</em></h1>
          <p class="lede hero__lede">Vingt-huit volumes, ${TOTAL_PAGES.toLocaleString("fr-FR")} pages, ${TOTAL_TABLES.toLocaleString("fr-FR")} tableaux. Le programme des EDN et des ECOS, mis en page pour être lu — pas seulement téléchargé.</p>
          <div class="hero__actions">
            <a class="btn" href="${PACK_URL}" target="_blank" rel="noopener noreferrer" data-track="cta_pack">Acheter le pack — 79 € ${icon("arrow")}</a>
            <a class="link-arrow" href="catalogue.html">Parcourir la collection ${icon("arrow")}</a>
            <a class="link-arrow" href="reader.html?book=01-lca">Lire un extrait ${icon("arrow")}</a>
          </div>
          ${trustRow()}
        </div>
        <figure class="hero__plate">
          <div class="hero__stack">
            <picture class="cover cover--back"><source type="image/webp" srcset="covers/04-cardiologie-640.webp 640w, covers/04-cardiologie-960.webp 960w" sizes="(min-width: 900px) 30vw, 46vw"><img src="covers/04-cardiologie.jpg" alt="Tome 04 — Cardiologie" width="1600" height="2560" decoding="async" fetchpriority="low"></picture>
            <picture class="cover cover--front"><source type="image/webp" srcset="covers/01-lca-640.webp 640w, covers/01-lca-960.webp 960w" sizes="(min-width: 900px) 34vw, 52vw"><img src="covers/01-lca.jpg" alt="Tome 01 — LCA" width="1600" height="2560" decoding="async" fetchpriority="high"></picture>
          </div>
          <figcaption class="hero__caption">
            <span><b>Tome 01</b> LCA</span>
            <span><b>Tome 04</b> Cardiologie</span>
            <span class="hero__caption-note">Édition 2026</span>
          </figcaption>
        </figure>
      </div>

      <div class="hero__stats">
        <div class="hero__stat"><b>28</b><span>volumes</span></div>
        <div class="hero__stat"><b>${TOTAL_PAGES.toLocaleString("fr-FR")}</b><span>pages composées</span></div>
        <div class="hero__stat"><b>${TOTAL_TABLES.toLocaleString("fr-FR")}</b><span>tableaux</span></div>
        <div class="hero__stat"><b>${TOTAL_CHAPTERS}</b><span>chapitres</span></div>
      </div>
    </div>
  </section>

  <section class="section section--flush" id="lecteur">
    <div class="wrap">
      <div class="section__head">
        <p class="eyebrow"><span class="eyebrow__num">02</span> Le lecteur</p>
        <h2 class="h2">Ouvrez un volume, sans quitter la page.</h2>
        <p class="lede">Le lecteur rend le PDF page par page, à l'écran. Feuilletez l'extrait ci-dessous : c'est le même moteur que dans la collection complète.</p>
      </div>

      <div class="demo" data-demo data-src="previews/preview-01-lca.pdf">
        <div class="demo__bar">
          <div class="demo__title"><b>Tome 01 — LCA</b><span>Extrait · 8 pages</span></div>
          <div class="demo__controls">
            <button class="demo__btn" type="button" data-demo-prev aria-label="Page précédente">${icon("chevronLeft")}</button>
            <span class="demo__count" data-demo-count aria-live="polite">2–3 / 8</span>
            <button class="demo__btn" type="button" data-demo-next aria-label="Page suivante">${icon("chevronRight")}</button>
            <a class="btn btn--sm demo__open" href="reader.html?book=01-lca">Ouvrir <span>le lecteur</span> ${icon("arrow")}</a>
          </div>
        </div>
        <div class="demo__stage">
          <div class="demo__spread" data-demo-spread>
            <canvas data-demo-canvas aria-label="Aperçu du tome 01, page de gauche"></canvas>
            <canvas data-demo-canvas aria-label="Aperçu du tome 01, page de droite"></canvas>
          </div>
          <img class="demo__fallback" data-demo-fallback src="previews/preview-01-lca-spread.webp" alt="" aria-hidden="true" width="1550" height="1095" decoding="async">
          <div class="demo__status" data-demo-status>Chargement de l'extrait</div>
        </div>
      </div>

      <div class="notes">
        <div class="notes__item"><span class="notes__num">I.</span><p>Navigation au clavier, sommaire, vignettes et recherche plein texte dans le lecteur complet.</p></div>
        <div class="notes__item"><span class="notes__num">II.</span><p>Trois modes de lecture : page simple, double page, défilement continu. Zoom jusqu'à 300 %.</p></div>
        <div class="notes__item"><span class="notes__num">III.</span><p>La page reprend la maquette du livre imprimé : marges, folios, titres courants, tableaux.</p></div>
      </div>
    </div>
  </section>

  <section class="section" id="collection">
    <div class="wrap">
      <div class="section__head">
        <p class="eyebrow"><span class="eyebrow__num">03</span> La collection</p>
        <h2 class="h2">Vingt-huit volumes, une seule maquette.</h2>
        <p class="lede">De la LCA à la génétique. Chaque tome reprend les chapitres de la spécialité, dans l'ordre du programme R2C.</p>
      </div>

      <div class="home-collection__meta">
        <p class="home-collection__count"><b>${BOOKS.length}</b> <span>tomes</span></p>
        <a class="link-arrow" href="pourquoi-le-pack.html">Pourquoi le pack plutôt que les tomes à l’unité ? ${icon("arrow")}</a>
      </div>

      <div class="shelf" data-shelf>${shelf}</div>

      <div class="section__foot">
        <a class="link-arrow" href="catalogue.html">Voir les 28 volumes ${icon("arrow")}</a>
        <div class="shelf__nav">
          <button class="shelf__arrow" type="button" data-shelf-prev aria-label="Volumes précédents">${icon("chevronLeft")}</button>
          <button class="shelf__arrow" type="button" data-shelf-next aria-label="Volumes suivants">${icon("chevronRight")}</button>
        </div>
      </div>
    </div>
  </section>


  <section class="section lookhome" id="interieur">
    <div class="wrap">
      <div class="section__head">
        <p class="eyebrow"><span class="eyebrow__num">04</span> À l’intérieur</p>
        <h2 class="h2">À l’intérieur d’un tome, page par page.</h2>
        <p class="lede">Les premières pages, telles qu’elles sont composées : présentation du référentiel, table des matières, début du cours.</p>
      </div>

      <div class="lookhome__tabs" role="tablist" aria-label="Choisir un tome à feuilleter">
        ${lookBooks
          .map(
            (b, i) => `<button class="lookhome__tab${i === 0 ? " is-active" : ""}" type="button" role="tab"
              aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}"
              data-lookbook="${b.slug}">
              <span class="lookhome__tab-n">${pad(b.n)}</span>
              <span class="lookhome__tab-t">${escapeHtml(b.title)}</span>
            </button>`
          )
          .join("")}
      </div>

      <div class="lookhome__hintrow">
        <p class="lookhome__hint">${icon("expand")} Cliquez une page pour l’ouvrir en grand dans le lecteur.</p>
        <a class="link-arrow" href="catalogue.html">Voir tout le catalogue ${icon("arrow")}</a>
      </div>

      <div class="lookhome__stage" data-lookstage>
        ${[1, 2, 3]
          .map(
            (n) => `<a class="lookhome__page" href="${readerUrl(lookBooks[0])}&p=${n}" data-lookpage="${n}" data-track="extract_open" data-book="${lookBooks[0].slug}">
              <img src="previews/pages/${lookBooks[0].slug}-${n}.webp" alt="Page ${n} du ${escapeHtml(lookBooks[0].title)}" width="560" height="792" loading="lazy" decoding="async">
              <span class="lookhome__num">p. ${n}</span>
            </a>`
          )
          .join("")}
      </div>

      <div class="section__foot">
        <a class="btn btn--sm" href="${readerUrl(lookBooks[0])}" data-track="extract_open" data-lookcta>Lire les 8 pages ${icon("arrow")}</a>
        <a class="link-arrow" href="catalogue.html">Les ${BOOKS.length} tomes au catalogue ${icon("arrow")}</a>
      </div>
    </div>
  </section>

  <section class="section" id="index">
    <div class="wrap">
      <div class="section__head">
        <p class="eyebrow"><span class="eyebrow__num">05</span> L'index général</p>
        <h2 class="h2">Tout le programme, en une table.</h2>
        <p class="lede">Le prix de chaque volume, son nombre de pages et son Collège de référence. Cliquez pour ouvrir l'extrait.</p>
      </div>

      <div class="index">
        <div class="index__head" aria-hidden="true">
          <span>N°</span><span>Volume</span><span>Collège</span><span>Pages</span><span>Prix</span><span></span>
        </div>
        ${BOOKS.map(row).join("")}
      </div>

      <div class="section__foot">
        <p class="caption">Les volumes 01 et 02 sont offerts en Word. Six tomes ne sont pas vendus séparément : ils sont réunis dans le pack.</p>
        <a class="link-arrow" href="pack.html">Le pack des 28 — 79 € ${icon("arrow")}</a>
      </div>
    </div>
  </section>

  <section class="section" id="methode">
    <div class="wrap">
      <div class="section__head">
        <p class="eyebrow"><span class="eyebrow__num">06</span> La fabrique</p>
        <h2 class="h2">Ce qui distingue cette édition.</h2>
        <p class="lede">Pas un assemblage de fichiers. Un travail de composition, mesuré volume par volume.</p>
      </div>

      <div class="method">
        <article class="method__item">
          <span class="method__num">01</span>
          <h3 class="h3">Une maquette, pas un export.</h3>
          <p>Une grille unique pour les 28 spécialités : marges constantes, hiérarchie de titres, folios, têtes de chapitre. Le PDF et l'ePub sortent du même texte.</p>
        </article>
        <article class="method__item">
          <span class="method__num">02</span>
          <h3 class="h3">${TOTAL_TABLES.toLocaleString("fr-FR")} tableaux remis sur grille.</h3>
          <p>Les tableaux de synthèse sont le cœur du programme. Colonnes alignées, en-têtes répétés, cellules qui ne débordent pas de la page.</p>
        </article>
        <article class="method__item">
          <span class="method__num">03</span>
          <h3 class="h3">Trois formats, un seul texte.</h3>
          <p>Word pour annoter, PDF pour imprimer, ePub pour lire sur téléphone. ${TOTAL_FIGURES.toLocaleString("fr-FR")} illustrations et schémas légendés.</p>
        </article>
      </div>
    </div>
  </section>

  <section class="quote">
    <div class="wrap">
      <div class="quote__inner">
        <blockquote>« Un référentiel ne s'apprend pas dans un fichier <em>mal composé.</em> »</blockquote>
        <div class="quote__meta">
          Note d'édition<br>
          EDN — Référence médicale, 2026
          <br><a href="pack.html#formats">Lire la note sur les formats</a>
        </div>
      </div>
    </div>
  </section>

  <section class="offer" id="offre">
    <div class="wrap">
      <div class="offer__grid">
          <div>
            <p class="eyebrow eyebrow--light"><span class="eyebrow__num">06</span> L'offre</p>
            <h2 class="display display--md offer__title">Les 28 volumes. <em>79 €.</em></h2>
            <p class="lede offer__lede">Le pack réunit l'intégralité de la collection — les 20 tomes vendus à l'unité, les 2 tomes offerts et les 6 tomes qui ne sont pas proposés séparément.</p>
            <ul class="offer__list">
              <li><span>Les 28 volumes, PDF et Word</span><b>Inclus</b></li>
              <li><span>Les 28 ePub pour téléphone et liseuse</span><b>Inclus</b></li>
              <li><span>La banque de QCM corrigés</span><b>Inclus</b></li>
              <li><span>Le guide des 15 stations ECOS</span><b>Inclus</b></li>
              <li><span>Les mises à jour de l'édition 2026</span><b>Inclus</b></li>
              <li><span>Prix des 20 tomes à l'unité</span><b>${eur(SOLO_VALUE)}</b></li>
            </ul>
          </div>
          <aside class="offer__card">
            <p class="offer__price">79 <small>€</small></p>
            <p class="offer__note">Paiement unique · accès immédiat · TVA incluse</p>
            <div class="offer__actions">
              <a class="btn btn--light" href="${PACK_URL}" target="_blank" rel="noopener noreferrer">Acheter le pack ${icon("arrow")}</a>
              <a class="link-arrow" href="pack.html">Voir le détail du pack ${icon("arrow")}</a>
            </div>
            <p class="offer__fine">Fichiers livrés par Gumroad. Remboursement sous 30 jours si le contenu ne correspond pas à la description.</p>
          </aside>
        </div>
      </div>
  </section>

  <section class="section" id="offerts">
    <div class="wrap">
      <div class="section__head">
        <p class="eyebrow"><span class="eyebrow__num">07</span> Extraits offerts</p>
        <h2 class="h2">Deux volumes complets, offerts.</h2>
        <p class="lede">Pas un chapitre arraché : le tome entier, en Word, pour lire la maquette et le niveau de détail avant de décider.</p>
      </div>

      <div class="free-list">${freeCards}</div>

      <div class="section__foot">
        <p class="caption">Les tomes 01 et 02 sont offerts en entier, en PDF et en Word éditable : le volume complet, pas un extrait.</p>
        <a class="link-arrow" href="gratuit.html">Toutes les ressources offertes ${icon("arrow")}</a>
      </div>
    </div>
  </section>

  <section class="section" id="questions">
    <div class="wrap wrap--narrow">
      <div class="section__head">
        <p class="eyebrow"><span class="eyebrow__num">08</span> Questions</p>
        <h2 class="h2">Avant d'acheter.</h2>
      </div>

      <div class="faq">
        <details>
          <summary>Que contient exactement le pack à 79 € ?</summary>
          <p>Les 28 volumes de la collection, chacun en PDF, Word éditable et ePub. S'y ajoutent la banque de QCM corrigés, le guide des 15 stations ECOS et les mises à jour de l'édition 2026. Les fichiers sont livrés par Gumroad, immédiatement après le paiement.</p>
        </details>
        <details>
          <summary>Les volumes sont-ils vendus séparément ?</summary>
          <p>Vingt tomes sont proposés à l'unité, de ${eur(14.99)} à ${eur(34.99)}. Six tomes — santé publique, oncologie, MPR, psychiatrie, pédiatrie et génétique — ne sont pas vendus séparément : ils sont réunis dans le pack.</p>
        </details>
        <details>
          <summary>Puis-je imprimer les PDF ?</summary>
          <p>Oui. Les fichiers sont composés au format livre, sans verrouillage. L'impression reste destinée à un usage personnel ; la revente ou la diffusion des fichiers n'est pas autorisée.</p>
        </details>
        <details>
          <summary>Les fichiers sont-ils à jour au regard de la réforme R2C ?</summary>
          <p>La collection suit le programme R2C 2026 et les référentiels des Collèges. Les mises à jour éditoriales de l'année sont incluses dans le pack, sans supplément.</p>
        </details>
        <details>
          <summary>Sur quels appareils puis-je lire les fichiers ?</summary>
          <p>Le PDF s'ouvre partout, y compris dans le lecteur de ce site. Le Word se modifie sur ordinateur. L'ePub est prévu pour les téléphones, tablettes et liseuses. Aucune application propriétaire n'est nécessaire.</p>
        </details>
        <details>
          <summary>Et si le contenu ne me convient pas ?</summary>
          <p>Gumroad applique une garantie de remboursement de 30 jours. Écrivez depuis la page de commande : le remboursement est traité sans justification à fournir.</p>
        </details>
      </div>
    </div>
  </section>
</main>`;

writePage(
  "index.html",
  page({
    title: "EDN — Référence médicale · Les 28 référentiels des Collèges, édition 2026",
    description: `Les 28 référentiels des Collèges pour les EDN et les ECOS. ${TOTAL_PAGES.toLocaleString("fr-FR")} pages, ${TOTAL_TABLES.toLocaleString("fr-FR")} tableaux, un lecteur PDF intégré. Pack complet à 79 €.`,
    canonical: "/",
    active: "home",
    body,
    extraHead: '<script src="vendor/pdfjs/pdf.min.js"></script>',
    schema: homeSchema,
  })
);
