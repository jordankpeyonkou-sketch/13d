/**
 * Point d'entrée de l'expérience.
 * Orchestration : introduction, calendrier, moteur temporel, lecteur, audio,
 * finale et mode développeur discret.
 */

import { CONFIG, APP_VERSION } from "./config.js";
import { POEMS, PHASES_META, findPoem } from "../data/poems.js";
import { SkyView } from "./sky.js";
import { PoemReader } from "./poem-engine.js";
import { FinaleView } from "./finale.js";
import { preloadDecorAssets } from "./decor.js";
import { AudioEngine } from "./audio-engine.js";
import { Starfield } from "./animation-engine.js";
import { startMotion } from "./motion.js";
import {
  getFirstVisit,
  getReadIds,
  markRead,
  isIntroSeen,
  setIntroSeen,
  resetEverything,
  getSessionValue,
  setSessionValue,
  removeSessionValue,
  getPreference,
  setPreference,
  storageDiagnostics,
} from "./storage.js";
import {
  Clock,
  unlockedCount,
  intervalMs,
  formatAbsolute,
  countdownLabel,
  formatCountdown,
} from "./timer.js";
import { escapeHTML, smoothPath } from "./utils.js";

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

const els = {
  intro: $("#intro"),
  introCanvas: $("#intro-canvas"),
  introEnter: $("#intro-enter"),
  introSkip: $("#intro-skip"),
  calendar: $("#calendar"),
  reader: $("#reader"),
  finale: $("#finale"),
  audioDock: $("#audio-dock"),
  audioToggle: $("#audio-toggle"),
  audioVolume: $("#audio-volume"),
  toast: $("#toast"),
  devRoot: $("#dev-root"),
};

const devMode =
  new URLSearchParams(window.location.search).get(CONFIG.dev.queryParam) === "1" ||
  window.location.hash === "#atelier";

const state = {
  firstVisit: getFirstVisit(),
  readIds: getReadIds(),
  baseUnlocked: 1,
  manualUnlocked: new Set(),
  devOffset: 0,
  introVisible: false,
  celebrationPending: false,
  currentAmbience: "night",
};

const interval = intervalMs();
const intervalLabel = interval % 60000 === 0 ? `${interval / 60000} min` : `${Math.round(interval / 1000)} s`;
let secretToastShown = false;

/* ------------------------------------------------------------------ */
/* Mode développeur (non persistant hors session)                      */
/* ------------------------------------------------------------------ */

if (devMode) {
  const storedOffset = Number(getSessionValue("devOffset", "0"));
  state.devOffset = Number.isFinite(storedOffset) ? storedOffset : 0;
  try {
    const stored = JSON.parse(getSessionValue("devManualUnlocks", "[]"));
    if (Array.isArray(stored)) {
      state.manualUnlocked = new Set(stored.filter((id) => Number.isInteger(id) && id >= 1 && id <= 20));
    }
  } catch (error) {
    state.manualUnlocked = new Set();
  }
}

const getNow = () => Date.now() + state.devOffset;

/* ------------------------------------------------------------------ */
/* Audio                                                               */
/* ------------------------------------------------------------------ */

const audio = new AudioEngine();

function updateAudioUI() {
  if (!els.audioDock) return;
  const enabled = audio.enabled;
  els.audioDock.classList.toggle("is-muted", !enabled);
  els.audioDock.dataset.enabled = String(enabled);
  if (els.audioToggle) {
    els.audioToggle.setAttribute("aria-pressed", String(enabled));
    els.audioToggle.setAttribute(
      "aria-label",
      enabled ? "Couper le son de l’expérience" : "Activer le son de l’expérience"
    );
    els.audioToggle.title = enabled ? "Couper le son" : "Activer le son";
  }
  if (els.audioVolume) {
    const value = Math.round(audio.volume * 100);
    els.audioVolume.value = String(value);
    els.audioVolume.style.setProperty("--fill", `${value}%`);
    els.audioVolume.disabled = !enabled;
  }
  if (els.introEnter) {
    els.introEnter.dataset.sound = enabled ? "on" : "off";
  }
}

audio.onChange = updateAudioUI;

els.audioToggle?.addEventListener("click", async () => {
  await audio.toggle();
  if (audio.enabled && !audio.active) {
    audio.playAmbience(state.currentAmbience || "night");
  }
  updateAudioUI();
});

