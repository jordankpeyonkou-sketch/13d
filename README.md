# 20 fragments de toi

Une expérience web privée et immersive : **vingt poèmes, vingt univers**, révélés un par un toutes les trente secondes, jusqu'à une célébration finale.

Le projet est autonome. Le jeu de serpent déjà présent à la racine du dossier parent n'est pas modifié.

> **Textes définitifs.** Les vingt poèmes fournis par le propriétaire sont intégrés dans `data/poems.js` (`status: "final"`). Ils ne sont pas réécrits. Aucun souvenir ni aucune photographie n'a été inventé à leur place.

---

## 1. Lancer le site en local

Les modules ES ne fonctionnent pas correctement en ouvrant `index.html` par un double-clic (`file://`). Un petit serveur local sans cache est fourni :

```bash
cd 20-fragments-de-toi
python tests/serve.py 4173
```

Puis ouvrir **http://127.0.0.1:4173/**.

Pour tester les largeurs mobiles, ouvrir **http://127.0.0.1:4173/tests/viewport-harness.html** : le cadre intérieur permet de passer en 360 × 800, 390 × 844, 412 × 915, 430 × 932 et 768 × 1024.

N'importe quel serveur statique convient également (`npx serve`, Live Server, etc.). Le site n'a besoin d'aucune compilation.

---

## 2. Personnaliser

Tout se règle dans **`js/config.js`** et **`data/poems.js`**.

### 2.1 Identité et finale

Dans `js/config.js` :

| Clé | Rôle |
| --- | --- |
| `recipientName` | Prénom affiché dans la finale. Laisser vide pour utiliser « toi ». |
| `subtitle` | Sous-titre de la page. |
| `birthday` | Jour et mois affichés (`{ day: 13, month: 12 }` par défaut). |
| `finale.kicker`, `finale.title`, `finale.message` | Texte de la célébration. |
| `finale.letter.title`, `finale.letter.body` | Lettre présentée dans l'enveloppe scellée de la célébration. Les paragraphes sont séparés par une ligne vide. |
| `memories` | Galerie de souvenirs (voir 2.4). |

### 2.2 Temporalité

Toujours dans `js/config.js` :

```js
unlockIntervalMinutes: 0.5,  // une étoile toutes les 30 secondes
totalFragments: 20,
timeZone: "Africa/Lome",     // fuseau d'affichage (UTC+0)
startAt: null,               // null = départ à la première visite
```

- **`startAt: null`** (réglage actuel) : le fragment 01 s'ouvre immédiatement à la première visite, puis un nouveau toutes les 30 secondes.
- **`startAt` renseigné** : date absolue ISO 8601 avec fuseau. Exemple pour minuit à Lomé le 13 décembre 2026 :

```js
startAt: "2026-12-13T00:00:00+00:00",
```

La progression repose sur des **timestamps absolus** enregistrés dans le navigateur (`f20.firstVisit`). Un rafraîchissement, une mise en veille, un changement d'heure ou de fuseau local ne réinitialise rien. Le déblocage est calculé à partir de la première visite (ou de `startAt`), pas d'un simple compteur.

> **Attention :** modifier `startAt` ne change pas la date déjà enregistrée chez un visiteur qui est déjà venu. Pour repartir de zéro (ou appliquer un nouveau départ à tout le monde), changez le préfixe de stockage `storagePrefix: "f20."` en `"f20b."`, ou demandez aux visiteurs de vider les données du site. En pratique, réglez `startAt` **avant** de partager le lien.

### 2.3 Les vingt poèmes

Le tableau `POEMS` de **`data/poems.js`** contient les vingt fragments. Chaque entrée accepte :

```js
{
  id: 1,                       // 1 à 20, ordre de déblocage
  number: "01",                // affichage
  title: "…",
  status: "final",             // les vingt textes sont livrés
  phase: 1,                    // 1 à 6 (Découverte → Apothéose)
  emotionalTheme: "…",         // libellé court
  introduction: null,          // null : le seuil affiche le titre du poème
  content: `…`,                // poème ; les paragraphes sont séparés par une ligne vide
  artisticDirection: "…",
  visualConcept: "…",
  personalMemory: null,        // ou un texte de souvenir propre au fragment
  personalMessage: null,       // ou un mot personnel affiché après le poème
  palette: { bg, ink, accent, accent2, glow, surface },
  typography: { display, body, titleSize, bodySize, tracking },
  layout: "center",            // 20 layouts disponibles
  background: "celestial",     // traitement de fond
  texture: "stars",            // texture animée
  animation: "star",           // animation d'entrée
  soundscape: "night",         // ambiance Web Audio
  illustration: "constellation",
  calendar: { x: 10, y: 14 }   // position de l'étoile, en pourcentage
}
```

