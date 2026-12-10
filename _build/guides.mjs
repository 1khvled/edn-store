import {
  BOOKS,
  PACK_URL,
  SITE,
  SHORT_COLLEGE,
  TOTAL_PAGES,
  TOTAL_TABLES,
  cover,
  escapeHtml,
  icon,
  pad,
  page,
} from "./core.mjs";
import fs from "node:fs";
import path from "node:path";

/* Le pôle acquisition : des pages qui répondent à ce que les étudiants
   tapent vraiment (« réviser les EDN », « rangs A et B », « ECOS »,
   « référentiels des Collèges »), et qui renvoient vers les 28 tomes.
   Aucune donnée inventée : uniquement ce que le programme contient. */

const T = (slug) => BOOKS.find((b) => b.slug === slug);
const link = (slug) => {
  const b = T(slug);
  return `<a href="livre-${b.slug}.html">${escapeHtml(b.title)}</a>`;
};

// Durée estimée à partir des mots du corps (~200 mots/min, lecture d’étude).
function readingMinutes(a) {
  const words = a.body.replace(/<[^>]*>/g, " ").split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

const articles = [
  {
    slug: "reviser-les-edn",
    title: "Réviser les EDN : la méthode qui tient sur douze mois",
    description:
      "Comment organiser une année de révision EDN : découpage par Collège, rangs A et B, répétition espacée, carnet d'erreurs et QCM. Méthode concrète, sans promesse.",
    kicker: "Méthode",
    updated: "2026-12-10",
    body: `
      <p class="guide-lede">Le programme des EDN n'est pas infini : il tient en 28 référentiels de Collèges. Ce qui est infini, c'est le nombre de façons de le relire sans le retenir. Voici une organisation qui suppose une chose simple : vous ne lirez pas tout deux fois, donc chaque passage doit produire une trace.</p>

      <h2>1. Découper par Collège, pas par chapitre</h2>
      <p>Un chapitre isolé se révise mal : il n'a ni début ni fin, et vous ne savez jamais s'il est « fait ». Un référentiel de Collège, lui, a une fin. Découpez l'année en blocs de 2 à 3 Collèges, chacun avec une date de sortie. ${link("11-digestif")} et ${link("04-cardiologie")} ne se travaillent pas au même rythme — l'un est un désert de tableaux, l'autre une forêt de scores.</p>

      <h2>2. Trier par rang avant de lire</h2>
      <p>Les rangs A et B ne sont pas une hiérarchie de prestige, ce sont des priorités de révision. Un rang A mal su coûte plus cher qu'un rang B ignoré. Tant que vous lisez linéairement, vous passez le même temps sur les deux.</p>

      <h2>3. Le cycle 1 – 3 – 7 – 21</h2>
      <p>Une séance de découverte, puis trois retours espacés. Le support du retour n'est pas le cours : c'est votre fiche d'erreurs. Relire un texte que vous connaissez déjà donne une impression de maîtrise qui ne résiste pas à la première question à choix multiple.</p>

      <h2>4. Le carnet d'erreurs est le vrai support</h2>
      <p>Chaque question ratée produit une ligne : la notion, le piège, la correction. Au bout de trois mois, ce carnet vaut plus que vos notes, parce qu'il ne contient que ce que vous ne savez pas. C'est la raison pour laquelle nous l'offrons avec la banque de QCM.</p>

      <h2>5. Une semaine type</h2>
      <p>Trois séances de découverte, deux séances de QCM, une séance de relecture d'erreurs, un jour sans révision. Le jour sans révision n'est pas un luxe : c'est ce qui rend les cinq autres possibles. Si votre semaine ne tient pas sur un papier, elle ne tiendra pas sur douze mois.</p>

      <h2>6. Ce que la mise en page change</h2>
      <p>Un référentiel de 650 pages composé comme un livre — marges, folios, tableaux alignés — se travaille assis, au feuilleteur, avec un crayon. Le même texte en colonne de forum se lit en diagonale. La forme n'est pas un détail : elle décide de la vitesse à laquelle vous abandonnez.</p>

      <div class="guide-cta">
        <p><b>Les 28 référentiels, composés comme un livre.</b> ${TOTAL_PAGES.toLocaleString("fr-FR")} pages, ${TOTAL_TABLES.toLocaleString("fr-FR")} tableaux.</p>
        <a class="btn btn--sm" href="catalogue.html">Voir la collection ${icon("arrow")}</a>
      </div>`,
    faq: [
      ["Combien d'heures par jour faut-il réviser ?", "Il n'existe pas de chiffre universel : un interne qui travaille et un externe à plein temps n'ont pas le même budget. Ce qui compte est la régularité et la trace écrite de chaque séance, pas le total horaire."],
      ["Faut-il lire tous les Collèges en entier ?", "Non. Il faut lire les rangs A en entier, traiter les rangs B en priorité sur les spécialités que vous visez, et accepter de laisser des chapitres en survol. Un programme « fini » à 80 % et révisé vaut mieux qu'un programme lu à 100 % et oublié."],
      ["Papier ou écran ?", "Les deux, pour des usages différents : l'écran pour chercher et faire des QCM, le papier pour la fiche d'erreurs et les tableaux à annoter. Le format compte moins que le fait de revenir dessus."],
    ],
    takeaways: [
      "Découpez l’année en blocs de Collèges datés, jamais en chapitres sans fin.",
      "Tenez un carnet d’erreurs : chaque QCM raté devient une ligne à retravailler.",
      "Gardez le cycle 1 – 3 – 7 – 21 et un jour sans révision chaque semaine.",
    ],
    related: ["01-lca", "03-infectiologie", "23-psychiatrie"],
  },
  {
    slug: "rangs-a-et-b",
    title: "Rangs A et rangs B : ce que ça change vraiment dans vos révisions",
    description:
      "Rang A (socle) et rang B (différenciation) dans les référentiels des Collèges : définition, usage pour prioriser, et les trois erreurs classiques.",
    kicker: "Programme",
    updated: "2026-12-10",
    body: `
      <p class="guide-lede">Dans chaque référentiel de Collège, les items sont classés en deux rangs. Ce n'est pas une notation de difficulté : c'est une indication de ce que tout médecin doit savoir, et de ce qui distingue les candidats entre eux.</p>

      <h2>Rang A : le socle</h2>
      <p>Un item de rang A est censé être maîtrisé par tout étudiant, quelle que soit la spécialité visée. Ce sont les définitions, les critères diagnostiques, les prises en charge de première ligne. Les rangs A sont aussi ceux sur lesquels les distracteurs sont les plus vicieux, parce qu'ils sont supposés connus.</p>

      <h2>Rang B : la différenciation</h2>
      <p>Un item de rang B distingue : il porte sur les situations plus rares, les examens de deuxième intention, les nuances de prise en charge. Les rangs B ne s'apprennent pas avant les rangs A ; ils se travaillent quand le socle tient.</p>

      <h2>Trois erreurs classiques</h2>
      <ol class="guide-list">
        <li><b>Traiter les rangs B comme du bonus.</b> Ils pèsent lourd dans la différenciation et sont souvent plus « rentables » que des rangs A déjà sus.</li>
        <li><b>Apprendre le rang sans la raison.</b> Un item appris comme une liste se rate dès que l'énoncé change un mot.</li>
        <li><b>Ne pas annoter le rang dans ses fiches.</b> Si votre fiche ne dit pas si c'est A ou B, vous la relirez au même rythme, et vous perdrez l'avantage de la classification.</li>
      </ol>

      <h2>Ce que ça change dans le temps disponible</h2>
      <p>Sur un référentiel de 400 pages, la part de rang B varie fortement d'un Collège à l'autre. Le classement ne vous dit pas quoi sauter : il vous dit dans quel ordre revenir quand il reste trois jours avant une échéance. C'est une règle de tri, pas une autorisation d'ignorer.</p>

      <h2>Comment l'utiliser concrètement</h2>
      <p>Sur chaque fiche, écrivez le rang en marge dès la première lecture. Puis construisez deux files : une file A à réviser jusqu'à zéro erreur, une file B à réviser par vagues. C'est exactement ce que propose la collection : chaque tome conserve le découpage et les mentions de rang du Collège.</p>

      <div class="guide-cta">
        <p><b>Un exemple de découpage réel</b> — ${link("01-lca")}, ${link("04-cardiologie")}, ${link("15-endocrinologie")}.</p>
        <a class="btn btn--sm" href="catalogue.html">Ouvrir un tome ${icon("arrow")}</a>
      </div>`,
    faq: [
      ["Les rangs A et B sont-ils officiels ?", "La classification par rangs vient des référentiels de Collèges et de la réforme du 2e cycle. Elle est reprise telle quelle dans la collection, tome par tome."],
      ["Faut-il ignorer les rangs B si on vise une spécialité ?", "Non : les rangs B sont précisément ce qui distingue les candidats. Il faut les travailler, mais après le socle, et en priorité sur les spécialités visées."],
    ],
    takeaways: [
      "Rang A : socle à maîtriser partout. Rang B : différenciation, après le socle.",
      "Notez le rang sur chaque fiche dès la première lecture.",
      "Le rang sert à trier quand le temps manque, pas à ignorer un item.",
    ],
    related: ["04-cardiologie", "15-endocrinologie", "08-hematologie"],
  },
  {
    slug: "preparer-les-ecos",
    title: "ECOS : préparer les stations sans y passer l'année",
    description:
      "Comment aborder les ECOS : structure d'une station, grille d'évaluation, annonce et communication, entraînement à deux. Méthode et erreurs à éviter.",
    kicker: "ECOS",
    updated: "2026-12-10",
    body: `
      <p class="guide-lede">Les ECOS ne testent pas ce que vous savez, mais ce que vous faites avec ce que vous savez, en sept minutes, devant quelqu'un qui joue un rôle. C'est une compétence, donc ça s'entraîne — et ça ne s'entraîne pas en relisant.</p>

      <h2>Ce qu'une station évalue</h2>
      <p>Chaque station suit une trame : une situation, un rôle à tenir, une grille. La grille récompense des gestes observables — se présenter, annoncer, vérifier la compréhension, proposer — et pénalise les mêmes choses à chaque fois : parler sans examiner, examiner sans parler, oublier de conclure.</p>

      <h2>Les trois erreurs qui coûtent le plus</h2>
      <ol class="guide-list">
        <li><b>Entrer dans le technique avant l'annonce.</b> Une station se perd dans les dix premières secondes si le cadre n'est pas posé.</li>
        <li><b>Parler à l'examinateur au lieu du patient.</b> Le jeu de rôle est noté sur la relation, pas sur la récitation.</li>
        <li><b>Ne pas conclure.</b> Une station sans synthèse ni proposition se termine sur une impression d'inachevé, même si tout a été fait.</li>
      </ol>

      <h2>S'entraîner à deux, chronomètre en main</h2>
      <p>Un binôme, une station, sept minutes, puis la grille remplie ensemble. L'intérêt n'est pas la note : c'est d'entendre, en jouant le patient, ce que l'autre oublie systématiquement. Trois stations par semaine suffisent si elles sont corrigées.</p>

      <h2>La grille, décortiquée</h2>
      <p>Une grille se lit en trois colonnes mentales : ce que vous faites (gestes techniques), ce que vous dites (annonce, reformulation, explication), et ce que vous vérifiez (sécurité, compréhension, adhésion). La plupart des points perdus ne viennent pas de la technique mais de la deuxième colonne : un geste juste, jamais annoncé, rapporte moins qu'un geste simple expliqué.</p>
      <p>Entraînez-vous à verbaliser à voix haute, même seul. « Je vais vous examiner l'abdomen, cela peut être désagréable, dites-moi si c'est trop fort. » Cette phrase-là vaut des points dans presque toutes les stations, et elle ne s'invente pas le jour de l'examen.</p>

      <h2>La veille et le jour même</h2>
      <p>La veille, une seule chose : relire trois grilles et dormir. Pas de nouvelle station, pas de révision de dernière minute — elles augmentent le stress et dégradent l'annonce, qui est justement notée. Le jour même, arrivez en avance, lisez la trame deux fois avant d'entrer, et gardez les dix premières secondes pour vous présenter et poser le cadre.</p>

      <div class="guide-cta">
        <p><b>Le guide des 15 stations</b> — déroulé, points éliminatoires, grille. Offert.</p>
        <a class="btn btn--sm" href="gratuit.html">Le télécharger ${icon("arrow")}</a>
      </div>`,
    faq: [
      ["Combien de stations faut-il travailler ?", "Mieux vaut dix stations corrigées en profondeur que cinquante enchaînées. La progression vient de la correction, pas du volume."],
      ["Faut-il connaître par cœur les grilles ?", "Non, il faut connaître les gestes qu'elles récompensent : annoncer, examiner en parlant, reformuler, proposer une conduite. Les grilles changent, ces gestes non."],
    ],
    takeaways: [
      "Posez le cadre dès les dix premières secondes : présentation, annonce, vérification.",
      "Parlez au patient, examinez en verbalisant, puis concluez avec une proposition.",
      "Entraînez-vous à deux, chronomètre en main, et corrigez avec la grille.",
    ],
    related: ["06-urgences", "07-medecine-interne", "20-mt-sp-ml-therapeutique"],
  },
  {
    slug: "28-referentiels-des-colleges",
    title: "Les 28 référentiels des Collèges, dans l'ordre du programme",
    description:
      "La liste complète des 28 référentiels EDN, Collège par Collège, avec le nombre de pages de chaque tome et un accès direct à l'extrait.",
    kicker: "Programme",
    updated: "2026-12-10",
    body: `
      <p class="guide-lede">Le programme des EDN est couvert par les référentiels des Collèges d'enseignants. Ils sont ici réunis en 28 tomes, dans l'ordre du programme R2C, chacun avec son nombre de pages composées.</p>

      <h2>La liste</h2>
      <ol class="guide-index">
        ${BOOKS.map(
          (b) => `<li>
            <a href="livre-${b.slug}.html">
              <span class="guide-index__n">${pad(b.n)}</span>
              <span class="guide-index__t">${escapeHtml(b.title)}</span>
              <span class="guide-index__c">${escapeHtml(SHORT_COLLEGE[b.slug] || "")}</span>
              <span class="guide-index__p">${b.pages.toLocaleString("fr-FR")} p.</span>
            </a>
          </li>`
        ).join("")}
      </ol>

      <h2>Pourquoi 28 et pas 26 ou 30</h2>
      <p>Le découpage suit les Collèges eux-mêmes, pas une répartition arbitraire : une spécialité peut avoir plusieurs Collèges (santé publique, thérapeutique, médecine légale) et certains domaines sont transversaux. C'est ce découpage qui rend les tomes utilisables en révision : un Collège = une unité de travail.</p>

      <div class="guide-cta">
        <p><b>${TOTAL_PAGES.toLocaleString("fr-FR")} pages</b>, ${TOTAL_TABLES.toLocaleString("fr-FR")} tableaux, ${BOOKS.length} volumes — ou 79 € pour l'ensemble.</p>
        <a class="btn btn--sm" href="pack.html">Le pack complet ${icon("arrow")}</a>
      </div>`,
    faq: [
      ["Les 28 tomes couvrent-ils tout le programme ?", "Ils reprennent les 28 référentiels des Collèges qui structurent le programme du 2e cycle. C'est le découpage officiel des enseignants, pas une sélection."],
      ["Peut-on acheter un seul tome ?", "Oui, 20 tomes sont vendus à l'unité. Six tomes ne le sont pas et sont réunis dans le pack, avec les deux tomes offerts."],
    ],
    takeaways: [
      "Le programme tient en 28 référentiels de Collèges, réunis en 28 tomes.",
      "Un Collège est une unité de travail : un début et une fin identifiables.",
      "La liste donne, pour chaque tome, son Collège et son nombre de pages.",
    ],
    related: ["02-neurologie", "26-gynecologie", "27-pediatrie"],
  },
  {
    slug: "lca-lire-un-article",
    title: "LCA : lire un article scientifique en douze minutes",
    description:
      "Méthode de lecture critique d'article : la structure IMRAD, les six questions à se poser, les biais à repérer, et comment répondre vite.",
    kicker: "LCA",
    updated: "2026-12-10",
    body: `
      <p class="guide-lede">Une LCA ne demande pas de comprendre toute la biostatistique : elle demande de savoir si la conclusion tient. Douze minutes suffisent si vous lisez dans le bon ordre — qui n'est jamais l'ordre de la page.</p>

      <h2>Lire dans cet ordre</h2>
      <ol class="guide-list">
        <li><b>Le titre et le résumé</b> : quel type d'étude, quelle population, quel critère de jugement ?</li>
        <li><b>Les tableaux</b> : les effectifs, les caractéristiques de base, les résultats principaux. C'est là que se cachent les incohérences.</li>
        <li><b>La méthode</b> : randomisation, aveugle, perdus de vue, analyse en intention de traiter.</li>
        <li><b>La discussion</b> : ce que les auteurs admettent eux-mêmes comme limites.</li>
      </ol>

      <h2>Les six questions qui suffisent</h2>
      <p>Quelle est la question posée ? La population est-elle celle de l'énoncé ? Le critère de jugement est-il dur ou intermédiaire ? Les groupes sont-ils comparables ? Les perdus de vue changent-ils la conclusion ? Le résultat est-il significatif et cliniquement utile ?</p>

      <h2>Le piège du critère intermédiaire</h2>
      <p>Un article peut démontrer une baisse de la pression artérielle sans démontrer une baisse des événements cardiovasculaires. Ce n'est pas une erreur de l'article, c'est une erreur de lecture. Repérez toujours si le critère principal est un événement ou un marqueur.</p>

      <h2>Les annexes valent le détour</h2>
      <p>Le protocole, les critères d'inclusion détaillés et les analyses en sous-groupes sont souvent relégués en annexe — et c'est là que se trouvent les réserves que la discussion minimise. Si un sous-groupe est mis en avant dans l'article alors qu'il n'était pas prévu au protocole, c'est une analyse exploratoire, pas une démonstration.</p>

      <h2>Répondre sans se noyer</h2>
      <p>Une question de LCA se traite en trois temps : ce que montre l'étude, ce qui limite la conclusion, ce qu'on peut en faire. Deux phrases par temps, appuyées sur un chiffre du tableau, suffisent. Les copies qui perdent des points sont celles qui racontent l'article au lieu de le juger.</p>

      <div class="guide-cta">
        <p><b>Le tome 01 est offert en entier</b> — 345 pages, méthode, types d'étude, biais, NSN.</p>
        <a class="btn btn--sm" href="livre-01-lca.html">Voir le tome ${icon("arrow")}</a>
      </div>`,
    faq: [
      ["Faut-il lire les résultats en détail ?", "Oui, mais après les tableaux : ce sont eux qui donnent les effectifs et les critères, et ils contredisent parfois le texte."],
      ["Comment repérer un biais de sélection ?", "En regardant qui est inclus, qui est exclu et comment les groupes ont été constitués. Si la constitution n'est pas décrite, le biais ne peut pas être écarté."],
    ],
    takeaways: [
      "Lisez dans l’ordre : titre, tableaux, méthode, discussion, puis annexes.",
      "Posez six questions : population, critère, comparabilité, perdus de vue, significativité, utilité.",
      "Distinguez critère-événement et critère intermédiaire avant de conclure.",
    ],
    related: ["01-lca", "20-mt-sp-ml-therapeutique", "03-infectiologie"],
  },
];

function articleHead(a) {
  const url = `${SITE}/guide-${a.slug}`;
  return JSON.stringify({
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        headline: a.title,
        description: a.description,
        inLanguage: "fr",
        datePublished: a.updated,
        dateModified: a.updated,
        mainEntityOfPage: url,
        author: { "@type": "Organization", name: "EDN — Référence médicale" },
        publisher: { "@type": "Organization", name: "EDN — Référence médicale" },
        image: `${SITE}/covers/01-lca.jpg`,
        about: a.kicker,
      },
      {
        "@type": "FAQPage",
        mainEntity: a.faq.map(([q, ans]) => ({
          "@type": "Question",
          name: q,
          acceptedAnswer: { "@type": "Answer", text: ans },
        })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Accueil", item: SITE },
          { "@type": "ListItem", position: 2, name: "Guides", item: `${SITE}/guides` },
          { "@type": "ListItem", position: 3, name: a.title, item: url },
        ],
      },
    ],
  });
}