els.audioVolume?.addEventListener("input", (event) => {
  const value = Number(event.target.value) / 100;
  audio.setVolume(value);
  if (value > 0 && !audio.enabled) audio.setEnabled(true);
  updateAudioUI();
});

/* Première interaction : autorise le contexte audio si la pref est active. */
let audioUnlocked = false;
function unlockAudioOnce() {
  if (audioUnlocked) return;
  audioUnlocked = true;
  if (audio.enabled && !state.introVisible) {
    audio.unlock().then(() => {
      if (!reader.open && !finaleView.open) audio.playAmbience(state.currentAmbience || "night");
    });
  }
  document.removeEventListener("pointerdown", unlockAudioOnce);
  document.removeEventListener("keydown", unlockAudioOnce);
}
document.addEventListener("pointerdown", unlockAudioOnce, { passive: true });
document.addEventListener("keydown", unlockAudioOnce);

/* ------------------------------------------------------------------ */
/* Vues                                                                */
/* ------------------------------------------------------------------ */

const skyView = new SkyView(els.calendar, {
  devMode,
  onOpen: (poem) => openPoem(poem),
  onLocked: (poem, at) => {
    const remaining = Math.max(0, at - getNow());
    showToast({
      eyebrow: `Fragment ${poem.number}`,
      message: `Cette étoile s’ouvrira ${formatAbsolute(at)} (${countdownLabel(remaining)}).`,
    });
  },
  onReplayIntro: () => showIntro(true),
  onFinale: () => openFinale(),
  onSecret: (open, details = {}) => {
    if (!open || !details.fromTilt || secretToastShown) return;
    secretToastShown = true;
    showToast({
      eyebrow: "Le secret du ciel",
      message: `${CONFIG.recipientName || "Ton prénom"} était écrit là depuis le début. Il suffisait d’incliner le téléphone.`,
    });
  },
  onLayoutSaved: () => {
    showToast({
      eyebrow: "Atelier",
      message: "Les étoiles sont enregistrées pour cette orientation.",
    });
  },
  onSettingChange: ({ type }) => {
    if (!devMode) return;
    showToast({
      eyebrow: "Atelier",
      message: type === "background" ? "Nouveau ciel appliqué." : "Nouveau premier plan appliqué.",
    });
  },
});

const reader = new PoemReader(els.reader, {
  audio,
  devMode,
  getNow,
  universesEnabled: getPreference("universes", true) !== false,
  simple: getPreference("simple", false) === true,
  onRead: (poem) => {
    state.readIds = markRead(poem.id);
    refreshAll();
    if (poem.id === CONFIG.totalFragments) {
      state.celebrationPending = true;
      window.setTimeout(() => {
        showToast({
          eyebrow: "La constellation est complète",
          message: "Les vingt fragments sont ouverts. La célébration t’attend.",
          actionLabel: "Ouvrir la célébration",
          onAction: () => openFinale(),
        });
      }, 900);
    }
  },
  onClose: () => {
    refreshAll();
    skyView.resumeWave();
    if (state.celebrationPending) {
      openFinale();
      return;
    }
    if (!finaleView.open) {
      state.currentAmbience = "night";
      if (audio.enabled) audio.playAmbience("night");
    }
  },
  onFinale: () => openFinale(),
});

const finaleView = new FinaleView(els.finale, {
  audio,
  simple: getPreference("simple", false) === true,
  onClose: () => {
    refreshAll();
    skyView.resumeWave();
    state.currentAmbience = "night";
  },
  onOpenPoem: (poem) => {
    finaleView.close();
    window.setTimeout(() => openPoem(poem), 260);
  },
});

/* Lecture simple : coupe les couches animées, garde les poèmes lisibles.
   Le choix est mémorisé et peut être basculé depuis l'atelier. */
function applySimple(enabled) {
  const on = Boolean(enabled);
  document.documentElement.dataset.simple = on ? "true" : "false";
  document.documentElement.classList.toggle("is-simple", on);
  reader.setSimple(on);
  setPreference("simple", on);
  return on;
}

applySimple(getPreference("simple", false) === true);

/* ------------------------------------------------------------------ */
/* État applicatif                                                     */
/* ------------------------------------------------------------------ */

function computeData(now = getNow()) {
  const base = unlockedCount(state.firstVisit, now, CONFIG.totalFragments, interval);
  return {
    firstVisit: state.firstVisit,
    now,
    interval,
    unlockedCount: base,
    readIds: state.readIds,
    manualUnlocked: state.manualUnlocked,
    devMode,
  };
}

