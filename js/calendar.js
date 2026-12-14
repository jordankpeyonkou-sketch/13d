/**
 * Calendrier-constellation.
 * 20 étoiles-fleurs, trois états (verrouillé / disponible / lu), lignes qui se
 * dessinent au fil des déblocages, compteurs et compte à rebours.
 */

import { POEMS, PHASES_META } from "../data/poems.js";
import { CONFIG } from "./config.js";
import {
  unlockTime,
  nextUnlock,
  formatCountdown,
  countdownLabel,
  formatAbsolute,
  formatShortTime,
  intervalMs,
} from "./timer.js";
import { smoothPath, escapeHTML, pad2 } from "./utils.js";

const FLOWER = `
  <svg class="node-icon" viewBox="0 0 40 40" aria-hidden="true" focusable="false">
    <path d="M20 2c2.8 8.4 7 12.6 16 16-9 3.4-13.2 7.6-16 16-2.8-8.4-7-12.6-16-16C13 14.6 17.2 10.4 20 2Z" />
    <circle cx="20" cy="20" r="2.6" class="node-core" />
  </svg>`;

const STAR = `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 2.5l1.5 6.4 6.4 1.5-6.4 1.5L12 21.5l-1.5-9.6L4.1 10.4l6.4-1.5L12 2.5Z"/></svg>`;

function buildStaticStars(count = 44) {
  const frag = document.createDocumentFragment();
  for (let i = 0; i < count; i++) {
    const star = document.createElement("span");
    const size = 1 + Math.random() * 2;
    star.className = "static-star";
    star.style.left = `${Math.random() * 100}%`;
    star.style.top = `${Math.random() * 100}%`;
    star.style.width = `${size}px`;
    star.style.height = `${size}px`;
    star.style.opacity = String(0.12 + Math.random() * 0.4);
    star.style.animationDelay = `${-Math.random() * 8}s`;
    star.style.animationDuration = `${4 + Math.random() * 6}s`;
    frag.appendChild(star);
  }
  return frag;
}

export class CalendarView {
  constructor(root, options = {}) {
    this.root = root;
    this.options = options;
    this.onOpen = options.onOpen || (() => {});
    this.onLocked = options.onLocked || (() => {});
    this.onReplayIntro = options.onReplayIntro || (() => {});
    this.onFinale = options.onFinale || (() => {});

    this.firstVisit = null;
    this.unlockedCount = 1;
    this.readIds = new Set();
    this.manualUnlocked = new Set();
    this.total = CONFIG.totalFragments;
    this.interval = intervalMs();
    this.statuses = new Map();
    this.signature = "";
    this.countdownTimer = null;
    this.nextInfo = null;

    this.build();
  }

