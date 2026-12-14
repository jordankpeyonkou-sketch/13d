/**
 * Expérience finale : célébration, mosaïque des vingt univers et galerie de
 * souvenirs fournie par le propriétaire. Aucune photographie n'est inventée.
 *
 * La célébration possède son propre univers immersif : images superposées en
 * parallaxe, particules d'or, cœur-constellation des vingt fragments et
 * révélations au défilement.
 */

import { POEMS, PHASES_META } from "../data/poems.js";
import { CONFIG } from "./config.js";
import { motifFor } from "./motifs.js";
import { HEART_POINTS } from "./sky-layout.js";
import { mountAtmosphere } from "./atmosphere.js";
import { universeFor, universeImage } from "./universes.js";
import { CelebrationFX } from "./animation-engine.js";
import { escapeHTML, smoothPath, prefersReducedMotion } from "./utils.js";

const star = `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 2.6l1.6 6.8 6.8 1.6-6.8 1.6L12 21.4l-1.6-8.8L3.6 11l6.8-1.6L12 2.6Z"/></svg>`;

const FINALE_PALETTE = {
  bg: "#080510",
  ink: "#fff7e5",
  accent: "#e8c877",
  accent2: "#d98ca6",
  glow: "#ffe9a8",
  surface: "rgba(24, 18, 34, 0.6)",
};

const FINALE_UNIVERSE = {
  label: "Apothéose",
  images: ["u19", "u06", "u25"],
  particles: "gold",
  emblem: "star",
  motion: "rise",
  tint: "#f18b08",
  palette: ["#5df2c3", "#ff9ad0", "#ffd58a", "#0a1023"],
  field: "aurora",
  junction: "radialBloom",
};

function heartConstellation() {
  const points = HEART_POINTS.map((point, index) => ({
    x: 8 + point.x * 84,
    y: 6 + point.y * 84,
    index,
  }));
  const path = smoothPath(points);
  return `
    <svg class="finale-constellation" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">
      <path class="finale-heart-line" d="${path}" pathLength="1"></path>
      ${points
        .map(
          (point) =>
            `<circle class="finale-heart-star" cx="${point.x.toFixed(2)}" cy="${point.y.toFixed(2)}" r="0.85" style="--i:${point.index}"></circle>`
        )
        .join("")}
    </svg>`;
}

export class FinaleView {
  constructor(root, options = {}) {
    this.root = root;
    this.audio = options.audio;
    this.onClose = options.onClose || (() => {});
    this.onOpenPoem = options.onOpenPoem || (() => {});
    this.simple = Boolean(options.simple);
    this.fx = null;
    this.atmosphere = null;
    this.revealObserver = null;
    this.open = false;
    this.focusBefore = null;
    this.scrollFrame = null;
    this.boundKeydown = (event) => {
      if (event.key === "Escape" && this.open) this.close();
    };
    this.boundScroll = () => this.handleScroll();
    this.build();
  }