function articlePage(a) {
  const faq = a.faq
    .map(
      ([q, ans]) => `<details class="faq__item">
        <summary>${escapeHtml(q)}</summary>
        <div class="faq__a"><p>${escapeHtml(ans)}</p></div>
      </details>`
    )
    .join("");
  const related = a.related
    .map((s) => T(s))
    .filter(Boolean)
    .map(
      (b) => `<a class="shelf__item" href="livre-${b.slug}.html">
        <span class="shelf__cover"><picture class="cover-pic"><source type="image/webp" srcset="covers/${b.slug}-640.webp 640w, covers/${b.slug}-960.webp 960w" sizes="200px"><img src="${cover(b)}" alt="Couverture — ${escapeHtml(b.title)}" width="1600" height="2560" loading="lazy" decoding="async"></picture></span>
        <span class="shelf__meta"><span class="shelf__num">${pad(b.n)}</span><span class="shelf__name">${escapeHtml(b.title)}</span></span>
      </a>`
    )
    .join("");
  const takeaways = a.takeaways
    .map((t) => `<li>${escapeHtml(t)}</li>`)
    .join("");

  const body = `
<main id="main">
  <section class="page-hero guide-hero">
    <div class="wrap">
      <nav class="crumbs" aria-label="Fil d'Ariane">
        <a href="index.html">Accueil</a><span aria-hidden="true">/</span>
        <a href="guides.html">Guides</a><span aria-hidden="true">/</span>
        <span aria-current="page">${escapeHtml(a.kicker)}</span>
      </nav>
      <p class="eyebrow"><span class="eyebrow__num">Guide</span> ${escapeHtml(a.kicker)}</p>
      <h1 class="display display--md guide-title">${escapeHtml(a.title)}</h1>
      <p class="lede guide-standfirst">${escapeHtml(a.description)}</p>
    </div>
  </section>

  <section class="section section--flush">
    <div class="wrap guide-layout">
      <article class="guide-body">${a.body}
        <div class="guide-takeaways">
          <p class="guide-takeaways__label">À retenir en 3 points</p>
          <ul class="guide-takeaways__list">${takeaways}</ul>
        </div>
      </article>
      <aside class="guide-aside">
        <p class="guide-aside__label">À lire ensuite</p>
        <ul class="guide-aside__list">
          ${articles
            .filter((x) => x.slug !== a.slug)
            .map((x) => `<li><a href="guide-${x.slug}.html">${escapeHtml(x.title)}</a></li>`)
            .join("")}
        </ul>
        <div class="guide-aside__pack">
          <p><b>Les 28 tomes, 79 €.</b> Word, PDF, ePub.</p>
          <a class="link-arrow" href="pack.html">Voir le pack ${icon("arrow")}</a>
          <a class="link-arrow guide-aside__calc" href="pourquoi-le-pack.html">Pourquoi 79 € ${icon("arrow")}</a>
        </div>
      </aside>
    </div>
  </section>

  <section class="section section--flush">
    <div class="wrap">
      <h2 class="h3 faq__title">Questions fréquentes</h2>
      <div class="faq">${faq}</div>
    </div>
  </section>

  <section class="section">
    <div class="wrap">
      <div class="section__head">
        <p class="eyebrow"><span class="eyebrow__num">Tomes</span> Liés à ce guide</p>
        <h2 class="h2">Trois volumes pour aller plus loin.</h2>
      </div>
      <div class="shelf shelf--static">${related}</div>
    </div>
  </section>
</main>`;

  return page({
    title: `${a.title} | EDN — Référence médicale`,
    description: a.description,
    canonical: `/guide-${a.slug}`,
    active: "guides",
    body,
    schema: articleHead(a),
    bodyClass: "guide",
  });
}

