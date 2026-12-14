/**
 * DÉCOR DES POÈMES
 * ---------------------------------------------------------------------------
 * Chaque scène reçoit un décor dessiné à la main (SVG et CSS uniquement) :
 * branches fleuries, fleurs, halos, nuages, éclairs, lunes, rayons, feuillages,
 * pétales et étoiles. Rien n'est chargé depuis l'extérieur et rien n'est
 * cliquable : la couche est `aria-hidden` et se place derrière le papier.
 *
 * Les familles sont choisies poème par poème, avec un repli sur la famille du
 * champ de lumière (`field`) de l'univers.
 *
 * Par-dessus ces dessins, les illustrations fournies par l'auteur (fleurs,
 * cadres, mandalas, séparateurs) viennent de `decor-assets.js`. Elles sont
 * posées en calques : bouquets colorés, silhouettes teintées avec la palette.
 */

import { DECOR_ASSETS, assetsForPoem } from "./decor-assets.js";

const FAMILY_BY_POEM = {
  1: "dawn",
  2: "garden",
  3: "clouds",
  4: "orbit",
  5: "storm",
  6: "forest",
  7: "ember",
  8: "rays",
  9: "moon",
  10: "waves",
  11: "moon",
  12: "frost",
  13: "rays",
  14: "ember",
  15: "forest",
  16: "orbit",
  17: "clouds",
  18: "petals",
  19: "dawn",
  20: "apotheosis",
};

const FAMILY_BY_FIELD = {
  dawn: "dawn",
  water: "waves",
  clouds: "clouds",
  dunes: "orbit",
  fire: "rays",
  embers: "ember",
  prism: "rays",
  garden: "garden",
  night: "moon",
  aurora: "apotheosis",
};

/* ------------------------------------------------------------------ */
/* Briques de dessin                                                   */
/* ------------------------------------------------------------------ */

function blossom(x, y, radius, rotation = 0, tone = "a") {
  const petals = Array.from({ length: 5 }, (_, index) => {
    const angle = index * 72;
    return `<ellipse cx="0" cy="${(-radius * 0.86).toFixed(2)}" rx="${(radius * 0.52).toFixed(2)}" ry="${(radius * 0.86).toFixed(2)}" transform="rotate(${angle})"/>`;
  }).join("");
  return `<g class="decor-blossom is-${tone}" transform="translate(${x} ${y}) rotate(${rotation})">
    ${petals}
    <circle class="decor-pistil" r="${(radius * 0.3).toFixed(2)}"/>
  </g>`;
}

function leaf(x, y, angle, scale = 1, tone = "b") {
  return `<ellipse class="decor-leaf is-${tone}" cx="${x}" cy="${y}" rx="${(5.4 * scale).toFixed(2)}" ry="${(1.9 * scale).toFixed(2)}" transform="rotate(${angle} ${x} ${y})"/>`;
}

function branch(side) {
  const mirrored = side === "right";
  return `
    <svg class="decor-branch is-${side}" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">
      <g ${mirrored ? 'transform="translate(100 0) scale(-1 1)"' : ""}>
        <path class="decor-wood" d="M-4 104 C 14 82, 12 62, 30 48 C 40 40, 48 34, 58 26" />
        <path class="decor-wood is-thin" d="M26 56 C 34 50, 40 48, 48 50" />
        <path class="decor-wood is-thin" d="M13 76 C 22 72, 28 72, 34 76" />
        <path class="decor-wood is-thin" d="M38 44 C 44 38, 48 34, 54 36" />
        ${leaf(18, 72, -38, 1.1)}
        ${leaf(30, 60, -18, 0.95, "a")}
        ${leaf(44, 48, -8, 1.15)}
        ${leaf(12, 86, -52, 0.9, "a")}
        ${leaf(46, 34, 24, 0.8, "a")}
        ${blossom(30, 47, 7.4, -8)}
        ${blossom(47, 31, 5.8, 16, "b")}
        ${blossom(15, 68, 4.6, 32, "b")}
        ${blossom(55, 23, 3.2, -20)}
      </g>
    </svg>`;
}

function cloud(x, y, scale, delay) {
  return `<svg class="decor-cloud" style="--x:${x}%;--y:${y}%;--s:${scale};--d:${delay}s" viewBox="0 0 120 48" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">
    <path d="M16 42 C 2 42 -2 28 12 23 C 10 9 30 3 40 13 C 47 0 72 1 77 15 C 94 8 112 20 105 32 C 119 34 119 44 103 44 Z"/>
  </svg>`;
}

