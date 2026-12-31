import {
  BOOKS,
  PACK_URL,
  SOLO_VALUE,
  TOTAL_CHAPTERS,
  TOTAL_FIGURES,
  TOTAL_PAGES,
  TOTAL_TABLES,
  eur,
  icon,
  isFree,
  isPackOnly,
  page,
  pad,
  trustRow,
  writePage,
  escapeHtml,
} from "./core.mjs";

const rows = BOOKS.map((b) => {
  const value = isFree(b) ? "Offert" : isPackOnly(b) ? "Au pack" : eur(b.price);
  return `<div class="pack-list__row">
    <span class="pack-list__num">${pad(b.n)}</span>
    <span>
      <span class="pack-list__title">${escapeHtml(b.title)}</span>
      <span class="pack-list__desc">${escapeHtml(b.college || "")} · ${b.pages.toLocaleString("fr-FR")} pages</span>
    </span>
    <span class="pack-list__value">${value}</span>
  </div>`;
}).join("");

const body = `
<main id="main">
  <section class="pack-hero">
    <div class="wrap">
      <div class="page-hero__top">
        <p class="eyebrow"><span class="eyebrow__num">01</span> L'édition complète · 2026</p>
        <p class="caption">R2C & ECOS · 28 volumes</p>
      </div>
      <div class="pack-hero__grid">
        <div>
          <h1 class="display display--md pack-hero__title">Vingt-huit volumes. Un seul achat. <em>79 €.</em></h1>
          <p class="lede pack-hero__lede">Toute la collection, en Word, PDF et ePub — avec les outils de révision qui l'accompagnent. Pas d'abonnement, pas de renouvellement : les fichiers sont à vous.</p>
          <div class="page-hero__meta">
            <span><b>${TOTAL_PAGES.toLocaleString("fr-FR")}</b> pages</span>
            <span><b>${TOTAL_TABLES.toLocaleString("fr-FR")}</b> tableaux</span>
            <span><b>${TOTAL_FIGURES.toLocaleString("fr-FR")}</b> illustrations</span>
            <span><b>${TOTAL_CHAPTERS}</b> chapitres</span>
          </div>
          <div class="pack-audience">
            <p class="pack-audience__title">Pour qui</p>
            <ul class="pack-audience__list">
              <li><strong>Externe</strong> — réviser pendant l’externat.</li>
              <li><strong>Interne</strong> — consolider entre deux stages.</li>
              <li><strong>Candidat libre</strong> — préparer l’épreuve à son rythme.</li>
            </ul>
          </div>
        </div>
        <aside class="pack-price">
          <p class="pack-price__value">79 <small>€</small></p>
          <p class="pack-price__note">Paiement unique · TVA incluse · paiement sécurisé par Paddle (CB, Apple Pay, PayPal).</p>
          <div class="pack-includes">
            <p class="pack-includes__title">Ce que vous recevez</p>
            <ul class="pack-includes__list">
              <li><strong>28 tomes</strong> — ${TOTAL_PAGES.toLocaleString("fr-FR")} pages, ${TOTAL_TABLES.toLocaleString("fr-FR")} tableaux, ${TOTAL_CHAPTERS} chapitres.</li>
              <li><strong>Word, PDF et ePub</strong> pour chaque volume.</li>
              <li><strong>100 QCM corrigés</strong>, carnet d’erreurs et guide des stations ECOS.</li>
              <li><strong>Mise à jour de l’édition 2026</strong> incluse, sans repayer.</li>
            </ul>
            <p class="pack-includes__value">Valeur à l’unité : ${eur(SOLO_VALUE)} pour les 20 tomes vendus séparément.</p>
          </div>
          ${trustRow()}
          <div class="pack-price__actions">
            <a class="btn" href="#checkout-pack" data-paddle-product="pack" data-paddle-label="Pack intégral 28 tomes — 79 €">Acheter le pack — 79 € ${icon("arrow")}</a>
            <a class="link-arrow" href="#contenu">Voir les 28 volumes ${icon("arrow")}</a>
            <a class="link-arrow" href="pourquoi-le-pack.html">Pourquoi 79 € — le calcul ${icon("arrow")}</a>
          </div>
          <div class="pack-corpo">
            <p><strong>Code promo Corpo ou groupe de promo ?</strong> Appliquez-le directement dans la fenêtre de paiement Paddle. Commande groupée (15+ étudiants) : <strong>−35 % à −45 %</strong>.</p>
            <a class="link-arrow" href="partenariats.html">Demander un tarif Corpo / promo ${icon("arrow")}</a>
          </div>
        </aside>
      </div>

      <p class="pack-wall__caption">Les 28 tomes, sans exception</p>
      <div class="pack-wall" aria-label="Les 28 couvertures du pack">
        ${BOOKS.map(
          (b) => `<a class="pack-wall__item" href="livre-${b.slug}.html" aria-label="${escapeHtml(b.title)}">
            <picture class="cover-pic">
              <source type="image/webp" srcset="covers/${b.slug}-640.webp 640w" sizes="96px">
              <img src="covers/${b.slug}.jpg" alt="Couverture — ${escapeHtml(b.title)}" width="1600" height="2560" loading="lazy" decoding="async">
            </picture>
          </a>`
        ).join("")}
      </div>
    </div>
  </section>

  <section class="pack-section" id="contenu">
    <div class="wrap">
      <div class="section__head">
        <p class="eyebrow"><span class="eyebrow__num">02</span> Le contenu</p>
        <h2 class="h2">Ce que contient le pack.</h2>
        <p class="lede">Vingt volumes sont vendus séparément, deux sont offerts, six ne sont proposés qu'au sein du pack. Les 28 sont ici.</p>
      </div>

      <div class="pack-grid">
        <div>
          <div class="pack-list">${rows}</div>
          <div class="pack-total">
            <div><span>Valeur des 20 tomes vendus à l'unité</span><b>${eur(SOLO_VALUE)}</b></div>
            <div><span>Le pack complet</span><b class="is-pack">79,00 €</b></div>
          </div>
        </div>

        <aside class="pack-aside">
          <h3 class="pack-aside__title">L'essentiel</h3>
          <ul class="pack-aside__facts">
            <li><span>Volumes</span><span>28</span></li>
            <li><span>Pages composées</span><span>${TOTAL_PAGES.toLocaleString("fr-FR")}</span></li>
            <li><span>Formats</span><span>Word, PDF, ePub</span></li>
            <li><span>Langue</span><span>Français</span></li>
            <li><span>Édition</span><span>R2C 2026</span></li>
            <li><span>Livraison</span><span>Immédiate</span></li>
            <li><span>Mises à jour</span><span>Incluses</span></li>
          </ul>
          <a class="btn" href="#checkout-pack" data-paddle-product="pack" data-paddle-label="Pack intégral 28 tomes — 79 €">Acheter — 79 € ${icon("arrow")}</a>
          <p class="pack-aside__fine">Paiement sécurisé par Paddle (Merchant of Record). Carte bancaire, Apple Pay, Google Pay et PayPal acceptés · <a href="remboursement.html">Garantie 30 jours</a>.</p>
        </aside>
      </div>
    </div>
  </section>

  <section class="pack-section" id="formats">
    <div class="wrap">
      <div class="section__head">
        <p class="eyebrow"><span class="eyebrow__num">03</span> Les formats</p>
        <h2 class="h2">Le même texte, trois usages.</h2>
        <p class="lede">Chaque volume est livré dans les trois formats. Vous choisissez selon l'endroit où vous révisez.</p>
      </div>

      <div class="method">
        <article class="method__item">
          <span class="method__num">01</span>
          <h3 class="h3">Word — pour annoter.</h3>
          <p>Le fichier .docx s'ouvre dans Word, Google Docs ou Pages. Ajoutez vos notes de cours, surlignez, réorganisez : le texte reste modifiable.</p>
        </article>
        <article class="method__item">
          <span class="method__num">02</span>
          <h3 class="h3">PDF — pour imprimer.</h3>
          <p>Une maquette fixe, avec sommaire et signets. Le format est pensé pour la lecture à l'écran et l'impression sur papier A4.</p>
        </article>
        <article class="method__item">
          <span class="method__num">03</span>
          <h3 class="h3">ePub — pour emporter.</h3>
          <p>Un fichier adapté aux téléphones, tablettes et liseuses. Le texte se recompose à la taille de l'écran, sans perdre la structure.</p>
        </article>
      </div>

      <div class="pack-note">
        <p><strong>Livraison.</strong> Paddle valide votre paiement et vous recevez immédiatement votre facture TVA et votre lien de téléchargement par e-mail. Aucun compte à créer sur ce site.</p>
        <p><strong>Mises à jour.</strong> Les nouveaux tomes refondus de l'Édition 2.0 et les corrections 2026 sont inclus sans jamais repayer.</p>
      </div>
    </div>
  </section>

  <section class="pack-section" id="outils">
    <div class="wrap">
      <div class="section__head">
        <p class="eyebrow"><span class="eyebrow__num">04</span> Les outils</p>
        <h2 class="h2">Quatre outils pour réviser.</h2>
        <p class="lede">Ils accompagnent la collection et sont inclus dans le pack.</p>
      </div>

      <div class="pack-list">
        <div class="pack-list__row">
          <span class="pack-list__num">A</span>
          <span><span class="pack-list__title">Le guide des 15 stations ECOS</span><span class="pack-list__desc">PDF · 17 pages · checklists, grilles sur 20 points, scénarios et pièges éliminatoires</span></span>
          <span class="pack-list__value">Inclus</span>
        </div>
        <div class="pack-list__row">
          <span class="pack-list__num">B</span>
          <span><span class="pack-list__title">La banque de 100 QCM corrigés</span><span class="pack-list__desc">PDF et Word · 50 pages · questions à réponses multiples, corrections argumentées</span></span>
          <span class="pack-list__value">Inclus</span>
        </div>
        <div class="pack-list__row">
          <span class="pack-list__num">C</span>
          <span><span class="pack-list__title">Le carnet d'erreurs</span><span class="pack-list__desc">PDF et Word · 12 pages · la grille pour suivre les pièges récurrents, item par item</span></span>
          <span class="pack-list__value">Inclus</span>
        </div>
        <div class="pack-list__row">
          <span class="pack-list__num">D</span>
          <span><span class="pack-list__title">Le guide méthodologique EDN & ECOS</span><span class="pack-list__desc">Word · méthode de lecture, hiérarchisation Rang A/B, organisation des révisions</span></span>
          <span class="pack-list__value">Inclus</span>
        </div>
      </div>

      <div class="pack-note">
        <p>Les extraits de chaque volume restent consultables gratuitement dans le lecteur, sans achat.</p>
      </div>
    </div>
  </section>

  <section class="pack-section">
    <div class="wrap">
      <div class="section__head">
        <p class="eyebrow"><span class="eyebrow__num">05</span> Le calcul</p>
        <h2 class="h2">Six fois moins cher qu'à l'unité.</h2>
        <p class="lede">Les 20 tomes vendus séparément totalisent ${eur(SOLO_VALUE)}. Le pack les réunit — et ajoute les six tomes qui ne sont pas vendus seuls.</p>
      </div>

      <table class="compare">
        <thead>
          <tr><th>Ce que vous payez</th><th>Montant</th></tr>
        </thead>
        <tbody>
          <tr><td>Les 20 tomes, achetés un par un</td><td>${eur(SOLO_VALUE)}</td></tr>
          <tr><td>Le pack des 28 tomes</td><td class="is-pack">79,00 €</td></tr>
          <tr class="is-total"><td>Économie</td><td>${eur(SOLO_VALUE - 79)}</td></tr>
        </tbody>
      </table>
    </div>
  </section>

  <section class="pack-section" id="questions">
    <div class="wrap wrap--narrow">
      <div class="section__head">
        <p class="eyebrow"><span class="eyebrow__num">06</span> Questions</p>
        <h2 class="h2">Avant de commander.</h2>
      </div>
      <div class="faq">
        <details>
          <summary>Comment vais-je recevoir les fichiers ?</summary>
          <p>Immédiatement après le paiement sécurisé sur Paddle (carte bancaire, Apple Pay, Google Pay ou PayPal), vous recevez votre facture TVA et votre lien de téléchargement par e-mail.</p>
        </details>
        <details>
          <summary>Les 28 volumes sont-ils vraiment inclus ?</summary>
          <p>Oui, les 28 tomes de la collection. Vingt sont vendus à l'unité, deux sont offerts en Word, et six ne sont proposés qu'au sein du pack. Le pack donne accès aux 28, dans les trois formats.</p>
        </details>
        <details>
          <summary>Puis-je acheter un seul tome ?</summary>
          <p>Vingt tomes sont disponibles séparément, de ${eur(14.99)} à ${eur(34.99)}, depuis le catalogue. Les six autres ne sont pas vendus seuls.</p>
        </details>
        <details>
          <summary>Les fichiers sont-ils verrouillés ?</summary>
          <p>Non. Les PDF ne comportent pas de DRM et peuvent être imprimés pour un usage personnel. Le Word est modifiable. La revente et la diffusion publique des fichiers ne sont pas autorisées.</p>
        </details>
        <details>
          <summary>Et si le pack ne me convient pas ?</summary>
          <p>Vous disposez d'une garantie de remboursement de 30 jours via Paddle (<a href="remboursement.html">politique de remboursement</a>), traitée sous 24 à 48 h.</p>
        </details>
      </div>
    </div>
  </section>

  <section class="pack-section">
    <div class="wrap">
      <div class="pack-close">
        <p class="eyebrow"><span class="eyebrow__num">07</span> Dernier point</p>
        <h2 class="display display--md">Le programme complet, pour le prix de deux tomes.</h2>
        <div class="pack-close__actions">
          <a class="btn" href="#checkout-pack" data-paddle-product="pack" data-paddle-label="Pack intégral 28 tomes — 79 €">Acheter le pack — 79 € ${icon("arrow")}</a>
          <a class="link-arrow" href="reader.html?book=10-geriatrie">Lire un extrait v2 d'abord ${icon("arrow")}</a>
        </div>
      </div>
    </div>
  </section>
</main>`;

writePage(
  "pack.html",
  page({
    title: "Le pack intégral — 28 référentiels EDN 2026 pour 79 € | EDN",
    description:
      "Les 28 référentiels des Collèges en Word, PDF et ePub, avec le guide ECOS, la banque de QCM et le carnet d'erreurs. Paiement unique de 79 €, livraison immédiate.",
    canonical: "/pack",
    active: "pack",
    body,
    schema: JSON.stringify({
      "@context": "https://schema.org",
      "@type": "Product",
      name: "EDN — Référence médicale, pack intégral 2026",
      description: "Les 28 référentiels des Collèges pour les EDN et les ECOS, en Word, PDF et ePub.",
      brand: { "@type": "Brand", name: "EDN — Référence médicale" },
      offers: {
        "@type": "Offer",
        price: "79.00",
        priceCurrency: "EUR",
        availability: "https://schema.org/InStock",
        url: PACK_URL,
      },
    }),
  })
);