function refreshAll() {
  const data = computeData();
  state.baseUnlocked = data.unlockedCount;
  skyView.render(data);
  reader.setContext(data);
  updateDevUI(data);
}

let decorPreloaded = false;

function openPoem(poem) {
  if (!poem) return;
  state.currentAmbience = poem.soundscape;
  skyView.pauseWave();
  reader.openPoem(poem);
  if (!decorPreloaded) {
    decorPreloaded = true;
    preloadDecorAssets();
  }
}

function openFinale() {
  if (finaleView.open) return;
  state.celebrationPending = false;
  const wasReaderOpen = reader.open;
  if (wasReaderOpen) reader.close();
  skyView.pauseWave();
  window.setTimeout(() => {
    finaleView.show();
    state.currentAmbience = "apotheosis";
  }, wasReaderOpen ? 260 : 0);
}

/* ------------------------------------------------------------------ */
/* Horloge                                                             */
/* ------------------------------------------------------------------ */

const clock = new Clock(getNow, (now) => {
  const base = unlockedCount(state.firstVisit, now, CONFIG.totalFragments, interval);
  if (base !== state.baseUnlocked) {
    const previous = state.baseUnlocked;
    refreshAll();
    if (base > previous && !state.introVisible && !reader.open && !finaleView.open) {
      const latest = findPoem(base);
      showToast({
        eyebrow: "Une étoile vient de s’ouvrir",
        message: latest
          ? `Le fragment ${latest.number} est disponible.`
          : "Un nouveau fragment est disponible.",
        actionLabel: latest ? "Ouvrir" : null,
        onAction: latest ? () => openPoem(latest) : null,
      });
    }
  } else {
    skyView.updateClock(now);
  }
}, 1000);

/* ------------------------------------------------------------------ */
/* Introduction                                                        */
/* ------------------------------------------------------------------ */

let starfield = null;

function buildIntroConstellation() {
  const host = $("[data-intro-constellation]");
  if (!host) return;
  const points = POEMS.map((poem) => ({
    x: poem.calendar.x * 10,
    y: poem.calendar.y * 12,
  }));
  const path = smoothPath(points);
  host.innerHTML = `
    <path class="intro-line" d="${path}" pathLength="1"></path>
    ${points
      .map(
        (point, index) => `
        <g class="intro-node" style="--i:${index}">
          <circle cx="${point.x}" cy="${point.y}" r="${index === 19 ? 7 : 3.2}"></circle>
          <circle class="intro-node-halo" cx="${point.x}" cy="${point.y}" r="${index === 19 ? 20 : 11}"></circle>
        </g>`
      )
      .join("")}
  `;
}

function startIntroStars() {
  if (!els.introCanvas) return;
  if (!starfield) {
    starfield = new Starfield(els.introCanvas, {
      count: 110,
      color: "246, 227, 176",
      drift: 6,
    });
  }
  starfield.resize();
  starfield.start();
}

function showIntro(replay = false) {
  if (!els.intro) return;
  state.introVisible = true;
  setIntroSeen(false);
  els.intro.hidden = false;
  els.intro.classList.remove("is-live", "is-leaving");
  void els.intro.offsetWidth;
  els.intro.classList.add("is-live");
  els.calendar.hidden = false;
  els.calendar.inert = true;
  els.calendar.setAttribute("aria-hidden", "true");
  startIntroStars();
  window.scrollTo(0, 0);
  if (replay) {
    removeSessionValue("introSeenThisSession");
  }
  window.setTimeout(() => els.introEnter?.focus({ preventScroll: true }), 420);
}

function leaveIntro() {
  if (!els.intro || els.intro.hidden) return;
  state.introVisible = false;
  setIntroSeen(true);
  els.intro.classList.add("is-leaving");
  els.calendar.hidden = false;
  els.calendar.inert = false;
  els.calendar.removeAttribute("aria-hidden");
  document.body.classList.add("has-entered");
  window.setTimeout(() => {
    els.intro.hidden = true;
    els.intro.classList.remove("is-live", "is-leaving");
    starfield?.stop();
  }, 750);
  audio.unlock().then(() => {
    if (audio.enabled) audio.playAmbience("night");
  });
  state.currentAmbience = "night";
  window.setTimeout(() => $(".sky-title")?.focus?.({ preventScroll: true }), 800);
}

