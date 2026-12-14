/**
 * Tests du moteur temporel — exécution : node --test tests/
 *
 * Ces tests vérifient la règle centrale : le déblocage repose uniquement sur
 * des timestamps absolus, jamais sur un compteur de session. Une fermeture,
 * un refresh, une mise en veille ou un changement de fuseau ne peuvent donc
 * ni avancer ni reculer la constellation.
 */

import test from "node:test";
import assert from "node:assert/strict";

import {
  MINUTE,
  intervalMs,
  unlockTime,
  unlockedCount,
  nextUnlock,
  scheduleState,
  formatCountdown,
  countdownLabel,
  formatAbsolute,
  formatShortTime,
} from "../js/timer.js";
import { CONFIG } from "../js/config.js";

const INTERVAL = 0.5 * MINUTE; // 30 secondes

/* Une date de départ arbitraire, exprimée en absolu. */
const START = Date.parse("2026-12-13T00:00:00+00:00");

test("l'intervalle par défaut est de 30 secondes", () => {
  assert.equal(CONFIG.unlockIntervalMinutes, 0.5);
  assert.equal(intervalMs(), INTERVAL);
  assert.equal(intervalMs({ unlockIntervalMinutes: 0 }), 1000);
});

test("unlockTime décale chaque fragment d'un intervalle absolu", () => {
  assert.equal(unlockTime(START, 0), START);
  assert.equal(unlockTime(START, 1), START + INTERVAL);
  assert.equal(unlockTime(START, 19), START + 19 * INTERVAL);
});

test("le premier fragment est disponible dès la première visite", () => {
  assert.equal(unlockedCount(START, START), 1);
  assert.equal(unlockedCount(START, START + INTERVAL - 1), 1);
});

test("le second apparaît exactement au bout de 30 secondes", () => {
  assert.equal(unlockedCount(START, START + INTERVAL), 2);
  assert.equal(unlockedCount(START, START + INTERVAL + 1), 2);
});

test("les vingt fragments se débloquent un par un puis se bloquent à 20", () => {
  for (let index = 0; index < 20; index += 1) {
    assert.equal(unlockedCount(START, START + index * INTERVAL), index + 1, `index ${index}`);
    assert.equal(unlockedCount(START, START + index * INTERVAL + INTERVAL - 1), index + 1, `index ${index}`);
  }
  assert.equal(unlockedCount(START, START + 19 * INTERVAL), 20);
  assert.equal(unlockedCount(START, START + 999 * INTERVAL), 20);
});

test("un premier accès dans le futur ne débloque rien", () => {
  assert.equal(unlockedCount(START, START - 1), 0);
  assert.equal(unlockedCount(NaN, START), 0);
  assert.equal(unlockedCount(START, NaN), 0);
});

test("nextUnlock donne l'heure exacte du prochain fragment", () => {
  const next = nextUnlock(START, START + 12 * 1000);
  assert.ok(next);
  assert.equal(next.index, 1);
  assert.equal(next.at, START + INTERVAL);
  assert.equal(next.remaining, INTERVAL - 12 * 1000);
});

test("nextUnlock vaut null quand tout est débloqué", () => {
  assert.equal(nextUnlock(START, START + 19 * INTERVAL), null);
  assert.equal(nextUnlock(START, START + 40 * INTERVAL), null);
});

test("scheduleState est recalculé et cohérent", () => {
  const early = scheduleState(START, START + 25 * 1000);
  assert.equal(early.unlockedCount, 1);
  assert.equal(early.allUnlocked, false);
  assert.ok(early.next);

  const late = scheduleState(START, START + 600 * MINUTE);
  assert.equal(late.unlockedCount, 20);
  assert.equal(late.allUnlocked, true);
  assert.equal(late.next, null);
});

test("une mise en veille de plusieurs minutes ne bloque pas les déblocages", () => {
  // Simulation : l'utilisateur revient 7 min 30 plus tard, sans tick intermédiaire.
  const later = START + 7.5 * MINUTE;
  const state = scheduleState(START, later);
  assert.equal(state.unlockedCount, 16);
  assert.equal(state.allUnlocked, false);
});

test("le changement de fuseau local ne change pas le calendrier", () => {
  // Même instant absolu, deux représentations locales différentes.
  const instant = Date.parse("2026-12-13T00:00:00+00:00");
  assert.equal(unlockTime(START, 3), unlockTime(Date.parse("2026-12-12T19:00:00-05:00"), 3));
  assert.equal(unlockedCount(START, instant), unlockedCount(START, instant));
});

test("formatCountdown reste lisible et borné", () => {
  assert.equal(formatCountdown(0), "00:00");
  assert.equal(formatCountdown(-500), "00:00");
  assert.equal(formatCountdown(29 * 60 * 1000 + 5000), "29:05");
  assert.equal(formatCountdown(INTERVAL), "00:30");
  assert.equal(formatCountdown(2 * 3600 * 1000), "02:00:00");
  assert.equal(formatCountdown(26 * 3600 * 1000), "1 j 02:00:00");
});

test("countdownLabel décrit le délai pour les lecteurs d'écran", () => {
  assert.equal(countdownLabel(0), "disponible maintenant");
  assert.match(countdownLabel(45 * 60 * 1000), /45 minutes/);
  assert.match(countdownLabel(2 * 3600 * 1000 + 5 * 60 * 1000), /2 heures/);
});

test("l'affichage est calé sur Africa/Lome (UTC+0, sans heure d'été)", () => {
  assert.equal(formatShortTime(Date.parse("2026-12-13T00:00:00Z")), "00:00");
  assert.equal(formatShortTime(Date.parse("2026-12-13T18:42:00Z")), "18:42");
  // Lomé n'applique pas d'heure d'été : le même instant donne la même heure.
  assert.equal(
    formatShortTime(Date.parse("2026-07-01T12:00:00Z")),
    formatShortTime(Date.parse("2026-01-01T12:00:00Z")),
  );
  assert.match(formatAbsolute(START), /13/);
});

test("un intervalle personnalisé reste pris en compte", () => {
  const custom = 5 * MINUTE;
  assert.equal(unlockedCount(START, START + 14 * MINUTE, 20, custom), 3);
  const state = scheduleState(START, START + 14 * MINUTE, { interval: custom });
  assert.equal(state.unlockedCount, 3);
  assert.equal(state.next.at, START + 15 * MINUTE);
});
