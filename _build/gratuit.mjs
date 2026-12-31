import fs from "node:fs";
import path from "node:path";
import {
  FREE_BOOKS,
  PACK_URL,
  ROOT,
  captureBlock,
  emailCaptureStrip,
  TOTAL_PAGES,
  cover,
  icon,
  page,
  pad,
  preview,
  readerUrl,
  writePage,
  escapeHtml,
} from "./core.mjs";

/* Poids lu sur le disque au moment du build : la ligne format reste juste
   si un fichier est remplacé, et elle disparaît proprement s’il est absent. */
function sizeLabel(file) {
  try {
    const bytes = fs.statSync(path.join(ROOT, file)).size;
    if (bytes < 1024 * 1024) return `environ ${Math.max(1, Math.round(bytes / 1024))} Ko`;
    return `environ ${(bytes / 1024 / 1024).toFixed(1).replace(".", ",")} Mo`;
  } catch {
    return null;
  }
}

function formatLine(entries) {
  const parts = entries.map(({ label, file }) => {
    const size = file ? sizeLabel(file) : null;
    return size ? `${label} · ${size}` : label;
  });
  return `<p class="free-item__format">${parts.join(" · ")}</p>`;
}

const volumes = FREE_BOOKS.map(
  (b) => `<article class="free-item">
    <div class="free-item__num">${pad(b.n)}</div>
    <div>
      <div class="free-item__head">
        <h2 class="free-item__title">${escapeHtml(b.title)}</h2>
        <span class="tag tag--oxblood">Tome complet</span>
      </div>
      <p class="free-item__desc">Le volume entier, en Word éditable : ${b.pages.toLocaleString("fr-FR")} pages, l'ensemble des chapitres et des tableaux de la spécialité. L'extrait PDF de huit pages permet de juger la maquette dans le lecteur.</p>
      ${formatLine([
        b.free_pdf
          ? { label: "PDF entier", file: b.free_pdf }
          : { label: "Extrait PDF · 8 pages", file: preview(b) },
        { label: "Word .docx", file: b.free_download_url },
      ])}
      <div class="free-item__meta">
        <span>${b.pages.toLocaleString("fr-FR")} pages</span>
        <span>Word .docx</span>
        <span>Extrait PDF · 8 pages</span>
        <span>${escapeHtml(b.college || "")}</span>
      </div>
    </div>
    <div class="free-item__actions">
      <a class="btn btn--sm" href="${readerUrl(b)}">Lire l'extrait ${icon("arrow")}</a>
      <div class="free-item__links">
        ${b.free_pdf
          ? `<a href="${b.free_pdf}" download data-track="free_download">Le tome entier en PDF — ${b.pages.toLocaleString("fr-FR")} pages</a>`
          : `<a href="${preview(b)}" download>L'extrait en PDF</a>`}
        <a href="${b.free_download_url}" download>Télécharger le Word</a>
      </div>
    </div>
  </article>`
).join("");

const body = `
<main id="main">
  <section class="page-hero">
    <div class="wrap">
      <div class="page-hero__top">
        <p class="eyebrow"><span class="eyebrow__num">01</span> Ressources offertes</p>
        <p class="caption">Sans inscription · sans carte bancaire</p>
      </div>
      <div class="page-hero__grid">
        <h1 class="display display--md page-hero__title">Ce que vous pouvez lire avant d'acheter.</h1>
        <p class="lede page-hero__lede">Deux tomes complets, un guide ECOS, une banque de QCM et trois outils de méthode. Tous les fichiers sont téléchargeables directement, sans formulaire.</p>
      </div>
      <div class="page-hero__meta">
        <span><b>2</b> tomes complets</span>
        <span><b>7</b> ressources</span>
        <span><b>0 €</b></span>
      </div>
    </div>
  </section>

  <div class="wrap">${captureBlock()}${emailCaptureStrip({ id: "gratuit-updates" })}</div>

  <section class="section section--flush">
    <div class="wrap">
      <div class="section__head">
        <p class="eyebrow"><span class="eyebrow__num">02</span> Les deux tomes</p>
        <h2 class="h2">Le volume entier, pas un aperçu.</h2>
        <p class="lede">Les tomes 01 et 02 sont offerts en entier, en PDF et en Word éditable : le volume complet, pas un extrait.</p>
      </div>
      <p class="free-count">7 ressources · 0 € · sans inscription</p>
      <div class="free-list">${volumes}</div>
    </div>
  </section>

  <section class="section">
    <div class="wrap">
      <div class="section__head">
        <p class="eyebrow"><span class="eyebrow__num">03</span> Les outils</p>
        <h2 class="h2">Cinq fichiers pour travailler.</h2>
        <p class="lede">Des documents courts, autonomes, à garder sous la main pendant les révisions.</p>
      </div>

      <div class="free-list">
        <article class="free-item">
          <div class="free-item__num">A</div>
          <div>
            <div class="free-item__head">
              <h2 class="free-item__title">Le guide des 15 stations ECOS</h2>
              <span class="tag">PDF · 17 pages</span>
            </div>
            <p class="free-item__desc">Le déroulé des 15 stations : consigne, feuille de route du patient standardisé, chronométrage minute par minute et grille d'évaluation sur 20 points.</p>
            ${formatLine([{ label: "PDF", file: "Guide-Officiel-Stations-ECOS-2026.pdf" }])}
            <div class="free-item__meta"><span>17 pages</span><span>PDF</span><span>Édition 2026</span></div>
          </div>
          <div class="free-item__actions">
            <a class="btn btn--sm" href="reader.html?doc=ecos">Lire en ligne ${icon("arrow")}</a>
            <div class="free-item__links"><a href="Guide-Officiel-Stations-ECOS-2026.pdf" download>Télécharger le PDF</a></div>
          </div>
        </article>

        <article class="free-item">
          <div class="free-item__num">B</div>
          <div>
            <div class="free-item__head">
              <h2 class="free-item__title">La banque de 100 QCM corrigés</h2>
              <span class="tag">PDF · Word</span>
            </div>
            <p class="free-item__desc">Cinquante pages de questions à réponses multiples, avec une correction argumentée pour chaque proposition — y compris les distracteurs.</p>
            ${formatLine([{ label: "PDF", file: "Banque-QCM-100-Questions-Corrigees.pdf" }, { label: "Word .docx", file: "Banque-QCM-100-Questions-Corrigees.docx" }])}
            <div class="free-item__meta"><span>50 pages</span><span>100 questions</span><span>PDF et Word</span></div>
          </div>
          <div class="free-item__actions">
            <a class="btn btn--sm" href="reader.html?doc=qcm">Lire en ligne ${icon("arrow")}</a>
            <div class="free-item__links">
              <a href="Banque-QCM-100-Questions-Corrigees.pdf" download>PDF</a>
              <a href="Banque-QCM-100-Questions-Corrigees.docx" download>Word</a>
            </div>
          </div>
        </article>

        <article class="free-item">
          <div class="free-item__num">C</div>
          <div>
            <div class="free-item__head">
              <h2 class="free-item__title">Le carnet d'erreurs</h2>
              <span class="tag">PDF · Word</span>
            </div>
            <p class="free-item__desc">Une grille d'audit pour suivre les pièges récurrents : item, nature de l'erreur, cause, date de révision. Douze pages à imprimer ou à remplir dans Word.</p>
            ${formatLine([{ label: "PDF", file: "Carnet-d-Erreurs-EDN-Major-2025.pdf" }, { label: "Word .docx", file: "Carnet-d-Erreurs-EDN-Major-2025.docx" }])}
            <div class="free-item__meta"><span>12 pages</span><span>PDF et Word</span></div>
          </div>
          <div class="free-item__actions">
            <a class="btn btn--sm" href="reader.html?doc=carnet">Lire en ligne ${icon("arrow")}</a>
            <div class="free-item__links">
              <a href="Carnet-d-Erreurs-EDN-Major-2025.pdf" download>PDF</a>
              <a href="Carnet-d-Erreurs-EDN-Major-2025.docx" download>Word</a>
            </div>
          </div>
        </article>

        <article class="free-item">
          <div class="free-item__num">D</div>
          <div>
            <div class="free-item__head">
              <h2 class="free-item__title">Le guide méthodologique EDN & ECOS</h2>
              <span class="tag">Word</span>
            </div>
            <p class="free-item__desc">Comment lire un référentiel, hiérarchiser les items Rang A et Rang B, construire un planning de révision et préparer une station ECOS.</p>
            ${formatLine([{ label: "Word .docx", file: "Guide-Methodologique-EDN-ECOS-Offert.docx" }])}
            <div class="free-item__meta"><span>Word .docx</span><span>Méthode</span></div>
          </div>
          <div class="free-item__actions">
            <div class="free-item__links"><a href="Guide-Methodologique-EDN-ECOS-Offert.docx" download>Télécharger le Word</a></div>
          </div>
        </article>

        <article class="free-item">
          <div class="free-item__num">E</div>
          <div>
            <div class="free-item__head">
              <h2 class="free-item__title">Fiches d'anatomie et de sémiologie neurologique</h2>
              <span class="tag">Word</span>
            </div>
            <p class="free-item__desc">Les repères anatomiques et les syndromes neurologiques à connaître, présentés en fiches courtes. Un complément au tome 02.</p>
            ${formatLine([{ label: "Word .docx", file: "Fiches-Anatomie-Semiologie-Neurologie.docx" }])}
            <div class="free-item__meta"><span>Word .docx</span><span>Neurologie</span></div>
          </div>
          <div class="free-item__actions">
            <div class="free-item__links"><a href="Fiches-Anatomie-Semiologie-Neurologie.docx" download>Télécharger le Word</a></div>
          </div>
        </article>
      </div>
      <p class="free-pack-reminder">Pour poursuivre après ces fichiers, l’ensemble des 28 volumes est réuni dans le pack : <a href="pack.html">Découvrir le pack</a>.</p>
    </div>
  </section>

  <section class="section">
    <div class="wrap">
      <div class="pack-close">
        <p class="eyebrow"><span class="eyebrow__num">04</span> La suite</p>
        <h2 class="display display--md">Si les extraits vous conviennent, la collection continue.</h2>
        <div class="pack-close__actions">
          <a class="btn" href="pack.html" data-paddle-product="pack" data-paddle-label="Pack intégral 28 tomes — 79 €">Les 28 volumes — 79 € ${icon("arrow")}</a>
          <a class="link-arrow" href="catalogue.html">Voir le catalogue ${icon("arrow")}</a>
        </div>
      </div>
    </div>
  </section>
</main>`;

writePage(
  "gratuit.html",
  page({
    title: "Ressources offertes — EDN & ECOS 2026 | EDN",
    description:
      "Deux tomes complets en Word, le guide des 15 stations ECOS, une banque de 100 QCM corrigés, le carnet d'erreurs et les guides de méthode. Téléchargement libre.",
    canonical: "/gratuit",
    active: "gratuit",
    body,
  })
);
