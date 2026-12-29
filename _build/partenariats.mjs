import { SUPPORT_EMAIL, icon, page, writePage } from "./core.mjs";

const mailCorpo = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent("Partenariat Corpo Médecine — EDN 2026")}`;
const mailCreator = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent("Partenariat Créateur / Tuteur — EDN 2026")}`;

const body = `
<main id="main">
  <section class="page-hero">
    <div class="wrap wrap--narrow">
      <h1 class="display display--md">Partenariats Corpos Médecine &amp; Créateurs.</h1>
      <p class="lede">Nous collaborons avec les corporations étudiantes (réseau ANEMF), tutorats, conférenciers et créateurs médecine pour rendre les 28 référentiels EDN Édition 2.0 accessibles à chaque promotion.</p>
      <div class="hero__actions" style="margin-top:24px;">
        <a class="btn" href="${mailCorpo}">Contacter le pôle partenariats ${icon("arrow")}</a>
        <a class="link-arrow" href="index.html#lecteur">Auditer les 28 tomes en direct ${icon("arrow")}</a>
      </div>
    </div>
  </section>

  <section class="section section--flush">
    <div class="wrap">
      <div class="partner-grid">
        <article class="partner-card partner-card--primary">
          <p class="partner-card__tag">Corporations &amp; BDE Médecine (ANEMF)</p>
          <h2 class="h3">Offre Promotion &amp; Trésorerie Corpo</h2>
          <p class="partner-card__lede">Un partenariat sans engagement et sans avance de frais pour équiper vos DFASM1, DFASM2 et DFASM3 tout en finançant vos événements étudiants.</p>
          <ul class="partner-card__list">
            <li><strong>Cadeau immédiat pour toute la promo :</strong> 2 tomes complets offerts (LCA 147 p. + Neurologie 224 p.) + Guide des 15 stations ECOS à 0 €.</li>
            <li><strong>Code promo exclusif (-20 %) :</strong> le pack intégral des 28 tomes passe de 79 € à <strong>63 €</strong> (soit 2,25 € / tome).</li>
            <li><strong>Reversement trésorerie :</strong> <strong>10 € reversés</strong> directement à votre association sur chaque pack commandé.</li>
            <li><strong>Option commande groupée (≥ 15 étudiants) :</strong> tarif préférentiel à <strong>49 € / étudiant</strong> avec facturation unique.</li>
          </ul>
          <div class="partner-card__foot">
            <a class="btn btn--sm" href="${mailCorpo}">Activer un code Corpo ${icon("arrow")}</a>
            <span class="partner-card__note">Réponse sous 24 h · PDF complet d'évaluation envoyé sur demande</span>
          </div>
        </article>

        <article class="partner-card">
          <p class="partner-card__tag">Créateurs Médecine, Studygrams &amp; Conférenciers</p>
          <h2 class="h3">Programme Ambassadeur &amp; Affiliation</h2>
          <p class="partner-card__lede">Vous partagez vos révisions sur Instagram, TikTok, YouTube ou animez un tutorat EDN ? Testez d'abord l'intégralité de la collection gratuitement.</p>
          <ul class="partner-card__list">
            <li><strong>Accès intégral offert :</strong> les 28 tomes Édition 2.0 (PDF iPad, ePub 3, Word) offerts sans obligation de publication.</li>
            <li><strong>Avantage communauté (-15 %) :</strong> code personnel réservé à vos abonnés ou étudiants.</li>
            <li><strong>Commission transparente :</strong> <strong>30 % reversés</strong> sur chaque pack vendu (~18 à 20 € net par vente), suivi mensuel clair.</li>
            <li><strong>Kit visuel prêt à l'emploi :</strong> extraits HD, visuels Avant/Après et lien lecteur PDF interactif.</li>
          </ul>
          <div class="partner-card__foot">
            <a class="btn btn--sm" href="${mailCreator}">Recevoir le pack test gratuit ${icon("arrow")}</a>
            <span class="partner-card__note">Ouvert dès 1 000 abonnés · zéro exclusivité</span>
          </div>
        </article>
      </div>
    </div>
  </section>

  <section class="section">
    <div class="wrap wrap--narrow">
      <div class="section__head">
        <h2 class="h2">Comment vérifier la qualité éditoriale en 2 minutes.</h2>
        <p class="lede">Avant tout partenariat, votre VP Pédagogie ou vos tuteurs peuvent inspecter librement la collection complète :</p>
      </div>
      <ul class="partner-steps">
        <li><strong>1. Feuilleter les 28 volumes en ligne :</strong> ouvrez le <a href="index.html#lecteur" style="text-decoration:underline;text-underline-offset:3px;">lecteur PDF interactif</a> (sommaire paginé, tableaux, photos cliniques, badges Rang A/B).</li>
        <li><strong>2. Télécharger 2 tomes entiers (0 €) :</strong> testez <a href="gratuit.html" style="text-decoration:underline;text-underline-offset:3px;">LCA (147 pages) et Neurologie (224 pages)</a> directement dans GoodNotes, Notability ou Apple Books.</li>
        <li><strong>3. Demander un tome supplémentaire :</strong> écrivez à <a href="mailto:${SUPPORT_EMAIL}" style="text-decoration:underline;text-underline-offset:3px;">${SUPPORT_EMAIL}</a> avec le nom de votre faculté ou compte pour recevoir immédiatement la spécialité de votre choix.</li>
      </ul>
    </div>
  </section>
</main>`;

writePage(
  "partenariats.html",
  page({
    title: "Partenariats Corpos Médecine (ANEMF) & Créateurs | EDN — Référence médicale",
    description: "Partenariats officiels pour les corporations étudiantes de médecine (code -20 % + 10 € reversés à la trésorerie) et créateurs Studygram/MedTok (30 % de commission).",
    canonical: "/partenariats",
    active: "partenariats",
    body,
  })
);
