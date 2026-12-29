import { icon, page, writePage } from "./core.mjs";

/* Pages légales obligatoires pour la validation Paddle (Merchant of Record)
   + page de confirmation post-paiement (/merci.html). */

const cgvBody = `
<main id="main">
  <section class="page-hero">
    <div class="wrap wrap--narrow">
      <p class="eyebrow"><span class="eyebrow__num">Légal</span> Conditions Générales de Vente</p>
      <h1 class="display display--md">Conditions générales de vente &amp; mentions légales.</h1>
      <p class="lede">Édition 2026 — Dernière mise à jour : décembre 2026.</p>
    </div>
  </section>
  <section class="section section--flush">
    <div class="wrap wrap--narrow" style="line-height:1.7;">
      <h2 class="h3">1. Éditeur et marchand officiel (Merchant of Record)</h2>
      <p>Le site <strong>edn-store.vercel.app</strong> édite la collection numérique indépendante <strong>EDN — Référence médicale</strong>. Les commandes, la facturation, la collecte de la TVA et les remboursements sont assurés par notre partenaire marchand officiel <strong>Paddle.com Market Ltd</strong> (Judd House, 18-29 Mora Street, London EC1V 8BT, Royaume-Uni).</p>

      <h2 class="h3" style="margin-top:1.8rem;">2. Produits numériques et formats</h2>
      <p>Les ouvrages proposés sont des fichiers numériques pédagogiques (PDF, ePub 3 et Word éditable) destinés à la révision des Épreuves Dématérialisées Nationales (EDN) et des ECOS. Les caractéristiques détaillées (nombre de pages, chapitres, extraits gratuits) sont consultables avant tout achat.</p>

      <h2 class="h3" style="margin-top:1.8rem;">3. Prix et paiement</h2>
      <p>Les prix sont indiqués en euros (€), toutes taxes comprises (TVA applicable calculée automatiquement par Paddle selon votre pays de résidence). Le paiement est unique, sans abonnement ni renouvellement automatique, par carte bancaire, Apple Pay, Google Pay ou PayPal.</p>

      <h2 class="h3" style="margin-top:1.8rem;">4. Livraison immédiate</h2>
      <p>Les fichiers numériques sont mis à disposition immédiatement après la validation du paiement par Paddle (page de confirmation et reçu envoyé par e-mail).</p>

      <h2 class="h3" style="margin-top:1.8rem;">5. Licence d'utilisation personnelle</h2>
      <p>Chaque achat confère une licence personnelle, non exclusive et non cessible pour un usage strictement privé d'étude (consultation multi-appareils et impression personnelle autorisées). Toute redistribution, revente ou mise en ligne publique des fichiers est interdite.</p>

      <h2 class="h3" style="margin-top:1.8rem;">6. Avertissement médical</h2>
      <p>Les ouvrages sont des supports de synthèse pédagogique pour étudiants en médecine. Ils ne constituent pas un avis médical et ne se substituent ni aux enseignements universitaires ni aux recommandations officielles (HAS, Collèges).</p>

      <h2 class="h3" style="margin-top:1.8rem;">7. Contact</h2>
      <p>Pour toute demande relative à une commande ou aux fichiers : <a href="mailto:contact@edn-reference.fr">contact@edn-reference.fr</a>.</p>
    </div>
  </section>
</main>`;

writePage(
  "cgv.html",
  page({
    title: "Conditions Générales de Vente & Mentions légales | EDN",
    description: "Conditions générales de vente, mentions légales, licence d'utilisation et informations Paddle pour EDN — Référence médicale.",
    canonical: "/cgv",
    active: "",
    body: cgvBody,
  })
);

const refundBody = `
<main id="main">
  <section class="page-hero">
    <div class="wrap wrap--narrow">
      <p class="eyebrow"><span class="eyebrow__num">Garantie</span> Politique de remboursement</p>
      <h1 class="display display--md">Garantie satisfait ou remboursé — 30 jours.</h1>
      <p class="lede">Simple, claire et sans justification complexe.</p>
    </div>
  </section>
  <section class="section section--flush">
    <div class="wrap wrap--narrow" style="line-height:1.7;">
      <h2 class="h3">1. Délai de remboursement</h2>
      <p>Conformément aux exigences de notre partenaire de paiement <strong>Paddle</strong> et à notre engagement éditorial, vous disposez d'un délai de <strong>30 jours calendaires</strong> à compter de la date d'achat pour demander un remboursement intégral si les fichiers numériques ne correspondent pas à la description ou rencontrent un défaut technique.</p>

      <h2 class="h3" style="margin-top:1.8rem;">2. Comment demander un remboursement</h2>
      <p>Envoyez simplement votre numéro de transaction Paddle (présent sur votre reçu par e-mail) à <a href="mailto:contact@edn-reference.fr">contact@edn-reference.fr</a> ou utilisez le lien d'assistance Paddle directement sur votre facture.</p>

      <h2 class="h3" style="margin-top:1.8rem;">3. Délai de traitement</h2>
      <p>Les demandes sont traitées sous 24 à 48 heures ouvrées. Le remboursement est crédité automatiquement par Paddle sur le moyen de paiement utilisé lors de la commande (délai bancaire habituel : 3 à 5 jours ouvrés).</p>
    </div>
  </section>
</main>`;

