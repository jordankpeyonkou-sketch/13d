# Ressources du propriétaire

Ce dossier est volontairement vide au départ : **aucune photo, illustration ou musique n'a été inventée**.

- `images/` : photographies de souvenirs pour la finale. WebP ou JPEG, ~1600 px de large, < 300 Ko conseillé.
- `images/universes/` : les vingt-cinq images d'univers fournies par le propriétaire (`u01.webp` … `u25.webp`). `manifest.json` conserve le nom d'origine et la palette dominante de chacune. Leur attribution aux poèmes se règle dans `js/universes.js` et reste ajustable.
- `illustrations/` : visuels complémentaires éventuels.
- `audio/` : la musique de fond fournie (`mrs-magic-strings.mp3`).
- `fonts/` : polices locales si vous ne souhaitez pas dépendre de Google Fonts.

Les chemins se renseignent dans :

- `CONFIG.memories[].src` pour les photos (ex. `assets/images/souvenir-01.webp`) ;
- `CONFIG.audio.musicUrl` pour la musique (ex. `assets/audio/theme.mp3`).

Les vingt ambiances sonores du site sont synthétisées en direct par la Web Audio API : aucun fichier audio n'est nécessaire pour elles.
