/**
 * Moteur de lecture des poèmes.
 * Un seul univers monté à la fois, avec introduction, poème, mémoire et mot
 * personnel optionnels, navigation entre fragments et ambiance sonore dédiée.
 */

import { POEMS, PHASES_META, findPoem, poemIndex } from "../data/poems.js";
import { CONFIG } from "./config.js";
import { motifFor } from "./motifs.js";
import { universeFor, universeImage } from "./universes.js";
import { mountAtmosphere, emblemMarkup } from "./atmosphere.js";
import { decorFamily, decorMarkup } from "./decor.js";
import { Junction, exitJunctionFor } from "./junction.js";
import { escapeHTML } from "./utils.js";
import {
  nextUnlock,
  formatCountdown,
  intervalMs,
} from "./timer.js";

const SOUND_LABELS = {
  night: "Nuit étoilée",
  birds: "Jardin au matin",
  rain: "Pluie lointaine",
  storm: "Orage",
  forest: "Sous-bois",
  waves: "Marée",
  fire: "Feu de cheminée",
  chimes: "Carillons",
  wind: "Vent",
  clock: "Tic-tac de velours",
  choir: "Voix de cathédrale",
  snow: "Neige silencieuse",
  abstract: "Nappes abstraites",
  apotheosis: "Apothéose",
};

function renderVerses(content) {
  let index = 0;
  return String(content)
    .trim()
    .split(/\n\s*\n/)
    .map((stanza) => {
      const lines = stanza
        .split("\n")
        .map((line) => {
          const html = `<span class="verse-line" style="--i:${index}">${escapeHTML(line) || "&nbsp;"}</span>`;
          index += 1;
          return html;
        })
        .join("");
      return `<p>${lines}</p>`;
    })
    .join("");
}

/** Introduction mot à mot : chaque mot reçoit son rang pour l'animation CSS. */
function renderWords(text) {
  return escapeHTML(text)
    .split(/\s+/)
    .filter(Boolean)
    .map((word, index) => `<span class="intro-word" style="--i:${index}">${word}</span>`)
    .join(" ");
}

function renderOptionalBlock(className, label, text) {
  if (!text) return "";
  return `
    <aside class="${className}">
      <span class="block-label">${escapeHTML(label)}</span>
      <p>${escapeHTML(text)}</p>
    </aside>`;
}

export class PoemReader {
  constructor(root, options = {}) {
    this.root = root;
    this.audio = options.audio;
    this.onClose = options.onClose || (() => {});
    this.onRead = options.onRead || (() => {});
    this.onFinale = options.onFinale || (() => {});
    this.devMode = options.devMode || false;
    this.getNow = options.getNow || (() => Date.now());

    this.current = null;
    this.unlockedCount = 1;
    this.readIds = new Set();
    this.manualUnlocked = new Set();
    this.universesEnabled = options.universesEnabled !== false;
    this.simple = Boolean(options.simple);
    this.atmosphere = null;
    this.firstVisit = Date.now();
    this.interval = intervalMs();
    this.open = false;
    this.step = "intro";
    this.focusBefore = null;
    this.timers = new Set();
    this.closeTimer = null;
    this.finaleReady = false;
    this.transitioning = false;
    this.junction = new Junction();

    this.build();
    this.boundKeydown = (event) => this.handleKeydown(event);
    this.boundPopState = () => {};
  }

  build() {
    this.root.innerHTML = `
      <div class="reader-shell" role="dialog" aria-modal="true" aria-label="Lecture d’un fragment">
        <header class="reader-bar">
          <button class="bar-button" type="button" data-close aria-label="Revenir à la constellation">
            <span class="bar-arrow" aria-hidden="true">←</span>
            <span class="bar-button-label">La constellation</span>
          </button>
          <div class="reader-bar-center">
            <span class="reader-fragment" data-bar-fragment>Fragment 01</span>
            <span class="reader-bar-title" data-bar-title></span>
            <span class="reader-ambience" data-bar-ambience></span>
          </div>
          <div class="reader-bar-space" aria-hidden="true"></div>
        </header>

        <div class="reader-scroll" data-scroll>
          <div data-scene></div>
        </div>
        <nav class="reader-nav" data-nav aria-label="Navigation entre les fragments"></nav>
      </div>
    `;

    this.shell = this.root.querySelector(".reader-shell");
    this.scroll = this.root.querySelector("[data-scroll]");
    this.sceneHost = this.root.querySelector("[data-scene]");
    this.nav = this.root.querySelector("[data-nav]");
    this.barFragment = this.root.querySelector("[data-bar-fragment]");
    this.barTitle = this.root.querySelector("[data-bar-title]");
    this.barAmbience = this.root.querySelector("[data-bar-ambience]");

    this.root.querySelector("[data-close]").addEventListener("click", () => this.close());
    this.nav.addEventListener("click", (event) => this.handleNavClick(event));

    this.sceneHost.addEventListener("click", (event) => {
      if (event.target.closest("[data-read-poem]")) {
        this.showPoem();
      }
      if (event.target.closest("[data-show-intro]")) {
        this.showIntro();
      }
      if (event.target.closest("[data-open-celebration]")) {
        this.onFinale();
      }
    });
  }

