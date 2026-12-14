/**
 * DONNÉES DES 20 FRAGMENTS
 * ---------------------------------------------------------------------------
 * Textes DÉFINITIFS fournis par le propriétaire. Ils ne doivent pas être
 * réécrits : seule la mise en forme technique peut être ajustée.
 *
 * Chaque poème garde son univers visuel (palette, typographie, gabarit,
 * animation, ambiance sonore). L'introduction du lecteur affiche le titre,
 * puisque aucun texte d'introduction séparé n'a été fourni.
 */

const F = {
  cinzel: "'Cinzel', 'Times New Roman', serif",
  cormorant: "'Cormorant Garamond', Georgia, serif",
  garamond: "'EB Garamond', Georgia, serif",
  italiana: "'Italiana', Georgia, serif",
  playfair: "'Playfair Display', Georgia, serif",
  fraunces: "'Fraunces', Georgia, serif",
  jost: "'Jost', 'Segoe UI', sans-serif",
  mono: "'Courier New', ui-monospace, monospace",
};

export const PHASES_META = {
  1: { label: "Découverte", range: "01 — 04" },
  2: { label: "Tendresse", range: "05 — 08" },
  3: { label: "Souvenirs", range: "09 — 12" },
  4: { label: "Intimité", range: "13 — 16" },
  5: { label: "Déclaration", range: "17 — 19" },
  6: { label: "Apothéose", range: "20" },
};

