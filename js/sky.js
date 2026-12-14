/**
 * Ciel d’accueil.
 * Une photographie plein écran, vingt étoiles disposées en cœur, des compteurs
 * en verre dépoli et un secret : incliner le téléphone à 45° écrit le prénom.
 */

import { CONFIG } from "./config.js";
import { POEMS, PHASES_META } from "../data/poems.js";
import {
  unlockTime,
  nextUnlock,
  formatCountdown,
  countdownLabel,
  formatAbsolute,
  formatShortTime,
  intervalMs,
} from "./timer.js";
import { clamp, escapeHTML, pad2, smoothPath, prefersReducedMotion } from "./utils.js";
import { WaveField } from "./animation-engine.js";
import { HEART_POINTS, placeHeart, SKY_LAYOUT_OVERRIDE } from "./sky-layout.js";
import { getPreference, setPreference, removePreference } from "./storage.js";

const PHASE_ROMAN = ["I", "II", "III", "IV", "V", "VI"];
const STAR_PATH =
  "M12 1.9l1.35 6.35 6.35 1.35-6.35 1.35L12 19.7l-1.35-8.4L4.3 9.6l6.35-1.35L12 1.9Z";

const SPARKLE = `
  <svg class="sky-star-glyph" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <path d="${STAR_PATH}" />
  </svg>`;

function seededRandom(seed) {
  let value = seed >>> 0;
  return () => {
    value = (value * 1664525 + 1013904223) >>> 0;
    return value / 4294967296;
  };
}

function refSize(orientation) {
  return orientation === "portrait"
    ? { width: 390, height: 430, fill: 0.9 }
    : { width: 900, height: 560, fill: 0.92 };
}

export class SkyView {
  constructor(root, options = {}) {
    this.root = root;
    this.devMode = Boolean(options.devMode);
    this.onOpen = options.onOpen || (() => {});
    this.onLocked = options.onLocked || (() => {});
    this.onReplayIntro = options.onReplayIntro || (() => {});
    this.onFinale = options.onFinale || (() => {});
    this.onSecret = options.onSecret || (() => {});
    this.onLayoutSaved = options.onLayoutSaved || (() => {});
    this.onSettingChange = options.onSettingChange || (() => {});
    this.onEditModeChange = options.onEditModeChange || (() => {});

    this.firstVisit = null;
    this.unlockedCount = 1;
    this.readIds = new Set();
    this.manualUnlocked = new Set();
    this.interval = intervalMs();
    this.total = CONFIG.totalFragments;
    this.statuses = new Map();
    this.signature = "";
    this.lastData = null;

    this.currentPercent = [];
    this.orientation = "portrait";
    this.customLayout = getPreference("skyLayout", SKY_LAYOUT_OVERRIDE);
    this.editMode = false;
    this.drag = null;

    this.signatureOpen = false;
    this.signatureTimer = null;
    this.motionArmed = true;
    this.dwellTimer = null;
    this.lastSecretAt = 0;
    this.tilt = 0;

    this.reducedMotion = prefersReducedMotion();
    this.parallaxFrame = null;
    this.parallaxX = 0;
    this.parallaxY = 0;
    this.phase = 1;

    this.build();
    this.bind();
    this.applyInitialMedia();
    this.layoutStars();
    this.waveField = new WaveField(this.root.querySelector("[data-sky-wave]"), {
      colors: ["243, 223, 168", "217, 140, 166", "138, 164, 214"],
    });
    this.waveField.start();
  }

  /* ------------------------------------------------------------------ */
  /* Construction                                                        */
  /* ------------------------------------------------------------------ */

