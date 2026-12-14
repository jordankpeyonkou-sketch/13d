/**
 * Géométrie du ciel d’accueil.
 *
 * La constellation des vingt fragments dessine un cœur : dix-neuf étoiles
 * suivent le contour, la vingtième ferme le cœur, au creux du sommet.
 * Les points sont calculés en longueur d’arc pour éviter les amas.
 */

/** Cœur paramétrique classique, échantillonné à longueur d’arc constante. */
export function heartPoints(count = 20) {
  const raw = (t) => {
    const x = 16 * Math.sin(t) ** 3;
    const stdY =
      13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
    return { x, y: -stdY };
  };

  const STEPS = 6000;
  const samples = [];
  let previous = raw(0);
  let distance = 0;
  samples.push({ ...previous, distance: 0 });

  for (let i = 1; i <= STEPS; i++) {
    const point = raw((i / STEPS) * Math.PI * 2);
    distance += Math.hypot(point.x - previous.x, point.y - previous.y);
    samples.push({ ...point, distance });
    previous = point;
  }

  const total = distance;
  const picked = [];
  let cursor = 0;
  for (let k = 0; k < count; k++) {
    const target = (k / count) * total;
    while (cursor < samples.length - 1 && samples[cursor + 1].distance < target) cursor++;
    const a = samples[cursor];
    const b = samples[Math.min(samples.length - 1, cursor + 1)];
    const span = b.distance - a.distance;
    const ratio = span > 0 ? (target - a.distance) / span : 0;
    picked.push({
      x: a.x + (b.x - a.x) * ratio,
      y: a.y + (b.y - a.y) * ratio,
    });
  }

  const xs = picked.map((p) => p.x);
  const ys = picked.map((p) => p.y);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  const width = maxX - minX;
  const height = maxY - minY;

  return picked.map((p) => ({
    x: (p.x - minX) / width,
    y: (p.y - minY) / height,
  }));
}

/**
 * Projette les points normalisés dans une zone, en conservant les proportions.
 * Retourne des pourcentages exploitables en CSS et un tableau en pixels.
 */
export function placeHeart(points, width, height, options = {}) {
  if (!width || !height) return { percent: [], pixels: [] };
  const centerX = options.centerX ?? 0.5;
  const centerY = options.centerY ?? 0.5;
  const fill = options.fill ?? 0.86;
  const size = Math.min(width, height) * fill;
  const originX = width * centerX - size / 2;
  const originY = height * centerY - size / 2;

  const pixels = points.map((p) => ({
    x: originX + p.x * size,
    y: originY + p.y * size,
  }));
  const percent = pixels.map((p) => ({
    x: (p.x / width) * 100,
    y: (p.y / height) * 100,
  }));
  return { percent, pixels };
}

export const HEART_POINTS = heartPoints(20);

/**
 * Positions personnalisées éventuelles, à coller depuis l’atelier.
 * Format : { portrait: [{ x, y } × 20], landscape: [{ x, y } × 20] } en %.
 */
export const SKY_LAYOUT_OVERRIDE = null;