export const POEMS = [
  {
    id: 1,
    number: "01",
    title: "Sans nous en apercevoir",
    status: "final",
    phase: 1,
    emotionalTheme: "Évidence",
    introduction: null,
    content: `
Personne n’a frappé à la porte,
aucun orage n’a annoncé la saison.
On parlait, simplement, de tout, de rien,
et les heures venaient s’asseoir avec nous.
Il n’y a pas eu de jour où j’ai dit : « C’est là. »
Il y a eu mille jours minuscules
qui, mis bout à bout,
ont bâti un pays où nous vivions déjà.
Nous étions deux amis
qui s’aimaient trop bien pour le savoir.
L’amour s’est glissé entre nous comme la lumière
dans une pièce dont on n’a pas ouvert les rideaux :
sans bruit, sans permission,
et soudain tout était clair.
`,
    artisticDirection: "Évidence en clair-obscur",
    visualConcept: "Deux amis qui s’aiment déjà, dans une lumière qui n’a pas eu besoin d’entrer.",
    palette: {
      bg: "#060a17",
      ink: "#f3ecdc",
      accent: "#d8b56a",
      accent2: "#8aa4d6",
      glow: "#f6e3b0",
      surface: "rgba(14, 22, 43, 0.62)",
    },
    typography: {
      display: F.cinzel,
      body: F.cormorant,
      titleSize: "clamp(2.6rem, 8vw, 5.6rem)",
      bodySize: "clamp(1.12rem, 2.6vw, 1.34rem)",
      tracking: "0.08em",
    },
    layout: "center",
    background: "celestial",
    texture: "stars",
    animation: "star",
    soundscape: "night",
    illustration: "constellation",
    personalMemory: null,
    personalMessage: null,
    calendar: { x: 10, y: 14 },
  },
  {
    id: 2,
    number: "02",
    title: "Six mois",
    status: "final",
    phase: 1,
    emotionalTheme: "Reconnaissance",
    introduction: null,
    content: `
Il m’a fallu six mois pour lever les yeux
et comprendre ce que mes mains savaient déjà.
Six mois pour voir que ton prénom
n’était plus un nom,
mais un endroit.
Je me souviens de l’instant, il était ordinaire :
un geste de toi, une phrase posée,
rien qui mérite un musée.
Et pourtant tout s’est retourné doucement,
comme on découvre, en rentrant chez soi,
que la maison nous attendait depuis le début.
« Mais je t’aime », ai-je pensé,
sans fanfare, sans vertige,
avec l’évidence d’un fleuve qui rejoint la mer.
Ce n’était pas une découverte : c’était une reconnaissance.
Je ne suis pas tombé amoureux de toi, Lucienne.
Je me suis réveillé en toi.
`,
    artisticDirection: "Six mois de lumière",
    visualConcept: "Le jour ordinaire où un prénom devient un endroit.",
    palette: {
      bg: "#0c1812",
      ink: "#f3ecd7",
      accent: "#d4ad5f",
      accent2: "#7fae8a",
      glow: "#ead9a0",
      surface: "rgba(19, 36, 27, 0.62)",
    },
    typography: {
      display: F.italiana,
      body: F.garamond,
      titleSize: "clamp(2.4rem, 7.4vw, 5rem)",
      bodySize: "clamp(1.1rem, 2.5vw, 1.3rem)",
      tracking: "0.04em",
    },
    layout: "split-left",
    background: "garden",
    texture: "vines",
    animation: "bloom",
    soundscape: "birds",
    illustration: "bloom",
    personalMemory: null,
    personalMessage: null,
    calendar: { x: 29, y: 10 },
  },
  {
    id: 3,
    number: "03",
    title: "Visage d’ange",
    status: "final",
    phase: 1,
    emotionalTheme: "Beauté",
    introduction: null,
    content: `
Il y a des visages qu’on regarde,
et d’autres qu’on habite.
Le tien a la douceur des matins sans vent,
l’ovale d’une prière que personne n’ose finir.
Tes yeux ne demandent rien : ils savent.
Ils posent sur le monde un regard
qui n’a besoin d’aucun éclat
pour être la plus belle lumière de la pièce.
Les peintres d’autrefois auraient menti
en te donnant des ailes ;
tu n’en as pas besoin.
Un ange, ça passe.
Toi, tu restes, et c’est cela, le miracle.
`,
    artisticDirection: "Visage d’aube",
    visualConcept: "Un visage qui n’a pas besoin d’ailes.",
    palette: {
      bg: "#1a1310",
      ink: "#f0e4ca",
      accent: "#c09455",
      accent2: "#8c5a3c",
      glow: "#e8c98c",
      surface: "rgba(238, 222, 190, 0.07)",
    },
    typography: {
      display: F.garamond,
      body: F.garamond,
      titleSize: "clamp(2.2rem, 6.6vw, 4.2rem)",
      bodySize: "clamp(1.12rem, 2.7vw, 1.36rem)",
      tracking: "0.02em",
    },
    layout: "letter",
    background: "candle",
    texture: "paper",
    animation: "envelope",
    soundscape: "fire",
    illustration: "envelope",
    personalMemory: null,
    personalMessage: null,
    calendar: { x: 48, y: 15 },
  },
  {
    id: 4,
    number: "04",
    title: "Courbes",
    status: "final",
    phase: 1,
    emotionalTheme: "Grâce",
    introduction: null,
    content: `
Ton corps est un paysage que je lis avec respect :
des collines douces où mes pensées s’allongent,
des rivières de lumière sur tes hanches,
un horizon qui se courbe comme une promesse.
Les sculpteurs cherchent toute une vie
ce que le hasard t’a donné d’un souffle :
cette ligne qui ne se brise jamais,
qui danse sans musique
et rend les mots inutiles.
Mais ce que j’aime au fond de ces courbes,
ce n’est pas seulement la grâce de leur dessin :
c’est que tu les portes sans les offrir au monde,
avec cette pudeur tranquille
qui fait de toi un mystère
dont j’ai la chance de m’approcher.
`,
    artisticDirection: "Courbes de terre",
    visualConcept: "Un paysage lu avec respect, ligne après ligne.",
    palette: {
      bg: "#050b1e",
      ink: "#eaf0ff",
      accent: "#7fa8ff",
      accent2: "#c7d6ff",
      glow: "#9cc2ff",
      surface: "rgba(12, 24, 54, 0.6)",
    },
    typography: {
      display: F.cormorant,
      body: F.jost,
      titleSize: "clamp(2.4rem, 7.6vw, 5.2rem)",
      bodySize: "clamp(1.05rem, 2.3vw, 1.22rem)",
      tracking: "0.16em",
    },
    layout: "orbit",
    background: "cosmic",
    texture: "stars",
    animation: "seal",
    soundscape: "abstract",
    illustration: "orbit",
    personalMemory: null,
    personalMessage: null,
    calendar: { x: 68, y: 9 },
  },
  {
    id: 5,
    number: "05",
    title: "Le calme",
    status: "final",
    phase: 2,
    emotionalTheme: "Paix",
    introduction: null,
    content: `
Tu es la seule personne que je connaisse
dont le silence ne pèse pas.
Quand tout s’agite, tu es le point fixe
autour duquel le monde finit par se ranger.
Tu ne cries pas, tu ne fuis pas,
tu regardes l’orage jusqu’à ce qu’il se lasse.
Il y a en toi un lac
que rien ne trouble longtemps.
Et moi, qui suis parfois tempête,
j’ai appris à me poser sur ton eau,
à reprendre mon souffle
dans la paix que tu ne sais même pas que tu donnes.
`,
    artisticDirection: "Lac immobile",
    visualConcept: "Un lac intérieur que rien ne trouble longtemps.",
    palette: {
      bg: "#1b1519",
      ink: "#f8efea",
      accent: "#e0a4b7",
      accent2: "#9ab8d8",
      glow: "#ffd9e6",
      surface: "rgba(248, 240, 235, 0.08)",
    },
    typography: {
      display: F.cormorant,
      body: F.garamond,
      titleSize: "clamp(2.4rem, 7.2vw, 4.8rem)",
      bodySize: "clamp(1.12rem, 2.6vw, 1.32rem)",
      tracking: "0.03em",
    },
    layout: "wash",
    background: "watercolor",
    texture: "watercolor",
    animation: "dissolve",
    soundscape: "rain",
    illustration: "watercolor",
    personalMemory: null,
    personalMessage: null,
    calendar: { x: 87, y: 15 },
  },
  {
    id: 6,
    number: "06",
    title: "Ta façon d’aimer",
    status: "final",
    phase: 2,
    emotionalTheme: "Tendresse",
    introduction: null,
    content: `
Tu ne dis pas « je t’aime » tous les jours,
tu n’écris pas de grandes phrases dans le ciel.
Ton amour n’a pas de trompette :
il a des habitudes.
Il est dans ta main qui cherche la mienne sans regarder,
dans cette place que tu gardes à côté de toi,
dans ce « je suis là » qui n’a jamais eu besoin d’être prononcé.
D’autres aiment comme on tire un feu d’artifice :
beau, bref, bruyant.
Toi, tu aimes comme on bâtit :
pierre après pierre,
sans témoin,
pour que ça tienne.
J’ai fini par comprendre qu’on peut parler peu
et s’attacher jusqu’aux racines.
`,
    artisticDirection: "Amour sans trompette",
    visualConcept: "Un amour aux habitudes de pierre, sans trompette.",
    palette: {
      bg: "#0a1610",
      ink: "#ecf1da",
      accent: "#a6c282",
      accent2: "#d8b56a",
      glow: "#cbe8a4",
      surface: "rgba(14, 30, 21, 0.62)",
    },
    typography: {
      display: F.fraunces,
      body: F.garamond,
      titleSize: "clamp(2.2rem, 6.4vw, 4.2rem)",
      bodySize: "clamp(1.1rem, 2.5vw, 1.3rem)",
      tracking: "0.01em",
    },
    layout: "column-left",
    background: "forest",
    texture: "forest",
    animation: "curtain",
    soundscape: "forest",
    illustration: "forest",
    personalMemory: null,
    personalMessage: null,
    calendar: { x: 80, y: 33 },
  },
  {
    id: 7,
    number: "07",
    title: "Vingt ans",
    status: "final",
    phase: 2,
    emotionalTheme: "Seuil",
    introduction: null,
    content: `
Vingt ans, ce n’est pas un âge, c’est un seuil.
Derrière toi, l’enfance range ses jouets ;
devant toi, la vie ouvre ses fenêtres une à une.
Tu avances sans courir, comme tu fais toute chose,
avec cette maturité rare
de ceux qui ont compris très tôt
que la hâte n’a jamais rien fait fleurir.
Je ne te souhaite pas un monde sans pluie.
Je te souhaite des mains pour la recevoir,
des gens pour t’aimer sans te presser,
et du temps, surtout, du temps
pour devenir pleinement celle que tu es déjà.
Et si le chemin se fait long,
sache que quelqu’un, au bord de ta route,
applaudit en silence chacun de tes pas.
`,
    artisticDirection: "Seuil des vingt ans",
    visualConcept: "Entre l’enfance rangée et les fenêtres qui s’ouvrent.",
    palette: {
      bg: "#171218",
      ink: "#fcf3e7",
      accent: "#e6c9a8",
      accent2: "#c9a5c7",
      glow: "#ffe9cf",
      surface: "rgba(250, 240, 228, 0.07)",
    },
    typography: {
      display: F.italiana,
      body: F.jost,
      titleSize: "clamp(2.2rem, 6.4vw, 4.2rem)",
      bodySize: "clamp(1.05rem, 2.3vw, 1.22rem)",
      tracking: "0.12em",
    },
    layout: "frame",
    background: "pearl",
    texture: "pearl",
    animation: "lift",
    soundscape: "chimes",
    illustration: "pearl",
    personalMemory: null,
    personalMessage: null,
    calendar: { x: 62, y: 28 },
  },
  {
    id: 8,
    number: "08",
    title: "Acrostiche",
    status: "final",
    phase: 2,
    emotionalTheme: "Acrostiche",
    introduction: null,
    content: `
Lumière douce qui n’a jamais besoin de s’annoncer,
Une paix que je ne trouve qu’auprès de toi,
Calme profond où mes tempêtes viennent s’éteindre,
Infiniment présente, même dans tes silences,
Evidence assise en moi sans avoir frappé,
Nos rires, nos jours, nos six mois d’aveuglement heureux,
Nulle part ailleurs je ne voudrais être qu’à côté de toi,
Et c’est pour longtemps, je crois, que mon cœur t’a choisie.
`,
    artisticDirection: "Acrostiche de Lucienne",
    visualConcept: "Huit vers dont les initiales écrivent LUCIENNE.",
    palette: {
      bg: "#0f1a15",
      ink: "#eff1dd",
      accent: "#c2b280",
      accent2: "#8fae95",
      glow: "#efe6bd",
      surface: "rgba(20, 35, 27, 0.6)",
    },
    typography: {
      display: F.italiana,
      body: F.garamond,
      titleSize: "clamp(2.2rem, 6.6vw, 4.4rem)",
      bodySize: "clamp(1.08rem, 2.4vw, 1.28rem)",
      tracking: "0.05em",
    },
    layout: "garden",
    background: "garden",
    texture: "vines",
    animation: "veil",
    soundscape: "wind",
    illustration: "arch",
    personalMemory: null,
    personalMessage: null,
    calendar: { x: 43, y: 34 },
  },
  {
    id: 9,
    number: "09",
    title: "Ce que je sais de toi",
    status: "final",
    phase: 3,
    emotionalTheme: "Confiance",
    introduction: null,
    content: `
Je sais que tu réfléchis avant de parler,
que tes mots sont pesés comme des pierres précieuses.
Je sais que tu ne te perds pas dans les drames
et que ta tête est un jardin bien tenu.
Je sais que tu avances sans bruit
mais que tu ne recules jamais.
Je sais qu’à vingt ans tu as la sagesse
que d’autres cherchent à soixante.
Ce que je ne sais pas, c’est comment j’ai mérité
qu’une âme aussi saine,
aussi droite, aussi claire,
choisisse de marcher à côté de la mienne.
Je ne cherche plus la réponse.
Je remercie, simplement.
`,
    artisticDirection: "Jardin bien tenu",
    visualConcept: "Ce qu’une âme droite laisse voir quand on prend le temps.",
    palette: {
      bg: "#191410",
      ink: "#f2e6d0",
      accent: "#d3a86b",
      accent2: "#b57f6a",
      glow: "#f5d9a8",
      surface: "rgba(241, 226, 201, 0.07)",
    },
    typography: {
      display: F.fraunces,
      body: "'Courier New', ui-monospace, monospace",
      titleSize: "clamp(2rem, 6vw, 4rem)",
      bodySize: "clamp(0.98rem, 2.2vw, 1.16rem)",
      tracking: "0.02em",
    },
    layout: "scrapbook",
    background: "sepia",
    texture: "paper",
    animation: "dissolve",
    soundscape: "fire",
    illustration: "polaroids",
    personalMemory: null,
    personalMessage: null,
    calendar: { x: 24, y: 29 },
  },
  {
    id: 10,
    number: "10",
    title: "Le silence à deux",
    status: "final",
    phase: 3,
    emotionalTheme: "Silence",
    introduction: null,
    content: `
Il existe un silence qui sépare
et un silence qui réunit.
Le nôtre est le second.
Avec toi, le silence n’est pas un vide :
c’est une pièce de plus dans la maison.
On s’y assoit, chacun dans son coin de lumière,
et rien ne manque.
Les gens ont peur du silence,
ils le remplissent de bruit.
Nous, nous l’habitons.
Il a la forme de ton épaule contre la mienne,
le rythme lent de ta respiration,
la tendresse d’un « rien » qui veut tout dire.
Si l’on me demande un jour ce qu’est le bonheur,
je répondrai : un dimanche, un silence, toi.
`,
    artisticDirection: "Silence habité",
    visualConcept: "Deux personnes qui habitent le même silence.",
    palette: {
      bg: "#03141a",
      ink: "#e7f8f6",
      accent: "#71d6cf",
      accent2: "#9b8cf0",
      glow: "#b6fff6",
      surface: "rgba(8, 40, 47, 0.58)",
    },
    typography: {
      display: F.cormorant,
      body: F.jost,
      titleSize: "clamp(2.6rem, 8vw, 5.4rem)",
      bodySize: "clamp(1.05rem, 2.3vw, 1.24rem)",
      tracking: "0.2em",
    },
    layout: "bottom",
    background: "ocean",
    texture: "waves",
    animation: "wave",
    soundscape: "waves",
    illustration: "wave",
    personalMemory: null,
    personalMessage: null,
    calendar: { x: 9, y: 37 },
  },
  {
    id: 11,
    number: "11",
    title: "Avant toi, depuis toi",
    status: "final",
    phase: 3,
    emotionalTheme: "Avant / depuis",
    introduction: null,
    content: `
Avant toi, j’étais une phrase sans point,
une route sans paysage,
un cœur qui cognait à des portes
sans savoir laquelle était la bonne.
Depuis toi, les jours ont une direction.
Ce n’est pas que tout soit devenu facile :
c’est que tout est devenu habité.
Même l’attente a maintenant un visage.
Tu ne m’as pas réparé, tu es trop juste pour cela.
Tu as simplement posé ta paix à côté de mon désordre,
et petit à petit,
mon désordre a appris à s’asseoir.
`,
    artisticDirection: "Phrase qui trouve son point",
    visualConcept: "La phrase qui trouve enfin son point.",
    palette: {
      bg: "#190d15",
      ink: "#f5e7d3",
      accent: "#c6945a",
      accent2: "#9c6b7f",
      glow: "#ecc38c",
      surface: "rgba(46, 24, 36, 0.6)",
    },
    typography: {
      display: F.playfair,
      body: F.jost,
      titleSize: "clamp(2rem, 6vw, 3.8rem)",
      bodySize: "clamp(1.04rem, 2.3vw, 1.22rem)",
      tracking: "0.16em",
    },
    layout: "deco",
    background: "deco",
    texture: "deco",
    animation: "seal",
    soundscape: "clock",
    illustration: "clock",
    personalMemory: null,
    personalMessage: null,
    calendar: { x: 14, y: 55 },
  },
  {
    id: 12,
    number: "12",
    title: "La maison",
    status: "final",
    phase: 3,
    emotionalTheme: "Maison",
    introduction: null,
    content: `
On dit que l’amour est un vertige.
Le mien est une maison.
Elle a ton rire pour toit,
tes mains pour fenêtres,
et dans chaque pièce cette odeur tranquille
de quelqu’un qui est là pour de bon.
Je n’ai plus besoin qu’on me montre le monde
quand je peux rentrer en toi.
Que les autres courent après l’aventure :
moi, j’ai trouvé l’endroit
où l’on dépose enfin ses valises.
`,
    artisticDirection: "Maison de rire",
    visualConcept: "Un amour qui a des murs, un toit et des fenêtres.",
    palette: {
      bg: "#0b1017",
      ink: "#eef5f9",
      accent: "#bcd7e9",
      accent2: "#8fa7bd",
      glow: "#e8f6ff",
      surface: "rgba(238, 245, 249, 0.06)",
    },
    typography: {
      display: F.italiana,
      body: F.jost,
      titleSize: "clamp(1.9rem, 5.4vw, 3.4rem)",
      bodySize: "clamp(1rem, 2.2vw, 1.18rem)",
      tracking: "0.22em",
    },
    layout: "minimal",
    background: "snow",
    texture: "snow",
    animation: "dissolve",
    soundscape: "snow",
    illustration: "snowflake",
    personalMemory: null,
    personalMessage: null,
    calendar: { x: 33, y: 50 },
  },
  {
    id: 13,
    number: "13",
    title: "Le feu doux",
    status: "final",
    phase: 4,
    emotionalTheme: "Feu doux",
    introduction: null,
    content: `
Il y a des amours-incendies
qui dévorent tout et ne laissent que des cendres.
Le nôtre est un feu de cheminée :
il ne crie pas, il réchauffe.
Il n’a pas besoin de vent pour durer,
juste d’un peu de patience
et de deux mains qui l’entretiennent.
Chaque soir tu y poses une bûche de silence,
chaque matin j’y ajoute un sourire.
Et l’hiver pourra venir avec ses longues nuits,
ses doutes, ses distances :
tant qu’il y aura ce feu entre nous,
je saurai toujours où se trouve le sud.
`,
    artisticDirection: "Feu de cheminée",
    visualConcept: "Un feu qui réchauffe sans crier.",
    palette: {
      bg: "#0d0915",
      ink: "#f3eaf8",
      accent: "#d7a6ef",
      accent2: "#e6b96a",
      glow: "#f0c9ff",
      surface: "rgba(30, 20, 48, 0.62)",
    },
    typography: {
      display: F.cinzel,
      body: F.garamond,
      titleSize: "clamp(2.2rem, 6.8vw, 4.6rem)",
      bodySize: "clamp(1.08rem, 2.4vw, 1.28rem)",
      tracking: "0.14em",
    },
    layout: "arch",
    background: "cathedral",
    texture: "stained",
    animation: "veil",
    soundscape: "choir",
    illustration: "cathedral",
    personalMemory: null,
    personalMessage: null,
    calendar: { x: 53, y: 56 },
  },
  {
    id: 14,
    number: "14",
    title: "Quand tu dors",
    status: "final",
    phase: 4,
    emotionalTheme: "Sommeil",
    introduction: null,
    content: `
Quand tu dors, le monde baisse la voix.
Ton visage se dépose sur l’oreiller
comme une vérité qu’on n’a plus à défendre.
Je te regarde respirer,
ce va-et-vient minuscule qui porte tout l’univers,
et je me dis qu’aucune œuvre au monde
n’égale ce simple mouvement de ta poitrine.
Tu ne sais pas que, dans ces minutes-là,
je te fais des promesses que je n’ose pas dire éveillé :
te protéger sans t’enfermer,
t’aimer sans te retenir,
être simplement
l’endroit où tu peux dormir sans crainte.
`,
    artisticDirection: "Veille sur ton sommeil",
    visualConcept: "Une veille silencieuse sur un souffle minuscule.",
    palette: {
      bg: "#150807",
      ink: "#f9eae0",
      accent: "#e0593f",
      accent2: "#f0a05a",
      glow: "#ffb27a",
      surface: "rgba(48, 16, 12, 0.58)",
    },
    typography: {
      display: F.playfair,
      body: F.garamond,
      titleSize: "clamp(2.8rem, 9vw, 6rem)",
      bodySize: "clamp(1.1rem, 2.5vw, 1.3rem)",
      tracking: "0.01em",
    },
    layout: "dramatic",
    background: "fire",
    texture: "embers",
    animation: "lift",
    soundscape: "fire",
    illustration: "flame",
    personalMemory: null,
    personalMessage: null,
    calendar: { x: 73, y: 51 },
  },
  {
    id: 15,
    number: "15",
    title: "L’ancre",
    status: "final",
    phase: 4,
    emotionalTheme: "Ancrage",
    introduction: null,
    content: `
Certains croient que la liberté,
c’est ne jamais s’amarrer.
Toi, tu m’as appris que l’ancre n’est pas une chaîne :
c’est ce qui permet au navire
de rester lui-même.
Tu es une âme saine dans un monde malade de vitesse.
Ton équilibre est un cadeau que tu fais sans le savoir :
à côté de toi, je n’ai plus peur de la houle,
car je sais qu’il existe, tout au fond,
un endroit qui tient.
Alors laisse la mer faire ce qu’elle veut.
Nous, nous avons trouvé notre port,
et il porte ton nom.
`,
    artisticDirection: "Ancre et port",
    visualConcept: "Un navire qui reste lui-même grâce à son ancre.",
    palette: {
      bg: "#06130e",
      ink: "#e9f3e4",
      accent: "#79c99e",
      accent2: "#d7c48a",
      glow: "#a9f0c8",
      surface: "rgba(10, 34, 24, 0.6)",
    },
    typography: {
      display: F.fraunces,
      body: F.jost,
      titleSize: "clamp(2.2rem, 6.6vw, 4.2rem)",
      bodySize: "clamp(1.04rem, 2.3vw, 1.22rem)",
      tracking: "0.06em",
    },
    layout: "glasshouse",
    background: "greenhouse",
    texture: "glass",
    animation: "curtain",
    soundscape: "forest",
    illustration: "greenhouse",
    personalMemory: null,
    personalMessage: null,
    calendar: { x: 90, y: 58 },
  },
  {
    id: 16,
    number: "16",
    title: "Toutes tes saisons",
    status: "final",
    phase: 4,
    emotionalTheme: "Saisons",
    introduction: null,
    content: `
Je t’ai aimée au printemps de nos débuts,
quand nous ignorions encore nos propres cœurs.
Je t’aime en cet été tranquille
où chaque jour a le goût d’un fruit mûr.
Je veux t’aimer quand viendra l’automne,
quand le temps dessinera sur ton visage
ses petites lignes de rire,
et que ta beauté deviendra de celles
qui n’ont plus rien à prouver.
Je veux t’aimer à l’hiver,
quand il ne restera que l’essentiel :
deux mains, une lampe, un silence.
Tes saisons, toutes, je les veux.
Je ne choisis pas parmi elles,
je choisis la personne qui les traverse.
`,
    artisticDirection: "Quatre saisons",
    visualConcept: "Une même personne traversée par toutes les saisons.",
    palette: {
      bg: "#14120e",
      ink: "#f6f0e4",
      accent: "#cdb78e",
      accent2: "#8d97a8",
      glow: "#efe2c4",
      surface: "rgba(236, 227, 210, 0.07)",
    },
    typography: {
      display: F.cinzel,
      body: F.garamond,
      titleSize: "clamp(2.4rem, 7.4vw, 5rem)",
      bodySize: "clamp(1.08rem, 2.4vw, 1.28rem)",
      tracking: "0.12em",
    },
    layout: "sculpture",
    background: "marble",
    texture: "marble",
    animation: "lift",
    soundscape: "abstract",
    illustration: "statue",
    personalMemory: null,
    personalMessage: null,
    calendar: { x: 79, y: 74 },
  },
  {
    id: 17,
    number: "17",
    title: "Si je devais te décrire",
    status: "final",
    phase: 5,
    emotionalTheme: "Portrait",
    introduction: null,
    content: `
Si je devais te décrire à quelqu’un qui ne t’a jamais vue,
je ne parlerais pas d’abord de ta beauté,
même si elle arrête les conversations.
Je dirais : c’est quelqu’un de vrai.
Je dirais : elle aime lentement, mais elle aime pour de bon.
Elle écoute avec tout son visage.
Elle rit rarement fort, mais quand elle rit,
la journée change de couleur.
Et seulement après, je dirais qu’elle est belle
à en perdre le fil, que ses courbes sont une musique douce,
que son visage est une aube.
Mais je finirais par ceci :
« Elle est ma meilleure amie, et c’est pour cela que je l’aime. »
`,
    artisticDirection: "Portrait vrai",
    visualConcept: "Le portrait qui commence par « quelqu’un de vrai ».",
    palette: {
      bg: "#06101e",
      ink: "#ebf4ff",
      accent: "#e2c07a",
      accent2: "#7fa8d8",
      glow: "#ffe6aa",
      surface: "rgba(10, 26, 44, 0.55)",
    },
    typography: {
      display: F.italiana,
      body: F.garamond,
      titleSize: "clamp(2.4rem, 7.4vw, 5rem)",
      bodySize: "clamp(1.08rem, 2.4vw, 1.28rem)",
      tracking: "0.1em",
    },
    layout: "horizon",
    background: "horizon",
    texture: "horizon",
    animation: "wave",
    soundscape: "wind",
    illustration: "horizon",
    personalMemory: null,
    personalMessage: null,
    calendar: { x: 60, y: 69 },
  },
  {
    id: 18,
    number: "18",
    title: "Promesse",
    status: "final",
    phase: 5,
    emotionalTheme: "Promesse",
    introduction: null,
    content: `
Je ne te promets pas la lune :
elle est loin et tu n’en as pas besoin.
Je te promets les choses qui restent :
un café le matin, un mot quand tu doutes,
mon épaule quand la fatigue t’écrase,
ma franchise quand le silence serait plus simple.
Je te promets de ne jamais te demander d’aimer autrement.
J’aime ta façon d’aimer :
lente, fidèle, silencieuse.
Je te promets de grandir à tes côtés,
pas devant, pas derrière,
à côté,
là où les mains se trouvent sans se chercher.
`,
    artisticDirection: "Choses qui restent",
    visualConcept: "Les promesses qui restent quand la lune est trop loin.",
    palette: {
      bg: "#13110d",
      ink: "#f1e9d9",
      accent: "#a9b8c9",
      accent2: "#b08c6a",
      glow: "#dce8f5",
      surface: "rgba(240, 232, 214, 0.07)",
    },
    typography: {
      display: F.garamond,
      body: F.garamond,
      titleSize: "clamp(2rem, 6vw, 4rem)",
      bodySize: "clamp(1.06rem, 2.4vw, 1.26rem)",
      tracking: "0.02em",
    },
    layout: "correspondence",
    background: "letters",
    texture: "paper",
    animation: "envelope",
    soundscape: "rain",
    illustration: "letters",
    personalMemory: null,
    personalMessage: null,
    calendar: { x: 40, y: 76 },
  },
  {
    id: 19,
    number: "19",
    title: "À la Lucienne de demain",
    status: "final",
    phase: 5,
    emotionalTheme: "Avenir",
    introduction: null,
    content: `
Lucienne de trente ans, de quarante, de soixante,
si tu relis ces lignes un jour,
sache que celui qui les a écrites t’aimait déjà,
dans l’espoir et dans l’ignorance de l’avenir.
Je ne sais pas ce que le temps fera de nous.
Mais je sais ce que ces vingt ans avaient de pur :
une jeune femme au visage d’ange et au cœur calme,
et quelqu’un qui découvrait à ses côtés
que l’amour peut naître en silence,
sans prévenir,
et décider de rester.
Souviens-toi de cela, quand tout te semblera lourd :
il y a eu un temps où tu étais aimée
comme on aime la certitude,
sans condition, sans bruit,
et de tout son être.
`,
    artisticDirection: "Lettre au futur",
    visualConcept: "Une lettre adressée à celle qui viendra.",
    palette: {
      bg: "#1a1017",
      ink: "#fff3ea",
      accent: "#f0a98a",
      accent2: "#e6c07a",
      glow: "#ffd6b8",
      surface: "rgba(60, 28, 36, 0.5)",
    },
    typography: {
      display: F.cormorant,
      body: F.jost,
      titleSize: "clamp(2.6rem, 8vw, 5.4rem)",
      bodySize: "clamp(1.08rem, 2.4vw, 1.28rem)",
      tracking: "0.14em",
    },
    layout: "dawn",
    background: "dawn",
    texture: "rays",
    animation: "bloom",
    soundscape: "birds",
    illustration: "dawn",
    personalMemory: null,
    personalMessage: null,
    calendar: { x: 18, y: 70 },
  },
  {
    id: 20,
    number: "20",
    title: "Pour toi, aujourd’hui",
    status: "final",
    phase: 6,
    emotionalTheme: "Aujourd’hui",
    introduction: null,
    content: `
Ce soir, je ne cherche plus de belles phrases.
Je te dis juste ceci : merci.
Merci d’être restée quand j’étais encore aveugle.
Merci d’avoir été mon amie avant d’être mon amour,
et d’avoir fait de l’un la plus belle preuve de l’autre.
Merci pour ton calme, pour ta main,
pour cette façon que tu as d’aimer sans te raconter,
et de rendre tout le reste plus léger.
Joyeux anniversaire, Lucienne.
Que ces vingt ans soient le premier chapitre d’un très long livre,
et que, de toutes les pages à venir,
il y en ait toujours une
où ma main tient la tienne.
Avec tout mon amour.
`,
    artisticDirection: "Aujourd’hui, simplement",
    visualConcept: "Ce soir, plus de belles phrases : juste merci.",
    palette: {
      bg: "#090812",
      ink: "#fff7e5",
      accent: "#e8c877",
      accent2: "#d98ca6",
      glow: "#ffe9a8",
      surface: "rgba(24, 18, 34, 0.6)",
    },
    typography: {
      display: F.cinzel,
      body: F.cormorant,
      titleSize: "clamp(2.6rem, 8.4vw, 5.8rem)",
      bodySize: "clamp(1.15rem, 2.7vw, 1.38rem)",
      tracking: "0.1em",
    },
    layout: "finale",
    background: "apotheosis",
    texture: "gold",
    animation: "star",
    soundscape: "apotheosis",
    illustration: "fireworks",
    personalMemory: null,
    personalMessage: null,
    calendar: { x: 50, y: 88 },
  },
];

export const findPoem = (id) => POEMS.find((p) => p.id === id) || null;
export const poemIndex = (id) => POEMS.findIndex((p) => p.id === id);