  setContext(context) {
    if (Number.isFinite(context.firstVisit)) this.firstVisit = context.firstVisit;
    if (Number.isFinite(context.unlockedCount)) this.unlockedCount = context.unlockedCount;
    if (Number.isFinite(context.interval)) this.interval = context.interval;
    if (context.readIds) this.readIds = new Set(context.readIds);
    if (context.manualUnlocked) this.manualUnlocked = new Set(context.manualUnlocked);
    if (typeof context.devMode === "boolean") this.devMode = context.devMode;
    if (this.current) this.updateChrome();
  }

  isUnlocked(id) {
    return id <= this.unlockedCount || this.manualUnlocked.has(id) || this.readIds.has(id);
  }

  openPoem(poem, options = {}) {
    if (!poem) return;
    if (this.transitioning) return;
    if (this.closeTimer !== null) {
      window.clearTimeout(this.closeTimer);
      this.timers.delete(this.closeTimer);
      this.closeTimer = null;
    }

    const from = this.current;
    const animate = this.open && from && from.id !== poem.id && !this.simple;
    if (animate) {
      this.transitioning = true;
      const junction = exitJunctionFor(from);
      const palette = universeFor(from).palette;
      this.junction
        .play(junction, () => {
          this.commitOpen(poem, { ...options, skipEntry: true });
          this.transitioning = false;
        }, palette)
        .finally(() => {
          this.transitioning = false;
        });
      return;
    }

    this.commitOpen(poem, options);
  }

  commitOpen(poem, options = {}) {
    if (!this.open) this.focusBefore = document.activeElement;
    this.current = poem;
    const read = this.readIds.has(poem.id);
    this.step = options.step || (read ? "poem" : "intro");

    this.renderScene(poem);
    this.root.hidden = false;
    this.open = true;
    document.documentElement.classList.add("is-reader-open");
    document.addEventListener("keydown", this.boundKeydown);

    this.updateChrome();
    this.updateNav();
    this.shell.classList.remove("is-leaving");
    this.scroll.scrollTop = 0;
    requestAnimationFrame(() => {
      this.root.classList.add("is-visible");
      this.shell.classList.add("is-open");
    });

    if (!options.skipEntry) this.playEntry(poem.animation);
    this.audio?.playAmbience(poem.soundscape);

    window.setTimeout(() => {
      const target = this.step === "intro"
        ? this.sceneHost.querySelector("[data-read-poem]")
        : this.sceneHost.querySelector(".poem-title");
      target?.focus({ preventScroll: true });
    }, 120);

    if (this.step === "poem") this.registerRead(poem);
  }

