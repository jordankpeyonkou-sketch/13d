# NOTES — refonte « lumière »

## Audit du dépôt (13 décembre 2026)

- **Stack** : HTML/CSS/JavaScript natifs, modules ES, aucun bundler, aucun framework.
- **Routes** : une seule page (`index.html`) ; le ciel d'accueil, les 20 poèmes, la célébration et l'atelier sont des vues montées dans cette page.
- **Textes** : `data/poems.js` (20 poèmes définitifs, non réécrits).
- **Ressources personnelles** : 25 images d'univers dans `assets/images/universes/`, 8 images de ciel dans `assets/images/selection/` et `assets/images/sky/`, une musique dans `assets/audio/`.
- **Déploiement** : statique (`netlify.toml`, `python tests/serve.py` en local).
- **État** : site complet et fonctionnel (ciel en cœur, lecteur à univers, célébration immersive, enveloppe-lettre, 30 s entre deux fragments).

## Décision de refonte

Le prompt maître décrit une reconstruction complète (Vite, GSAP, Lenis, OGL, scènes WebGL, célébration en 7 mouvements) en quatre messages. Une réécriture destructive le jour de l'anniversaire ferait perdre du travail déjà validé et des choix personnels du propriétaire (25 images, polices par poème, ciel en cœur, lettre).

La refonte est donc menée **par couches successives, sans casser le site en ligne** :

1. **Phase 1 (faite ici)** : sauvegarde `_avant-refonte-20-fragments`, jetons de design complémentaires, nouvelles familles typographiques, paire de lueurs (or / bleu glacier) dans chaque poème, respiration de 5,2 s, choix « Avec le son / Sans le son » à l'entrée, micro-labels d'entrée.
2. **Phase 2** : scènes WebGL progressives (OGL) et transitions par jonction, chargement paresseux, sans supprimer les fonds d'image actuels.
3. **Phase 3** : célébration en mouvements (vœu, étincelle, nom, lanternes, feux, fusion des lueurs, repos vivant).
4. **Phase 4** : accessibilité, qualité adaptative, performance, captures aux formats 390×844 et 1440×900.

## Hypothèses prises

- **Pas de migration Vite/TypeScript pour l'instant** : le site est déjà déployable en statique et n'a pas de build. Une migration sera introduite seulement si elle apporte un gain réel sans casser les routes.
- **Polices** : Inter Tight, Instrument Serif et DM Mono rejoignent les polices existantes ; les polices propres à chaque poème restent la voix de chaque scène.
- **Images** : les images personnelles fournies restent (le prompt maître ne les connaissait pas). Les scènes procédurales viendront s'y ajouter.
- **Lueurs** : Elle `#ffc46b`, Lui `#bfe6ff`, distance décroissante de 60 % (poème 01) à 8 % (poème 20), fusion dans la célébration.
- **Mouvement réduit** : toutes les nouvelles boucles sont neutralisées sous `prefers-reduced-motion`.

## Fichiers touchés en phase 1

- `index.html` : nouvelles polices, micro-labels, choix du son.
- `css/variables.css` : jetons de la refonte.
- `css/intro.css` : micro-labels et choix du son.
- `css/universes.css` : paire de lueurs et respiration.
- `css/finale.css` : fusion des deux lueurs dans la célébration.
- `js/poem-engine.js` : montage de la paire de lueurs.
- `js/finale.js` : lueurs fusionnées du héros.
- `js/app.js` : câblage du choix du son.

## Phase 2 — scènes procédurales et jonctions (faite ici)

