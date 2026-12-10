import { icon, page, writePage } from "./core.mjs";

const body = `
<main id="main">
  <section class="page-hero">
    <div class="wrap">
      <p class="eyebrow"><span class="eyebrow__num">404</span> Page introuvable</p>
      <h1 class="display" style="margin-top:28px">Cette page<br><em>n’existe pas.</em></h1>
      <p class="lede page-hero__lede">Le lien est peut-être ancien, ou l’adresse comporte une faute. La collection, elle, est toujours là.</p>
      <div class="hero__actions">
        <a class="btn" href="index.html">Retour à l’accueil ${icon("arrow")}</a>
        <a class="link-arrow" href="catalogue.html">Voir les 28 volumes ${icon("arrow")}</a>
      </div>

      <form class="notfound-search" action="/catalogue" method="get" role="search">
        <label class="notfound-search__label" for="notfound-q">Chercher un volume ou un Collège</label>
        <div class="notfound-search__row">
          <input class="notfound-search__input" id="notfound-q" name="q" type="search" placeholder="Par exemple : cardiologie, CNEC, LCA…" autocomplete="off">
          <button class="btn notfound-search__submit" type="submit">Rechercher ${icon("search")}</button>
        </div>
      </form>

      <nav class="notfound-suggest" aria-label="Pages suggérées">
        <p class="notfound-suggest__title">Ou bien, directement</p>
        <ul class="notfound-suggest__list">
          <li><a class="notfound-suggest__link" href="catalogue.html">
            <span class="notfound-suggest__num" aria-hidden="true">01</span>
            <span class="notfound-suggest__texts"><span class="notfound-suggest__name">La collection</span><span class="notfound-suggest__desc">Les 28 référentiels des Collèges</span></span>
            ${icon("arrow")}
          </a></li>
          <li><a class="notfound-suggest__link" href="guides.html">
            <span class="notfound-suggest__num" aria-hidden="true">02</span>
            <span class="notfound-suggest__texts"><span class="notfound-suggest__name">Les guides</span><span class="notfound-suggest__desc">Méthode, rangs A et B, ECOS, LCA</span></span>
            ${icon("arrow")}
          </a></li>
          <li><a class="notfound-suggest__link" href="gratuit.html">
            <span class="notfound-suggest__num" aria-hidden="true">03</span>
            <span class="notfound-suggest__texts"><span class="notfound-suggest__name">Les extraits offerts</span><span class="notfound-suggest__desc">Deux tomes entiers, en accès libre</span></span>
            ${icon("arrow")}
          </a></li>
        </ul>
      </nav>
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
          <p>Deux tomes complets, le guide ECOS, la banque de QCM et le carnet d’erreurs.</p>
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
    description: "La page demandée n’existe pas. Retrouvez les 28 référentiels EDN, le lecteur et les ressources offertes.",
    canonical: "/404",
    active: "",
    bodyClass: "page-404",
    body,
  })
);