function star(x, y, scale, delay) {
  return `<span class="decor-star" style="--x:${x}%;--y:${y}%;--s:${scale};--d:${delay}s" aria-hidden="true">✦</span>`;
}

/* Éclair : un canal principal ramifié, dessiné de façon déterministe.
   Le tracé est irrégulier (segments courts, dérive), comme un vrai éclair. */
function boltChannels(seed) {
  let state = seed;
  const random = () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
  const walk = (x, y, dx, dy, count, spread) => {
    const points = [[x, y]];
    for (let index = 0; index < count; index += 1) {
      x += dx + (random() - 0.5) * spread;
      y += dy + (random() - 0.5) * spread * 0.3;
      points.push([x, y]);
    }
    return points;
  };
  const main = walk(58, 0, -3.6, 12.4, 8, 7.2);
  const forks = [2, 4, 6].map((index, fork) => {
    const [x, y] = main[index];
    const direction = fork % 2 === 0 ? 1 : -1;
    return walk(x, y, direction * (4 + random() * 3.4), 6.5 + random() * 4, 3, 5.4);
  });
  return { main, forks };
}

function boltPath(points) {
  return `M${points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(" L")}`;
}

function lightning(x, y, scale, delay, flip = false, seed = 11) {
  const { main, forks } = boltChannels(seed);
  const channel = boltPath(main);
  const branches = forks.map(boltPath).join("");
  return `<span class="decor-bolt-wrap${flip ? " is-flip" : ""}" style="--x:${x}%;--y:${y}%;--s:${scale};--d:${delay}s" aria-hidden="true">
    <span class="decor-bolt-flare"></span>
    <svg class="decor-bolt" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet" focusable="false">
      <path class="bolt-halo" d="${channel}"/>
      <path class="bolt-glow" d="${channel}"/>
      <path class="bolt-core" d="${channel}"/>
      <path class="bolt-fork is-halo" d="${branches}"/>
      <path class="bolt-fork is-core" d="${branches}"/>
    </svg>
  </span>`;
}

function birds(x, y, scale, delay) {
  return `<svg class="decor-birds" style="--x:${x}%;--y:${y}%;--s:${scale};--d:${delay}s" viewBox="0 0 60 24" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">
    <path d="M2 16 C 10 6, 18 6, 26 15 C 34 6, 42 6, 50 16" />
  </svg>`;
}

function vines() {
  const strands = [
    { x: 6, length: 52, delay: 0 },
    { x: 15, length: 38, delay: -3.5 },
    { x: 88, length: 58, delay: -1.6 },
    { x: 96, length: 34, delay: -5.2 },
  ];
  return `<svg class="decor-vines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" focusable="false">
    ${strands
      .map((strand) => {
        const d = `M${strand.x} -2 C ${strand.x - 3} ${strand.length * 0.35}, ${strand.x + 4} ${strand.length * 0.65}, ${strand.x - 2} ${strand.length}`;
        return `<g class="decor-vine" style="--d:${strand.delay}s">
          <path class="decor-wood is-vine" d="${d}" />
          ${[0.24, 0.44, 0.64, 0.82]
            .map((ratio, index) => {
              const y = strand.length * ratio;
              const x = strand.x + (index % 2 === 0 ? -2.6 : 2.8);
              return leaf(x, y, index % 2 === 0 ? 58 : -48, 0.9, index % 2 === 0 ? "b" : "a");
            })
            .join("")}
          ${blossom(strand.x + 1.5, strand.length * 0.9, 3.2, 12, "b")}
        </g>`;
      })
      .join("")}
  </svg>`;
}

function water() {
  return `<svg class="decor-water" viewBox="0 0 100 30" preserveAspectRatio="none" aria-hidden="true" focusable="false">
    <path d="M0 14 C 18 4, 32 22, 50 14 C 68 6, 82 20, 100 12 L100 30 L0 30 Z"/>
  </svg>`;
}

function petals(count = 8) {
  return `<div class="decor-petals">${Array.from({ length: count }, (_, index) => {
    const x = 4 + ((index * 37) % 92);
    const delay = (index * -0.9).toFixed(2);
    const duration = 13 + (index % 5) * 2.4;
    return `<span class="decor-petal" style="--x:${x}%;--d:${delay}s;--t:${duration}s;--r:${(index * 41) % 360}deg"></span>`;
  }).join("")}</div>`;
}