- **`js/motion.js`** : une seule boucle `requestAnimationFrame` pour tout le site. Elle écrit `--breath` (0 → 1 → 0, inspire 2,4 s / expire 2,8 s), détecte la qualité (`high`, `mid`, `low`), surveille la cadence réelle et descend d'un cran si elle passe sous 42 fps. Elle s'arrête quand l'onglet est caché. Sous `prefers-reduced-motion`, la respiration reste figée et aucune boucle n'est lancée.
- **`js/lightfield.js`** : champ de lumière procédural en canvas très basse résolution, flouté en CSS. Dix familles : `dawn`, `water`, `clouds`, `dunes`, `fire`, `embers`, `prism`, `garden`, `night`, `aurora`. Chaque univers reçoit sa famille et peut être modifié dans `UNIVERSES` (`field`).
- **`js/junction.js`** : dix jonctions plein écran dessinées à la main — `lightWipe`, `fogDissolve`, `inkBleed`, `doorPush`, `prismSplit`, `radialBloom`, `curtain`, `verticalSeam`, `timelapse`, `lanternRise`. Durée : 1,15 s de fermeture, remplacement de scène à couvert, 1,05 s d'ouverture. Sous mouvement réduit : fondu de 300 ms.
- **Palettes de scène** : `UNIVERSES` contient désormais `palette` (4 couleurs issues du prompt maître, exposées en `--s1`…`--s4` sur la couche d'univers) et `junction` (transition de sortie). Les couleurs de texte existantes (`--p-*`) n'ont pas changé : contraste et identité des poèmes préservés.
- **Intégration** : `atmosphere.js` monte le champ entre les images et le voile, `poem-engine.js` enchaîne les transitions sans recharger la page, `finale.js` reçoit aussi une palette et un champ `aurora`.
- **Vérifications** : 20 scènes montées sans erreur, aucune erreur console, aucun débordement horizontal à 360, 390, 412, 430 et 768 px, canvas de champ non vide, dix peintures de jonction opaques à pleine couverture.

## Décor des poèmes — branches, fleurs, halos, nuages, éclairs (fait ici)

- **`js/decor.js`** : treize familles de décor procédural, choisies poème par poème (`FAMILY_BY_POEM`) avec repli sur le champ de lumière de l'univers : `garden`, `dawn`, `storm`, `moon`, `forest`, `frost`, `rays`, `clouds`, `ember`, `orbit`, `waves`, `petals`, `apotheosis`.
- **Éléments dessinés** : branches fleuries et feuillages suspendus, fleurs à cinq pétales, halos concentriques, lune/soleil/braise, nuages flous, éclairs réalistes (canal blanc ramifié, halo bleu-violet, éclat sur le nuage), oiseaux, rayons coniques, anneaux orbitaux, pétales qui tombent, étoiles et poussières lumineuses.
- **Intégration** : `poem-engine.js` insère `.scene-decor` entre la paire de lueurs et le corps de scène ; la couche est `aria-hidden`, `pointer-events: none`, `overflow: hidden`, et reste derrière le papier (z-index 2 contre 3). Les couleurs viennent de `--p-*` et `--u-*` : chaque poème garde sa palette.
- **Sobriété** : le décor est volontairement translucide, avec un voile radial qui protège la lisibilité du texte. Aucun clic n'est intercepté, aucune requête externe.
- **`css/decor.css`** : animations lentes (balancement des branches, dérive des nuages, scintillement des éclairs, chute des pétales, rotation des rayons). Sous `prefers-reduced-motion`, tout est figé et les pétales disparaissent. En lecture simple, pétales/rayons/éclairs/anneaux sont retirés et le reste devient statique.
- **Réglage** : changer la famille d'un poème dans `FAMILY_BY_POEM` (`js/decor.js`) ; ajuster les couleurs dans la palette du poème.

## Illustrations de l'auteur dans les scènes (fait ici)

- **Vingt-cinq SVG fournis** ont été convertis en WebP optimisés dans `assets/decor/` (environ 4 Mo au total, 13 à 500 Ko par fichier). Les originaux restent dans `Downloads` ; le site ne charge que les versions WebP.
- **Deux traitements** : les bouquets, feuillages et fleurs colorés gardent leurs couleurs (`is-color`) ; les cadres, mandalas, œillets, séparateurs et fleurs monochromes sont utilisés comme silhouettes (`is-mask`) puis teintés avec le dégradé de la palette du poème (`--p-glow`, `--p-accent`, `--p-accent2`). Aucune couleur codée en dur.
- **Placements** : `js/decor-assets.js` associe à chacun des 20 poèmes deux à quatre illustrations et un emplacement — `branch-left/right`, `bouquet-center/left/right`, `sprig-left/right`, `corner-left/right`, `frame`, `mandala`, `tapestry`, `ornament`, `divider`. Les proportions sont conservées grâce au ratio stocké.
- **Cadres** : quatre cadres anciens (`cadre-211`, `226`, `227`, `230`) et le cadre indien ferment la scène derrière le papier, à faible opacité. Sur téléphone, ils se réduisent à la largeur de l'écran pour rester entiers.
- **Lettre** : la boîte cadeau (`cadeau.webp`) est posée contre l'enveloppe de la lettre et s'efface quand la lettre s'ouvre.
- **Sobriété et accessibilité** : toutes les images sont `aria-hidden`, non cliquables, derrière le papier ; le voile radial protège le texte. En **lecture simple**, les illustrations couleur disparaissent et les silhouettes restent statiques et très légères. Sous `prefers-reduced-motion`, aucune illustration ne bouge.
- **Vérifications** : 20 scènes avec illustrations (56 calques au total), 0 image cassée, 0 masque vide, 0 erreur console, aucun débordement horizontal à 360, 390, 412, 430, 768 et 1440 px.
- **Réglage** : `ASSETS_BY_POEM` et `DECOR_ASSETS` dans `js/decor-assets.js` ; styles des emplacements dans `css/decor.css`.
- **Parcours** : introduction, puis les 20 poèmes depuis les étoiles, puis la célébration (ouverte automatiquement après le 20e poème, et seulement quand les 20 sont lus).
- **Introduction et célébration** : le mandala, un cadre ancien et deux fleurs de coin ornent l'introduction (`css/intro.css`) ; le mandala, un séparateur et deux fleurs de coin ornent le héros de la célébration (`css/finale.css`). Mêmes silhouettes dorées, non cliquables, masquées en lecture simple.
- **Éclairs** : `boltChannels()` dans `js/decor.js` trace un canal principal irrégulier et des ramifications déterministes ; trois épaisseurs (halo flou, lueur colorée, cœur blanc) et un éclat radial sur le nuage sont animés par une séquence d'éclairs courte (`decor-bolt-strobe`, `decor-bolt-flare`) plutôt qu'un simple clignotement.

## Phase 3 — célébration (faite ici)

- **Le vœu** : vingt flammes en arc dans le héros de la célébration, « Fais un vœu. », bouton verre **« Maintiens pour souffler »**. Un maintien de 1,5 s éteint les flammes de gauche à droite, laisse monter la fumée et affiche « Ton vœu s'est envolé avec les flammes. ». Le clavier active le vœu directement. Aucun microphone n'est demandé : la confidentialité prime (le prompt prévoyait le micro en option, le maintien est ici la seule voie).
- **Fusion des lueurs** : dans le héros, les lueurs or et bleu glacier se rejoignent en une lumière blanche (`merge-her`, `merge-him`, `merge-one`).
- **Lanternes à mots** : vingt lanternes portent le titre de chaque fragment ; elles flottent dans un ciel bas, et un clic rouvre le poème correspondant. Les titres viennent de `data/poems.js` : aucun mot n'est inventé.
- **Vingt feux** : bouton « Lancer les vingt feux ». Chaque feu reprend les couleurs de la palette de son poème (`accent`, `accent2`), avec 16 étincelles par feu (6 en mode réduit). Le bouton devient « Relancer les vingt feux ».
- **Lac miroir** : le cœur-constellation des vingt fragments se reflète dans un lac sombre traversé de lignes d'or.
- **Repos vivant** : trois pilules — **Le ciel**, **La lettre**, **Les vingt fragments** — pour finir sans quitter la célébration.
- **Vérifications** : 20 lanternes, 20 feux (320 étincelles en mode complet, 120 en mode réduit), 3 pilules, lettre ouvrable, aucune erreur console, aucun débordement horizontal à 360, 390, 412, 430 et 768 px.

## Phase 4 — polices locales et lecture simple (faite ici)

- **Polices auto-hébergées** : `scripts/fetch-fonts.mjs` télécharge les 15 familles (sous-ensembles latin et latin-ext) dans `assets/fonts/` et génère `css/fonts.css` (67 fichiers, 2,3 Mo). `index.html` ne précharge plus que deux fichiers utiles et ne contacte plus `fonts.googleapis.com` ni `fonts.gstatic.com`. Vérifié : 15 familles disponibles, zéro requête externe.
- **Lecture simple** : réglage mémorisé (`f20.pref.simple`) et case dans l'atelier. Elle coupe les champs de lumière, particules, jonctions, pétales et feux d'artifice, fige les fonds, révèle tous les vers immédiatement et désactive les révélations au défilement. Le texte, les couleurs et les contrastes restent identiques.
- **Focus citron** : `css/accessibility.css` donne un contour `--citron-300` de 3 px à tous les éléments interactifs au clavier. Les animations décoratives sont neutralisées sous `prefers-reduced-motion`.
- **Vérifications** : 14 vers sur 14 visibles en lecture simple, plus aucun canvas de scène, navigation sans jonction, finale sans champ ni particules, toutes les sections révélées, aucun débordement horizontal, aucune erreur console.

## Ce qui reste (après la refonte)

1. Tests clavier complets et lecteur d'écran sur les 20 poèmes et la célébration (le focus revient bien au déclencheur à la fermeture, mais un audit NVDA/VoiceOver reste à faire).
2. Captures 390×844 et 1440×900, Lighthouse mobile, mesures FPS réelles sur l'appareil de Lucienne (le navigateur de test limite `requestAnimationFrame` en arrière-plan).
3. Faire valider par le propriétaire : correspondance images ↔ poèmes (`tests/planche-univers.html`), enveloppe-lettre, musique, et le rendu du champ de lumière sur son téléphone.
4. Renseigner `CONFIG.startAt`, les souvenirs et les photographies quand le propriétaire les fournira ; déployer le site.


## Modifier les scènes

- **Palette / lumière / transition** : `js/universes.js`, entrée du poème concerné (`palette`, `field`, `junction`).
- **Particules et mouvement** : mêmes entrées (`particles`, `motion`), puis `PARTICLE_PRESETS` dans `js/atmosphere.js`.
- **Décor floral et lumineux** : `FAMILY_BY_POEM` dans `js/decor.js` (branches, fleurs, halos, nuages, éclairs), styles dans `css/decor.css`.
- **Illustrations fournies** : `ASSETS_BY_POEM` et `DECOR_ASSETS` dans `js/decor-assets.js`, fichiers dans `assets/decor/`, emplacements dans `css/decor.css`.
- **Texte, lettre, musique, date** : `js/config.js` et `data/poems.js` (les poèmes ne sont jamais réécrits).
- **Désactiver les univers animés** (diagnostic) : atelier `?atelier=1`, case « Atmosphères animées des poèmes ».
- **Lecture simple / accessibilité** : atelier `?atelier=1`, case « Lecture simple », ou `localStorage["f20.pref.simple"] = "true"`. Le contour clavier se règle dans `css/accessibility.css`.

## Publication (faite ici)

- **Dépôt GitHub** : <https://github.com/jordankpeyonkou-sketch/13d> (public).
- **Site en ligne** : <https://jordankpeyonkou-sketch.github.io/13d/>.
- **Hébergement** : GitHub Pages sert la branche `main` à la racine du dépôt. `netlify.toml` reste disponible pour un déploiement Netlify.
- **Mise à jour** : `git add .`, `git commit -m "..."`, puis `git push`. Les gros ajouts passent mieux en petits commits (les connexions longues peuvent être réinitialisées).

## Compatibilité et affichage mobile (fait ici)

- **`css/compat.css`**, chargé en dernier : replis pour les navigateurs sans `color-mix()` ou sans masques (anciens Safari et Chrome). Ces règles ne s'activent que si la fonctionnalité manque ; elles ne changent rien sur un navigateur récent.
- **Centrages** : les ornements, cadres et mandalas utilisent un `transform` classique plutôt que les propriétés individuelles `translate`/`rotate`, mieux prises en charge.
- **Bordures** : le fond de lisibilité des cartes commence à 1 px du bord pour ne plus recouvrir la bordure.
- **Sceau du coin** : repositionné sur téléphone pour ne plus être rogné.
- **Vérifié en WebKit** (profil iPhone 13, 390 × 664) : les 20 poèmes, tous les vers visibles, les 56 illustrations chargées, aucun texte rogné, aucune erreur console. Vérifié aussi sans débordement de 320 à 1440 px.
