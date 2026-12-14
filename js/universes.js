/**
 * UNIVERS VISUELS DES 20 FRAGMENTS
 * ---------------------------------------------------------------------------
 * Chaque poème est relié à un univers : une ou plusieurs images fournies par
 * le propriétaire, une famille de particules, un mouvement de fond, un emblème,
 * une identité typographique, une palette de scène et une jonction de sortie.
 *
 * Les images sont stockées dans assets/images/universes/ (u01 … u25) et leur
 * correspondance d'origine est consignée dans manifest.json.
 *
 * ATTRIBUTION PROVISOIRE : elle a été construite à partir des noms de fichiers
 * et des palettes dominantes, sans jugement esthétique. Le propriétaire peut
 * librement réordonner `images`, changer `particles`, `emblem`, `field`,
 * `palette` ou `type` : rien d'autre ne dépend de ces choix.
 */

export const UNIVERSE_IMAGE_COUNT = 25;

export function universeImage(id) {
  return `assets/images/universes/${id}.webp`;
}

/* Familles typographiques réellement chargées par index.html. */
const F = {
  cinzel: "'Cinzel', 'Times New Roman', serif",
  cormorant: "'Cormorant Garamond', Georgia, serif",
  garamond: "'EB Garamond', Georgia, serif",
  italiana: "'Italiana', Georgia, serif",
  playfair: "'Playfair Display', Georgia, serif",
  fraunces: "'Fraunces', Georgia, serif",
  jost: "'Jost', 'Segoe UI', sans-serif",
  bodoni: "'Bodoni Moda', Georgia, serif",
  marcellus: "'Marcellus', Georgia, serif",
  glooock: "'Gloock', Georgia, serif",
  pinyon: "'Pinyon Script', 'Segoe Script', cursive",
  tenor: "'Tenor Sans', 'Jost', sans-serif",
};

function type(display, body, tracking) {
  return { display, body, tracking };
}

/* `field` désigne la lumière procédurale (js/lightfield.js) ; `junction` la
   transition dessinée en quittant la scène (js/junction.js) ; `palette` les
   quatre couleurs de scène du prompt maître (--s1 à --s4). */
function universe(label, images, particles, emblem, motion, tint, typography, palette, field, junction) {
  return {
    label,
    images,
    particles,
    emblem,
    motion,
    tint,
    type: typography,
    palette,
    field,
    junction,
  };
}