function halo(extra = "") {
  return `<span class="decor-halo" aria-hidden="true"></span>
    <span class="decor-halo is-b" aria-hidden="true"></span>
    ${extra}`;
}

function orb(kind = "moon") {
  return `<span class="decor-orb is-${kind}" aria-hidden="true"></span>`;
}

function rays() {
  return `<span class="decor-rays" aria-hidden="true"></span>`;
}

function motes() {
  const points = [
    [18, 34, 0.8, 0],
    [30, 18, 0.5, -1.4],
    [72, 16, 0.7, -2.6],
    [86, 44, 0.55, -0.7],
    [64, 74, 0.6, -3.4],
    [34, 78, 0.45, -2.1],
    [78, 66, 0.4, -4.2],
  ];
  return `<div class="decor-motes" aria-hidden="true">${points
    .map(
      ([x, y, scale, delay]) =>
        `<span class="decor-mote" style="--x:${x}%;--y:${y}%;--s:${scale};--d:${delay}s"></span>`
    )
    .join("")}</div>`;
}

/* ------------------------------------------------------------------ */
/* Familles                                                            */
/* ------------------------------------------------------------------ */

const FAMILIES = {
  garden: () => `
    ${halo()}
    ${branch("left")}
    ${branch("right")}
    ${petals(9)}
    ${star(72, 22, 0.7, 0.4)}
    ${star(24, 30, 0.5, 1.2)}`,

  dawn: () => `
    ${halo(orb("sun"))}
    ${cloud(10, 20, 1.4, 0)}
    ${cloud(76, 30, 1.1, -4)}
    ${cloud(48, 8, 0.9, -7)}
    ${branch("left")}
    ${birds(62, 24, 1, 0.6)}
    ${birds(70, 29, 0.7, 1.4)}
    ${petals(5)}`,

  storm: () => `
    <span class="decor-storm-flash" aria-hidden="true"></span>
    ${cloud(4, 12, 1.7, 0)}
    ${cloud(64, 8, 1.5, -3)}
    ${cloud(28, 30, 1.15, -6)}
    ${lightning(22, 30, 1.1, 0.8, false, 11)}
    ${lightning(70, 24, 0.8, 2.1, true, 29)}
    ${lightning(46, 8, 0.52, 5.4, false, 41)}
    ${star(16, 52, 0.4, 1)}`,

  moon: () => `
    ${halo(orb("moon"))}
    ${star(16, 18, 0.8, 0.2)}
    ${star(82, 20, 0.6, 1.1)}
    ${star(70, 42, 0.45, 0.7)}
    ${star(28, 38, 0.5, 1.7)}
    ${star(58, 14, 0.35, 2.2)}
    ${branch("right")}`,

  forest: () => `
    ${halo()}
    ${vines()}
    ${branch("left")}
    ${star(22, 58, 0.5, 0.3)}
    ${star(70, 62, 0.4, 1.4)}
    ${star(84, 48, 0.6, 2.1)}
    ${petals(4)}`,

  frost: () => `
    ${halo(orb("moon"))}
    ${branch("left")}
    ${branch("right")}
    ${star(20, 26, 0.6, 0.5)}
    ${star(78, 32, 0.5, 1.3)}
    ${star(56, 18, 0.4, 2)}`,

  rays: () => `
    ${rays()}
    ${halo()}
    ${branch("left")}
    ${petals(6)}
    ${star(84, 26, 0.55, 1)}`,

  clouds: () => `
    ${halo()}
    ${cloud(6, 16, 1.5, 0)}
    ${cloud(62, 22, 1.3, -3.4)}
    ${cloud(34, 6, 1, -6.2)}
    ${orbitRings()}
    ${petals(5)}`,

  ember: () => `
    ${halo(orb("ember"))}
    ${branch("right")}
    ${star(20, 24, 0.7, 0.3)}
    ${star(74, 58, 0.55, 1.2)}
    ${star(38, 16, 0.45, 2.2)}
    ${star(84, 34, 0.4, 0.9)}
    ${petals(4)}`,

  orbit: () => `
    ${halo()}
    ${orbitRings()}
    ${star(12, 28, 0.6, 0.4)}
    ${star(88, 22, 0.5, 1.1)}
    ${star(74, 68, 0.45, 2)}
    ${star(24, 62, 0.4, 0.8)}
    ${blossomInk()}`,

  waves: () => `
    ${halo(orb("moon"))}
    ${cloud(8, 18, 1.2, 0)}
    ${cloud(72, 12, 1, -4)}
    ${water()}
    ${star(18, 30, 0.5, 1.4)}
    ${star(82, 34, 0.45, 0.5)}`,

  petals: () => `
    ${halo()}
    ${branch("left")}
    ${branch("right")}
    ${petals(14)}
    ${cloud(52, 8, 0.85, -5)}`,

  apotheosis: () => `
    ${rays()}
    ${halo(orb("sun"))}
    ${branch("left")}
    ${branch("right")}
    ${cloud(8, 22, 1.1, 0)}
    ${cloud(76, 18, 1, -4)}
    ${petals(12)}
    ${star(16, 18, 0.8, 0.4)}
    ${star(84, 26, 0.7, 1.2)}
    ${star(70, 58, 0.5, 2)}
    ${star(30, 52, 0.45, 0.8)}`,
};