  renderScene(poem) {
    const phase = PHASES_META[poem.phase] || PHASES_META[1];
    const demo = poem.status === "demo";
    const universe = universeFor(poem);
    const scene = document.createElement("section");
    scene.className = `poem-scene layout-${poem.layout}`;
    scene.dataset.layout = poem.layout;
    scene.dataset.background = poem.background;
    scene.dataset.texture = poem.texture;
    scene.dataset.anim = poem.animation;
    scene.dataset.phase = String(poem.phase);
    scene.dataset.universe = String(poem.id);
    scene.dataset.card = universe.emblem;
    scene.dataset.decor = decorFamily(poem, universe);
    scene.setAttribute("aria-labelledby", "poem-title");

    const style = scene.style;
    style.setProperty("--p-bg", poem.palette.bg);
    style.setProperty("--p-ink", poem.palette.ink);
    style.setProperty("--p-accent", poem.palette.accent);
    style.setProperty("--p-accent2", poem.palette.accent2);
    style.setProperty("--p-glow", poem.palette.glow);
    style.setProperty("--p-surface", poem.palette.surface);
    style.setProperty("--font-display", poem.typography.display);
    style.setProperty("--font-body", poem.typography.body);
    style.setProperty("--poem-title-size", poem.typography.titleSize);
    style.setProperty("--poem-body-size", poem.typography.bodySize);
    style.setProperty("--poem-tracking", poem.typography.tracking);
    style.setProperty("--u-type-display", universe.type.display);
    style.setProperty("--u-type-body", universe.type.body);
    style.setProperty("--u-tracking", universe.type.tracking || poem.typography.tracking);
    style.setProperty("--u-tint", universe.tint || poem.palette.accent2);
    style.setProperty("--u-card-image", `url("${new URL(universeImage(universe.images[0]), document.baseURI).href}")`);

    this.shell.style.setProperty("--u-type-display", universe.type.display);
    this.shell.style.setProperty("--u-type-body", universe.type.body);

    const next = nextUnlock(this.firstVisit, this.getNow(), CONFIG.totalFragments, this.interval);
    const nextLocked = next && next.index + 1 === poem.id + 1;
    const glowGap = 60 - ((poem.id - 1) / (CONFIG.totalFragments - 1)) * 52;

    scene.innerHTML = `
      <div class="scene-bg" aria-hidden="true"></div>
      <div class="scene-texture" aria-hidden="true"></div>
      <div class="scene-glow" aria-hidden="true"></div>
      <div class="scene-pair" aria-hidden="true" style="--gap:${glowGap.toFixed(2)}%">
        <span class="pair-glow is-her"></span>
        <span class="pair-glow is-him"></span>
      </div>
      ${decorMarkup(poem, universe)}

      <div class="scene-body">
        <div class="scene-motif" aria-hidden="true">${motifFor(poem.illustration)}</div>

        <div class="scene-content">
          <div class="poem-intro" data-intro>
            ${emblemMarkup(universe.emblem)}
            <p class="intro-kicker">Fragment ${poem.number} · Phase ${poem.phase} — ${phase.label}</p>
            ${poem.introduction
              ? `<p class="intro-text">${renderWords(poem.introduction)}</p>`
              : `<p class="intro-text intro-title">${renderWords(poem.title)}</p>`}
            <button class="gold-button" type="button" data-read-poem>
              <span>Découvrir le poème</span>
              <span class="button-star" aria-hidden="true">✦</span>
            </button>
            <p class="intro-hint">Prends ton temps. Rien ne se referme.</p>
            ${demo ? '<p class="demo-flag">Introduction de démonstration</p>' : ""}
          </div>

          <article class="poem-paper" data-article tabindex="-1">
            <span class="paper-backing" aria-hidden="true"></span>
            <span class="paper-sigil" aria-hidden="true"></span>
            <span class="paper-trim" aria-hidden="true"></span>
            <header class="poem-head">
              <span class="poem-number">Fragment ${poem.number}</span>
              <span class="poem-theme">${escapeHTML(poem.emotionalTheme)}</span>
            </header>
            <h2 class="poem-title" id="poem-title" tabindex="-1">${escapeHTML(poem.title)}</h2>
            <div class="poem-rule" aria-hidden="true"><span></span></div>
            <div class="poem-text">${renderVerses(poem.content)}</div>
            ${demo ? '<p class="demo-badge">Texte fictif de démonstration — à remplacer par le poème définitif</p>' : ""}
            ${renderOptionalBlock("poem-memory", "Souvenir", poem.personalMemory)}
            ${renderOptionalBlock("poem-message", "Pour toi", poem.personalMessage)}
            <footer class="poem-end">
              <span class="poem-end-mark" aria-hidden="true">✦</span>
              <span>${escapeHTML(SOUND_LABELS[poem.soundscape] || "Silence")}</span>
              <button class="text-button" type="button" data-show-intro>Relire l’introduction</button>
            </footer>
            ${poem.id === CONFIG.totalFragments ? `
            <div class="poem-celebration">
              <button class="gold-button" type="button" data-open-celebration>
                <span>Ouvrir la célébration</span>
                <span class="button-star" aria-hidden="true">✦</span>
              </button>
            </div>` : ""}
          </article>

          <p class="scene-signature" aria-hidden="true">${poem.artisticDirection}</p>
        </div>
      </div>
    `;

    this.sceneHost.replaceChildren(scene);
    this.scene = scene;
    this.mountUniverse(scene, poem);

    if (this.step === "poem") {
      this.scene.classList.add("is-reading");
    }

    // Indice de verrouillage pour le fragment suivant.
    if (nextLocked && this.scene) {
      const hint = document.createElement("p");
      hint.className = "next-lock-hint";
      hint.textContent = `Le fragment suivant s’ouvrira dans ${formatCountdown(next.remaining)}.`;
      this.scene.querySelector(".poem-paper")?.appendChild(hint);
    }
  }

