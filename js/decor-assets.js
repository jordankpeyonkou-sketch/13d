/**
 * BIBLIOTHÈQUE DÉCORATIVE DES POÈMES
 * ---------------------------------------------------------------------------
 * Les illustrations fournies par l'auteur sont optimisées en WebP dans
 * `assets/decor/`. Deux usages :
 *   - `mask: true` : silhouette découpée puis teintée avec la palette du poème
 *     (fleurs d'encre, cadres, mandalas, séparateurs) ;
 *   - couleur : l'image garde ses propres couleurs et se pose en bouquet.
 *
 * Le ratio largeur / hauteur est stocké pour que chaque élément garde ses
 * proportions sans déformation.
 */

const mask = (src, ratio) => ({ src, ratio, mask: true });
const color = (src, ratio) => ({ src, ratio, mask: false });

export const DECOR_ASSETS = {
  "bouquet-or": color("assets/decor/bouquet-or.webp", 0.871),
  "bouquet-lilas": color("assets/decor/bouquet-lilas.webp", 2.552),
  "blossom-blanc": color("assets/decor/blossom-blanc.webp", 0.712),
  liseron: color("assets/decor/liseron.webp", 0.776),
  "fleur-chromatique": color("assets/decor/fleur-chromatique.webp", 1),
  "fleur-haute": color("assets/decor/fleur-haute.webp", 0.497),
  "fleur-double": color("assets/decor/fleur-double.webp", 0.647),
  "fleurs-46": mask("assets/decor/fleurs-46.webp", 0.714),
  "floral-monochrome": mask("assets/decor/floral-monochrome.webp", 1),
  "fleurs-61": color("assets/decor/fleurs-61.webp", 1.079),
  "fleurs-9": color("assets/decor/fleurs-9.webp", 0.855),
  feuille: color("assets/decor/feuille.webp", 0.754),
  fougere: color("assets/decor/fougere.webp", 0.789),
  "cadre-indien": mask("assets/decor/cadre-indien.webp", 0.795),
  oeillet: mask("assets/decor/oeillet.webp", 0.707),
  mandala: mask("assets/decor/mandala.webp", 1),
  "coussin-floral": mask("assets/decor/coussin-floral.webp", 1.299),
  "deux-fleurs": mask("assets/decor/deux-fleurs.webp", 1.651),
  "ornement-or": color("assets/decor/ornement-or.webp", 1.435),
  separateur: mask("assets/decor/separateur.webp", 2.439),
  "cadre-211": mask("assets/decor/cadre-211.webp", 1.282),
  "cadre-226": mask("assets/decor/cadre-226.webp", 0.807),
  "cadre-227": mask("assets/decor/cadre-227.webp", 1.106),
  "cadre-230": mask("assets/decor/cadre-230.webp", 0.735),
  cadeau: color("assets/decor/cadeau.webp", 1),
};

