import {
  BOOKS,
  FREE_BOOKS,
  PACK_URL,
  SITE,
  SOLO_VALUE,
  TOTAL_CHAPTERS,
  TOTAL_FIGURES,
  TOTAL_PAGES,
  TOTAL_TABLES,
  chaptersOf,
  cover,
  embeddedReaderHtml,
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

const SAVING = Math.round((1 - 79 / SOLO_VALUE) * 100);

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
      "@type": "Product",
      name: "Pack intégral EDN & ECOS 2026 — 28 référentiels des Collèges",
      description: "Les 28 référentiels des Collèges réécrits en Édition 2.0 (PDF couleur interactif iPad, ePub 3, Word) + Guide 15 stations ECOS + 100 QCM corrigés.",
      image: `${SITE}/covers/01-lca.jpg`,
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

const row = (b) => {
  const price = isFree(b) ? "Offert" : isPackOnly(b) ? "Au pack" : eur(b.price);
  return `<a class="index__row" href="livre-${b.slug}.html">
    <span class="index__num">${pad(b.n)}</span>
    <span class="index__title">${escapeHtml(b.title)}</span>
    <span class="index__college" title="${escapeHtml(b.college || "")}">${escapeHtml(b.college || "")}</span>
    <span class="index__pages">${b.pages.toLocaleString("fr-FR")} p.</span>
    <span class="index__price${isFree(b) ? " is-free" : ""}">${price}</span>
    <span class="index__action">Feuilleter ${icon("arrow")}</span>
  </a>`;
};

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
        <span class="tag tag--oxblood">Offert · 0 €</span>
      </div>
      <p class="free-item__desc">Le tome entier — pas un aperçu — téléchargeable sans inscription. Jugez la nouvelle mise en page couleur, les badges Rang A/B et les vrais tableaux avant d'acheter le pack.</p>
      <div class="free-item__meta">
        <span>PDF complet</span>
        <span>Word .docx</span>
        <span>Sans carte bancaire</span>
      </div>
    </div>
    <div class="free-item__actions">
      <a class="btn btn--sm" href="${b.free_pdf || preview(b)}" download data-track="free_download">Télécharger le PDF ${icon("download")}</a>
      <div class="free-item__links">
        <a href="reader.html?book=${b.slug}">Ouvrir dans le lecteur</a>
        <a href="${b.free_download_url}" download>Version Word (.docx)</a>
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
          <div class="hero__chips">
            <span class="hero__chip hero__chip--accent">Édition 2.0 · R2C &amp; ECOS 2026</span>
            <span class="hero__chip">28 Collèges</span>
            <span class="hero__chip">2,82 € / tome</span>
          </div>
          <h1 class="display hero__title">Les 28 référentiels EDN, <em>enfin lisibles.</em></h1>
          <p class="lede hero__lede">Arrêtez de perdre des heures sur des pavés bruts. Toute la médecine des Collèges réécrite avec de vrais tableaux cliniques, badges <strong>Rang A / Rang B</strong>, encadrés <strong>Pièges EDN</strong> &amp; <strong>Red Flags</strong> — en PDF couleur iPad, ePub 3 et Word.</p>
          <div class="hero__actions">
            <a class="btn" href="pack.html" data-paddle-product="pack" data-paddle-label="Pack intégral 28 tomes — 79 €" data-track="cta_pack">Débloquer les 28 tomes — 79 € ${icon("arrow")}</a>
            <a class="link-arrow" href="#lecteur">Tester le lecteur PDF ici ${icon("arrow")}</a>
            <a class="link-arrow" href="gratuit.html">2 tomes gratuits (0 €) ${icon("arrow")}</a>
          </div>
          ${trustRow()}
        </div>

        <figure class="hero__plate">
          <div class="hero__fan" aria-label="Aperçu de la collection EDN Édition 2.0">
            <a class="hero__book hero__book--left" href="livre-02-neurologie.html" aria-label="Tome 02 · Neurologie">
              <picture class="cover-pic">
                <source type="image/webp" srcset="covers/02-neurologie-640.webp 640w, covers/02-neurologie-960.webp 960w" sizes="240px">
                <img src="covers/02-neurologie.jpg" alt="Couverture Tome 02 — Neurologie" width="1600" height="2560" fetchpriority="high" decoding="async">
              </picture>
            </a>
            <a class="hero__book hero__book--center" href="livre-04-cardiologie.html" aria-label="Tome 04 · Cardiologie">
              <picture class="cover-pic">
                <source type="image/webp" srcset="covers/04-cardiologie-640.webp 640w, covers/04-cardiologie-960.webp 960w" sizes="280px">
                <img src="covers/04-cardiologie.jpg" alt="Couverture Tome 04 — Cardiologie" width="1600" height="2560" fetchpriority="high" decoding="async">
              </picture>
            </a>
            <a class="hero__book hero__book--right" href="livre-09-dermatologie.html" aria-label="Tome 09 · Dermatologie">
              <picture class="cover-pic">
                <source type="image/webp" srcset="covers/09-dermatologie-640.webp 640w, covers/09-dermatologie-960.webp 960w" sizes="240px">
                <img src="covers/09-dermatologie.jpg" alt="Couverture Tome 09 — Dermatologie" width="1600" height="2560" fetchpriority="high" decoding="async">
              </picture>
            </a>
          </div>
          <figcaption class="hero__fan-bar">
            <span><strong>28 volumes · Édition 2.0</strong> — Couvertures &amp; maquette refondues</span>
            <a href="#lecteur">Feuilleter en direct ↓</a>
          </figcaption>
        </figure>
      </div>

      <div class="authority-strip" aria-label="Garanties éditoriales">
        <div><strong>28 Collèges</strong><span>Programme R2C &amp; ECOS 2026</span></div>
        <div><strong>${TOTAL_PAGES.toLocaleString("fr-FR")} pages</strong><span>PDF A4 couleur + ePub 3 + Word</span></div>
        <div><strong>1 400+ visuels</strong><span>Photos cliniques, ECG &amp; schémas</span></div>
        <div><strong>Paiement Paddle</strong><span>CB, Apple Pay, PayPal · TVA incluse</span></div>
        <div><strong>Garantie 30 jours</strong><span>Remboursement intégral sans friction</span></div>
      </div>
    </div>
  </section>

  <section class="section section--flush" id="lecteur">
    <div class="wrap">
      <div class="section__head">
        <h2 class="h2">Testez les 28 livres directement dans ce lecteur PDF.</h2>
        <p class="lede">Changez de spécialité en un clic, passez en double page, zoomez ou activez le mode nuit. Vous voyez exactement les pages livrées après achat.</p>
      </div>

      ${embeddedReaderHtml({ defaultSlug: "01-lca", showSwitcher: true })}
    </div>
  </section>

  <section class="section" id="avant-apres">
    <div class="wrap">
      <div class="section__head">
        <h2 class="h2">Avant / Après : pourquoi vous révisez 2× plus vite.</h2>
        <p class="lede">Faites glisser le curseur entre un export PDF brut noir &amp; blanc et la nouvelle Édition 2.0 pensée pour la mémoire visuelle et GoodNotes.</p>
      </div>

      <div class="ba-grid">
        <div class="ba-stage" data-ba>
          <img class="ba-stage__img" src="previews/apres-v2.webp" alt="Édition 2.0 couleur : tableaux alignés, badges Rang A/B et encadrés cliniques" loading="lazy" decoding="async">
          <img class="ba-stage__img ba-stage__before" src="previews/avant-brut.webp" alt="Ancien PDF noir et blanc sans tableaux ni repères visuels" loading="lazy" decoding="async">
          <div class="ba-stage__divider" aria-hidden="true"><span class="ba-stage__knob">↔</span></div>
          <span class="ba-stage__tag ba-stage__tag--before">Avant · Pavé brut</span>
          <span class="ba-stage__tag ba-stage__tag--after">Édition 2.0 · Couleur</span>
          <input class="ba-stage__range" type="range" min="8" max="92" value="50" data-ba-range aria-label="Comparer l'ancien PDF brut et la nouvelle Édition 2.0">
        </div>

        <div class="ba-points">
          <div class="ba-point">
            <h3>Badges Rang A &amp; Rang B sur chaque notion</h3>
            <p>Vous distinguez immédiatement le socle obligatoire (Rang A) des questions discriminantes (Rang B) sans relire 30 pages d'affilée.</p>
          </div>
          <div class="ba-point">
            <h3>Vrais tableaux &amp; photos cliniques légendées</h3>
            <p>Diagnostics différentiels, scores HAS, posologies, radios d'orthopédie, photos de dermatologie et algorithmes vectoriels ultra-nets au zoom 300 %.</p>
          </div>
          <div class="ba-point">
            <h3>Boîtes Urgences, Pièges d'annales &amp; Synthèse Express</h3>
            <p>Chaque chapitre s'ouvre sur les Objectifs R2C et se termine par une fiche Synthèse Express en 5 points pour réviser la veille de la conférence ou des ECOS.</p>
          </div>
          <div class="ba-point">
            <h3>Sommaire paginé 100 % cliquable sur iPad &amp; PC</h3>
            <p>Importez directement dans GoodNotes, Notability, Apple Books ou Kindle. Zéro DRM, impression A4 autorisée, Word modifiable inclus.</p>
          </div>
        </div>
      </div>
    </div>
  </section>

  <section class="section" id="comparatif">
    <div class="wrap">
      <div class="section__head">
        <h2 class="h2">Collèges papier (950 €) vs Pack EDN 2.0 (79 €).</h2>
        <p class="lede">Un seul achat, zéro abonnement, pour couvrir toute la DFASM jusqu'aux ECOS.</p>
      </div>

      <div class="vs-wrap">
        <table class="vs-table">
          <thead>
            <tr>
              <th>Critère</th>
              <th>28 Collèges papier</th>
              <th>Fiches dispersées / PDF bruts</th>
              <th class="is-win">Pack EDN Édition 2.0</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>Coût total</strong></td>
              <td>~850 € à 1 100 €</td>
              <td>200 €+ d'abonnements / an</td>
              <td class="is-win">79 € une seule fois (2,82 € / tome)</td>
            </tr>
            <tr>
              <td><strong>Lisibilité &amp; Rang A / B</strong></td>
              <td>Dense, lourd à annoter</td>
              <td>Pavés texte sans grille</td>
              <td class="is-win">Tableaux couleur, Rang A/B, Pièges EDN &amp; Red Flags</td>
            </tr>
            <tr>
              <td><strong>Transport &amp; Recherche</strong></td>
              <td>18 kg de livres, pas de Ctrl+F</td>
              <td>Éparpillé, non paginé</td>
              <td class="is-win">PDF A4 iPad + ePub 3 + Word · Recherche instantanée</td>
            </tr>
            <tr>
              <td><strong>Bonus ECOS &amp; QCM</strong></td>
              <td>Vendus séparément</td>
              <td>Non inclus</td>
              <td class="is-win">Guide 15 stations ECOS + 100 QCM + Carnet d'erreurs inclus</td>
            </tr>
            <tr>
              <td><strong>Risque à l'achat</strong></td>
              <td>Aucun essai complet</td>
              <td>Abonnement reconduit</td>
              <td class="is-win">2 tomes gratuits avant achat + Garantie 30 jours Paddle</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </section>

  <section class="section" id="collection">
    <div class="wrap">
      <div class="section__head">
        <h2 class="h2">Les 28 spécialités du programme R2C.</h2>
        <p class="lede">Cliquez sur n'importe quel volume pour ouvrir son lecteur PDF dédié, consulter son sommaire et voir son prix.</p>
      </div>

      <div class="shelf" data-shelf>${shelf}</div>

      <div class="section__foot">
        <a class="link-arrow" href="catalogue.html">Rechercher dans le catalogue complet ${icon("arrow")}</a>
        <div class="shelf__nav">
          <button class="shelf__arrow" type="button" data-shelf-prev aria-label="Volumes précédents">${icon("chevronLeft")}</button>
          <button class="shelf__arrow" type="button" data-shelf-next aria-label="Volumes suivants">${icon("chevronRight")}</button>
        </div>
      </div>
    </div>
  </section>

  <section class="offer" id="offre">
    <div class="wrap">
      <div class="offer__grid">
        <div>
          <h2 class="display display--md offer__title">Tout le programme EDN. <em>79 €.</em></h2>
          <p class="lede offer__lede">Les 20 tomes vendus séparément totalisent ${eur(SOLO_VALUE)}. Le pack réunit les 28 référentiels — y compris les 6 tomes exclusifs au pack — plus les bonus ECOS &amp; QCM et toutes les mises à jour 2026.</p>
          <ul class="offer__list">
            <li><span>28 référentiels des Collèges (PDF Édition 2.0 + Word)</span><b>Inclus</b></li>
            <li><span>28 fichiers ePub 3 pour téléphone &amp; liseuse</span><b>Inclus</b></li>
            <li><span>Guide des 15 stations ECOS 2026 (grilles sur 20)</span><b>Inclus</b></li>
            <li><span>Banque de 100 QCM corrigés + Carnet d'erreurs</span><b>Inclus</b></li>
            <li><span>Mises à jour 2026 gratuites sans repayer</span><b>Inclus</b></li>
            <li><span>Valeur à l'unité (20 tomes vendus seuls)</span><b>${eur(SOLO_VALUE)}</b></li>
          </ul>
        </div>
        <aside class="offer__card">
          <p class="offer__price">79 <small>€</small></p>
          <p class="offer__note">Économisez ${SAVING} % (${eur(SOLO_VALUE - 79)}) · Paiement unique · TVA incluse</p>
          <div class="offer__actions">
            <a class="btn btn--light" href="pack.html" data-paddle-product="pack" data-paddle-label="Pack intégral 28 tomes — 79 €">Acheter le pack — 79 € ${icon("arrow")}</a>
            <a class="link-arrow" href="pourquoi-le-pack.html">Voir le détail tome par tome ${icon("arrow")}</a>
          </div>
          <p class="offer__fine">Paiement sécurisé Paddle (CB, Apple Pay, Google Pay, PayPal). Livraison immédiate · <a href="remboursement.html" style="color:inherit;text-decoration:underline;">Satisfait ou remboursé 30 jours</a>.</p>
        </aside>
      </div>
    </div>
  </section>

  <section class="section" id="offerts">
    <div class="wrap">
      <div class="section__head">
        <h2 class="h2">Pas encore convaincu ? Prenez 2 tomes complets à 0 €.</h2>
        <p class="lede">Zéro formulaire, zéro carte bancaire. Téléchargez les volumes entiers et jugez la maquette directement sur votre iPad ou votre ordinateur.</p>
      </div>

      <div class="free-list">${freeCards}</div>

      <div class="section__foot">
        <p class="caption">Plus le Guide des 15 stations ECOS, 100 QCM corrigés et le Carnet d'erreurs gratuits.</p>
        <a class="link-arrow" href="gratuit.html">Voir les 7 ressources gratuites ${icon("arrow")}</a>
      </div>
    </div>
  </section>

  <section class="section" id="index">
    <div class="wrap">
      <div class="section__head">
        <h2 class="h2">Inventaire complet des 28 tomes.</h2>
        <p class="lede">Cliquez sur une spécialité pour lire son extrait PDF interactif.</p>
      </div>

      <div class="index">
        <div class="index__head" aria-hidden="true">
          <span>N°</span><span>Volume</span><span>Collège</span><span>Pages</span><span>Prix</span><span></span>
        </div>
        ${BOOKS.map(row).join("")}
      </div>
    </div>
  </section>

  <section class="section" id="questions">
    <div class="wrap wrap--narrow">
      <div class="section__head">
        <h2 class="h2">Questions fréquentes.</h2>
      </div>

      <div class="faq">
        <details>
          <summary>Que contient exactement le pack à 79 € ?</summary>
          <p>Les 28 référentiels complets en PDF couleur interactif (Édition 2.0), ePub 3 et Word éditable, plus le guide des 15 stations ECOS, la banque de 100 QCM corrigés, le carnet d'erreurs et toutes les mises à jour de l'édition 2026.</p>
        </details>
        <details>
          <summary>Est-ce compatible avec GoodNotes, Notability et l'impression A4 ?</summary>
          <p>Oui. Les PDF Édition 2.0 sont composés en A4 sans DRM, avec sommaire cliquable et signets par chapitre : import direct dans GoodNotes/Notability/OneNote et impression personnelle libre.</p>
        </details>
        <details>
          <summary>Est-ce un abonnement ou un paiement unique ?</summary>
          <p>Paiement unique de 79 € (TVA incluse) via Paddle (CB, Apple Pay, Google Pay, PayPal). Aucun prélèvement mensuel : les fichiers vous appartiennent définitivement.</p>
        </details>
        <details>
          <summary>Puis-je acheter une seule spécialité ?</summary>
          <p>Oui, 20 tomes sont vendus à l'unité de ${eur(14.99)} à ${eur(34.99)}. Mais dès 3 tomes, le pack intégral à 79 € (2,82 € par tome) revient moins cher.</p>
        </details>
        <details>
          <summary>Et si la collection ne me convient pas ?</summary>
          <p>Vous disposez d'une garantie satisfait ou remboursé de 30 jours traitée par Paddle (<a href="remboursement.html">voir notre politique</a>). Et vous pouvez déjà tester le lecteur PDF ci-dessus ainsi que 2 tomes complets gratuits avant de payer.</p>
        </details>
      </div>
    </div>
  </section>
</main>

<div class="sticky-offer" data-home-sticky aria-hidden="true">
  <div class="sticky-offer__copy">
    <strong>Pack EDN 2026 — 28 tomes · 79 €</strong>
    <span>soit 2,82 € / tome · PDF couleur + ePub 3 + Word · Garanti 30 jours</span>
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
    description: "Les 28 référentiels des Collèges pour les EDN & ECOS réécrits en Édition 2.0 : tableaux couleur, badges Rang A/B, Pièges EDN, lecteur PDF interactif et 2 tomes gratuits. Pack complet à 79 €.",
    canonical: "/",
    active: "home",
    body,
    extraHead: '<script src="vendor/pdfjs/pdf.min.js" defer></script>',
    schema: homeSchema,
  })
);