  mountUniverse(scene, poem) {
    this.atmosphere?.destroy();
    this.atmosphere = null;
    if (!this.universesEnabled || this.simple) return;
    this.atmosphere = mountAtmosphere(scene, poem, universeFor(poem));
  }

  setUniversesEnabled(enabled) {
    this.universesEnabled = Boolean(enabled);
    if (!this.current || !this.scene) return;
    if (this.universesEnabled && !this.simple) {
      this.mountUniverse(this.scene, this.current);
    } else {
      this.atmosphere?.destroy();
      this.atmosphere = null;
    }
  }

  setSimple(enabled) {
    this.simple = Boolean(enabled);
    if (!this.current || !this.scene) return;
    if (this.simple) {
      this.atmosphere?.destroy();
      this.atmosphere = null;
    } else if (this.universesEnabled) {
      this.mountUniverse(this.scene, this.current);
    }
  }

  showIntro() {
    if (!this.scene || !this.current) return;
    this.step = "intro";
    this.scene.classList.remove("is-reading");
    this.scrollToTop();
    window.setTimeout(() => {
      this.sceneHost.querySelector("[data-read-poem]")?.focus({ preventScroll: true });
    }, 320);
  }

  showPoem() {
    if (!this.scene || !this.current) return;
    this.step = "poem";
    this.scene.classList.add("is-reading");
    this.registerRead(this.current);
    this.scrollToTop();
    window.setTimeout(() => {
      this.sceneHost.querySelector(".poem-title")?.focus?.({ preventScroll: true });
    }, 420);
    this.audio?.playAmbience(this.current.soundscape);
  }

  registerRead(poem) {
    if (this.readIds.has(poem.id)) return;
    this.readIds.add(poem.id);
    this.onRead(poem);
    this.updateNav();
  }

  scrollToTop() {
    if (!this.scroll) return;
    this.scroll.scrollTo({ top: 0, behavior: "smooth" });
  }

  updateChrome() {
    if (!this.current) return;
    const poem = this.current;
    this.barFragment.textContent = `Fragment ${poem.number}`;
    this.barTitle.textContent = poem.title;
    this.barAmbience.textContent = SOUND_LABELS[poem.soundscape] || "";
    this.shell.style.setProperty("--reader-accent", poem.palette.accent);
    this.shell.style.setProperty("--reader-bg", poem.palette.bg);
  }

  updateNav() {
    if (!this.current) return;
    const index = poemIndex(this.current.id);
    const prev = POEMS[index - 1] || null;
    const next = POEMS[index + 1] || null;
    const allRead = POEMS.every((poem) => this.readIds.has(poem.id));
    const nextAvailable = next && this.isUnlocked(next.id);
    const nextInfo = next && !nextAvailable
      ? nextUnlock(this.firstVisit, this.getNow(), CONFIG.totalFragments, this.interval)
      : null;

    const prevHtml = prev
      ? `<button class="nav-link" type="button" data-goto="${prev.id}">
           <span class="nav-direction">← Fragment ${prev.number}</span>
           <span class="nav-title">${escapeHTML(prev.title)}</span>
         </button>`
      : '<span class="nav-placeholder"></span>';

    let nextHtml;
    if (next && nextAvailable) {
      nextHtml = `<button class="nav-link nav-next" type="button" data-goto="${next.id}">
          <span class="nav-direction">Fragment ${next.number} →</span>
          <span class="nav-title">${escapeHTML(next.title)}</span>
        </button>`;
    } else if (next && nextInfo) {
      nextHtml = `<button class="nav-link nav-next is-locked" type="button" disabled>
          <span class="nav-direction">Fragment ${next.number} verrouillé</span>
          <span class="nav-title">dans ${formatCountdown(nextInfo.remaining)}</span>
        </button>`;
    } else if (allRead) {
      nextHtml = `<button class="nav-link nav-next nav-finale" type="button" data-open-finale>
          <span class="nav-direction">Tout est ouvert</span>
          <span class="nav-title">La célébration ✦</span>
        </button>`;
    } else {
      nextHtml = '<span class="nav-placeholder"></span>';
    }

    const finaleButton = this.current.id === 20 && allRead
      ? `<button class="nav-finale-mobile gold-button" type="button" data-open-finale>
           <span>Ouvrir la célébration</span><span class="button-star" aria-hidden="true">✦</span>
         </button>`
      : "";

    this.nav.innerHTML = `
      ${prevHtml}
      <div class="nav-progress" aria-label="Fragment ${this.current.number} sur 20">
        <span class="nav-current">${this.current.number}</span>
        <span class="nav-divider">/</span>
        <span>20</span>
        <span class="nav-phase">${PHASES_META[this.current.phase]?.label || ""}</span>
      </div>
      ${nextHtml}
      ${finaleButton}
    `;

    this.nav.querySelectorAll("[data-goto]").forEach((button) => {
      button.addEventListener("click", () => {
        const poem = findPoem(Number(button.dataset.goto));
        if (poem && this.isUnlocked(poem.id)) this.openPoem(poem);
      });
    });
  }