  build() {
    this.root.innerHTML = `
      <div class="calendar-inner">
        <header class="calendar-header">
          <div class="calendar-topline">
            <div class="wordmark" aria-label="${escapeHTML(CONFIG.title)}">
              <span class="wordmark-dot" aria-hidden="true"></span>
              <span>20 fragments</span><em>de toi</em>
            </div>
            <div class="topline-date" aria-label="Anniversaire le 13 décembre">
              <span>13</span><span class="topline-slash">/</span><span>12</span>
            </div>
          </div>

          <p class="eyebrow">Une traversée en vingt poèmes · toutes les trente secondes</p>
          <h1 class="calendar-title">La constellation<br><span>des fragments</span></h1>
          <p class="calendar-lede">
            Chaque étoile s’ouvre à son heure. Les fragments déjà offerts restent,
            eux, toujours à portée de main.
          </p>
        </header>

        <div class="dashboard" aria-live="polite">
          <div class="dash-cell">
            <span class="dash-value" data-available>${pad2(1)}</span>
            <span class="dash-label">disponibles</span>
          </div>
          <div class="dash-cell">
            <span class="dash-value" data-read>00</span>
            <span class="dash-label">fragments lus</span>
          </div>
          <div class="dash-cell dash-next">
            <span class="dash-label">Prochain fragment</span>
            <span class="countdown" data-countdown aria-label="Prochain déblocage">--:--</span>
            <span class="next-meta" data-next-meta>calcul en cours…</span>
          </div>
        </div>

        <div class="progress" role="progressbar" aria-label="Progression de la lecture" aria-valuemin="0" aria-valuemax="${this.total}" aria-valuenow="0">
          <div class="progress-track">
            <div class="progress-available" data-progress-available></div>
            <div class="progress-read" data-progress-read></div>
          </div>
          <div class="progress-caption">
            <span data-progress-caption>Fragments révélés au fil du temps</span>
            <span data-phase-label>Phase I · Découverte</span>
          </div>
        </div>

        <div class="constellation" data-constellation>
          <div class="constellation-aura" aria-hidden="true"></div>
          <div class="constellation-orbit orbit-a" aria-hidden="true"></div>
          <div class="constellation-orbit orbit-b" aria-hidden="true"></div>
          <div class="starfield-static" data-stars aria-hidden="true"></div>
          <svg class="constellation-lines" viewBox="0 0 1000 1200" preserveAspectRatio="none" aria-hidden="true" focusable="false">
            <path class="line-base" data-line-base></path>
            <path class="line-lit" data-line-lit></path>
          </svg>
          <div class="nodes" data-nodes></div>
          <p class="constellation-hint">Touchez une étoile pour ouvrir son fragment.</p>
        </div>

        <footer class="calendar-footer">
          <div class="legend" aria-label="Légende des états">
            <span class="legend-item"><span class="legend-star is-locked">${STAR}</span>à venir</span>
            <span class="legend-item"><span class="legend-star is-available">${STAR}</span>disponible</span>
            <span class="legend-item"><span class="legend-star is-read">${STAR}</span>lu</span>
          </div>
          <div class="footer-actions">
            <button class="ghost-button" type="button" data-replay-intro>Revoir l’introduction</button>
            <button class="gold-button is-hidden" type="button" data-finale>
              <span>Ouvrir la célébration</span>
              <span class="button-star" aria-hidden="true">✦</span>
            </button>
          </div>
          <p class="signature">${escapeHTML(CONFIG.subtitle)}</p>
        </footer>
      </div>
    `;

    this.nodesEl = this.root.querySelector("[data-nodes]");
    this.starsEl = this.root.querySelector("[data-stars]");
    this.lineBase = this.root.querySelector("[data-line-base]");
    this.lineLit = this.root.querySelector("[data-line-lit]");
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

    this.starsEl.appendChild(buildStaticStars());

    const frag = document.createDocumentFragment();
    POEMS.forEach((poem) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "node is-locked";
      btn.dataset.id = String(poem.id);
      btn.style.setProperty("--x", `${poem.calendar.x}%`);
      btn.style.setProperty("--y", `${poem.calendar.y}%`);
      btn.innerHTML = `
        <span class="node-halo" aria-hidden="true"></span>
        ${FLOWER}
        <span class="node-number">${poem.number}</span>
      `;
      frag.appendChild(btn);
    });
    this.nodesEl.appendChild(frag);

    this.nodeButtons = new Map(
      [...this.nodesEl.querySelectorAll(".node")].map((btn) => [Number(btn.dataset.id), btn])
    );

    this.nodesEl.addEventListener("click", (event) => this.handleClick(event));

