/**
 * Moteur temporel.
 * Toutes les décisions reposent sur des timestamps absolus (epoch ms),
 * jamais sur un simple compteur setInterval. Un rafraîchissement, une mise en
 * veille ou une fermeture du navigateur ne peut donc pas réinitialiser la
 * progression. Les changements de fuseau local n'ont aucun effet : seules les
 * dates absolues comptent. Le fuseau d'affichage est Africa/Lome (UTC+0).
 */

import { CONFIG } from "./config.js";

export const MINUTE = 60 * 1000;

export function intervalMs(config = CONFIG) {
  return Math.max(1000, Number(config.unlockIntervalMinutes) * MINUTE);
}

/** Date de déblocage du poème d'index `index` (0-based). */
export function unlockTime(firstVisit, index, interval = intervalMs()) {
  return firstVisit + index * interval;
}

/** Nombre de poèmes disponibles à l'instant `now`. */
export function unlockedCount(firstVisit, now, total = CONFIG.totalFragments, interval = intervalMs()) {
  if (!Number.isFinite(firstVisit) || !Number.isFinite(now)) return 0;
  if (now < firstVisit) return 0;
  const elapsed = now - firstVisit;
  return Math.min(total, Math.floor(elapsed / interval) + 1);
}

/** Prochain déblocage, ou null si tout est ouvert. */
export function nextUnlock(firstVisit, now, total = CONFIG.totalFragments, interval = intervalMs()) {
  const count = unlockedCount(firstVisit, now, total, interval);
  if (count >= total) return null;
  const at = unlockTime(firstVisit, count, interval);
  return {
    index: count,
    at,
    remaining: Math.max(0, at - now),
  };
}

/** État complet, recalculé à chaque appel (source de vérité). */
export function scheduleState(firstVisit, now, options = {}) {
  const total = options.total ?? CONFIG.totalFragments;
  const interval = options.interval ?? intervalMs();
  const count = unlockedCount(firstVisit, now, total, interval);
  const next = nextUnlock(firstVisit, now, total, interval);
  return {
    firstVisit,
    now,
    total,
    interval,
    unlockedCount: count,
    next,
    allUnlocked: count >= total,
  };
}

export function formatCountdown(ms) {
  if (!Number.isFinite(ms) || ms <= 0) return "00:00";
  const total = Math.ceil(ms / 1000);
  const days = Math.floor(total / 86400);
  const hours = Math.floor((total % 86400) / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = total % 60;
  const pad = (n) => String(n).padStart(2, "0");
  if (days > 0) return `${days} j ${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
  if (hours > 0) return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
  return `${pad(minutes)}:${pad(seconds)}`;
}

/** Version lisible pour les lecteurs d'écran. */
export function countdownLabel(ms) {
  if (!Number.isFinite(ms) || ms <= 0) return "disponible maintenant";
  const total = Math.ceil(ms / 1000);
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = total % 60;
  const parts = [];
  if (hours) parts.push(`${hours} heure${hours > 1 ? "s" : ""}`);
  if (minutes) parts.push(`${minutes} minute${minutes > 1 ? "s" : ""}`);
  if (!hours && seconds) parts.push(`${seconds} seconde${seconds > 1 ? "s" : ""}`);
  return parts.length ? `dans ${parts.join(" ")}` : "dans moins d’une minute";
}

export function formatAbsolute(timestamp, timeZone = CONFIG.timeZone) {
  if (!Number.isFinite(timestamp)) return "";
  try {
    return new Intl.DateTimeFormat("fr-FR", {
      timeZone,
      weekday: "short",
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    })
      .format(new Date(timestamp))
      .replace(":", " h ");
  } catch (error) {
    return new Date(timestamp).toLocaleString("fr-FR");
  }
}

export function formatShortTime(timestamp, timeZone = CONFIG.timeZone) {
  if (!Number.isFinite(timestamp)) return "";
  try {
    return new Intl.DateTimeFormat("fr-FR", {
      timeZone,
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).format(new Date(timestamp));
  } catch (error) {
    return "";
  }
}

/**
 * Horloge d'affichage. Elle repose toujours sur Date.now() (+ décalage dev)
 * et ne modifie jamais la date de première visite persistée.
 */
export class Clock {
  constructor(getNow, onTick, everyMs = 1000) {
    this.getNow = getNow;
    this.onTick = onTick;
    this.everyMs = everyMs;
    this.timer = null;
    this.boundVisibility = this.handleVisibility.bind(this);
  }

  start() {
    this.stop();
    this.onTick(this.getNow());
    this.timer = window.setInterval(() => this.onTick(this.getNow()), this.everyMs);
    document.addEventListener("visibilitychange", this.boundVisibility);
  }

  stop() {
    if (this.timer !== null) {
      window.clearInterval(this.timer);
      this.timer = null;
    }
    document.removeEventListener("visibilitychange", this.boundVisibility);
  }

  handleVisibility() {
    if (!document.hidden) this.onTick(this.getNow());
  }
}