/* Placements : `slot-*` correspond aux classes de `css/decor.css`. */
export const ASSETS_BY_POEM = {
  1: [
    { asset: "bouquet-lilas", slot: "bouquet-center", opacity: 0.58 },
    { asset: "deux-fleurs", slot: "corner-left", opacity: 0.4 },
  ],
  2: [
    { asset: "fleur-haute", slot: "branch-left", opacity: 0.6 },
    { asset: "fleur-double", slot: "branch-right", opacity: 0.56 },
    { asset: "oeillet", slot: "sprig-left", opacity: 0.42 },
  ],
  3: [
    { asset: "cadre-indien", slot: "frame", opacity: 0.2 },
    { asset: "bouquet-lilas", slot: "bouquet-center", opacity: 0.6 },
    { asset: "deux-fleurs", slot: "corner-right", opacity: 0.42 },
  ],
  4: [
    { asset: "mandala", slot: "mandala", opacity: 0.17 },
    { asset: "fleur-chromatique", slot: "sprig-right", opacity: 0.45 },
  ],
  5: [
    { asset: "fleurs-9", slot: "branch-left", opacity: 0.55 },
    { asset: "fougere", slot: "branch-right", opacity: 0.5 },
  ],
  6: [
    { asset: "fougere", slot: "branch-left", opacity: 0.58 },
    { asset: "feuille", slot: "branch-right", opacity: 0.5 },
    { asset: "fleur-haute", slot: "sprig-right", opacity: 0.42 },
  ],
  7: [
    { asset: "cadre-226", slot: "frame", opacity: 0.22 },
    { asset: "deux-fleurs", slot: "bouquet-center", opacity: 0.44 },
    { asset: "floral-monochrome", slot: "sprig-left", opacity: 0.34 },
  ],
  8: [
    { asset: "coussin-floral", slot: "tapestry", opacity: 0.13 },
    { asset: "fleur-double", slot: "branch-left", opacity: 0.55 },
    { asset: "fleur-haute", slot: "branch-right", opacity: 0.5 },
  ],
  9: [
    { asset: "bouquet-or", slot: "bouquet-right", opacity: 0.58 },
    { asset: "oeillet", slot: "branch-left", opacity: 0.48 },
    { asset: "fleurs-9", slot: "sprig-right", opacity: 0.4 },
  ],
  10: [
    { asset: "cadre-227", slot: "frame", opacity: 0.2 },
    { asset: "separateur", slot: "divider", opacity: 0.24 },
    { asset: "bouquet-lilas", slot: "bouquet-center", opacity: 0.48 },
  ],
  11: [
    { asset: "ornement-or", slot: "ornament", opacity: 0.16 },
    { asset: "deux-fleurs", slot: "bouquet-center", opacity: 0.42 },
  ],
  12: [
    { asset: "oeillet", slot: "branch-right", opacity: 0.5 },
    { asset: "blossom-blanc", slot: "sprig-left", opacity: 0.5 },
    { asset: "deux-fleurs", slot: "corner-left", opacity: 0.38 },
  ],
  13: [
    { asset: "cadre-230", slot: "frame", opacity: 0.26 },
    { asset: "bouquet-or", slot: "bouquet-left", opacity: 0.6 },
    { asset: "fleur-double", slot: "sprig-right", opacity: 0.46 },
  ],
  14: [
    { asset: "bouquet-or", slot: "bouquet-center", opacity: 0.55 },
    { asset: "oeillet", slot: "branch-left", opacity: 0.48 },
  ],
  15: [
    { asset: "fougere", slot: "branch-left", opacity: 0.58 },
    { asset: "feuille", slot: "branch-right", opacity: 0.52 },
    { asset: "coussin-floral", slot: "tapestry", opacity: 0.12 },
  ],
  16: [
    { asset: "cadre-211", slot: "frame", opacity: 0.22 },
    { asset: "fleur-chromatique", slot: "branch-left", opacity: 0.52 },
    { asset: "feuille", slot: "sprig-right", opacity: 0.42 },
  ],
  17: [
    { asset: "bouquet-lilas", slot: "bouquet-center", opacity: 0.58 },
    { asset: "fleurs-61", slot: "branch-right", opacity: 0.5 },
    { asset: "deux-fleurs", slot: "corner-left", opacity: 0.38 },
  ],
  18: [
    { asset: "cadre-226", slot: "frame", opacity: 0.2 },
    { asset: "fleurs-46", slot: "tapestry", opacity: 0.14 },
    { asset: "fleur-haute", slot: "sprig-left", opacity: 0.46 },
  ],
  19: [
    { asset: "liseron", slot: "branch-left", opacity: 0.58 },
    { asset: "fleurs-61", slot: "branch-right", opacity: 0.52 },
    { asset: "bouquet-lilas", slot: "bouquet-center", opacity: 0.5 },
  ],
  20: [
    { asset: "cadre-230", slot: "frame", opacity: 0.28 },
    { asset: "mandala", slot: "mandala", opacity: 0.18 },
    { asset: "bouquet-or", slot: "bouquet-center", opacity: 0.62 },
    { asset: "fleur-chromatique", slot: "corner-right", opacity: 0.4 },
  ],
};

export function assetsForPoem(poem) {
  return ASSETS_BY_POEM[poem?.id] || [];
}
