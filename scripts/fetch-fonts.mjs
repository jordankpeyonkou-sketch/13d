/**
 * Télécharge les polices Google Fonts utilisées par le site et génère
 * `css/fonts.css` avec des URL locales (sous-ensembles latin et latin-ext).
 *
 * Utilisation : node scripts/fetch-fonts.mjs
 * Aucune dépendance. À relancer seulement si la liste des familles change.
 */

import { mkdir, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "..");
const fontsDir = resolve(root, "assets/fonts");
const cssFile = resolve(root, "css/fonts.css");

const families = [
  "Bodoni+Moda:ital,opsz,wght@0,6..96,400;0,6..96,500;1,6..96,400",
  "Cinzel:wght@400;600",
  "Cormorant+Garamond:ital,wght@0,300;0,400;0,500;1,400",
  "DM+Mono:wght@300;400",
  "EB+Garamond:ital,wght@0,400;0,500;1,400",
  "Fraunces:opsz,wght@9..144,300;9..144,400;9..144,600",
  "Gloock",
  "Instrument+Serif:ital@0;1",
  "Inter+Tight:wght@200;300;400;500",
  "Italiana",
  "Jost:wght@300;400;500",
  "Marcellus",
  "Pinyon+Script",
  "Playfair+Display:ital,wght@0,400;0,500;1,400",
  "Tenor+Sans",
];

const url =
  "https://fonts.googleapis.com/css2?" +
  families.map((family) => `family=${family}`).join("&") +
  "&display=swap";

const userAgent =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 " +
  "(KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36";

const response = await fetch(url, { headers: { "User-Agent": userAgent } });
if (!response.ok) {
  throw new Error(`Google Fonts a répondu ${response.status}`);
}
const css = await response.text();

await mkdir(fontsDir, { recursive: true });

const blockPattern = /\/\*\s*([a-z-]+)\s*\*\/\s*@font-face\s*\{([^}]*)\}/g;
const blocks = [...css.matchAll(blockPattern)];
const kept = [];
const seen = new Set();
let downloaded = 0;
let bytes = 0;

for (const match of blocks) {
  const subset = match[1];
  if (subset !== "latin" && subset !== "latin-ext") continue;
  const body = match[2];
  const family = body.match(/font-family:\s*'([^']+)'/)?.[1];
  const style = body.match(/font-style:\s*([^;]+);/)?.[1]?.trim() || "normal";
  const weight = body.match(/font-weight:\s*([^;]+);/)?.[1]?.trim() || "400";
  const source = body.match(/url\((https:\/\/[^)]+)\)/)?.[1];
  if (!family || !source) continue;

  const slug = family
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  const filename = `${slug}-${style}-${weight.replace(/\s+/g, "_")}-${subset}.woff2`;

  if (!seen.has(filename)) {
    seen.add(filename);
    const font = await fetch(source, { headers: { "User-Agent": userAgent } });
    if (!font.ok) throw new Error(`${source} : ${font.status}`);
    const buffer = Buffer.from(await font.arrayBuffer());
    await writeFile(resolve(fontsDir, filename), buffer);
    downloaded += 1;
    bytes += buffer.length;
  }

  const localBody = body.replace(/url\(https:\/\/[^)]+\)/, `url("../assets/fonts/${filename}")`);
  kept.push(`/* ${subset} */\n@font-face {${localBody}}`);
}

if (!kept.length) throw new Error("Aucune police reçue : vérifie la connexion réseau.");

const header = `/* Polices auto-hébergées — générées par scripts/fetch-fonts.mjs.
   Sous-ensembles latin et latin-ext uniquement. Aucune requête externe. */\n\n`;
await writeFile(cssFile, header + kept.join("\n\n") + "\n");

console.log(`${downloaded} fichiers téléchargés (${Math.round(bytes / 1024)} ko), ${kept.length} règles @font-face écrites.`);