Les vingt textes sont **définitifs** et ne doivent pas être réécrits. Pour une correction demandée par le propriétaire :

1. Modifier uniquement `content` (et `title` si nécessaire), sans changer les mots.
2. Laisser `status: "final"`.
3. `introduction: null` affiche le titre sur le seuil animé ; un texte d'introduction séparé peut être fourni plus tard.

Les vingt univers sont réellement différenciés (palette, typographie, gabarit, motif SVG, texture, animation d'entrée, ambiance sonore). `layout` accepte notamment `center`, `split-left`, `split-right`, `editorial`, `stacked`, `frame`, `diagonal`, `finale`, etc. Chaque valeur correspond à un habillage dédié dans `css/poem-reader.css`.

### 2.4 Souvenirs et photographies

`CONFIG.memories` est vide par défaut : **aucune photo n'est inventée**. Pour ajouter la galerie de la finale :

```js
memories: [
  {
    src: "assets/images/souvenir-01.webp",
    caption: "Notre premier été",
    date: "Été 2024"
  }
]
```

- Déposer les images dans `assets/images/`.
- Format conseillé : WebP ou JPEG, environ 1600 px de large, moins de 300 Ko par image.
- Ajouter un texte alternatif utile via `caption` ; il sert aussi de légende visible.
- Une galerie vide affiche un état de repli propre : la finale reste complète sans photo.

### 2.5 Musique et ambiances

L'expérience génère ses ambiances avec la **Web Audio API** (nuit, oiseaux, pluie, orage, forêt, vagues, feu, carillons, vent, horloge, chœur, neige, nappes, apothéose). Elles ne nécessitent aucun fichier.

Pour remplacer la musique de fond :

```js
audio: {
  enabledByDefault: true,
  volume: 0.6,
  musicUrl: "assets/audio/mrs-magic-strings.mp3", // null pour désactiver
  musicVolume: 0.32
}
```

- Le fichier fourni par le propriétaire est déjà dans `assets/audio/`; déposer un autre fichier au même endroit et changer `musicUrl` suffit.
- La musique passe par le graphe Web Audio : fondu à l'ouverture, volume maître partagé avec le bouton son.
- Niveaux choisis : **musique à 100 %** du volume global, **ambiances à 70 %**. Les ambiances sont fondues enchaînées et partagent une réverbération avec la musique.
- Le son ne démarre qu'après un geste explicite (premier clic ou touche), conformément aux règles des navigateurs.
- Le bouton son et le volume sont mémorisés dans le navigateur (`f20.audioEnabled`, `f20.volume`).
- Le mute coupe réellement l'ambiance et la musique ; aucune piste ne se superpose.

### 2.6 Univers d'images et animations des poèmes

Les vingt-cinq images fournies sont rangées dans **`assets/images/universes/`** (`u01.webp` … `u25.webp`) ; `manifest.json` rappelle leur nom d'origine et leur palette dominante clairement accessible sans dépendre d'un outil externe.

Chaque fragment est relié à un univers dans **`js/universes.js`** :

```js
2: {
  label: "Jardin de lumière",
  images: ["u05", "u20", "u07"], // une à trois images
  particles: "petals",          // pétales, braises, pluie, neige, lucioles…
  emblem: "bloom",              // emblème animé de l'introduction
  motion: "sway"                // parallaxe : drift, sway, fall, rise, wave, orbit…
}
```

- Le lecteur monte l'univers dans `js/atmosphere.js` : images en parallaxe infinie, voile de lisibilité, lumière qui respire, champ de particules riche (flammes, éclats, pétales, ailes, étoiles scintillantes) et bokeh.
- La carte du poème reprend la matière de son univers (papier, cachet de cire, plis d'enveloppe, fleurs pressées, ruban, perles, braises…) et sa typographie : chaque fragment a son duo de polices et sa silhouette propre.
- L'introduction du poème est révélée mot à mot et précédée de l'emblème de l'univers.
- L'attribution actuelle est **provisoire** : elle a été construite à partir des noms de fichiers et des palettes, sans jugement esthétique. Réordonner `images` ou changer `particles` suffit à la corriger.
- L'atelier (`?atelier=1`) propose une case « Atmosphères animées des poèmes » pour comparer avec le fond sobre ; le choix est mémorisé dans `f20.pref.universes`.
- `prefers-reduced-motion` coupe parallaxe, particules et emblèmes animés.

---

## 3. Expérience et navigation

1. **Introduction cinématographique** : constellation dessinée, particules, titre, entrée ou passage rapide. Elle n'est jouée qu'une fois par visiteur, sauf rejeu depuis l'atelier.
2. **Calendrier-constellation** : vingt étoiles-fleurs, trois états — verrouillé, disponible, lu —, compteurs, prochain déblocage, compte à rebours et progression. Cliquer sur une étoile verrouillée indique l'heure exacte d'ouverture.
3. **Lecteur immersif** : introduction propre au poème, ouverture adaptée à l'univers (enveloppe, livre, sceau, fleur, étoile…), poème, souvenir et mot personnel éventuels. Navigation au clavier (← →, Échap) et boutons précédent / suivant.
4. **Finale** : célébration immersive (univers superposé, particules d'or, cœur-constellation des vingt fragments, mosaïque cliquable, galerie de souvenirs). Elle s'ouvre automatiquement après la lecture du vingtième poème, ou depuis son bouton de fin.

Les fragments déjà lus restent accessibles, même si l'horloge ou un réglage de test revient en arrière.

---

## 4. Mode atelier (caché)

Ajouter **`?atelier=1`** à l'URL ou **`#atelier`**. Un panneau discret apparaît en bas de l'écran.

Il permet de :

- simuler +30 s ou −30 s (décalage valable pour la session seulement) ;
- annuler le décalage ;
- débloquer le fragment suivant, un fragment choisi, ou les vingt ;
- réinitialiser les déblocages ou toute l'expérience ;
- tester les quatorze ambiances ;
- ouvrir la finale ;
- rejouer l'introduction ;
- lire un diagnostic du stockage et l'état des vingt fragments.

Raccourci : **Ctrl + Alt + A** pour ouvrir/fermer le panneau. Sans le paramètre ou le fragment d'URL, le mode atelier n'est jamais chargé.

---

## 5. Accessibilité et performance

- Mobile d'abord, testé de 360 à 430 px, puis tablettes et bureau, sans débordement horizontal.
- Zones tactiles principales d'au moins 44 px, focus visible, libellés ARIA sur les étoiles.
- Piège de focus et fermeture par **Échap** dans le lecteur et la finale ; restitution du focus à la fermeture.
- `prefers-reduced-motion` : animations CSS neutralisées, canvas dessiné en image fixe, feux d'artifice remplacés par un halo statique.
- Un seul univers monté à la fois ; canvas dimensionnés au `devicePixelRatio` (plafonné) et arrêtés à la fermeture.
- Repli mémoire si `localStorage` est indisponible (navigation privée) : l'expérience reste utilisable pendant la session.
- Polices Google Fonts avec repli système si le réseau est absent.

---

## 6. Tests réalisés

Les tests ci-dessous ont réellement été exécutés sur ce livrable.

### Logique temporelle

```bash
cd 20-fragments-de-toi
node --test tests/timer.test.mjs
```

Résultat : **15 tests sur 15 passent** (déblocages, bornes, compte à rebours, fuseaux, changements d'heure, dates absolues).

### Navigateur

- Aucune erreur console sur l'introduction, le calendrier, les vingt poèmes, la finale et le mode atelier.
- Vérification des vingt poèmes aux largeurs **360 × 800** et **390 × 844** : pas de défilement horizontal, titres non tronqués, navigation visible, marges de lecture de 18 px.
- Largeurs **412**, **430** et **768** : `scrollWidth` du document inférieur ou égal à la largeur de fenêtre.
- Persistance après rechargement : premier passage, fragments lus et préférence audio conservés.
- Lecteur : ouverture, lecture, flèches gauche/droite, `Échap`, restitution du focus.
- Finale : ouverture, fermeture, verrouillage du défilement de la page, 20 tuiles, état vide des souvenirs.
- Mode atelier : décalage de +30 s, déblocage du fragment suivant, ambiances, réinitialisation.
- Audit Lighthouse du calendrier : **100** en accessibilité, **100** en bonnes pratiques et **100** en SEO.

La validation **esthétique** finale (goût, rythme, choix des textes définitifs et des photos) revient au propriétaire : elle ne peut pas être automatisée.

---

## 7. Déploiement Netlify

Le site est 100 % statique.

### Option A — glisser-déposer (la plus rapide)

1. Ouvrir [app.netlify.com/drop](https://app.netlify.com/drop).
2. Glisser le dossier **`20-fragments-de-toi`** entier.
3. Le site est publié. `netlify.toml` fournit déjà les en-têtes de cache et de sécurité de base.
4. Renommer éventuellement le sous-domaine dans **Site configuration → Domain management**.

### Option B — dépôt Git

1. Pousser le dépôt sur GitHub/GitLab.
2. Sur Netlify : **Add new site → Import an existing project**.
3. Régler **Base directory** sur `20-fragments-de-toi`, **Build command** vide, **Publish directory** sur `.`.
4. Déployer.

Après déploiement, le lien privé peut être partagé tel quel. Aucune variable d'environnement ni fonction serveur n'est nécessaire.

---

## 8. Arborescence

```text
20-fragments-de-toi/
├── index.html
├── netlify.toml
├── README.md
├── css/
│   ├── reset.css          variables.css      typography.css
│   ├── global.css         intro.css          calendar.css
│   ├── poem-reader.css    finale.css         animations.css
│   ├── universes.css      # atmosphères et emblèmes des poèmes
│   └── responsive.css
├── data/
│   └── poems.js           # les 20 fragments et leurs univers
├── js/
│   ├── config.js          # réglages du propriétaire
│   ├── storage.js         # localStorage défensif
│   ├── timer.js           # déblocages sur timestamps absolus
│   ├── utils.js
│   ├── animation-engine.js
│   ├── audio-engine.js    # ambiances Web Audio
│   ├── motifs.js          # motifs SVG des vingt univers
│   ├── universes.js       # images, particules et emblèmes par poème
│   ├── atmosphere.js      # parallaxe, lumière et canvas des particules
│   ├── sky.js             # ciel d'accueil interactif
│   ├── poem-engine.js     # lecteur immersif
│   ├── finale.js          # célébration et souvenirs
│   └── app.js             # orchestration, intro, atelier
├── assets/
│   ├── images/            # souvenirs et images d'univers du propriétaire
│   ├── illustrations/
│   ├── audio/             # musique optionnelle
│   └── fonts/
└── tests/
    ├── timer.test.mjs
    ├── serve.py
    └── viewport-harness.html
```

---

## 9. Clés de stockage

Préfixe `f20.` :

| Clé | Contenu |
| --- | --- |
| `f20.firstVisit` | Date de départ (epoch ms). |
| `f20.readIds` | Identifiants des fragments lus. |
| `f20.introSeen` | Introduction déjà vue. |
| `f20.audioEnabled` | Son activé ou non. |
| `f20.volume` | Volume (0 à 1). |

Clés de session réservées à l'atelier : `f20.devOffset`, `f20.devManualUnlocks`.

---

## 10. À faire avant l'envoi

- [x] Intégrer les vingt textes définitifs (`status: "final"`).
- [x] Renseigner `recipientName` (Lucienne) et la dédicace de l'introduction.
- [ ] Valider l'attribution provisoire des images d'univers (`tests/planche-univers.html`).
- [ ] Ajouter les photos dans `CONFIG.memories` et `assets/images/`.
- [x] Ajouter la musique de fond fournie (`assets/audio/mrs-magic-strings.mp3`).
- [ ] Choisir `startAt` (ou garder `null`) **avant** de partager le lien.
- [ ] Vérifier le rendu sur un vrai téléphone Android et valider le ton des textes.
- [ ] Déployer sur Netlify et tester le lien final en navigation privée.