const hub = `
<main id="main">
  <section class="page-hero">
    <div class="wrap">
      <nav class="crumbs" aria-label="Fil d'Ariane">
        <a href="index.html">Accueil</a><span aria-hidden="true">/</span>
        <span aria-current="page">Guides</span>
      </nav>
      <p class="eyebrow"><span class="eyebrow__num">Guides</span> Méthode, programme, ECOS</p>
      <h1 class="display display--md">Réviser les EDN, sans se raconter d'histoires.</h1>
      <p class="lede page-hero__lede">Cinq guides courts, écrits pour être appliqués le soir même : comment organiser l'année, ce que les rangs A et B changent, comment préparer les ECOS, la liste des 28 référentiels, et une méthode de LCA en douze minutes.</p>
    </div>
  </section>

  <section class="section section--flush">
    <div class="wrap">
      <div class="guide-start">
        <p class="eyebrow"><span class="eyebrow__num">Débuter</span> Par où commencer</p>
        <h2 class="guide-start__title">Trois guides, dans l’ordre.</h2>
        <p class="guide-start__intro">Avant les guides d’entraînement aux ECOS et à la LCA, trois lectures posent le programme, la méthode et les priorités.</p>
        <ol class="guide-start__steps">
          <li class="guide-start__step">
            <span class="guide-start__n">01</span>
            <span class="guide-start__text">
              <a class="guide-start__link" href="guide-28-referentiels-des-colleges.html">Voir les 28 référentiels</a>
              <span class="guide-start__desc">Le programme entier, Collège par Collège, dans l’ordre du programme R2C.</span>
            </span>
          </li>
          <li class="guide-start__step">
            <span class="guide-start__n">02</span>
            <span class="guide-start__text">
              <a class="guide-start__link" href="guide-reviser-les-edn.html">Organiser l’année sur douze mois</a>
              <span class="guide-start__desc">Découpage par Collège, répétition espacée et carnet d’erreurs, semaine après semaine.</span>
            </span>
          </li>
          <li class="guide-start__step">
            <span class="guide-start__n">03</span>
            <span class="guide-start__text">
              <a class="guide-start__link" href="guide-rangs-a-et-b.html">Prioriser avec les rangs A et B</a>
              <span class="guide-start__desc">Le socle d’abord, la différenciation ensuite — puis les ECOS et la LCA, selon votre échéance.</span>
            </span>
          </li>
        </ol>
      </div>
    </div>
  </section>

  <section class="section section--flush">
    <div class="wrap">
      <div class="guide-cards">
        ${articles
          .map(
            (a, i) => `<a class="guide-card" href="guide-${a.slug}.html">
          <span class="guide-card__n">${pad(i + 1)}</span>
          <span class="guide-card__kicker">${escapeHtml(a.kicker)}</span>
          <span class="guide-card__title">${escapeHtml(a.title)}</span>
          <span class="guide-card__text">${escapeHtml(a.description)}</span>
          <span class="guide-card__meta">${readingMinutes(a)} min de lecture</span>
          <span class="guide-card__more">Lire ${icon("arrow")}</span>
        </a>`
          )
          .join("")}
      </div>
    </div>
  </section>

  <section class="section">
    <div class="wrap">
      <div class="section__head">
        <p class="eyebrow"><span class="eyebrow__num">Suite</span> La collection</p>
        <h2 class="h2">Les 28 référentiels, composés comme un livre.</h2>
        <p class="lede">${TOTAL_PAGES.toLocaleString("fr-FR")} pages, ${TOTAL_TABLES.toLocaleString("fr-FR")} tableaux, un lecteur qui ouvre chaque tome sans quitter la page.</p>
      </div>
      <div class="section__foot" style="margin-top:0">
        <a class="btn" href="catalogue.html">Voir la collection ${icon("arrow")}</a>
        <a class="link-arrow" href="pack.html">Le pack — 79 € ${icon("arrow")}</a>
      </div>
    </div>
  </section>
</main>`;

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname).replace(/^\/([A-Za-z]:)/, "$1"), "..");

fs.writeFileSync(path.join(root, "guides.html"), page({
  title: "Guides EDN : méthode, programme, ECOS | EDN — Référence médicale",
  description:
    "Cinq guides pour réviser les EDN : organiser l'année, rangs A et B, ECOS, la liste des 28 référentiels et la lecture critique d'article.",
  canonical: "/guides",
  active: "guides",
  body: hub,
  schema: JSON.stringify({
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Guides EDN",
    url: `${SITE}/guides`,
    hasPart: articles.map((a) => ({
      "@type": "Article",
      headline: a.title,
      url: `${SITE}/guide-${a.slug}`,
    })),
  }),
  bodyClass: "guide",
}), "utf8");

for (const a of articles) {
  fs.writeFileSync(path.join(root, `guide-${a.slug}.html`), articlePage(a), "utf8");
}
console.log(`wrote 1 hub + ${articles.length} guides`);
