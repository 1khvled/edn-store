# QA — contrôle qualité design (10 décembre 2026)

Pages contrôlées : index.html, catalogue.html, livre-01-lca.html, pack.html, pourquoi-le-pack.html, guides.html, qcm.html, reader.html, style.css, reader.css. Aucune modification de code : ce rapport seul.

## Problèmes, par gravité

1. **HAUTE — Prix/statut faux.** `livre-01-lca.html` : « Les 26 autres tomes, 79 € au lieu de 489,80 € » est faux deux fois — le tome 01 est offert (27 autres tomes) et 489,80 € est la somme des 20 seuls tomes vendus à l’unité (catalogue : 20 à l’unité + 01/02 offerts + 6 « Au pack » = 28). Correction : écrire « Le pack, 28 volumes : 79 € — les mêmes 20 tomes vendus à l’unité coûtent 489,80 € ».
2. **HAUTE — Lien mort / promesse non tenue.** `pack.html`, `pourquoi-le-pack.html`, `guides.html`, `livre-01-lca.html` (pied de page) : « Recevoir le guide ECOS » pointe sur la racine `https://edgettrading.gumroad.com`, sans formulaire ni téléchargement. Correction : lier `reader.html?doc=ecos` (le guide est déjà dans le lecteur) ou le PDF direct.
3. **HAUTE — Arithmétique incohérente.** `pourquoi-le-pack.html`, panneau « À l’unité » : « 20 tomes vendus séparément… les 6 autres tomes restent inaccessibles » additionne à 26 ≠ 28, omet les tomes 01/02 offerts et contredit le catalogue, où ces 6 tomes ont extrait et page dédiée. Correction : reprendre la formulation exacte de `pack.html` — « Vingt vendus séparément, deux offerts, six uniquement dans le pack ».
4. **MOYENNE — Contraste insuffisant.** `reader.css`, `.rd-page__num` : texte en `--ink-4` (#766c5e) 0,75rem sur le fond `--paper-2` du lecteur = 4,11:1, sous le seuil AA de 4,5:1 pour le texte normal. Correction : passer la couleur à `--ink-3` (4,75:1 sur `--paper-2`).
5. **MOYENNE — Texte < 12px.** `reader.css:917`, `.rd-end__kicker` : `font-size: 0.6875rem` = 11px, seule taille < 12px de tous les CSS contrôlés, sur la carte de fin d’extrait. Correction : `0.75rem` minimum.
6. **MOYENNE-BASSE — Lien mort statique.** `reader.html`, carte de fin : `<a data-rd-end-buy href="#">Acheter le tome</a>` n’existe que si `reader.js` le réécrit (sinon lien mort), et le libellé « le tome » est faux pour les 6 tomes vendus uniquement en pack. Correction : `href="pack.html"` et libellé neutre dans le HTML statique, `reader.js` surcharge ensuite.
7. **BASSE — Débordement masqué.** `style.css:1797-1806`, `.filters` (catalogue) : rangée défilante en `overflow-x: auto` avec scrollbar supprimée sur les deux moteurs, donc filtres hors écran invisibles sur mobile. Correction : restaurer une scrollbar fine visible.
8. **BASSE — Écarts au design system.** Les 8 pages : apostrophes droites uniquement, zéro ’ typographique (ex. `pack.html`, 28 apostrophes droites), titre « LCA - Lecture » au trait ASCII partout ; `style.css:1020`, `.shelf__arrow` en `border-radius: 50%` contre la règle ≤ 2px. Correction : ’ (U+2019) et tirets –/— dans les textes visibles, radius 2px sur les flèches.
9. **BASSE — Incohérence entre pages.** Les 8 pages : `og:image` et `apple-touch-icon` = `covers/01-lca.jpg`, donc un partage du pack, des QCM ou du lecteur affiche la couverture LCA. Correction : visuel propre par page (pack et QCM dédiés), LCA réservé à `livre-01-lca.html`.
10. **BASSE — Ressource morte.** Les 8 pages chargent `style-extra.css`, fichier de 0 octet : une requête inutile par page. Correction : retirer le `<link>` des 8 pages (ou y placer les styles propres à une page).

## Vérifié conforme (sans anomalie)

- Somme du catalogue recalculée : 20 prix à l’unité = 489,80 € ; pages des 28 tomes = 10 490 ; pack à 79 € partout (navigation, JSON-LD, lecteur), économie 410,80 € et 84 % justes.
- Aucun lien local mort, aucune ancre manquante (#main, #formats, #questions), fichiers de polices présents, aucun emoji visible, aucun dégradé.
- Tableau de `pourquoi-le-pack.html` protégé (`overflow-x: auto`, colonne Collège masquée ≤ 860px) ; décompte QCM interactif exact (46 questions).
- Limite : contrôle statique HTML/CSS/JS, sans rendu navigateur ni test des destinations Gumroad externes.