  build() {
    const name = CONFIG.recipientName || "toi";
    this.root.innerHTML = `
      <div class="home-stage" data-home-stage>
        <div class="sky-media" aria-hidden="true">
          <div class="sky-photo is-front" data-photo-front></div>
          <div class="sky-photo" data-photo-back></div>
          <div class="sky-foreground" data-sky-foreground></div>
          <div class="sky-wash is-front" data-wash-front></div>
          <div class="sky-wash" data-wash-back></div>
          <div class="sky-shoot sky-shoot-a"></div>
          <div class="sky-shoot sky-shoot-b"></div>
          <div class="sky-shoot sky-shoot-c"></div>
          <div class="sky-shoot sky-shoot-d"></div>
          <div class="sky-shoot sky-shoot-e"></div>
        </div>
        <div class="sky-veil" aria-hidden="true"></div>
        <div class="sky-dust" data-sky-dust aria-hidden="true"></div>
        <canvas class="sky-wave" data-sky-wave aria-hidden="true"></canvas>

        <header class="sky-bar">
          <div class="wordmark" aria-label="${escapeHTML(CONFIG.title)}">
            <span class="wordmark-dot" aria-hidden="true"></span>
            <span>20 fragments</span><em>de toi</em>
          </div>
        </header>

        <div class="sky-copy">
          <p class="eyebrow">Le 13 décembre · une traversée en vingt poèmes</p>
          <h1 class="sky-title" tabindex="-1">
            <span>La constellation</span>
            <em>des fragments</em>
          </h1>
          <p class="sky-lede">
            Chaque étoile s’ouvre à son heure. Celles qui t’ont été offertes
            restent, elles, toujours à portée de main.
          </p>
        </div>

        <div class="sky-field" data-field>
          <svg class="sky-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" focusable="false">
            <defs>
              <linearGradient id="sky-gold" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stop-color="#b98f4b" />
                <stop offset="0.55" stop-color="#f3dfa8" />
                <stop offset="1" stop-color="#fff1c9" />
              </linearGradient>
            </defs>
            <path class="sky-line-base" data-line-base></path>
            <path class="sky-line-lit" data-line-lit></path>
            <path class="sky-line-close" data-line-close></path>
          </svg>
          <div class="sky-nodes" data-nodes></div>
          <p class="sky-edit-hint" data-edit-hint hidden>
            <span>Ajustement — glisse les étoiles</span>
            <button type="button" data-edit-done>Terminer</button>
          </p>
          <section class="sky-signature" data-signature aria-hidden="true">
            <div class="signature-inner">
              <svg class="signature-sky" viewBox="0 0 100 44" preserveAspectRatio="none" aria-hidden="true" focusable="false">
                <path class="signature-arc" pathLength="1" d="M6 30 C 22 5, 39 5, 50 21 S 79 38, 94 12" />
                <g class="signature-dots" data-signature-dots></g>
              </svg>
              <p class="signature-kicker">le ciel a retenu</p>
              <p class="signature-name">${escapeHTML(name)}</p>
              <p class="signature-tail">et le 13 décembre, tout était pour toi</p>
            </div>
          </section>
        </div>

        <section class="sky-sheet" aria-label="Progression des fragments">
          <div class="sheet-top">
            <div class="sheet-counters">
              <div class="stat">
                <span class="stat-value" data-available>${pad2(1)}</span>
                <span class="stat-label">disponibles</span>
              </div>
              <div class="stat">
                <span class="stat-value" data-read>00</span>
                <span class="stat-label">fragments lus</span>
              </div>
            </div>
            <div class="stat stat-next">
              <span class="stat-label">Prochain fragment</span>
              <span class="countdown" data-countdown aria-label="Prochain déblocage">--:--</span>
              <span class="next-meta" data-next-meta>calcul en cours…</span>
            </div>
          </div>

          <div class="progress" role="progressbar" aria-valuemin="0" aria-valuemax="${CONFIG.totalFragments}" aria-label="Fragments lus">
            <div class="progress-track">
              <div class="progress-available" data-progress-available></div>
              <div class="progress-read" data-progress-read></div>
            </div>
            <div class="progress-caption">
              <span data-progress-caption>Fragments révélés au fil du temps</span>
              <span class="sheet-phase" data-phase-label>Phase I · Découverte</span>
            </div>
          </div>

          <div class="sheet-foot">
            <button class="ghost-button sheet-replay" type="button" data-replay-intro>
              Revoir l’introduction
            </button>
            <p class="sheet-hint">Touche une étoile pour entrer.</p>
            <button class="gold-button sheet-finale is-hidden" type="button" data-finale>
              <span>La célébration</span>
              <span class="button-star" aria-hidden="true">✦</span>
            </button>
            <button class="sky-secret-btn" type="button" data-secret-trigger aria-label="45°, révéler le secret du ciel" title="Un secret se cache à 45°">45°</button>
          </div>
        </section>
      </div>
    `;

    this.stage = this.root.querySelector("[data-home-stage]");
    this.photoFront = this.root.querySelector("[data-photo-front]");
    this.photoBack = this.root.querySelector("[data-photo-back]");
    this.foregroundEl = this.root.querySelector("[data-sky-foreground]");
    this.washFront = this.root.querySelector("[data-wash-front]");
    this.washBack = this.root.querySelector("[data-wash-back]");
    this.dustEl = this.root.querySelector("[data-sky-dust]");
    this.field = this.root.querySelector("[data-field]");
    this.nodesEl = this.root.querySelector("[data-nodes]");
    this.lineBase = this.root.querySelector("[data-line-base]");
    this.lineLit = this.root.querySelector("[data-line-lit]");
    this.lineClose = this.root.querySelector("[data-line-close]");
    this.availableEl = this.root.querySelector("[data-available]");
    this.readEl = this.root.querySelector("[data-read]");
    this.countdownEl = this.root.querySelector("[data-countdown]");
    this.nextMetaEl = this.root.querySelector("[data-next-meta]");
    this.progressAvailable = this.root.querySelector("[data-progress-available]");
    this.progressRead = this.root.querySelector("[data-progress-read]");
    this.progressEl = this.root.querySelector(".progress");
    this.captionEl = this.root.querySelector("[data-progress-caption]");
    this.phaseEl = this.root.querySelector("[data-phase-label]");
    this.finaleBtn = this.root.querySelector("[data-finale]");
    this.signatureEl = this.root.querySelector("[data-signature]");
    this.signatureNameEl = this.root.querySelector(".signature-name");
    this.editHint = this.root.querySelector("[data-edit-hint]");
    this.secretBtn = this.root.querySelector("[data-secret-trigger]");

    this.buildDust();
    this.buildNodes();
    this.buildSignatureDots();

    this.nodesEl.addEventListener("click", (event) => this.handleClick(event));
    this.root.querySelector("[data-replay-intro]").addEventListener("click", () => this.onReplayIntro());
    this.finaleBtn.addEventListener("click", () => this.onFinale());
    this.secretBtn.addEventListener("click", () => this.toggleSignature());
    this.root.querySelector("[data-edit-done]").addEventListener("click", () => this.setEditMode(false));
  }