els.introEnter?.addEventListener("click", () => leaveIntro());
els.introSkip?.addEventListener("click", () => leaveIntro());

document.querySelectorAll("[data-sound-choice]").forEach((button) => {
  button.addEventListener("click", async () => {
    const enabled = button.dataset.soundChoice === "on";
    await audio.setEnabled(enabled);
    leaveIntro();
  });
});

// Cliquer sur le fond de l'intro ne saute pas l'intro par accident (sauf Échap).
window.addEventListener("keydown", (event) => {
  if (state.introVisible && event.key === "Escape") leaveIntro();
});

/* ------------------------------------------------------------------ */
/* Toasts                                                              */
/* ------------------------------------------------------------------ */

let toastTimer = null;
function showToast({ eyebrow = "", message = "", actionLabel = null, onAction = null }) {
  if (!els.toast) return;
  window.clearTimeout(toastTimer);
  els.toast.innerHTML = `
    <div class="toast-inner">
      <div class="toast-copy">
        ${eyebrow ? `<span class="toast-eyebrow">${escapeHTML(eyebrow)}</span>` : ""}
        <p>${escapeHTML(message)}</p>
      </div>
      ${actionLabel ? `<button class="toast-action" type="button">${escapeHTML(actionLabel)}</button>` : ""}
      <button class="toast-close" type="button" aria-label="Fermer la notification">×</button>
    </div>
  `;
  els.toast.classList.add("is-visible");
  const close = () => {
    els.toast.classList.remove("is-visible");
    window.clearTimeout(toastTimer);
  };
  els.toast.querySelector(".toast-close").addEventListener("click", close);
  const action = els.toast.querySelector(".toast-action");
  if (action && onAction) {
    action.addEventListener("click", () => {
      close();
      onAction();
    });
  }
  toastTimer = window.setTimeout(close, 7000);
}

/* ------------------------------------------------------------------ */
/* Mode développeur                                                    */
/* ------------------------------------------------------------------ */

function persistDev() {
  if (!devMode) return;
  setSessionValue("devOffset", state.devOffset);
  setSessionValue("devManualUnlocks", JSON.stringify([...state.manualUnlocked]));
}

function manualUnlock(id) {
  state.manualUnlocked.add(Number(id));
  persistDev();
  refreshAll();
}

function unlockAllManually() {
  POEMS.forEach((poem) => state.manualUnlocked.add(poem.id));
  persistDev();
  refreshAll();
}

function clearManualUnlocks() {
  state.manualUnlocked.clear();
  state.devOffset = 0;
  persistDev();
  refreshAll();
}

function isPoemUnlocked(poem, data = computeData()) {
  return poem.id <= data.unlockedCount || state.manualUnlocked.has(poem.id) || state.readIds.has(poem.id);
}

