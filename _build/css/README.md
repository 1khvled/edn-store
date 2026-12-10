# _build/css — styles par chantier

Un fichier par chantier (ex. `home.css`, `catalogue.css`). `build.mjs` les
concatène dans `style-extra.css`, chargé après `style.css`. Cela permet à
plusieurs personnes (ou agents) de styler leur page sans toucher au fichier
commun `style.css`, et donc sans se marcher dessus.