  buildDust() {
    const random = seededRandom(20261213);
    const fragment = document.createDocumentFragment();
    for (let i = 0; i < 74; i++) {
      const star = document.createElement("span");
      const size = 0.9 + random() * 2.1;
      star.className = "sky-dust-star";
      if (random() < 0.18) star.classList.add("is-bright");
      star.style.left = `${(random() * 100).toFixed(2)}%`;
      star.style.top = `${(random() * 100).toFixed(2)}%`;
      star.style.width = `${size.toFixed(2)}px`;
      star.style.height = `${size.toFixed(2)}px`;
      star.style.opacity = (0.14 + random() * 0.55).toFixed(2);
      star.style.animationDelay = `${(-random() * 9).toFixed(2)}s`;
      star.style.animationDuration = `${(3.6 + random() * 6.4).toFixed(2)}s`;
      fragment.appendChild(star);
    }
    this.dustEl.appendChild(fragment);
  }

  buildNodes() {
    const fragment = document.createDocumentFragment();
    POEMS.forEach((poem) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "sky-star is-locked";
      button.dataset.id = String(poem.id);
      button.setAttribute("aria-haspopup", "dialog");
      if (poem.id === this.total) button.classList.add("is-last");
      button.innerHTML = `
        <span class="sky-star-halo" aria-hidden="true"></span>
        ${SPARKLE}
        <span class="sky-star-number">${poem.number}</span>
      `;
      fragment.appendChild(button);
    });
    this.nodesEl.appendChild(fragment);
    this.nodeButtons = new Map(
      [...this.nodesEl.querySelectorAll(".sky-star")].map((button) => [Number(button.dataset.id), button])
    );
  }

  buildSignatureDots() {
    const host = this.root.querySelector("[data-signature-dots]");
    if (!host) return;
    const dots = [];
    for (let i = 0; i < 22; i++) {
      const t = i / 21;
      const x = 8 + t * 84;
      const y = 27 - Math.sin(t * Math.PI) * 9 + (i % 3 === 0 ? 1.4 : -0.8);
      const r = i % 4 === 0 ? 0.75 : 0.42;
      dots.push(
        `<circle cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" r="${r}" style="animation-delay:${(i * 42).toFixed(0)}ms" />`
      );
    }
    host.innerHTML = dots.join("");
  }

  /* ------------------------------------------------------------------ */
  /* Images                                                              */
  /* ------------------------------------------------------------------ */

  backgroundEntry(id) {
    return (
      CONFIG.home.backgrounds.find((entry) => entry.id === id) ||
      CONFIG.home.backgrounds.find((entry) => entry.src === CONFIG.home.background) ||
      CONFIG.home.backgrounds[0]
    );
  }

  foregroundEntry(id) {
    return (
      CONFIG.home.foregrounds.find((entry) => entry.id === id) ||
      CONFIG.home.foregrounds.find((entry) => entry.src === CONFIG.home.foreground) ||
      CONFIG.home.foregrounds[0]
    );
  }

  applyInitialMedia() {
    const bg = this.backgroundEntry(getPreference("skyBackground", null));
    this.currentBg = bg.id;
    this.photoFront.style.backgroundImage = `url("${bg.src}")`;

    const fg = this.foregroundEntry(getPreference("skyForeground", null));
    this.currentFg = fg.id;
    this.applyForeground(fg, false);

    this.setPhaseWash(this.phase, false);
  }

  getBackgroundSrc() {
    return this.backgroundEntry(this.currentBg).src;
  }

  setBackground(id, persist = true) {
    const entry = this.backgroundEntry(id);
    if (!entry || entry.id === this.currentBg) return;
    const preload = new Image();
    preload.onload = () => {
      this.photoBack.style.backgroundImage = `url("${entry.src}")`;
      requestAnimationFrame(() => {
        this.photoBack.classList.add("is-front");
        this.photoFront.classList.remove("is-front");
        const previous = this.photoFront;
        this.photoFront = this.photoBack;
        this.photoBack = previous;
        this.currentBg = entry.id;
        if (persist) setPreference("skyBackground", entry.id);
        this.onSettingChange({ type: "background", id: entry.id });
      });
    };
    preload.src = entry.src;
  }

  applyForeground(entry, persist = true) {
    if (!entry) return;
    this.foregroundEl.style.backgroundImage = entry.src ? `url("${entry.src}")` : "none";
    this.foregroundEl.classList.toggle("is-empty", !entry.src);
    this.currentFg = entry.id;
    if (persist) {
      setPreference("skyForeground", entry.id);
      this.onSettingChange({ type: "foreground", id: entry.id });
    }
  }

  setForeground(id) {
    const entry = this.foregroundEntry(id);
    if (!entry) return;
    this.applyForeground(entry, true);
  }

  setPhaseWash(phase, persist = false) {
    const washes = CONFIG.home.phaseWashes;
    const entry = washes[clamp(phase - 1, 0, washes.length - 1)];
    if (!entry) return;
    if (this.washSrc === entry.src) return;
    this.washSrc = entry.src;
    const preload = new Image();
    preload.onload = () => {
      this.washBack.style.backgroundImage = `url("${entry.src}")`;
      requestAnimationFrame(() => {
        this.washBack.classList.add("is-front");
        this.washFront.classList.remove("is-front");
        const previous = this.washFront;
        this.washFront = this.washBack;
        this.washBack = previous;
      });
    };
    preload.src = entry.src;
  }

  /* ------------------------------------------------------------------ */
  /* Interactions                                                        */
  /* ------------------------------------------------------------------ */

  bind() {
    this.boundResize = () => {
      if (this.resizeFrame) return;
      this.resizeFrame = requestAnimationFrame(() => {
        this.resizeFrame = null;
        this.layoutStars();
      });
    };
    this.resizeObserver = new ResizeObserver(this.boundResize);
    this.resizeObserver.observe(this.field);

    this.boundPointerMove = (event) => {
      if (event.pointerType !== "mouse" || this.reducedMotion) return;
      const rect = this.stage.getBoundingClientRect();
      this.parallaxX = clamp(((event.clientX - rect.left) / rect.width - 0.5) * 2, -1, 1);
      this.parallaxY = clamp(((event.clientY - rect.top) / rect.height - 0.5) * 2, -1, 1);
      this.queueParallax();
    };
    this.boundPointerLeave = () => {
      this.parallaxX = 0;
      this.parallaxY = 0;
      this.queueParallax();
    };
    this.stage.addEventListener("pointermove", this.boundPointerMove, { passive: true });
    this.stage.addEventListener("pointerleave", this.boundPointerLeave);

    this.boundOrientation = (event) => this.handleOrientation(event);
    if (window.DeviceOrientationEvent) {
      window.addEventListener("deviceorientation", this.boundOrientation, { passive: true });
    }

    this.boundKeydown = (event) => {
      if (event.defaultPrevented) return;
      if (event.key === "Escape" && this.signatureOpen) {
        this.hideSignature();
        return;
      }
      if (
        event.shiftKey &&
        (event.key === "L" || event.key === "l") &&
        !document.documentElement.classList.contains("is-reader-open") &&
        !document.documentElement.classList.contains("is-finale-open")
      ) {
        event.preventDefault();
        this.toggleSignature();
      }
    };
    document.addEventListener("keydown", this.boundKeydown);

    this.field.addEventListener("dblclick", (event) => {
      if (event.target.closest(".sky-star")) return;
      this.toggleSignature();
    });

    this.boundDragStart = (event) => this.handleDragStart(event);
    this.boundDragMove = (event) => this.handleDragMove(event);
    this.boundDragEnd = (event) => this.handleDragEnd(event);
    this.nodesEl.addEventListener("pointerdown", this.boundDragStart);

    // iOS : la permission de mouvement ne peut être demandée que dans un geste.
    if (
      typeof DeviceOrientationEvent !== "undefined" &&
      typeof DeviceOrientationEvent.requestPermission === "function"
    ) {
      const request = () => {
        DeviceOrientationEvent.requestPermission().catch(() => {});
        window.removeEventListener("pointerdown", request);
      };
      window.addEventListener("pointerdown", request, { once: true, passive: true });
    }
  }

  handleClick(event) {
    if (this.editMode) return;
    const button = event.target.closest(".sky-star");
    if (!button) return;
    const id = Number(button.dataset.id);
    const poem = POEMS.find((entry) => entry.id === id);
    if (!poem) return;
    if (this.signatureOpen) {
      this.hideSignature();
      return;
    }
    if (this.isUnlocked(id)) {
      this.onOpen(poem, button);
    } else {
      button.classList.remove("is-shaking");
      void button.offsetWidth;
      button.classList.add("is-shaking");
      window.setTimeout(() => button.classList.remove("is-shaking"), 560);
      this.onLocked(poem, unlockTime(this.firstVisit, id - 1, this.interval));
    }
  }

  /* ------------------------------------------------------------------ */
  /* Ajustement des étoiles                                              */
  /* ------------------------------------------------------------------ */

  setEditMode(enabled) {
    if (!this.devMode) return;
    this.editMode = Boolean(enabled);
    this.root.classList.toggle("is-editing", this.editMode);
    this.stage.classList.toggle("is-editing", this.editMode);
    this.editHint.hidden = !this.editMode;
    if (this.editMode) this.hideSignature();
    this.onEditModeChange(this.editMode);
  }

  handleDragStart(event) {
    if (!this.editMode) return;
    const button = event.target.closest(".sky-star");
    if (!button) return;
    event.preventDefault();
    const id = Number(button.dataset.id);
    const index = POEMS.findIndex((poem) => poem.id === id);
    if (index < 0) return;
    const rect = this.field.getBoundingClientRect();
    this.drag = {
      index,
      button,
      rect,
      pointerId: event.pointerId,
      moved: false,
      startX: event.clientX,
      startY: event.clientY,
    };
    button.classList.add("is-dragging");
    try {
      button.setPointerCapture?.(event.pointerId);
    } catch (error) {
      /* capture indisponible : les écouteurs document suffisent */
    }
    document.addEventListener("pointermove", this.boundDragMove);
    document.addEventListener("pointerup", this.boundDragEnd);
    document.addEventListener("pointercancel", this.boundDragEnd);
  }

  handleDragMove(event) {
    if (!this.drag || event.pointerId !== this.drag.pointerId) return;
    const { rect, index, button } = this.drag;
    if (Math.hypot(event.clientX - this.drag.startX, event.clientY - this.drag.startY) > 3) {
      this.drag.moved = true;
    }
    const x = clamp(((event.clientX - rect.left) / rect.width) * 100, 2, 98);
    const y = clamp(((event.clientY - rect.top) / rect.height) * 100, 2, 98);
    this.currentPercent[index] = { x, y };
    button.style.setProperty("--x", `${x.toFixed(2)}%`);
    button.style.setProperty("--y", `${y.toFixed(2)}%`);
    event.preventDefault();
  }

  handleDragEnd(event) {
    if (!this.drag || event.pointerId !== this.drag.pointerId) return;
    const { button, index, moved } = this.drag;
    button.classList.remove("is-dragging");
    document.removeEventListener("pointermove", this.boundDragMove);
    document.removeEventListener("pointerup", this.boundDragEnd);
    document.removeEventListener("pointercancel", this.boundDragEnd);
    this.drag = null;
    if (moved) {
      this.customLayout = {
        ...(this.customLayout || {}),
        [this.orientation]: this.currentPercent.map((point) => ({
          x: Number(point.x.toFixed(2)),
          y: Number(point.y.toFixed(2)),
        })),
      };
      setPreference("skyLayout", this.customLayout);
      this.updateLines(this.lastData?.unlockedCount || 1, this.readIds);
      this.onLayoutSaved(this.orientation);
    }
  }

  resetLayout() {
    this.customLayout = SKY_LAYOUT_OVERRIDE;
    removePreference("skyLayout");
    this.layoutStars();
  }

  exportLayout() {
    const result = {};
    ["portrait", "landscape"].forEach((orientation) => {
      const custom = this.customLayout?.[orientation];
      if (Array.isArray(custom) && custom.length === 20) {
        result[orientation] = custom.map((point) => ({
          x: Number(point.x.toFixed(2)),
          y: Number(point.y.toFixed(2)),
        }));
        return;
      }
      const ref = refSize(orientation);
      result[orientation] = placeHeart(HEART_POINTS, ref.width, ref.height, {
        fill: ref.fill,
        centerY: 0.5,
      }).percent.map((point) => ({
        x: Number(point.x.toFixed(2)),
        y: Number(point.y.toFixed(2)),
      }));
    });
    return JSON.stringify(result, null, 2);
  }

  /* ------------------------------------------------------------------ */
  /* Disposition                                                         */
  /* ------------------------------------------------------------------ */

  layoutStars() {
    const rect = this.field.getBoundingClientRect();
    if (rect.width < 10 || rect.height < 10) return;
    this.orientation = rect.height > rect.width * 1.05 ? "portrait" : "landscape";

    const custom = this.customLayout?.[this.orientation];
    let percent;
    if (Array.isArray(custom) && custom.length === 20) {
      percent = custom.map((point) => ({
        x: clamp(Number(point.x) || 0, 2, 98),
        y: clamp(Number(point.y) || 0, 2, 98),
      }));
    } else {
      const fill =
        this.orientation === "portrait"
          ? 0.9
          : rect.height < 440
            ? 0.78
            : 0.92;
      percent = placeHeart(HEART_POINTS, rect.width, rect.height, {
        fill,
        centerY: 0.5,
      }).percent;
    }

    this.currentPercent = percent;
    POEMS.forEach((poem, index) => {
      const button = this.nodeButtons.get(poem.id);
      if (!button) return;
      const point = percent[index];
      button.style.setProperty("--x", `${point.x.toFixed(2)}%`);
      button.style.setProperty("--y", `${point.y.toFixed(2)}%`);
    });

    if (this.lastData) {
      this.updateLines(this.lastData.unlockedCount, this.readIds);
    } else {
      this.updateLines(1, this.readIds);
    }
  }

  /* ------------------------------------------------------------------ */
  /* Données                                                             */
  /* ------------------------------------------------------------------ */

  isUnlocked(id) {
    return id <= this.unlockedCount || this.manualUnlocked.has(id) || this.readIds.has(id);
  }

  pauseWave() {
    this.waveField?.stop();
  }

  resumeWave() {
    this.waveField?.start();
  }

  render(data) {
    this.lastData = data;
    if (Number.isFinite(data.firstVisit)) this.firstVisit = data.firstVisit;
    if (Number.isFinite(data.unlockedCount)) this.unlockedCount = data.unlockedCount;
    if (Number.isFinite(data.interval)) this.interval = data.interval;
    if (data.readIds) this.readIds = new Set(data.readIds);
    if (data.manualUnlocked) this.manualUnlocked = new Set(data.manualUnlocked);

    const avail = POEMS.filter((poem) => this.isUnlocked(poem.id)).length;
    const read = [...this.readIds].filter((id) => this.isUnlocked(id)).length;
    const stateSignature = `${avail}|${read}|${[...this.readIds].sort((a, b) => a - b).join(",")}|${[
      ...this.manualUnlocked,
    ].join(",")}`;

    if (stateSignature !== this.signature) {
      this.signature = stateSignature;
      this.updateStats(avail, read);
      this.updateNodes();
      this.updateProgress(avail, read);
      this.updateLines(avail, this.readIds);
      this.updatePhase();
    }

    this.updateClock(data.now ?? Date.now());
    this.updateFinaleButton();
  }

  updateStats(avail, read) {
    this.availableEl.textContent = pad2(Math.min(this.total, avail));
    this.readEl.textContent = pad2(read);
  }

  updateProgress(avail, read) {
    const availablePercent = (Math.min(this.total, avail) / this.total) * 100;
    const readPercent = (read / this.total) * 100;
    this.progressAvailable.style.width = `${availablePercent}%`;
    this.progressRead.style.width = `${readPercent}%`;
    this.progressEl.setAttribute("aria-valuenow", String(read));
    this.progressEl.setAttribute(
      "aria-valuetext",
      `${read} fragment${read > 1 ? "s" : ""} lu${read > 1 ? "s" : ""} sur ${this.total}, ${avail} disponible${avail > 1 ? "s" : ""}`
    );
    this.captionEl.textContent = `${pad2(read)} fragment${read > 1 ? "s" : ""} lu${
      read > 1 ? "s" : ""
    } sur ${this.total}`;
  }

  updatePhase() {
    const phase = this.readIds.size
      ? Math.max(...[...this.readIds].map((id) => POEMS.find((poem) => poem.id === id)?.phase || 1))
      : 1;
    const meta = PHASES_META[phase] || PHASES_META[1];
    this.phaseEl.textContent = `Phase ${PHASE_ROMAN[phase - 1]} · ${meta.label}`;
    if (phase !== this.phase) {
      this.phase = phase;
      this.setPhaseWash(phase, true);
    }
    this.root.dataset.phase = String(phase);
  }

  updateLines(avail, readIds = new Set()) {
    if (!this.currentPercent.length) return;
    const closed = this.currentPercent.concat([this.currentPercent[0]]);
    this.lineBase.setAttribute("d", smoothPath(closed));

    const count = Math.max(1, Math.min(avail, this.total));
    const lit = this.currentPercent.slice(0, count);
    this.lineLit.setAttribute("d", lit.length > 1 ? smoothPath(lit) : "");

    const complete = readIds.size >= this.total;
    const first = this.currentPercent[0];
    const last = this.currentPercent[this.total - 1];
    this.lineClose.setAttribute(
      "d",
      complete ? `M ${last.x.toFixed(2)} ${last.y.toFixed(2)} L ${first.x.toFixed(2)} ${first.y.toFixed(2)}` : ""
    );
    this.lineClose.classList.toggle("is-visible", complete);
    this.root.classList.toggle("is-complete", complete);
  }

  updateNodes() {
    for (const poem of POEMS) {
      const button = this.nodeButtons.get(poem.id);
      if (!button) continue;
      const unlocked = this.isUnlocked(poem.id);
      const read = unlocked && this.readIds.has(poem.id);
      const previous = this.statuses.get(poem.id);

      button.classList.toggle("is-locked", !unlocked);
      button.classList.toggle("is-available", unlocked && !read);
      button.classList.toggle("is-read", read);
      button.dataset.state = read ? "read" : unlocked ? "available" : "locked";

      if (!unlocked) {
        const at = unlockTime(this.firstVisit, poem.id - 1, this.interval);
        button.setAttribute(
          "aria-label",
          `Fragment ${poem.number}, verrouillé. Il s’ouvrira ${formatAbsolute(at)}.`
        );
      } else if (read) {
        button.setAttribute("aria-label", `Fragment ${poem.number}, ${poem.title}. Déjà lu.`);
      } else {
        button.setAttribute("aria-label", `Fragment ${poem.number}. Disponible, non lu.`);
      }

      if (previous === "locked" && unlocked) {
        button.classList.add("just-unlocked");
        window.setTimeout(() => button.classList.remove("just-unlocked"), 2400);
      }
      this.statuses.set(poem.id, unlocked ? (read ? "read" : "available") : "locked");
    }
  }

  updateClock(now) {
    if (!Number.isFinite(this.firstVisit) || !Number.isFinite(now)) return;
    const next = nextUnlock(this.firstVisit, now, this.total, this.interval);
    if (!next) {
      this.countdownEl.textContent = "—";
      this.countdownEl.setAttribute("aria-label", "Tous les fragments sont ouverts");
      this.nextMetaEl.textContent = "Tous les fragments sont ouverts";
      return;
    }
    this.countdownEl.textContent = formatCountdown(next.remaining);
    this.countdownEl.setAttribute(
      "aria-label",
      `Prochain fragment ${countdownLabel(next.remaining)}`
    );
    this.nextMetaEl.textContent = `dans ${countdownLabel(next.remaining).replace(
      "dans ",
      ""
    )} · ${formatShortTime(next.at)}`;
    this.nextMetaEl.title = `Ouverture prévue ${formatAbsolute(next.at)} (${CONFIG.timeZone})`;
  }

  updateFinaleButton() {
    const allRead = POEMS.every((poem) => this.readIds.has(poem.id));
    this.finaleBtn.classList.toggle("is-hidden", !allRead);
  }

  /* ------------------------------------------------------------------ */
  /* Secret                                                              */
  /* ------------------------------------------------------------------ */

  handleOrientation(event) {
    const gamma = Number(event.gamma);
    const beta = Number(event.beta);
    if (!Number.isFinite(gamma)) return;
    this.tilt = gamma;

    if (!this.reducedMotion) {
      const x = clamp(gamma / 32, -1, 1);
      const y = clamp((Number(beta) - 45) / 42, -1, 1);
      if (Math.abs(x) > Math.abs(this.parallaxX) || Math.abs(y) > Math.abs(this.parallaxY)) {
        this.parallaxX = x;
        this.parallaxY = y;
        this.queueParallax();
      }
    }

    if (this.signatureOpen) return;
    const { tilt, tolerance, dwellMs } = CONFIG.home.secret;
    const absolute = Math.abs(gamma);
    const inWindow = absolute >= tilt - tolerance && absolute <= tilt + tolerance;

    if (absolute < tilt - tolerance - 6) this.motionArmed = true;
    if (!inWindow) {
      this.clearDwell();
      return;
    }
    if (!this.motionArmed) return;
    if (performance.now() - this.lastSecretAt < 15000) return;

    if (!this.dwellTimer) {
      this.dwellTimer = window.setTimeout(() => {
        this.dwellTimer = null;
        if (Math.abs(this.tilt) >= tilt - tolerance && Math.abs(this.tilt) <= tilt + tolerance) {
          this.motionArmed = false;
          this.revealSignature(true);
        }
      }, dwellMs);
    }
  }

  clearDwell() {
    if (this.dwellTimer) {
      window.clearTimeout(this.dwellTimer);
      this.dwellTimer = null;
    }
  }

  queueParallax() {
    if (this.parallaxFrame || this.reducedMotion) return;
    this.parallaxFrame = requestAnimationFrame(() => {
      this.parallaxFrame = null;
      this.root.style.setProperty("--par-x", this.parallaxX.toFixed(3));
      this.root.style.setProperty("--par-y", this.parallaxY.toFixed(3));
      this.root.style.setProperty("--par-photo-x", `${(this.parallaxX * -9).toFixed(1)}px`);
      this.root.style.setProperty("--par-photo-y", `${(this.parallaxY * -7).toFixed(1)}px`);
      this.root.style.setProperty("--par-fore-x", `${(this.parallaxX * 14).toFixed(1)}px`);
      this.root.style.setProperty("--par-fore-y", `${(this.parallaxY * 9).toFixed(1)}px`);
    });
  }

  revealSignature(fromTilt = false) {
    if (this.signatureOpen) return;
    if (
      document.documentElement.classList.contains("is-reader-open") ||
      document.documentElement.classList.contains("is-finale-open")
    ) {
      return;
    }
    this.signatureOpen = true;
    this.lastSecretAt = performance.now();
    this.clearDwell();
    this.field.classList.add("is-signature");
    this.signatureEl.setAttribute("aria-hidden", "false");
    this.secretBtn.setAttribute("aria-pressed", "true");
    this.onSecret(true, { fromTilt });
    window.clearTimeout(this.signatureTimer);
    this.signatureTimer = window.setTimeout(
      () => this.hideSignature(),
      CONFIG.home.secret.holdMs || 9000
    );
  }

  hideSignature() {
    if (!this.signatureOpen) return;
    this.signatureOpen = false;
    this.field.classList.remove("is-signature");
    this.signatureEl.setAttribute("aria-hidden", "true");
    this.secretBtn.setAttribute("aria-pressed", "false");
    window.clearTimeout(this.signatureTimer);
    this.signatureTimer = null;
    this.onSecret(false, {});
  }

  toggleSignature() {
    if (this.signatureOpen) this.hideSignature();
    else this.revealSignature(false);
  }

  /* ------------------------------------------------------------------ */
  /* Cycle de vie                                                        */
  /* ------------------------------------------------------------------ */

  focusFirst() {
    this.nodeButtons.get(1)?.focus({ preventScroll: true });
  }

  destroy() {
    this.resizeObserver?.disconnect();
    this.clearDwell();
    window.clearTimeout(this.signatureTimer);
    if (this.parallaxFrame) cancelAnimationFrame(this.parallaxFrame);
    document.removeEventListener("keydown", this.boundKeydown);
    document.removeEventListener("pointermove", this.boundDragMove);
    document.removeEventListener("pointerup", this.boundDragEnd);
    document.removeEventListener("pointercancel", this.boundDragEnd);
    this.stage.removeEventListener("pointermove", this.boundPointerMove);
    this.stage.removeEventListener("pointerleave", this.boundPointerLeave);
    window.removeEventListener("deviceorientation", this.boundOrientation);
    this.root.innerHTML = "";
  }
}