function buildDevPanel() {
  if (!devMode || !els.devRoot) return;
  const ambienceOptions = [
    ["night", "Nuit étoilée"],
    ["birds", "Jardin au matin"],
    ["rain", "Pluie"],
    ["storm", "Orage"],
    ["forest", "Forêt"],
    ["waves", "Vagues"],
    ["fire", "Feu"],
    ["chimes", "Carillons"],
    ["wind", "Vent"],
    ["clock", "Horloge"],
    ["choir", "Cathédrale"],
    ["snow", "Neige"],
    ["abstract", "Abstrait"],
    ["apotheosis", "Apothéose"],
  ]
    .map(([value, label]) => `<option value="${value}">${label}</option>`)
    .join("");

  const backgroundOptions = CONFIG.home.backgrounds
    .map((entry) => `<option value="${entry.id}">${escapeHTML(entry.label)}</option>`)
    .join("");
  const foregroundOptions = CONFIG.home.foregrounds
    .map((entry) => `<option value="${entry.id}">${escapeHTML(entry.label)}</option>`)
    .join("");

  els.devRoot.innerHTML = `
    <button class="dev-toggle" type="button" data-dev-toggle aria-expanded="false">
      <span aria-hidden="true">⚙</span> Atelier
    </button>
    <aside class="dev-panel" data-dev-panel aria-label="Mode développeur" hidden>
      <header class="dev-head">
        <div>
          <p class="dev-kicker">Mode développeur</p>
          <h2>Atelier des fragments</h2>
        </div>
        <button class="dev-close" type="button" data-dev-close aria-label="Fermer l’atelier">×</button>
      </header>

      <div class="dev-diagnostics" data-dev-diagnostics></div>

      <section class="dev-section">
        <h3>Temps</h3>
        <div class="dev-actions">
          <button type="button" data-dev-add-time>Simuler +${intervalLabel}</button>
          <button type="button" data-dev-sub-time>Reculer de ${intervalLabel}</button>
          <button type="button" data-dev-reset-time>Annuler le décalage</button>
        </div>
        <p class="dev-help">Le décalage est conservé pour la session seulement.</p>
      </section>

      <section class="dev-section">
        <h3>Ciel</h3>
        <div class="dev-inline">
          <select data-dev-background aria-label="Image de fond du ciel">${backgroundOptions}</select>
          <select data-dev-foreground aria-label="Premier plan du ciel">${foregroundOptions}</select>
        </div>
        <div class="dev-actions">
          <button type="button" data-dev-edit-stars>Positionner les étoiles</button>
          <button type="button" data-dev-reset-stars>Revenir au cœur</button>
          <button type="button" data-dev-export-stars>Copier les positions</button>
          <button type="button" data-dev-secret>Révéler le prénom</button>
        </div>
        <p class="dev-help">
          Glisse les vingt étoiles dans le ciel. Chaque orientation garde sa
          disposition. « Copier » exporte le JSON à coller dans
          <code>sky-layout.js</code>.
        </p>
      </section>

      <section class="dev-section">
        <h3>Univers</h3>
        <label class="dev-toggle">
          <input type="checkbox" data-dev-simple ${getPreference("simple", false) === true ? "checked" : ""}>
          <span>Lecture simple (accessibilité)</span>
        </label>
        <label class="dev-toggle">
          <input type="checkbox" data-dev-universes ${getPreference("universes", true) !== false ? "checked" : ""}>
          <span>Atmosphères animées des poèmes</span>
        </label>
        <p class="dev-help">
          « Lecture simple » coupe particules, champs de lumière et transitions,
          fige les fonds et affiche tous les vers d'un coup. Les deux réglages
          sont mémorisés sur cet appareil.
        </p>
      </section>

      <section class="dev-section">
        <h3>Déblocages</h3>
        <div class="dev-actions">
          <button type="button" data-dev-next>Débloquer le suivant</button>
          <button type="button" data-dev-all>Tout débloquer</button>
          <button type="button" data-dev-clear>Réinitialiser les déblocages</button>
        </div>
        <div class="dev-inline">
          <select data-dev-select aria-label="Choisir un fragment à débloquer">
            ${POEMS.map((poem) => `<option value="${poem.id}">${poem.number} — ${escapeHTML(poem.title)}</option>`).join("")}
          </select>
          <button type="button" data-dev-unlock>Débloquer</button>
        </div>
      </section>

      <section class="dev-section">
        <h3>Audio</h3>
        <div class="dev-inline">
          <select data-dev-ambience aria-label="Tester une ambiance">${ambienceOptions}</select>
          <button type="button" data-dev-play-ambience>Jouer</button>
        </div>
        <p class="dev-help">Coupe l’ambiance en cours avant de lancer la suivante.</p>
      </section>

      <section class="dev-section">
        <h3>Tests</h3>
        <div class="dev-actions">
          <button type="button" data-dev-finale>Ouvrir la finale</button>
          <button type="button" data-dev-intro>Rejouer l’introduction</button>
          <button type="button" data-dev-storage>Diagnostic stockage</button>
          <button class="is-danger" type="button" data-dev-reset>Réinitialiser toute l’expérience</button>
        </div>
      </section>

      <section class="dev-section">
        <h3>État des 20 fragments</h3>
        <div class="dev-list" data-dev-list></div>
      </section>

      <footer class="dev-footer">v${APP_VERSION} · ${escapeHTML(CONFIG.timeZone)} · visible uniquement avec ?${escapeHTML(CONFIG.dev.queryParam)}=1</footer>
    </aside>
  `;

  const toggle = els.devRoot.querySelector("[data-dev-toggle]");
  const panel = els.devRoot.querySelector("[data-dev-panel]");
  const setOpen = (open) => {
    panel.hidden = !open;
    toggle.setAttribute("aria-expanded", String(open));
    els.devRoot.classList.toggle("is-open", open);
  };
  toggle.addEventListener("click", () => setOpen(panel.hidden));
  els.devRoot.querySelector("[data-dev-close]").addEventListener("click", () => setOpen(false));

  const backgroundSelect = els.devRoot.querySelector("[data-dev-background]");
  const foregroundSelect = els.devRoot.querySelector("[data-dev-foreground]");
  backgroundSelect.value = skyView.currentBg;
  foregroundSelect.value = skyView.currentFg;
  backgroundSelect.addEventListener("change", () => {
    skyView.setBackground(backgroundSelect.value);
  });
  foregroundSelect.addEventListener("change", () => {
    skyView.setForeground(foregroundSelect.value);
  });
  els.devRoot.querySelector("[data-dev-edit-stars]").addEventListener("click", () => {
    setOpen(false);
    skyView.setEditMode(true);
  });
  els.devRoot.querySelector("[data-dev-reset-stars]").addEventListener("click", () => {
    skyView.resetLayout();
    showToast({ eyebrow: "Atelier", message: "Le cœur d’origine est restauré." });
  });
  els.devRoot.querySelector("[data-dev-export-stars]").addEventListener("click", () => {
    const json = skyView.exportLayout();
    const copy = navigator.clipboard?.writeText?.(json);
    if (copy) {
      copy
        .then(() => showToast({ eyebrow: "Atelier", message: "Positions copiées dans le presse-papiers." }))
        .catch(() => window.prompt("Positions des étoiles (JSON) :", json));
    } else {
      window.prompt("Positions des étoiles (JSON) :", json);
    }
  });
  els.devRoot.querySelector("[data-dev-secret]").addEventListener("click", () => {
    setOpen(false);
    skyView.revealSignature(false);
  });

  const simpleToggle = els.devRoot.querySelector("[data-dev-simple]");
  simpleToggle.addEventListener("change", () => {
    const on = applySimple(simpleToggle.checked);
    showToast({
      eyebrow: "Atelier",
      message: on
        ? "Lecture simple : fonds figés, tous les vers visibles."
        : "Lecture immersive rétablie.",
    });
  });

  const universesToggle = els.devRoot.querySelector("[data-dev-universes]");
  universesToggle.addEventListener("change", () => {
    setPreference("universes", universesToggle.checked);
    reader.setUniversesEnabled(universesToggle.checked);
    showToast({
      eyebrow: "Atelier",
      message: universesToggle.checked
        ? "Univers animés réactivés."
        : "Univers animés en pause : fond sobre.",
    });
  });

  els.devRoot.querySelector("[data-dev-add-time]").addEventListener("click", () => {
    state.devOffset += interval;
    persistDev();
    refreshAll();
    showToast({ eyebrow: "Atelier", message: "Trente minutes simulées." });
  });
  els.devRoot.querySelector("[data-dev-sub-time]").addEventListener("click", () => {
    state.devOffset = Math.max(0, state.devOffset - interval);
    persistDev();
    refreshAll();
  });
  els.devRoot.querySelector("[data-dev-reset-time]").addEventListener("click", () => {
    state.devOffset = 0;
    persistDev();
    refreshAll();
  });
  els.devRoot.querySelector("[data-dev-next]").addEventListener("click", () => {
    const data = computeData();
    const nextPoem = POEMS.find((poem) => !isPoemUnlocked(poem, data));
    if (nextPoem) manualUnlock(nextPoem.id);
  });
  els.devRoot.querySelector("[data-dev-all]").addEventListener("click", () => unlockAllManually());
  els.devRoot.querySelector("[data-dev-clear]").addEventListener("click", () => clearManualUnlocks());
  els.devRoot.querySelector("[data-dev-unlock]").addEventListener("click", () => {
    const select = els.devRoot.querySelector("[data-dev-select]");
    manualUnlock(Number(select.value));
  });
  els.devRoot.querySelector("[data-dev-play-ambience]").addEventListener("click", () => {
    const name = els.devRoot.querySelector("[data-dev-ambience]").value;
    state.currentAmbience = name;
    audio.unlock().then(() => audio.playAmbience(name));
  });
  els.devRoot.querySelector("[data-dev-finale]").addEventListener("click", () => openFinale());
  els.devRoot.querySelector("[data-dev-intro]").addEventListener("click", () => {
    setOpen(false);
    showIntro(true);
  });
  els.devRoot.querySelector("[data-dev-storage]").addEventListener("click", () => {
    const d = storageDiagnostics();
    showToast({
      eyebrow: "Stockage",
      message: `localStorage ${d.localStorage ? "actif" : "indisponible"} · 1re visite : ${d.firstVisit ? formatAbsolute(Number(d.firstVisit)) : "—"} · lus : ${state.readIds.size}`,
    });
  });
  els.devRoot.querySelector("[data-dev-reset]").addEventListener("click", () => {
    if (window.confirm("Réinitialiser toute l’expérience (progression, introduction, audio) ?")) {
      resetEverything();
      state.devOffset = 0;
      state.manualUnlocked.clear();
      window.location.reload();
    }
  });
  els.devRoot.querySelector("[data-dev-list]").addEventListener("click", (event) => {
    const button = event.target.closest("[data-open]");
    if (!button) return;
    const id = Number(button.dataset.open);
    const poem = findPoem(id);
    if (!poem) return;
    if (!isPoemUnlocked(poem)) manualUnlock(poem.id);
    setOpen(false);
    openPoem(poem);
  });

  updateDevUI(computeData());
}

