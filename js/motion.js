/**
 * MOUVEMENT GLOBAL
 * ---------------------------------------------------------------------------
 * Une seule boucle requestAnimationFrame pilote la respiration du site
 * (--breath : 0 → 1 → 0, inspire 2,4 s / expire 2,8 s) et surveille la cadence
 * réelle pour dégrader la qualité par paliers (high → mid → low).
 *
 * Aucun mouvement n'est lancé si l'utilisateur préfère réduire les animations :
 * la variable reste alors figée au repos.
 */

const BREATH_PERIOD = 5.2;
const INHALE = 2.4;

let reduced = false;
let quality = "high";
let started = false;
let frame = null;
let last = 0;
let elapsed = 0;

let sampleFrames = 0;
let sampleTime = 0;
let slowStreak = 0;

const listeners = new Set();

function readReducedMotion() {
  return Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);
}

function detectQuality() {
  const cores = navigator.hardwareConcurrency || 4;
  const memory = navigator.deviceMemory || 4;
  const width = window.innerWidth || 390;
  if (cores <= 4 || memory <= 2 || width < 420) return "mid";
  if (cores >= 8 && memory >= 6 && width >= 900) return "high";
  return "mid";
}

function applyQuality(next) {
  if (next === quality) return;
  quality = next;
  document.documentElement.dataset.quality = quality;
  listeners.forEach((listener) => {
    try {
      listener(quality);
    } catch (error) {
      /* une couche peut refuser de se dégrader : on ignore. */
    }
  });
}

function breathValue(seconds) {
  const phase = seconds % BREATH_PERIOD;
  if (phase < INHALE) {
    return 0.5 - 0.5 * Math.cos((Math.PI * phase) / INHALE);
  }
  const exhale = (phase - INHALE) / (BREATH_PERIOD - INHALE);
  return 0.5 + 0.5 * Math.cos(Math.PI * exhale);
}

function tick(timestamp) {
  if (!started) return;
  if (!last) last = timestamp;
  const dt = Math.min((timestamp - last) / 1000, 0.1);
  last = timestamp;
  elapsed += dt;

  // Pas de setProperty("--breath") à chaque image : aucune règle CSS ne
  // l'utilise, et l'écrire 60 fois par seconde invalidait le style de la
  // racine pour rien (coût inutile sur téléphone).

  // Moniteur de cadence : moyenne sur 90 images, deux mesures lentes de suite
  // font descendre d'un cran. On ne remonte jamais pendant une visite.
  sampleFrames += 1;
  sampleTime += dt;
  if (sampleFrames >= 90) {
    const fps = sampleFrames / Math.max(sampleTime, 0.001);
    sampleFrames = 0;
    sampleTime = 0;
    if (fps < 42) {
      slowStreak += 1;
      if (slowStreak >= 2) {
        slowStreak = 0;
        if (quality === "high") applyQuality("mid");
        else if (quality === "mid") applyQuality("low");
      }
    } else {
      slowStreak = 0;
    }
  }

  frame = requestAnimationFrame(tick);
}

function onVisibility() {
  if (document.hidden) {
    if (frame !== null) cancelAnimationFrame(frame);
    frame = null;
  } else if (started && frame === null) {
    last = 0;
    frame = requestAnimationFrame(tick);
  }
}

export function startMotion() {
  if (started) return;
  started = true;
  reduced = readReducedMotion();
  quality = detectQuality();
  document.documentElement.dataset.quality = quality;
  document.documentElement.dataset.motion = reduced ? "reduced" : "full";
  document.documentElement.style.setProperty("--breath", reduced ? "0.5" : "0");

  if (reduced) return;
  document.addEventListener("visibilitychange", onVisibility, { passive: true });
  frame = requestAnimationFrame(tick);
}

export function prefersReducedMotion() {
  if (!started) reduced = readReducedMotion();
  return reduced;
}

export function currentQuality() {
  return quality;
}

export function pixelRatioCap() {
  if (quality === "low") return 1;
  if (quality === "mid") return 1.35;
  return 1.6;
}

export function onQualityChange(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
