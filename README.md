# 🩺 EDN & ECOS Prep Store — Plateforme Médicale d'Excellence

[![Live Platform](https://img.shields.io/badge/Live_Site-edn--store.vercel.app-2563EB?style=for-the-badge&logo=vercel&logoColor=white)](https://edn-store.vercel.app)
[![Target](https://img.shields.io/badge/Audience-Étudiants_en_Médecine_DFASM-10B981?style=for-the-badge)](https://edn-store.vercel.app)
[![Tech](https://img.shields.io/badge/Stack-HTML5_/_CSS3_/_ES6-F59E0B?style=for-the-badge&logo=javascript)](https://edn-store.vercel.app)
[![Hosting](https://img.shields.io/badge/Deployment-Vercel_Edge-black?style=for-the-badge&logo=vercel)](https://edn-store.vercel.app)

Plateforme web éducative moderne et boutique numérique dédiée à la préparation des **Épreuves Dématérialisées Nationales (EDN)** et des **Examens Cliniques Objectifs Structurés (ECOS)** pour les étudiants en médecine du 2e cycle (DFASM).

🌐 **Site en production :** [https://edn-store.vercel.app](https://edn-store.vercel.app)

---

## ✨ Fonctionnalités Clés

- 📚 **Catalogue Complet d'Ouvrages de Référence :** Guides méthodologiques EDN/ECOS, Tomes spécialisés (Neurologie, LCA - Lecture Critique d'Article, Anatomie & Sémiologie).
- 🧠 **Entraînement QCM Interactif :** Module de révision en ligne (qcm.html) avec correction instantanée, explications détaillées et gestion des pièges d'items.
- 📖 **Lecteur Numérique Intégré :** Visualiseur fluide d'extraits et de chapitres offerts avec mise en page optimisée pour la lecture sur écran et tablette.
- 🎯 **Stations ECOS Pratiques :** Fiches scénarios avec grilles de notation objectives pour s'entraîner aux épreuves cliniques orales.
- 📓 **Outils Méthodologiques :** Carnet d'erreurs du Major EDN pour consigner et réviser ses lacunes ciblées.
- ⚡ **Performance & Accessibilité :** Architecture ultra-légère, zéro dépendance lourde, temps de chargement instantanés sur le CDN global de Vercel.

---

## 🛠️ Stack Technique

- **Frontend :** HTML5 sémantique, CSS3 moderne (Variables, Flexbox/Grid, Responsive Mobile-first), JavaScript ES6+
- **Données :** Modèles JSON structurés (ooks_data.json, qcms_demo.json)
- **Hébergement & CDN :** [Vercel](https://vercel.com) avec routage propre (ercel.json)
- **SEO & Référencement :** Balises OpenGraph complètes, sitemap.xml, obots.txt

---

## 🚀 Structure du Projet

`	ext
edn-store/
├── index.html           # Page d'accueil & présentation des packs
├── catalogue.html       # Catalogue des livres et fiches spécialisées
├── qcm.html             # Simulateur interactif de questions à choix multiples
├── reader.html          # Lecteur web d'extraits et chapitres
├── gratuit.html         # Espace ressources gratuites & carnet d'erreurs
├── pack.html            # Détails des packs tout-en-un
├── style.css            # Feuille de styles globale responsive
├── app.js               # Logique interactive (panier, filtres, QCM)
├── books_data.json      # Métadonnées des ouvrages et sommaires
└── vercel.json          # Configuration Vercel Edge & headers de cache
`

---

## 📄 Licence

Tous droits réservés © 2025–2026 EDN Store.