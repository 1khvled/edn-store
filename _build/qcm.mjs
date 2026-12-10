import fs from "node:fs";
import path from "node:path";
import { ROOT, icon, page, writePage } from "./core.mjs";

const QCMS = JSON.parse(fs.readFileSync(path.join(ROOT, "qcms_demo.json"), "utf8"));
const specialties = [...new Set(QCMS.map((q) => q.specialty))].sort((a, b) => a.localeCompare(b, "fr"));

function frNumber(n) {
  const units = ["zéro", "un", "deux", "trois", "quatre", "cinq", "six", "sept", "huit", "neuf", "dix", "onze", "douze", "treize", "quatorze", "quinze", "seize"];
  const tens = { 20: "vingt", 30: "trente", 40: "quarante", 50: "cinquante", 60: "soixante" };
  if (n < 17) return units[n];
  if (n < 20) return `dix-${units[n - 10]}`;
  if (n < 70) {
    const t = Math.floor(n / 10) * 10;
    const r = n % 10;
    if (!r) return tens[t];
    return `${tens[t]}-${r === 1 ? "et-" : ""}${units[r]}`;
  }
  if (n < 80) return n === 71 ? "soixante-et-onze" : `soixante-${frNumber(n - 60)}`;
  if (n === 80) return "quatre-vingts";
  return `quatre-vingt-${frNumber(n - 80)}`;
}

const countWord = frNumber(QCMS.length);
const countLabel = countWord[0].toUpperCase() + countWord.slice(1);

const body = `
<main id="main">
  <section class="page-hero">
    <div class="wrap">
      <div class="page-hero__top">
        <p class="eyebrow"><span class="eyebrow__num">01</span> Entraînement</p>
        <p class="caption">Questions à réponses multiples · correction argumentée</p>
      </div>
      <div class="page-hero__grid">
        <h1 class="display display--md page-hero__title">${countLabel} questions, corrigées.</h1>
        <p class="lede page-hero__lede">Un entraînement court, sur les points qui tombent. Chaque réponse est justifiée, y compris les distracteurs : c'est là que se joue la différence.</p>
      </div>
      <div class="page-hero__meta page-hero__meta--qcm">
        <span><b>${QCMS.length}</b> questions</span>
        <span><b>${specialties.length}</b> spécialités</span>
        <span><b>4–5</b> propositions par question</span>
      </div>
    </div>
  </section>

  <section class="section section--flush">
    <div class="wrap">
      <div class="quiz-wrap" data-quiz>
        <div class="quiz-status">
          <p class="quiz-status__line" data-quiz-status data-current="1" data-total="${QCMS.length}" aria-live="polite">Question <span data-quiz-status-current>1</span> sur <span data-quiz-status-total>${QCMS.length}</span></p>
          <p class="quiz-status__help">A–E pour cocher, Entrée pour valider</p>
          <a class="link-quiet quiz-status__link" href="gratuit.html">Voir la correction type</a>
        </div>
        <div class="quiz-top">
          <div class="quiz-top__filters" data-quiz-filters>
            <button class="filter is-active" type="button" data-specialty="all">Toutes</button>
            ${specialties.map((s) => `<button class="filter" type="button" data-specialty="${s.replaceAll('"', "&quot;")}">${s}</button>`).join("")}
          </div>
          <div class="quiz-score">
            <span>Question <b data-quiz-pos>—</b></span>
            <span>Justes <b data-quiz-score>0</b></span>
          </div>
        </div>

        <div data-quiz-body aria-live="polite">
          <noscript>
            <p class="quiz__hint">L'entraînement interactif nécessite JavaScript. La banque complète est aussi disponible en PDF : <a class="link-quiet" href="Banque-QCM-100-Questions-Corrigees.pdf">télécharger les 100 QCM corrigés</a>.</p>
          </noscript>
        </div>
      </div>
    </div>
  </section>

  <section class="section">
    <div class="wrap">
      <div class="section__head">
        <p class="eyebrow"><span class="eyebrow__num">02</span> La méthode</p>
        <h2 class="h2">Répondre, puis comprendre.</h2>
        <p class="lede">Le QCM n'est pas un test de mémoire. C'est un exercice de lecture : repérer ce qui est vrai, ce qui est presque vrai, et pourquoi.</p>
      </div>
      <div class="method">
        <article class="method__item">
          <span class="method__num">01</span>
          <h3 class="h3">Cocher toutes les bonnes réponses.</h3>
          <p>Les questions sont à réponses multiples. Une proposition oubliée compte comme une erreur : l'objectif est de lire chaque ligne, pas d'aller vite.</p>
        </article>
        <article class="method__item">
          <span class="method__num">02</span>
          <h3 class="h3">Lire la correction en entier.</h3>
          <p>Chaque distracteur est expliqué. La correction indique pourquoi il est faux, et à quel piège classique il correspond.</p>
        </article>
        <article class="method__item">
          <span class="method__num">03</span>
          <h3 class="h3">Revenir sur ses erreurs.</h3>
          <p>Le score se remet à zéro quand vous changez de spécialité. Refaire une série ratée vaut mieux que d'en commencer une nouvelle.</p>
        </article>
      </div>
      <div class="section__foot">
        <a class="link-arrow" href="Banque-QCM-100-Questions-Corrigees.pdf" download>La banque de 100 QCM en PDF ${icon("download")}</a>
        <a class="link-arrow" href="catalogue.html">Réviser par spécialité ${icon("arrow")}</a>
      </div>
    </div>
  </section>
</main>

<script type="application/json" id="qcm-data">${JSON.stringify(QCMS).replace(/</g, "\\u003c")}</script>`;

writePage(
  "qcm.html",
  page({
    title: "QCM corrigés — EDN & ECOS 2026 | EDN",
    description:
      `${countLabel} QCM à réponses multiples pour les EDN, corrigés et argumentés, avec filtres par spécialité et score. Entraînement gratuit.`,
    canonical: "/qcm",
    active: "qcm",
    body,
    extraHead: '<script src="qcm.js" defer></script>',
  })
);