function updateDevUI(data) {
  if (!devMode || !els.devRoot) return;
  const diag = els.devRoot.querySelector("[data-dev-diagnostics]");
  if (diag) {
    diag.innerHTML = `
      <span>1<sup>re</sup> visite : <strong>${formatAbsolute(state.firstVisit)}</strong></span>
      <span>Maintenant : <strong>${formatAbsolute(data.now)}</strong></span>
      <span>Décalage : <strong>${state.devOffset === 0 ? "aucun" : formatCountdown(Math.abs(state.devOffset))}</strong></span>
      <span>Prochain : <strong>${data.unlockedCount >= 20 ? "—" : formatAbsolute(state.firstVisit + data.unlockedCount * interval)}</strong></span>
      <span>Qualité : <strong>${document.documentElement.dataset.quality || "—"}</strong> · mouvement <strong>${document.documentElement.dataset.motion === "reduced" ? "réduit" : "complet"}</strong></span>
    `;
  }

  const list = els.devRoot.querySelector("[data-dev-list]");
  if (list) {
    list.innerHTML = POEMS.map((poem) => {
      const unlocked = isPoemUnlocked(poem, data);
      const read = state.readIds.has(poem.id);
      const status = read ? "lu" : unlocked ? "disponible" : "verrouillé";
      return `
        <div class="dev-row" data-status="${read ? "read" : unlocked ? "available" : "locked"}">
          <span class="dev-row-num">${poem.number}</span>
          <span class="dev-row-title">${escapeHTML(poem.title)}</span>
          <span class="dev-row-status">${status}</span>
          <button type="button" data-open="${poem.id}">Ouvrir</button>
        </div>`;
    }).join("");
  }
}