/* Petits motifs partagés. */
function orbitRings() {
  return `<span class="decor-rings" aria-hidden="true"><i></i><i></i><i></i></span>`;
}

function blossomInk() {
  return `<span class="decor-sprig" aria-hidden="true">
    <span></span><span></span><span></span><span></span><span></span>
  </span>`;
}

/* ------------------------------------------------------------------ */
/* Illustrations fournies par l'auteur                                 */
/* ------------------------------------------------------------------ */

function assetMarkup(entry) {
  const meta = DECOR_ASSETS[entry.asset];
  if (!meta) return "";

  const src = new URL(meta.src, document.baseURI).href;
  const style = [
    `--ar:${meta.ratio}`,
    `--o:${entry.opacity ?? 0.5}`,
    `--d:${entry.delay ?? 0}s`,
    entry.mirror ? "scale:-1 1" : "",
  ]
    .filter(Boolean)
    .join(";");

  if (meta.mask) {
    return `<span class="decor-asset is-mask slot-${entry.slot}" style="--src:url('${src}');${style}" aria-hidden="true"></span>`;
  }

  return `<img class="decor-asset is-color slot-${entry.slot}" src="${src}" alt="" aria-hidden="true" decoding="async" style="${style}">`;
}

export function decorAssetsMarkup(poem) {
  return assetsForPoem(poem).map(assetMarkup).join("");
}

/* Précharge les illustrations pendant les temps morts : les poèmes suivants
   s'ouvrent sans attendre le réseau. Rien n'est chargé en « économie de
   données ». */
let preloading = false;

export function preloadDecorAssets() {
  if (preloading || typeof Image === "undefined") return;
  if (navigator.connection?.saveData) return;
  preloading = true;
  const sources = [...new Set(Object.values(DECOR_ASSETS).map((meta) => meta.src))];
  const schedule = (fn) =>
    window.requestIdleCallback
      ? window.requestIdleCallback(fn, { timeout: 2500 })
      : window.setTimeout(fn, 350);
  const loadNext = () => {
    const src = sources.shift();
    if (!src) return;
    const url = new URL(src, document.baseURI).href;
    const done = () => schedule(loadNext);
    // `fetch` remplit le cache HTTP sans décoder toutes les images en mémoire.
    if (window.fetch) {
      window.fetch(url, { priority: "low" }).then(done, done);
      return;
    }
    const image = new Image();
    image.decoding = "async";
    image.addEventListener("load", done, { once: true });
    image.addEventListener("error", done, { once: true });
    image.src = url;
  };
  window.setTimeout(() => schedule(loadNext), 1200);
}

/* ------------------------------------------------------------------ */
/* API                                                                 */
/* ------------------------------------------------------------------ */

export function decorFamily(poem, universe) {
  return FAMILY_BY_POEM[poem?.id] || FAMILY_BY_FIELD[universe?.field] || "garden";
}

export function decorMarkup(poem, universe) {
  const family = decorFamily(poem, universe);
  const build = FAMILIES[family] || FAMILIES.garden;
  const assets = assetsForPoem(poem);
  return `<div class="scene-decor" data-decor="${family}" data-assets="${assets.length}" aria-hidden="true">${build()}${motes()}${decorAssetsMarkup(poem)}</div>`;
}