export const UNIVERSES = {
  1: universe(
    "Ciel peint",
    ["u25", "u08"],
    "stars", "star", "drift", "#d7b9a1",
    type(F.marcellus, F.cormorant, "0.05em"),
    ["#f6efe0", "#ffd9a0", "#2c3a52", "#cfd9e6"], "dawn", "lightWipe"
  ),
  2: universe(
    "Jardin de lumière",
    ["u05", "u20", "u07"],
    "petals", "bloom", "sway", "#b5ae96",
    type(F.italiana, F.garamond, "0.03em"),
    ["#0a1730", "#2d6a9f", "#ffb08a", "#ffd58a"], "water", "fogDissolve"
  ),
  3: universe(
    "Lettre scellée",
    ["u02", "u04"],
    "ink", "letter", "drift", "#c2bab8",
    type(F.pinyon, F.cormorant, "0.01em"),
    ["#fff6e8", "#ffe2a8", "#bcd8f0", "#f4d6d0"], "clouds", "prismSplit"
  ),
  4: universe(
    "Ronde céleste",
    ["u12", "u25"],
    "dust", "orbit", "orbit", "#774f10",
    type(F.cinzel, F.jost, "0.14em"),
    ["#c8704a", "#e8a58f", "#f5e6d0", "#3a2038"], "dunes", "fogDissolve"
  ),
  5: universe(
    "Encre mouillée",
    ["u24", "u03"],
    "rain", "ripple", "drift", "#c5b6ad",
    type(F.fraunces, F.cormorant, "0.02em"),
    ["#2b3a4a", "#c9d6e2", "#bfe6ff", "#ffffff"], "water", "inkBleed"
  ),
  6: universe(
    "Sous-bois bleu",
    ["u22", "u20"],
    "motes", "bloom", "sway", "#466ea6",
    type(F.glooock, F.garamond, "0.03em"),
    ["#14161a", "#8a8378", "#d9c7a3", "#ff9a3c"], "embers", "curtain"
  ),
  7: universe(
    "Écrin doré",
    ["u05", "u06"],
    "sparkle", "shimmer", "shimmer", "#b5ae96",
    type(F.bodoni, F.cormorant, "0.06em"),
    ["#151a3a", "#ffc46b", "#ff9d4a", "#fff3df"], "night", "doorPush"
  ),
  8: universe(
    "Arche du soir",
    ["u20", "u21"],
    "fireflies", "shimmer", "sway", "#5f7cc6",
    type(F.marcellus, F.cormorant, "0.08em"),
    ["#d4345a", "#ff9d3a", "#f3e86a", "#2fbf8a"], "prism", "prismSplit"
  ),
  9: universe(
    "Chambre d’échos",
    ["u09", "u10"],
    "dust", "letter", "drift", "#929292",
    type(F.pinyon, F.garamond, "0.01em"),
    ["#0f2a1f", "#5e8c5a", "#3b2f63", "#ffd58a"], "garden", "fogDissolve"
  ),
  10: universe(
    "Marée",
    ["u18", "u21"],
    "spray", "ripple", "wave", "#7195de",
    type(F.bodoni, F.cormorant, "0.1em"),
    ["#0d0a09", "#ffb86b", "#d9a6a0", "#3a2a22"], "embers", "fogDissolve"
  ),
  11: universe(
    "Heure de velours",
    ["u10", "u02"],
    "gold", "orbit", "shimmer", "#c3b799",
    type(F.cinzel, F.tenor, "0.18em"),
    ["#6f7378", "#2a2d31", "#8b7cf6", "#35c9b4"], "prism", "doorPush"
  ),
  12: universe(
    "Neige intérieure",
    ["u13", "u16"],
    "snow", "shimmer", "fall", "#827330",
    type(F.italiana, F.cormorant, "0.05em"),
    ["#1b1a3d", "#4b3a7a", "#ffb457", "#f2a0a0"], "clouds", "doorPush"
  ),
  13: universe(
    "Vitrail",
    ["u06", "u03"],
    "glass", "bloom", "shimmer", "#f18b08",
    type(F.cinzel, F.bodoni, "0.13em"),
    ["#120d0c", "#c8321c", "#ff7a1a", "#ffc060"], "fire", "radialBloom"
  ),
  14: universe(
    "Incendie doux",
    ["u23", "u08"],
    "embers", "flame", "rise", "#c08237",
    type(F.fraunces, F.cormorant, "0.01em"),
    ["#070b1f", "#1a2352", "#9aa4ff", "#5df2c3"], "aurora", "fogDissolve"
  ),
  15: universe(
    "Serre nocturne",
    ["u20", "u16"],
    "moths", "wings", "flutter", "#5f7cc6",
    type(F.marcellus, F.bodoni, "0.09em"),
    ["#0b3a44", "#5b7f91", "#e8f4f6", "#ffcf7a"], "water", "lightWipe"
  ),
  16: universe(
    "Monument",
    ["u11", "u15", "u17"],
    "dust", "column", "drift", "#977d69",
    type(F.cinzel, F.tenor, "0.2em"),
    ["#f7c6d9", "#9fd6a8", "#e07a1f", "#dfe9f5"], "garden", "timelapse"
  ),
  17: universe(
    "Ciel renversé",
    ["u18", "u25"],
    "clouds", "horizon", "drift", "#7195de",
    type(F.tenor, F.cormorant, "0.07em"),
    ["#ffc7a1", "#ffdf9a", "#cfe5ff", "#f6b6c4"], "dawn", "lightWipe"
  ),
  18: universe(
    "Toutes ces lettres",
    ["u04", "u01", "u10"],
    "ink", "letter", "fall", "#663d3a",
    type(F.pinyon, F.garamond, "0.01em"),
    ["#0f1b33", "#efe3c8", "#d9a441", "#8c2f39"], "night", "curtain"
  ),
  19: universe(
    "Aurore",
    ["u08", "u12"],
    "rays", "star", "rise", "#e28a6b",
    type(F.glooock, F.cormorant, "0.04em"),
    ["#8a6a43", "#e9d8b6", "#0b1020", "#ffe9a8"], "night", "lanternRise"
  ),
  20: universe(
    "Apothéose",
    ["u19", "u06", "u14"],
    "gold", "star", "rise", "#f18b08",
    type(F.cinzel, F.cormorant, "0.12em"),
    ["#5df2c3", "#ff9ad0", "#ffd58a", "#0a1023"], "aurora", "radialBloom"
  ),
};

export const DEFAULT_UNIVERSE = universe(
  "Traversée",
  ["u25", "u08"],
  "dust",
  "star",
  "drift",
  "#d7b9a1",
  type(F.marcellus, F.cormorant, "0.05em"),
  ["#0a1023", "#ffd58a", "#bfe6ff", "#f4ecdc"],
  "night",
  "fogDissolve"
);

export function universeFor(poem) {
  return UNIVERSES[poem?.id] || DEFAULT_UNIVERSE;
}

/** Toutes les images réellement citées par un univers. */
export function usedUniverseImages() {
  const used = new Set();
  Object.values(UNIVERSES).forEach((entry) => entry.images.forEach((id) => used.add(id)));
  return [...used].sort();
}