    this.root.querySelector("[data-replay-intro]").addEventListener("click", () => {
      this.onReplayIntro();
    });
    this.finaleBtn.addEventListener("click", () => this.onFinale());
  }

  handleClick(event) {
    const button = event.target.closest(".node");
    if (!button) return;
    const id = Number(button.dataset.id);
    const poem = POEMS.find((p) => p.id === id);
    if (!poem) return;
    if (this.isUnlocked(id)) {
      this.onOpen(poem, button);
    } else {
      button.classList.remove("is-shaking");
      void button.offsetWidth;
      button.classList.add("is-shaking");
      window.setTimeout(() => button.classList.remove("is-shaking"), 520);
      this.onLocked(poem, unlockTime(this.firstVisit, id - 1, this.interval));
    }
  }

  isUnlocked(id) {
    return id <= this.unlockedCount || this.manualUnlocked.has(id) || this.readIds.has(id);
  }

  render(data) {
    if (Number.isFinite(data.firstVisit)) this.firstVisit = data.firstVisit;
    if (Number.isFinite(data.unlockedCount)) this.unlockedCount = data.unlockedCount;
    if (Number.isFinite(data.interval)) this.interval = data.interval;
    if (data.readIds) this.readIds = new Set(data.readIds);
    if (data.manualUnlocked) this.manualUnlocked = new Set(data.manualUnlocked);
    if (Number.isFinite(data.now)) this.now = data.now;

    const avail = POEMS.filter((poem) => this.isUnlocked(poem.id)).length;
    const read = [...this.readIds].filter((id) => this.isUnlocked(id)).length;
    const signature = `${avail}|${read}|${[...this.manualUnlocked].join(",")}`;

    if (signature !== this.signature) {
      this.signature = signature;
      this.updateStats(avail, read);
      this.updateLines(avail);
      this.updateNodes();
      this.updateProgress(avail, read);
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
    this.progressEl.setAttribute("aria-valuetext", `${read} fragments lus sur ${this.total}, ${avail} disponibles`);
    this.captionEl.textContent = `${pad2(read)} fragment${read > 1 ? "s" : ""} lu${read > 1 ? "s" : ""} sur ${this.total}`;

    const currentPhase = this.readIds.size
      ? Math.max(...[...this.readIds].map((id) => POEMS.find((p) => p.id === id)?.phase || 1))
      : 1;
    const phase = PHASES_META[currentPhase] || PHASES_META[1];
    this.phaseEl.textContent = `Phase ${["I", "II", "III", "IV", "V", "VI"][currentPhase - 1]} · ${phase.label}`;
  }

  updateLines(avail) {
    const points = POEMS.map((poem) => ({
      x: poem.calendar.x * 10,
      y: poem.calendar.y * 12,
    }));
    this.lineBase.setAttribute("d", smoothPath(points));

    const count = Math.max(1, Math.min(avail, this.total));
    const lit = points.slice(0, count);
    this.lineLit.setAttribute("d", lit.length > 1 ? smoothPath(lit) : "");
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
      button.classList.toggle("is-new", unlocked && !read);
      button.setAttribute("aria-pressed", read ? "true" : "false");

      if (!unlocked) {
        const at = unlockTime(this.firstVisit, poem.id - 1, this.interval);
        button.setAttribute("aria-label", `Fragment ${poem.number}, verrouillé. Il s’ouvrira ${formatAbsolute(at)}.`);
        button.title = `S’ouvrira ${formatAbsolute(at)}`;
        button.disabled = false;
      } else if (read) {
        button.setAttribute("aria-label", `Fragment ${poem.number}, ${poem.title}. Déjà lu.`);
        button.title = `${poem.title} · lu`;
      } else {
        button.setAttribute("aria-label", `Fragment ${poem.number}, ${poem.title}. Disponible, non lu.`);
        button.title = `${poem.title} · disponible`;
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
    this.nextInfo = next;

    if (!next) {
      this.countdownEl.textContent = "—";
      this.countdownEl.setAttribute("aria-label", "Tous les fragments sont ouverts");
      this.nextMetaEl.textContent = "Tous les fragments sont ouverts";
      return;
    }

    this.countdownEl.textContent = formatCountdown(next.remaining);
    this.countdownEl.setAttribute("aria-label", `Prochain fragment ${countdownLabel(next.remaining)}`);
    this.nextMetaEl.textContent = `dans ${countdownLabel(next.remaining).replace("dans ", "")} · ${formatShortTime(next.at)}`;
    this.nextMetaEl.title = `Ouverture prévue ${formatAbsolute(next.at)} (${CONFIG.timeZone})`;
  }

  updateFinaleButton() {
    const allRead = POEMS.every((poem) => this.readIds.has(poem.id));
    this.finaleBtn.classList.toggle("is-hidden", !allRead);
  }

  pulse(button) {
    if (!button) return;
    button.classList.remove("is-pulsing");
    void button.offsetWidth;
    button.classList.add("is-pulsing");
    window.setTimeout(() => button.classList.remove("is-pulsing"), 900);
  }

  focusNode(id) {
    this.nodeButtons.get(id)?.focus({ preventScroll: false });
  }

  destroy() {
    if (this.countdownTimer) window.clearInterval(this.countdownTimer);
    this.root.innerHTML = "";
  }
}
