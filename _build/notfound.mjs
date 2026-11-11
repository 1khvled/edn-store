import { icon, page, writePage } from "./core.mjs";

const body = `
<main id="main">
  <section class="page-hero">
    <div class="wrap">
      <p class="eyebrow"><span class="eyebrow__num">404</span> Page introuvable</p>
      <h1 class="display" style="margin-top:28px">Cette page<br><em>n'existe pas.</em></h1>
      <p class="lede page-hero__lede">Le lien est peut-être ancien, ou l'adresse comporte une faute. La collection, elle, est toujours là.</p>
      <div class="hero__actions">
        <a class="btn" href="index.html">Retour à l'accueil ${icon("arrow")}</a>
        <a class="link-arrow" href="catalogue.html">Voir les 28 volumes ${icon("arrow")}</a>
      </div>
    </div>
  </section>

  <section class="section">
    <div class="wrap">
      <div class="method">
        <article class="method__item">
          <span class="method__num">01</span>
          <h2 class="h3">La collection</h2>
          <p>Les 28 référentiels, leur prix, leur nombre de pages et leur Collège de référence.</p>
          <p style="margin-top:12px"><a class="link-arrow" href="catalogue.html">Ouvrir le catalogue ${icon("arrow")}</a></p>
        </article>
        <article class="method__item">
          <span class="method__num">02</span>
          <h2 class="h3">Le lecteur</h2>
          <p>Les extraits de chaque volume, page par page, avec sommaire et recherche.</p>
          <p style="margin-top:12px"><a class="link-arrow" href="reader.html?book=01-lca">Lire un extrait ${icon("arrow")}</a></p>
        </article>
        <article class="method__item">
          <span class="method__num">03</span>
          <h2 class="h3">Les ressources offertes</h2>
          <p>Deux tomes complets, le guide ECOS, la banque de QCM et le carnet d'erreurs.</p>
          <p style="margin-top:12px"><a class="link-arrow" href="gratuit.html">Télécharger ${icon("arrow")}</a></p>
        </article>
      </div>
    </div>
  </section>
</main>`;

writePage(
  "404.html",
  page({
    title: "Page introuvable — EDN",
    description: "La page demandée n'existe pas. Retrouvez les 28 référentiels EDN, le lecteur et les ressources offertes.",
    canonical: "/404",
    active: "",
    body,
  })
);
