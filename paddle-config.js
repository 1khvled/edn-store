/* ==========================================================================
   EDN — Configuration Paddle Billing v2
   ==========================================================================
   1. Lancez `PADDLE_API_KEY=... PADDLE_CLIENT_TOKEN=... node tooling/paddle-setup.mjs`
      pour créer automatiquement les produits/prix et remplir ce fichier.
   2. Ou collez directement votre Client-side Token (`live_...` / `test_...`)
      et vos `pri_...` depuis Paddle -> Developer Tools -> Authentication.
   ========================================================================== */
window.EDN_PADDLE = {
  environment: "production", // "sandbox" ou "production"
  clientToken: "",           // ex. "live_xxxxxxxxxxxxxxxxxxxxxxxxxx"
  successUrl: "https://edn-store.vercel.app/merci.html",
  supportEmail: "contact@edn-reference.fr",
  prices: {
    pack: "",                // Pack intégral 28 tomes — 79,00 EUR
    "03-infectiologie": "",
    "04-cardiologie": "",
    "05-pneumologie": "",
    "06-urgences": "",
    "07-medecine-interne": "",
    "08-hematologie": "",
    "09-dermatologie": "",
    "10-geriatrie": "",
    "11-digestif": "",
    "12-urologie": "",
    "13-nephrologie": "",
    "14-douleur-anesthesie": "",
    "15-endocrinologie": "",
    "16-nutrition-activite-physique": "",
    "17-rhumatologie": "",
    "18-orthopedie": "",
    "19-ophtalmologie": "",
    "24-orl": "",
    "25-cmf": "",
    "26-gynecologie": ""
  }
};
