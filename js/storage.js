/**
 * Accès persistant et défensif au stockage local.
 * - Aucune donnée sensible : progression, préférences, date de première visite.
 * - localStorage n'est pas une sécurité : il peut être vidé ou modifié.
 * - Un repli en mémoire évite de casser l'expérience en navigation privée.
 */

import { CONFIG } from "./config.js";

const PREFIX = CONFIG.storagePrefix;
const memory = new Map();
let localOK = null;

function canUseLocalStorage() {
  if (localOK !== null) return localOK;
  try {
    const key = PREFIX + "__test__";
    window.localStorage.setItem(key, "1");
    window.localStorage.removeItem(key);
    localOK = true;
  } catch (error) {
    localOK = false;
  }
  return localOK;
}

function readRaw(key) {
  if (canUseLocalStorage()) {
    try {
      return window.localStorage.getItem(PREFIX + key);
    } catch (error) {
      /* repli mémoire */
    }
  }
  return memory.has(key) ? memory.get(key) : null;
}

function writeRaw(key, value) {
  memory.set(key, value);
  if (canUseLocalStorage()) {
    try {
      window.localStorage.setItem(PREFIX + key, value);
    } catch (error) {
      /* quota ou navigation privée */
    }
  }
}

function removeRaw(key) {
  memory.delete(key);
  if (canUseLocalStorage()) {
    try {
      window.localStorage.removeItem(PREFIX + key);
    } catch (error) {
      /* ignoré */
    }
  }
}

/* ------------------------------------------------------------------ */
/* Date de première visite                                             */
/* ------------------------------------------------------------------ */

export function parseStartAt(value) {
  if (!value) return null;
  const ts = Date.parse(value);
  return Number.isFinite(ts) ? ts : null;
}

export function getFirstVisit() {
  const raw = readRaw("firstVisit");
  const parsed = raw ? Number.parseInt(raw, 10) : NaN;
  if (Number.isFinite(parsed) && parsed > 0) return parsed;

  const fromConfig = parseStartAt(CONFIG.startAt);
  const firstVisit = fromConfig || Date.now();
  writeRaw("firstVisit", String(firstVisit));
  return firstVisit;
}

export function setFirstVisit(timestamp) {
  if (!Number.isFinite(timestamp)) return;
  writeRaw("firstVisit", String(timestamp));
}

/* ------------------------------------------------------------------ */
/* Poèmes lus                                                          */
/* ------------------------------------------------------------------ */

export function getReadIds() {
  const raw = readRaw("readIds");
  if (!raw) return new Set();
  try {
    const list = JSON.parse(raw);
    if (!Array.isArray(list)) return new Set();
    return new Set(list.filter((id) => Number.isInteger(id)));
  } catch (error) {
    return new Set();
  }
}

export function markRead(id) {
  const ids = getReadIds();
  if (ids.has(id)) return ids;
  ids.add(id);
  writeRaw("readIds", JSON.stringify([...ids].sort((a, b) => a - b)));
  return ids;
}

export function resetReadIds() {
  removeRaw("readIds");
}

/* ------------------------------------------------------------------ */
/* Introduction                                                        */
/* ------------------------------------------------------------------ */

export function isIntroSeen() {
  return readRaw("introSeen") === "1";
}

export function setIntroSeen(seen = true) {
  if (seen) writeRaw("introSeen", "1");
  else removeRaw("introSeen");
}

/* ------------------------------------------------------------------ */
/* Audio                                                               */
/* ------------------------------------------------------------------ */

export function getAudioEnabled() {
  const raw = readRaw("audioEnabled");
  if (raw === "0") return false;
  if (raw === "1") return true;
  return CONFIG.audio.enabledByDefault;
}

export function setAudioEnabled(enabled) {
  writeRaw("audioEnabled", enabled ? "1" : "0");
}

export function getVolume() {
  const raw = readRaw("volume");
  const value = raw ? Number.parseFloat(raw) : NaN;
  if (!Number.isFinite(value)) return CONFIG.audio.volume;
  return Math.min(1, Math.max(0, value));
}

export function setVolume(value) {
  const clamped = Math.min(1, Math.max(0, Number(value)));
  if (!Number.isFinite(clamped)) return;
  writeRaw("volume", String(clamped));
}

/* ------------------------------------------------------------------ */
/* Préférences d’affichage                                             */
/* ------------------------------------------------------------------ */

export function getPreference(key, fallback = null) {
  const raw = readRaw(`pref.${key}`);
  if (raw === null) return fallback;
  try {
    return JSON.parse(raw);
  } catch (error) {
    return raw;
  }
}

export function setPreference(key, value) {
  try {
    writeRaw(`pref.${key}`, JSON.stringify(value));
  } catch (error) {
    /* valeur non sérialisable : on ignore */
  }
}

export function removePreference(key) {
  removeRaw(`pref.${key}`);
}

/* ------------------------------------------------------------------ */
/* Développeur (session uniquement)                                    */
/* ------------------------------------------------------------------ */

export function getSessionValue(key, fallback = null) {
  try {
    const raw = window.sessionStorage.getItem(PREFIX + key);
    return raw === null ? fallback : raw;
  } catch (error) {
    return fallback;
  }
}

export function setSessionValue(key, value) {
  try {
    window.sessionStorage.setItem(PREFIX + key, String(value));
  } catch (error) {
    /* ignoré */
  }
}

export function removeSessionValue(key) {
  try {
    window.sessionStorage.removeItem(PREFIX + key);
  } catch (error) {
    /* ignoré */
  }
}

/* ------------------------------------------------------------------ */
/* Réinitialisation                                                    */
/* ------------------------------------------------------------------ */

export function resetEverything() {
  const keys = ["firstVisit", "readIds", "introSeen", "audioEnabled", "volume"];
  keys.forEach(removeRaw);
  ["skyBackground", "skyForeground", "skyLayout", "universes"].forEach((key) => removeRaw(`pref.${key}`));
  ["devOffset", "devManualUnlocks", "seenAvailable"].forEach(removeSessionValue);
  memory.clear();
}

export function storageDiagnostics() {
  return {
    localStorage: canUseLocalStorage(),
    firstVisit: readRaw("firstVisit"),
    readIds: readRaw("readIds"),
    introSeen: readRaw("introSeen"),
    audioEnabled: readRaw("audioEnabled"),
    volume: readRaw("volume"),
  };
}