writePage(
  "remboursement.html",
  page({
    title: "Politique de remboursement (30 jours) | EDN",
    description: "Garantie de remboursement sous 30 jours via Paddle sur tous les tomes et le pack EDN — Référence médicale.",
    canonical: "/remboursement",
    active: "",
    body: refundBody,
  })
);

const privacyBody = `
<main id="main">
  <section class="page-hero">
    <div class="wrap wrap--narrow">
      <p class="eyebrow"><span class="eyebrow__num">RGPD</span> Confidentialité</p>
      <h1 class="display display--md">Politique de confidentialité.</h1>
      <p class="lede">Collecte minimale, zéro revente de données.</p>
    </div>
  </section>
  <section class="section section--flush">
    <div class="wrap wrap--narrow" style="line-height:1.7;">
      <h2 class="h3">1. Données collectées</h2>
      <p>La navigation sur <strong>edn-store.vercel.app</strong> ne nécessite aucun compte. Lors d'un achat, votre adresse e-mail et vos informations de facturation sont traitées directement par <strong>Paddle.com Market Ltd</strong>, notre prestataire de paiement sécurisé conforme au RGPD et PCI-DSS. Nous n'avons jamais accès à vos numéros de carte bancaire.</p>

      <h2 class="h3" style="margin-top:1.8rem;">2. Finalité</h2>
      <p>Votre adresse e-mail sert exclusivement à livrer vos fichiers numériques, envoyer votre facture et vous prévenir des mises à jour gratuites de l'édition 2026.</p>

      <h2 class="h3" style="margin-top:1.8rem;">3. Vos droits (RGPD)</h2>
      <p>Vous pouvez à tout moment demander l'accès, la rectification ou la suppression de vos données en écrivant à <a href="mailto:contact@edn-reference.fr">contact@edn-reference.fr</a>.</p>
    </div>
  </section>
</main>`;

writePage(
  "confidentialite.html",
  page({
    title: "Politique de confidentialité & RGPD | EDN",
    description: "Protection des données personnelles et conformité RGPD pour EDN — Référence médicale.",
    canonical: "/confidentialite",
    active: "",
    body: privacyBody,
  })
);

const merciBody = `
<main id="main">
  <section class="page-hero">
    <div class="wrap wrap--narrow">
      <p class="eyebrow"><span class="eyebrow__num">Confirmation</span> Paiement validé</p>
      <h1 class="display display--md">Merci pour votre commande.</h1>
      <p class="lede" data-merci-msg>Votre paiement Paddle est confirmé. Votre facture et votre lien de téléchargement ont été envoyés à votre adresse e-mail.</p>
      <div style="margin-top:1.6rem;display:flex;flex-wrap:wrap;gap:12px;">
        <a class="btn" href="gratuit.html">Accéder aux bonus offerts ${icon("arrow")}</a>
        <a class="link-arrow" href="reader.html?book=10-geriatrie">Ouvrir le lecteur en ligne ${icon("arrow")}</a>
      </div>
      <p style="margin-top:1.5rem;font-size:.9rem;color:#5f666f;">Un souci avec votre téléchargement ? Écrivez à <a href="mailto:contact@edn-reference.fr">contact@edn-reference.fr</a> en indiquant votre référence de transaction <strong data-merci-tx>—</strong>.</p>
    </div>
  </section>
</main>
<script>
  (function () {
    var q = new URLSearchParams(location.search);
    var tx = q.get("tx");
    var el = document.querySelector("[data-merci-tx]");
    if (tx && el) el.textContent = tx;
  })();
</script>`;

writePage(
  "merci.html",
  page({
    title: "Commande confirmée | EDN — Référence médicale",
    description: "Confirmation de paiement Paddle et accès à vos référentiels EDN 2026.",
    canonical: "/merci",
    active: "",
    robots: "noindex, nofollow",
    body: merciBody,
  })
);