  handleNavClick(event) {
    if (event.target.closest("[data-open-finale]")) {
      this.onFinale();
    }
  }

  playEntry(animation) {
    // Sur téléphone, la couche d'ouverture pleine page retardait l'affichage :
    // on entre directement dans le poème.
    if (window.matchMedia?.("(max-width: 700px)").matches) return;
    const existing = this.shell.querySelector(".entry-layer");
    if (existing) existing.remove();
    const layer = document.createElement("div");
    layer.className = `entry-layer anim-${animation || "veil"}`;
    layer.setAttribute("aria-hidden", "true");
    layer.innerHTML = `
      <div class="entry-panel entry-panel-a"></div>
      <div class="entry-panel entry-panel-b"></div>
      <div class="entry-emblem"><span></span></div>
    `;
    this.shell.appendChild(layer);
    const timer = window.setTimeout(() => {
      layer.remove();
      this.timers.delete(timer);
    }, 1250);
    this.timers.add(timer);
  }

  handleKeydown(event) {
    if (!this.open) return;
    if (event.key === "Escape") {
      event.preventDefault();
      this.close();
      return;
    }
    if (event.key === "ArrowRight") {
      const index = poemIndex(this.current.id);
      const next = POEMS[index + 1];
      if (next && this.isUnlocked(next.id)) {
        event.preventDefault();
        this.openPoem(next);
      }
    }
    if (event.key === "ArrowLeft") {
      const index = poemIndex(this.current.id);
      const prev = POEMS[index - 1];
      if (prev) {
        event.preventDefault();
        this.openPoem(prev);
      }
    }
    if (event.key === "Tab") this.trapFocus(event);
  }

  trapFocus(event) {
    const focusable = [
      ...this.root.querySelectorAll(
        'button:not([disabled]), [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      ),
    ].filter((el) => el.offsetParent !== null);
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  close() {
    if (!this.open) return;
    this.open = false;
    this.transitioning = false;
    this.junction.cancel();
    this.atmosphere?.destroy();
    this.atmosphere = null;
    this.shell.classList.add("is-leaving");
    this.root.classList.remove("is-visible");
    document.removeEventListener("keydown", this.boundKeydown);
    this.audio?.playAmbience("night");

    const timer = window.setTimeout(() => {
      this.closeTimer = null;
      this.root.hidden = true;
      this.shell.classList.remove("is-open", "is-leaving");
      this.sceneHost.replaceChildren();
      this.scene = null;
      this.current = null;
      document.documentElement.classList.remove("is-reader-open");
      this.onClose();
      this.focusBefore?.focus?.({ preventScroll: true });
      this.timers.delete(timer);
    }, 420);
    this.closeTimer = timer;
    this.timers.add(timer);
  }

  setFinaleReady(ready) {
    this.finaleReady = ready;
    if (this.current) this.updateNav();
  }

  destroy() {
    this.atmosphere?.destroy();
    this.atmosphere = null;
    this.junction.cancel();
    this.timers.forEach((timer) => window.clearTimeout(timer));
    this.timers.clear();
    this.closeTimer = null;
    document.removeEventListener("keydown", this.boundKeydown);
    document.documentElement.classList.remove("is-reader-open");
    this.root.hidden = true;
  }
}
