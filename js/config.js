/**
 * Configuration générale de l'expérience.
 * Tout ce qui doit être personnalisé par le propriétaire se trouve ici.
 * Aucun prénom, souvenir ou texte définitif n'est inventé dans ce dépôt.
 */

export const CONFIG = {
  title: "20 fragments de toi",
  subtitle: "Une traversée en vingt poèmes, pour le 13 décembre.",
  recipientName: "Lucienne", // Écrit dans la finale et dans le secret du ciel.

  // Système temporel -------------------------------------------------------
  // Nombre de minutes entre deux déblocages (0.5 = 30 secondes).
  unlockIntervalMinutes: 0.5,
  totalFragments: 20,
  timeZone: "Africa/Lome",

  // null  -> le premier poème s'ouvre à la première visite.
  // Sinon -> date absolue au format ISO 8601 avec fuseau, par exemple :
  // "2026-12-13T00:00:00+00:00" (minuit à Lomé).
  startAt: null,

  // Anniversaire (affichage de la finale uniquement).
  birthday: { day: 13, month: 12 },

  // Introduction -----------------------------------------------------------
  intro: {
    kicker: "Une traversée en vingt fragments",
    line: "Vingt poèmes pour Lucienne. Pour tes vingt ans, avec tout mon amour.",
    cta: "Entrer dans la constellation",
    skip: "Passer l’introduction",
  },

  // Ciel interactif --------------------------------------------------------
  // Les images sont fournies par le propriétaire. L’atelier (?atelier=1)
  // permet de changer de ciel et d’ajuster les étoiles en direct.
  home: {
    background: "assets/images/sky/ciel-a.webp",
    foreground: "assets/images/sky/calque-d.webp",
    backgrounds: [
      { id: "a", label: "A · bleu profond", src: "assets/images/sky/ciel-a.webp" },
      { id: "b", label: "B · plus clair", src: "assets/images/sky/ciel-b.webp" },
      { id: "g", label: "G · crépuscule", src: "assets/images/sky/ciel-g.webp" },
    ],
    foregrounds: [
      { id: "d", label: "D · premier plan olive", src: "assets/images/sky/calque-d.webp" },
      { id: "h", label: "H · premier plan sombre", src: "assets/images/sky/calque-h.webp" },
      { id: "none", label: "Aucun premier plan", src: null },
    ],
    // Chaque phase teinte doucement le ciel avec l’une des images fournies.
    phaseWashes: [
      { id: "c", src: "assets/images/sky/calque-c.webp" },
      { id: "e", src: "assets/images/sky/calque-e.webp" },
      { id: "b", src: "assets/images/sky/ciel-b.webp" },
      { id: "f", src: "assets/images/sky/calque-f.webp" },
      { id: "g", src: "assets/images/sky/ciel-g.webp" },
      { id: "h", src: "assets/images/sky/calque-h.webp" },
    ],
    // Secret : incline le téléphone à 45° pour écrire le prénom dans le ciel.
    secret: {
      tilt: 45,
      tolerance: 11,
      dwellMs: 700,
      holdMs: 9000,
    },
  },

  // Audio ------------------------------------------------------------------
  audio: {
    enabledByDefault: true,
    volume: 0.6,
    // Musique principale fournie par le propriétaire (fichier dans assets/audio).
    musicUrl: "assets/audio/mrs-magic-strings.mp3",
    musicVolume: 1,
  },

  // Finale -----------------------------------------------------------------
  finale: {
    kicker: "13 décembre",
    title: "Joyeux anniversaire",
    message: "Pour tes vingt ans, avec tout mon amour.",
    // Lettre du propriétaire, présentée dans une enveloppe scellée de la finale.
    letter: {
      title: "Lettre pour Lucienne",
      body: `Ma Lucienne,
J’ai écrit cette lettre en pensant à toi à chaque ligne, et il m’a fallu bien des nuits pour trouver des mots à la hauteur de ce que tu es. Je les ai pesés un à un, comme on pèse ce qu’on a de plus précieux, parce que ce que j’ai à te dire ne supporte ni l’approximation ni la légèreté. Tu as vingt ans aujourd’hui, et moi, j’ai cette chance immense de pouvoir te regarder et me dire : c’est elle, c’est elle depuis toujours, et je ne le savais pas encore.

On ne s’est pas trouvés, Lucienne : on s’est reconnus. Deux amis si bien accordés qu’ils sont entrés dans l’amour comme on entre dans une maison familière, sans frapper, sans s’en apercevoir, et c’est seulement au bout de six mois que j’ai levé les yeux et compris que j’y vivais déjà, que tu étais devenue mon pays, ma langue, mon repos. Ce jour-là, quelque chose en moi s’est assis pour de bon. Depuis, je me suis demandé mille fois ce que serait ma vie sans toi, et je n’y ai jamais trouvé que du silence.

Rien chez toi n’est bruyant, et pourtant tout en toi résonne. Ton visage d’ange, d’abord, cette douceur qui désarme avant même que tu aies parlé ; la grâce de tes courbes, ce dessin que le temps lui-même hésiterait à corriger ; ta maturité tranquille, cette façon de traverser les tempêtes sans élever la voix ; ta manière d’aimer surtout, lente, silencieuse, fidèle, une présence qui n’a jamais eu besoin d’un mot pour être entendue. Tu es l’âme la plus saine et la plus juste que j’aie rencontrée, et je mesure chaque jour combien tu mérites ce que la vie a de plus beau : un amour à ta hauteur, sans réserve, sans ombre, sans le moindre doute.

De tout mon être, je veux que tu sois heureuse, de toutes les façons possibles, par tous les chemins que la vie voudra bien t’ouvrir. Je ne te demanderai jamais de changer, ni de te presser, ni de m’aimer autrement que tu ne le fais : je t’aime comme tu es, entière, et tu n’as rien à prouver à personne, encore moins à moi. Où que je sois, quoi que je devienne, c’est toi que mon cœur aura choisie, et rien de ce que nous avons vécu ne pourra jamais m’être enlevé.

Aujourd’hui, devant tes vingt bougies, je ne te souhaite pas seulement un joyeux anniversaire ; je te souhaite une vie à la mesure de ton âme : des matins calmes, des rêves qui deviennent des projets, des mains qui te tiennent quand tu fatigues, et des gens qui t’aiment sans te demander d’être plus bruyante que tu ne l’es. Garde cette lettre. Relis-la quand tu voudras, et plus d’une fois : on ne comprend jamais tout, à la première lecture, de ce qu’on a de plus précieux. Tu seras toujours la plus belle page de mon histoire.

Nul poème, nulle lettre, nulle promesse ne rendra jamais justice à ce que tu es pour moi ; j’ai tout essayé, et il restera toujours quelque chose que les mots n’atteignent pas. Mon amour pour toi n’a d’ailleurs jamais suivi l’ordre des choses : il bouscule jusqu’à ma grammaire. Il est arrivé avant que je le sache, il parle avant que j’aie les mots, et c’est ainsi qu’il me fait te le dire.  jet t'aime .`,
    },
  },

  // Souvenirs : à fournir par le propriétaire. Aucune image n'est inventée.
  // Format : { src: "assets/images/souvenir-01.webp", caption: "…", date: "…" }
  memories: [],

  // Mode développeur -------------------------------------------------------
  // Accessible uniquement via ?atelier=1 (ou #atelier). Jamais affiché dans l'expérience.
  dev: {
    queryParam: "atelier",
  },

  storagePrefix: "f20.",
  demoMode: false,
};

export const APP_VERSION = "1.0.0";