  build() {
    const name = CONFIG.recipientName ? `, ${escapeHTML(CONFIG.recipientName)}` : "";
    const memoryItems = (CONFIG.memories || []).filter((memory) => memory && memory.src);

    const memories = memoryItems.length
      ? `<div class="memory-grid">
          ${memoryItems
            .map(
              (memory, index) => `
              <figure class="memory" style="--i:${index}">
                <div class="memory-frame">
                  <img src="${escapeHTML(memory.src)}" alt="${escapeHTML(memory.alt || memory.caption || "Souvenir")}" loading="lazy" decoding="async">
                </div>
                ${memory.caption ? `<figcaption>${escapeHTML(memory.caption)}</figcaption>` : ""}
                ${memory.date ? `<span class="memory-date">${escapeHTML(memory.date)}</span>` : ""}
              </figure>`
            )
            .join("")}
        </div>`
      : `<div class="memory-empty">
          <span class="memory-empty-star" aria-hidden="true">${star}</span>
          <p>La galerie des souvenirs s’écrira ici,<br>avec les images et les mots que tu voudras bien confier.</p>
          <span class="memory-empty-note">Emplacement réservé — aucun souvenir n’est inventé.</span>
        </div>`;

    const letter = CONFIG.finale.letter;
    const letterParagraphs = letter?.body
      ? String(letter.body)
          .split(/\n\s*\n/)
          .map((paragraph, index) => {
            const text = paragraph.trim();
            if (index === 0) {
              const [firstLine, ...rest] = text.split("\n");
              const tail = rest.length ? `<br>${rest.map((line) => escapeHTML(line)).join("<br>")}` : "";
              return `<p><span class="letter-salutation">${escapeHTML(firstLine)}</span>${tail}</p>`;
            }
            return `<p>${escapeHTML(text).replace(/\n/g, "<br>")}</p>`;
          })
          .join("")
      : "";
    const letterSection = letterParagraphs
      ? `
        <section class="finale-letter" aria-labelledby="letter-title" data-reveal>
          <div class="finale-section-head">
            <p class="eyebrow">Une lettre, scellée</p>
            <h2 id="letter-title">${escapeHTML(letter.title || "Lettre")}</h2>
          </div>

          <div class="letter-stage" data-letter>
            <button class="letter-envelope" type="button" data-letter-toggle aria-expanded="false" aria-controls="letter-content">
              <span class="envelope-shell" aria-hidden="true">
                <span class="envelope-back"></span>
                <span class="envelope-note"></span>
                <span class="envelope-front"></span>
                <span class="envelope-flap"></span>
                <span class="envelope-seal">✦</span>
              </span>
              <span class="envelope-caption">
                <span class="envelope-script">Pour Lucienne</span>
                <span class="envelope-hint" data-letter-hint>Ouvrir la lettre</span>
              </span>
            </button>

            <article class="letter-paper" id="letter-content" data-letter-paper hidden tabindex="-1" aria-label="${escapeHTML(letter.title || "Lettre")}">
              <span class="letter-grain" aria-hidden="true"></span>
              <p class="letter-kicker">Pour tes vingt ans</p>
              <div class="letter-rule" aria-hidden="true"><span></span></div>
              <div class="letter-body">${letterParagraphs}</div>
              <button class="text-button letter-close" type="button" data-letter-close>Refermer l’enveloppe</button>
            </article>

            <img class="letter-gift" src="assets/decor/cadeau.webp" alt="" aria-hidden="true" decoding="async">
          </div>
        </section>`
      : "";

    this.root.innerHTML = `
      <div class="finale-shell" role="dialog" aria-modal="true" aria-label="Célébration finale">
        <canvas class="finale-fx" data-fx aria-hidden="true"></canvas>
        <div class="finale-veil" aria-hidden="true"></div>
        <div class="finale-petals" aria-hidden="true">
          ${Array.from({ length: 12 }, (_, index) => `<span style="--i:${index}"></span>`).join("")}
        </div>
        <button class="finale-close bar-button" type="button" data-finale-close aria-label="Revenir à la constellation">
          <span class="bar-arrow" aria-hidden="true">←</span>
          <span class="bar-button-label">La constellation</span>
        </button>

        <div class="finale-scroll" data-finale-scroll>
          <header class="finale-hero">
            <div class="finale-assets" aria-hidden="true">
              <span class="finale-asset is-mandala"></span>
              <span class="finale-asset is-ornament"></span>
              <span class="finale-asset is-corner-left"></span>
              <span class="finale-asset is-corner-right"></span>
            </div>
            <div class="finale-orbits" aria-hidden="true"><span></span><span></span><span></span></div>
            <div class="finale-pair" aria-hidden="true"><span class="is-her"></span><span class="is-him"></span><span class="is-one"></span></div>
            ${heartConstellation()}
            <p class="finale-kicker">${escapeHTML(CONFIG.finale.kicker)}</p>
            <h1 class="finale-title">${escapeHTML(CONFIG.finale.title)}<span>${name}</span></h1>
            <div class="finale-ornament" aria-hidden="true">
              <span></span>${star}<span></span>
            </div>
            <p class="finale-message">${escapeHTML(CONFIG.finale.message)}</p>
            <section class="finale-wish" data-wish aria-label="Le vœu">
              <div class="wish-flames" aria-hidden="true">
                ${Array.from({ length: 20 }, (_, index) => {
                  const x = 4 + (index / 19) * 92;
                  const y = 52 - Math.sin((Math.PI * index) / 19) * 44;
                  return `<span class="wish-flame" style="--i:${index};--x:${x.toFixed(2)}%;--y:${y.toFixed(1)}px"></span>`;
                }).join("")}
              </div>
              <p class="wish-title">Fais un vœu.</p>
              <button class="wish-blow" type="button" data-wish-blow>
                <span data-wish-label>Maintiens pour souffler</span>
              </button>
              <p class="wish-status" data-wish-status role="status" aria-live="polite"></p>
            </section>
            <p class="finale-date">20 fragments · 20 univers · 1 seul jour</p>
            <p class="finale-scroll-cue" aria-hidden="true"><span>Défiler</span><span class="cue-arrow">↓</span></p>
          </header>

          <section class="finale-lanterns" aria-labelledby="lanterns-title" data-reveal>
            <div class="finale-section-head">
              <p class="eyebrow">Vingt mots dans la nuit</p>
              <h2 id="lanterns-title">Les lanternes</h2>
              <p class="finale-section-note">Chaque lanterne porte le titre d’un fragment. Touche-la pour le rouvrir.</p>
            </div>
            <div class="lantern-sky" data-lanterns>
              ${POEMS.map((poem, index) => {
                const x = 7 + ((index * 37) % 86);
                const lift = 12 + ((index * 53) % 58);
                return `
                <button class="lantern" type="button" data-poem="${poem.id}" style="--i:${index};--x:${x.toFixed(2)}%;--lift:${lift}%;--delay:${(index * 0.24).toFixed(2)}s;--lantern:${poem.palette.accent}" aria-label="Rouvrir le fragment ${poem.number}, ${escapeHTML(poem.title)}">
                  <span class="lantern-body" aria-hidden="true"><span class="lantern-flame"></span></span>
                  <span class="lantern-word">${escapeHTML(poem.title)}</span>
                </button>`;
              }).join("")}
            </div>
          </section>

          <section class="finale-fire" aria-labelledby="fire-title" data-reveal>
            <div class="finale-section-head">
              <p class="eyebrow">Vingt feux pour un seul jour</p>
              <h2 id="fire-title">Le ciel s’allume</h2>
            </div>
            <div class="fire-stage" data-fireworks aria-hidden="true"></div>
            <div class="fire-actions">
              <button class="gold-button" type="button" data-fireworks-start>
                <span data-fireworks-label>Lancer les vingt feux</span>
                <span class="button-star" aria-hidden="true">✦</span>
              </button>
              <p class="fire-status" data-fireworks-status role="status" aria-live="polite"></p>
            </div>
          </section>

          <section class="finale-lake" aria-labelledby="lake-title" data-reveal>
            <div class="finale-section-head">
              <p class="eyebrow">Le lac miroir</p>
              <h2 id="lake-title">Ce qui se reflète</h2>
            </div>
            <div class="lake" aria-hidden="true">
              <div class="lake-shore">${heartConstellation()}</div>
              <div class="lake-water">
                <span class="lake-line" style="--i:0"></span>
                <span class="lake-line" style="--i:1"></span>
                <span class="lake-line" style="--i:2"></span>
                <span class="lake-line" style="--i:3"></span>
              </div>
            </div>
            <p class="lake-note">Le cœur des vingt fragments, à la surface de l’eau.</p>
          </section>

          <section class="finale-universes" aria-labelledby="universes-title" data-reveal>
            <div class="finale-section-head">
              <p class="eyebrow">La composition des vingt univers</p>
              <h2 id="universes-title">Une seule constellation</h2>
            </div>
            <div class="mosaic">
              ${POEMS.map((poem, index) => {
                const universe = universeFor(poem);
                return `
                <button class="mosaic-tile" type="button" data-poem="${poem.id}" style="--i:${index};--tile-bg:${poem.palette.bg};--tile-ink:${poem.palette.ink};--tile-accent:${poem.palette.accent};--tile-accent2:${poem.palette.accent2};--tile-image:url('${new URL(universeImage(universe.images[0]), document.baseURI).href}')" aria-label="Rouvrir le fragment ${poem.number}, ${escapeHTML(poem.title)}">
                  <span class="tile-motif" aria-hidden="true">${motifFor(poem.illustration)}</span>
                  <span class="tile-number">${poem.number}</span>
                  <span class="tile-title">${escapeHTML(poem.title)}</span>
                  <span class="tile-phase">${PHASES_META[poem.phase]?.label || ""}</span>
                </button>`;
              }).join("")}
            </div>
          </section>

          ${letterSection}

          <section class="finale-memories" aria-labelledby="memories-title" data-reveal>
            <div class="finale-section-head">
              <p class="eyebrow">Ce qui reste</p>
              <h2 id="memories-title">La galerie des souvenirs</h2>
            </div>
            ${memories}
          </section>

          <section class="finale-rest" aria-labelledby="rest-title" data-reveal>
            <p class="eyebrow">Le repos</p>
            <h2 id="rest-title" class="rest-title">Reste encore un peu.</h2>
            <div class="rest-pills">
              <button class="rest-pill" type="button" data-rest-sky>Le ciel</button>
              <button class="rest-pill" type="button" data-rest-letter>La lettre</button>
              <button class="rest-pill" type="button" data-rest-mosaic>Les vingt fragments</button>
            </div>
          </section>

          <footer class="finale-footer" data-reveal>
            <p class="finale-signature">Pour toi, le 13 décembre.</p>
            <button class="gold-button" type="button" data-finale-return>
              <span>Revenir à la constellation</span>
              <span class="button-star" aria-hidden="true">✦</span>
            </button>
            <p class="finale-note">20 fragments de toi · expérience privée</p>
          </footer>
        </div>
      </div>
    `;

    this.shell = this.root.querySelector(".finale-shell");
    this.scroll = this.root.querySelector("[data-finale-scroll]");
    this.fx = new CelebrationFX(this.root.querySelector("[data-fx]"));

    this.root.querySelector("[data-finale-close]").addEventListener("click", () => this.close());
    this.root.querySelector("[data-finale-return]").addEventListener("click", () => this.close());
    this.root.querySelectorAll("[data-poem]").forEach((tile) => {
      tile.addEventListener("click", () => {
        const poem = POEMS.find((p) => p.id === Number(tile.dataset.poem));
        if (poem) this.onOpenPoem(poem);
      });
    });

    this.fireStage = this.root.querySelector("[data-fireworks]");
    this.fireButton = this.root.querySelector("[data-fireworks-start]");
    this.fireLabel = this.root.querySelector("[data-fireworks-label]");
    this.fireStatus = this.root.querySelector("[data-fireworks-status]");
    this.fireButton?.addEventListener("click", () => this.launchFireworks());

    this.root.querySelector("[data-rest-sky]")?.addEventListener("click", () => this.close());
    this.root.querySelector("[data-rest-letter]")?.addEventListener("click", () => this.toggleLetter(true));
    this.root.querySelector("[data-rest-mosaic]")?.addEventListener("click", () => {
      const target = this.root.querySelector(".finale-universes");
      target?.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "start" });
      window.setTimeout(() => target?.querySelector(".mosaic-tile")?.focus({ preventScroll: true }), 420);
    });

    this.root.querySelectorAll(".memory img").forEach((img) => {
      img.addEventListener("error", () => img.closest(".memory")?.classList.add("image-missing"));
    });

    this.letterStage = this.root.querySelector("[data-letter]");
    this.letterToggle = this.root.querySelector("[data-letter-toggle]");
    this.letterPaper = this.root.querySelector("[data-letter-paper]");
    this.letterHint = this.root.querySelector("[data-letter-hint]");
    this.letterToggle?.addEventListener("click", () => this.toggleLetter());
    this.root.querySelector("[data-letter-close]")?.addEventListener("click", () => this.toggleLetter(false));

    this.wish = this.root.querySelector("[data-wish]");
    this.wishButton = this.root.querySelector("[data-wish-blow]");
    this.wishLabel = this.root.querySelector("[data-wish-label]");
    this.wishStatus = this.root.querySelector("[data-wish-status]");
    this.holdFrame = null;
    this.holdStart = 0;
    this.bindWish();
  }

  bindWish() {
    const button = this.wishButton;
    if (!button || !this.wish) return;

    const tick = () => {
      const progress = Math.min(1, (performance.now() - this.holdStart) / 1500);
      button.style.setProperty("--hold", progress.toFixed(3));
      if (progress < 1) {
        this.holdFrame = requestAnimationFrame(tick);
      } else {
        this.holdFrame = null;
        this.blowWish();
      }
    };

    const start = (event) => {
      if (this.wish.classList.contains("is-blown")) return;
      if (this.holdFrame !== null) cancelAnimationFrame(this.holdFrame);
      this.holdStart = performance.now();
      this.wish.classList.add("is-holding");
      button.setPointerCapture?.(event.pointerId);
      this.holdFrame = requestAnimationFrame(tick);
    };

    const stop = () => {
      if (this.holdFrame !== null) {
        cancelAnimationFrame(this.holdFrame);
        this.holdFrame = null;
      }
      if (!this.wish.classList.contains("is-blown")) {
        this.wish.classList.remove("is-holding");
        button.style.setProperty("--hold", "0");
      }
    };

    button.addEventListener("pointerdown", start);
    button.addEventListener("pointerup", stop);
    button.addEventListener("pointercancel", stop);
    button.addEventListener("pointerleave", stop);
    button.addEventListener("click", (event) => {
      // Au clavier (détail 0 pour les activations synthétiques), un appui suffit.
      if (event.detail === 0) this.blowWish();
    });
  }

  blowWish() {
    if (!this.wish || this.wish.classList.contains("is-blown")) return;
    this.wish.classList.remove("is-holding");
    this.wish.classList.add("is-blown");
    this.wishButton?.setAttribute("aria-disabled", "true");
    if (this.wishLabel) this.wishLabel.textContent = "Vœu soufflé";
    if (this.wishStatus) this.wishStatus.textContent = "Ton vœu s’est envolé avec les flammes.";
    window.setTimeout(() => this.wish?.classList.add("is-done"), 2400);
  }

  resetWish() {
    if (!this.wish) return;
    this.wish.classList.remove("is-blown", "is-done", "is-holding");
    this.wishButton?.removeAttribute("aria-disabled");
    this.wishButton?.style.setProperty("--hold", "0");
    if (this.wishLabel) this.wishLabel.textContent = "Maintiens pour souffler";
    if (this.wishStatus) this.wishStatus.textContent = "";
  }

  launchFireworks() {
    if (!this.fireStage) return;
    const reduced = prefersReducedMotion() || this.simple;
    this.fireStage.textContent = "";
    const fragment = document.createDocumentFragment();

    POEMS.forEach((poem, burstIndex) => {
      const burst = document.createElement("span");
      burst.className = "fire-burst";
      const x = 7 + ((burstIndex * 31) % 86);
      const y = 14 + ((burstIndex * 47) % 58);
      burst.style.setProperty("--x", `${x.toFixed(2)}%`);
      burst.style.setProperty("--y", `${y.toFixed(2)}%`);
      burst.style.setProperty("--t", `${(burstIndex * 0.16).toFixed(2)}s`);
      burst.style.setProperty("--c1", poem.palette.accent);
      burst.style.setProperty("--c2", poem.palette.accent2);
      if (reduced) burst.classList.add("is-still");

      const sparkCount = reduced ? 6 : 16;
      for (let i = 0; i < sparkCount; i += 1) {
        const angle = (Math.PI * 2 * i) / sparkCount + (burstIndex % 5) * 0.21;
        const distance = 34 + ((i * 13 + burstIndex * 7) % 52);
        const spark = document.createElement("span");
        spark.className = "fire-spark";
        spark.style.setProperty("--dx", `${(Math.cos(angle) * distance).toFixed(1)}px`);
        spark.style.setProperty("--dy", `${(Math.sin(angle) * distance).toFixed(1)}px`);
        spark.style.setProperty("--d", `${(0.8 + ((i + burstIndex) % 5) * 0.16).toFixed(2)}s`);
        burst.appendChild(spark);
      }
      fragment.appendChild(burst);
    });

    this.fireStage.appendChild(fragment);
    this.fireStage.classList.add("is-live");
    if (this.fireLabel) this.fireLabel.textContent = "Relancer les vingt feux";
    if (this.fireStatus) {
      this.fireStatus.textContent = reduced
        ? "Vingt constellations fixes, une par fragment."
        : "Vingt feux ont traversé le ciel, un pour chaque fragment.";
    }
  }

  toggleLetter(force) {
    if (!this.letterStage || !this.letterToggle || !this.letterPaper) return;
    const open =
      typeof force === "boolean" ? force : !this.letterStage.classList.contains("is-open");
    this.letterStage.classList.toggle("is-open", open);
    this.letterToggle.setAttribute("aria-expanded", String(open));
    this.letterPaper.hidden = !open;
    if (this.letterHint) this.letterHint.textContent = open ? "Lettre ouverte" : "Ouvrir la lettre";
    if (open) {
      window.setTimeout(() => {
        this.letterPaper.focus({ preventScroll: true });
        this.letterPaper.scrollIntoView({
          behavior: prefersReducedMotion() ? "auto" : "smooth",
          block: "start",
        });
      }, 420);
    } else {
      this.letterToggle.focus({ preventScroll: true });
    }
  }

  handleScroll() {
    if (this.scrollFrame) return;
    this.scrollFrame = requestAnimationFrame(() => {
      this.scrollFrame = null;
      const shift = Math.min(this.scroll.scrollTop, window.innerHeight * 1.4);
      this.shell.style.setProperty("--finale-shift", shift.toFixed(0));
    });
  }

  setupReveal() {
    const nodes = [...this.root.querySelectorAll("[data-reveal]")];
    if (!nodes.length) return;
    if (prefersReducedMotion() || this.simple || !("IntersectionObserver" in window)) {
      nodes.forEach((node) => node.classList.add("is-in"));
      return;
    }
    this.root.classList.add("has-reveal");
    this.revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-in");
          this.revealObserver.unobserve(entry.target);
        });
      },
      { root: this.scroll, threshold: 0.12 }
    );
    nodes.forEach((node) => this.revealObserver.observe(node));
  }

  show() {
    if (this.open) return;
    this.open = true;
    this.simple = document.documentElement.dataset.simple === "true";
    this.focusBefore = document.activeElement;
    this.root.hidden = false;
    this.scroll.scrollTop = 0;
    if (!this.simple) {
      this.atmosphere = mountAtmosphere(
        this.shell,
        { palette: FINALE_PALETTE },
        FINALE_UNIVERSE
      );
    }
    this.scroll.addEventListener("scroll", this.boundScroll, { passive: true });
    requestAnimationFrame(() => {
      this.root.classList.add("is-visible");
      this.shell.classList.add("is-open");
      this.fx.resize();
      if (!this.simple) this.fx.start();
      this.setupReveal();
    });
    document.documentElement.classList.add("is-finale-open");
    document.addEventListener("keydown", this.boundKeydown);
    this.audio?.playAmbience("apotheosis");
    window.setTimeout(() => this.root.querySelector("[data-finale-close]")?.focus({ preventScroll: true }), 150);
  }

  close() {
    if (!this.open) return;
    this.open = false;
    this.fx.stop();
    this.scroll.removeEventListener("scroll", this.boundScroll);
    if (this.scrollFrame) {
      cancelAnimationFrame(this.scrollFrame);
      this.scrollFrame = null;
    }
    this.revealObserver?.disconnect();
    this.revealObserver = null;
    if (this.letterStage) {
      this.letterStage.classList.remove("is-open");
      this.letterToggle?.setAttribute("aria-expanded", "false");
      if (this.letterPaper) this.letterPaper.hidden = true;
      if (this.letterHint) this.letterHint.textContent = "Ouvrir la lettre";
    }
    if (this.holdFrame !== null) {
      cancelAnimationFrame(this.holdFrame);
      this.holdFrame = null;
    }
    this.resetWish();
    this.root.classList.remove("has-reveal", "is-visible");
    this.shell.classList.remove("is-open");
    document.documentElement.classList.remove("is-finale-open");
    document.removeEventListener("keydown", this.boundKeydown);
    this.audio?.playAmbience("night");
    this.onClose();

    const atmosphere = this.atmosphere;
    this.atmosphere = null;
    window.setTimeout(() => {
      this.root.hidden = true;
      atmosphere?.destroy();
      this.focusBefore?.focus?.({ preventScroll: true });
    }, 420);
  }

  destroy() {
    this.fx?.destroy();
    if (this.holdFrame !== null) cancelAnimationFrame(this.holdFrame);
    this.holdFrame = null;
    this.atmosphere?.destroy();
    this.atmosphere = null;
    this.revealObserver?.disconnect();
    this.revealObserver = null;
    this.scroll?.removeEventListener("scroll", this.boundScroll);
    document.removeEventListener("keydown", this.boundKeydown);
    document.documentElement.classList.remove("is-finale-open");
    this.root.hidden = true;
  }
}