/* ------------------------------------------------------------------ */
/* Démarrage                                                           */
/* ------------------------------------------------------------------ */

buildIntroConstellation();
buildDevPanel();
startMotion();

skyView.render(computeData());
reader.setContext(computeData());
updateAudioUI();

const introAlreadySeen = isIntroSeen();
if (introAlreadySeen) {
  els.intro.hidden = true;
  els.calendar.hidden = false;
  document.body.classList.add("has-entered");
} else {
  els.calendar.hidden = false;
  showIntro(false);
}

refreshAll();
clock.start();
updateAudioUI();

// Raccourci clavier discret pour l'atelier : Ctrl + Alt + A.
window.addEventListener("keydown", (event) => {
  if (!devMode) return;
  if (event.ctrlKey && event.altKey && (event.key === "a" || event.key === "A")) {
    event.preventDefault();
    const panel = els.devRoot?.querySelector("[data-dev-panel]");
    const toggle = els.devRoot?.querySelector("[data-dev-toggle]");
    if (panel && toggle) {
      panel.hidden = !panel.hidden;
      toggle.setAttribute("aria-expanded", String(!panel.hidden));
      els.devRoot.classList.toggle("is-open", !panel.hidden);
    }
  }
});

// Expose un petit objet de diagnostic pour les tests manuels en console.
if (devMode) {
  window.__fragments = {
    version: APP_VERSION,
    state,
    getNow,
    computeData,
    refreshAll,
    showIntro,
    leaveIntro,
    openPoem,
    openFinale,
    audio,
    sky: skyView,
    poems: POEMS,
    reader,
  };
}
