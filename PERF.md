# Performance — avant / après, mesuré

Méthode : Chrome 140 headless, **viewport 390 × 844, DPR 3, CPU ×4,
réseau « Slow 4G » (150 ms de latence, 1,6 Mbit/s)**, cache HTTP désactivé
(`Network.setCacheDisabled`). Trois passages, on retient l'ordre de grandeur.
Les deux séries sont produites par le **même script** (`_perf/perf.mjs`,
copie du harness), l'une sur `HEAD` (worktree détaché), l'autre sur la
copie de travail. Données brutes : `_perf/before.json`, `_perf/after.json`.

| page | LCP avant | LCP après | TBT avant | TBT après | CLS avant | CLS après | images avant | images après |
|---|---|---|---|---|---|---|---|---|
| `/` | **2680 ms** | **2084 ms** (−22 %) | 186 ms | 101 ms (−46 %) | 0 | 0,001 | 340 Ko | 239 Ko |
| `/catalogue` | 1508 ms | 1520 ms | 57 ms | 11 ms | 0 | 0,001 | 104 Ko | 104 Ko |
| `/livre-01-lca` | 1472 ms | **1396 ms** | 16 ms | 8 ms | 0 | 0,004 | 104 Ko | 87 Ko |
| `/livre-04-cardiologie` | 1536 ms | **1508 ms** | 41 ms | 8 ms | 0,001 | 0,001 | 98 Ko | 81 Ko |

## Ce qui a changé

1. **Polices auto-hébergées, @font-face inlinés.** Les trois familles
   (Instrument Serif, Inter Tight, Newsreader) ne passent plus par
   `fonts.googleapis.com` / `fonts.gstatic.com` : 2 DNS + 1 CSS bloquant en
   moins. 10 fichiers woff2 (647 Ko au total, mais seuls ceux réellement
   utilisés par la page sont téléchargés) dans `fonts/`, `fonts.css`
   inliné dans chaque page.
2. **Couvertures responsive.** Chaque couverture 1600 × 2560 (≈ 100 Ko) a
   maintenant deux variantes WebP (640 et 960 px, ≈ 53 et 89 Ko) servies par
   `<picture><source srcset>` ; le JPEG reste le fallback. Sur l'accueil,
   340 Ko → 239 Ko d'images au-dessus de la ligne de flottaison.
3. **Feuilleter** : les pages d'aperçu sont des WebP de 560 px (≈ 25 Ko
   chacune), en `loading="lazy"`, pas des iframes PDF.

## Deux choses mesurées puis rejetées

- **`<link rel=preload>` sur la police d'affichage** : LCP 1396 → 1732 ms.
  Sur un lien à 1,6 Mbit/s, 21 Ko de police préchargés retardent
  `style.css` (49 Ko) et donc le premier rendu. Retiré.
- **`preferCSSPageSize`** (côté livres) : déjà traité dans `print.css`.

## À ne pas lire dans ce tableau

Les octets de police n'apparaissent pas dans « avant » (`transferSize` = 0
pour une ressource cross-origin sans `Timing-Allow-Origin`). Le total réel
est donc ≈ identique ; le gain est en **allers-retours**, pas en octets.
