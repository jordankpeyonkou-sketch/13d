/**
 * Atmosphères animées des poèmes.
 * ---------------------------------------------------------------------------
 * Monte derrière chaque fragment :
 *  - une ou deux images de l'univers, en parallaxe lente et infinie ;
 *  - un voile coloré qui garde le texte lisible ;
 *  - une lumière qui respire ;
 *  - un champ de particules dessiné sur canvas (pétales, braises, pluie, neige,
 *    lucioles, oiseaux, papillons de nuit, éclats de verre, or…).
 *
 * Tout est décoratif (aria-hidden) et respecte `prefers-reduced-motion` :
 * dans ce cas, aucune boucle d'animation n'est lancée.
 */

import { universeImage } from "./universes.js";
import { LightField } from "./lightfield.js";
import { currentQuality } from "./motion.js";

const TAU = Math.PI * 2;

function reducedMotion() {
  return Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);
}

function rand(min, max) {
  return min + Math.random() * (max - min);
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function hexToRgb(hex) {
  const value = String(hex || "").trim().replace("#", "");
  const full = value.length === 3 ? value.split("").map((c) => c + c).join("") : value;
  const int = Number.parseInt(full, 16);
  if (!Number.isFinite(int)) return [232, 200, 119];
  return [(int >> 16) & 255, (int >> 8) & 255, int & 255];
}

function rgba(rgb, alpha) {
  return `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha})`;
}

/* --------------------------------------------------------------------------
   Réglages des familles de particules
   -------------------------------------------------------------------------- */

const PARTICLE_PRESETS = {
  stars: { count: 102, size: [0.7, 2.2], speed: [2, 8], shape: "spark", color: "glow", alpha: [0.25, 0.85], twinkle: 1.4, sway: 0.12, glow: true, mix: 0.45 },
  dust: { count: 90, size: [0.8, 2.6], speed: [3, 11], shape: "dot", color: "soft", alpha: [0.12, 0.42], twinkle: 0.6, sway: 0.35 },
  gold: { count: 96, size: [0.8, 2.4], speed: [4, 13], shape: "spark", color: "glow", alpha: [0.2, 0.75], twinkle: 1.8, sway: 0.3, glow: true, mix: 0.5 },
  sparkle: { count: 78, size: [0.7, 2], speed: [2, 9], shape: "spark", color: "glow", alpha: [0.25, 0.9], twinkle: 2.4, sway: 0.2, glow: true, mix: 0.6 },
  fireflies: { count: 45, size: [1.4, 3], speed: [3, 10], shape: "dot", color: "glow", alpha: [0.3, 0.85], twinkle: 1.1, sway: 0.9, glow: true },
  embers: { count: 78, size: [0.8, 2.8], speed: [8, 28], shape: "flame", color: "accent", alpha: [0.25, 0.85], twinkle: 1.6, sway: 0.5, glow: true, direction: "up", mix: 0.3 },
  snow: { count: 90, size: [1, 3.2], speed: [5, 15], shape: "dot", color: "ink", alpha: [0.18, 0.6], sway: 0.8, direction: "down" },
  rain: { count: 126, size: [0.5, 1.2], speed: [90, 170], shape: "streak", color: "soft", alpha: [0.1, 0.3], sway: 0.15, direction: "down" },
  spray: { count: 78, size: [0.6, 2], speed: [6, 20], shape: "dot", color: "soft", alpha: [0.1, 0.34], sway: 0.6, direction: "up" },
  petals: { count: 48, size: [2.2, 5.6], speed: [6, 17], shape: "petal", color: "accent", alpha: [0.2, 0.55], sway: 1.2, direction: "down", spin: true },
  moths: { count: 21, size: [2.6, 5.2], speed: [5, 13], shape: "moth", color: "ink", alpha: [0.32, 0.7], sway: 1.4, flap: true },
  clouds: { count: 18, size: [18, 42], speed: [1.5, 4], shape: "cloud", color: "ink", alpha: [0.03, 0.07], sway: 0.2, direction: "side" },
  glass: { count: 60, size: [1.4, 4.4], speed: [3, 10], shape: "shard", color: "accent", alpha: [0.16, 0.5], sway: 0.4, spin: true, twinkle: 0.8 },
  rays: { count: 24, size: [40, 110], speed: [1, 3], shape: "ray", color: "glow", alpha: [0.05, 0.14], sway: 0.05, direction: "up" },
  ink: { count: 42, size: [2, 5.4], speed: [3, 10], shape: "blob", color: "soft", alpha: [0.04, 0.15], sway: 0.5 },
};

const DEFAULT_PRESET = PARTICLE_PRESETS.dust;

/* --------------------------------------------------------------------------
   Champ de particules
   -------------------------------------------------------------------------- */

class ParticleField {
  constructor(canvas, preset, options) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d", { alpha: true });
    this.preset = preset || DEFAULT_PRESET;
    this.colors = options.colors;
    this.motion = options.motion || "drift";
    this.particles = [];
    this.width = 0;
    this.height = 0;
    this.dpr = 1;
    this.frame = null;
    this.last = 0;
    this.clock = 0;
    this.running = false;

    this.resize = this.resize.bind(this);
    this.tick = this.tick.bind(this);
    this.onVisibility = () => {
      if (document.hidden) this.stop();
      else this.start();
    };

    this.observer = typeof ResizeObserver === "function" ? new ResizeObserver(this.resize) : null;
    this.observer?.observe(canvas);
    window.addEventListener("resize", this.resize, { passive: true });
    document.addEventListener("visibilitychange", this.onVisibility);

    this.resize();
    this.start();
  }

  color(key) {
    return this.colors[key] || this.colors.glow;
  }

  resize() {
    const rect = this.canvas.getBoundingClientRect();
    const width = Math.max(1, Math.round(rect.width));
    const height = Math.max(1, Math.round(rect.height));
    if (width === this.width && height === this.height) return;
    this.width = width;
    this.height = height;
    const quality = currentQuality();
    this.dpr = Math.min(window.devicePixelRatio || 1, quality === "low" ? 1 : quality === "mid" ? 1.2 : 1.5);
    this.canvas.width = Math.round(width * this.dpr);
    this.canvas.height = Math.round(height * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    this.seed();
    this.draw();
  }

  seed() {
    const area = (this.width * this.height) / (360 * 640);
    const quality = currentQuality();
    const density = quality === "low" ? 0.55 : quality === "mid" ? 0.75 : 1;
    const target = clamp(Math.round(this.preset.count * clamp(area, 0.55, 1.9) * density), 10, 192);
    this.particles = [];
    for (let index = 0; index < target; index += 1) {
      const [minSize, maxSize] = this.preset.size;
      const [minSpeed, maxSpeed] = this.preset.speed;
      const [minAlpha, maxAlpha] = this.preset.alpha;
      this.particles.push({
        x: rand(0, this.width),
        y: rand(0, this.height),
        size: rand(minSize, maxSize),
        speed: rand(minSpeed, maxSpeed),
        alpha: rand(minAlpha, maxAlpha),
        phase: rand(0, TAU),
        swayPhase: rand(0, TAU),
        swaySpeed: rand(0.2, 0.8),
        angle: rand(0, TAU),
        spin: rand(-0.5, 0.5),
        radius: rand(0.12, 0.42),
        orbitSpeed: rand(0.01, 0.05),
        flip: rand(0.5, 1),
        alt: Math.random() < (this.preset.mix || 0),
        glow: Boolean(this.preset.glow) && Math.random() < 0.72,
        flicker: rand(1.4, 4.2),
      });
    }
  }

  start() {
    if (this.running || document.hidden) return;
    this.running = true;
    this.last = 0;
    this.lastPaint = 0;
    const quality = currentQuality();
    this.frameInterval = quality === "low" ? 1000 / 24 : quality === "mid" ? 1000 / 38 : 0;
    this.frame = requestAnimationFrame(this.tick);
  }

  stop() {
    this.running = false;
    if (this.frame !== null) cancelAnimationFrame(this.frame);
    this.frame = null;
  }

  tick(timestamp) {
    if (!this.running) return;
    if (!this.last) this.last = timestamp;
    if (this.frameInterval && this.lastPaint && timestamp - this.lastPaint < this.frameInterval) {
      this.frame = requestAnimationFrame(this.tick);
      return;
    }
    const dt = Math.min((timestamp - this.last) / 1000, 0.05);
    this.last = timestamp;
    this.lastPaint = timestamp;
    this.clock += dt;
    this.update(dt);
    this.draw();
    this.frame = requestAnimationFrame(this.tick);
  }

  update(dt) {
    const preset = this.preset;
    const direction = preset.direction || "float";
    const width = this.width;
    const height = this.height;
    const pad = 60;

    for (const particle of this.particles) {
      if (this.motion === "orbit") {
        particle.angle += particle.orbitSpeed * dt;
        const cx = width / 2;
        const cy = height / 2;
        const radius = particle.radius * Math.min(width, height);
        particle.x = cx + Math.cos(particle.angle + particle.phase) * radius;
        particle.y = cy + Math.sin(particle.angle + particle.phase) * radius * 0.55;
        continue;
      }

      const sway = Math.sin(this.clock * particle.swaySpeed + particle.swayPhase) * preset.sway * 18;

      if (direction === "down") {
        particle.y += particle.speed * dt;
        particle.x += sway * dt;
      } else if (direction === "up") {
        particle.y -= particle.speed * dt;
        particle.x += sway * dt;
      } else if (direction === "side") {
        particle.x += particle.speed * dt;
        particle.y += sway * dt;
      } else {
        particle.y -= particle.speed * dt;
        particle.x += sway * dt;
      }

      if (preset.spin) particle.angle += particle.spin * dt;

      if (particle.x < -pad) particle.x = width + pad;
      if (particle.x > width + pad) particle.x = -pad;
      if (particle.y < -pad) particle.y = height + pad;
      if (particle.y > height + pad) particle.y = -pad;
    }
  }

  glowSprite(rgb) {
    if (!this.sprites) this.sprites = new Map();
    const key = rgb.join(",");
    if (this.sprites.has(key)) return this.sprites.get(key);
    const size = 64;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    const gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    gradient.addColorStop(0, rgba(rgb, 0.9));
    gradient.addColorStop(0.32, rgba(rgb, 0.3));
    gradient.addColorStop(1, rgba(rgb, 0));
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, size, size);
    this.sprites.set(key, canvas);
    return canvas;
  }

  draw() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.width, this.height);
    const preset = this.preset;
    const t = this.clock;

    for (const particle of this.particles) {
      const rgb = this.color(preset.color);
      let alpha = particle.alpha;
      if (preset.twinkle) {
        alpha *= 0.55 + 0.45 * Math.sin(t * preset.twinkle + particle.phase);
      }
      if (alpha <= 0.008) continue;

      ctx.save();
      ctx.translate(particle.x, particle.y);

      if (particle.glow) {
        const sprite = this.glowSprite(rgb);
        const span = particle.size * 11;
        ctx.globalAlpha = Math.min(1, alpha * 1.45);
        ctx.drawImage(sprite, -span / 2, -span / 2, span, span);
        ctx.globalAlpha = 1;
      }

      const fill = rgba(rgb, alpha);
      const shape = particle.alt ? "spark" : preset.shape;

      switch (shape) {
        case "spark": {
          const s = particle.size * 2.8;
          ctx.strokeStyle = fill;
          ctx.lineWidth = Math.max(0.5, particle.size * 0.55);
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(-s, 0);
          ctx.lineTo(s, 0);
          ctx.moveTo(0, -s);
          ctx.lineTo(0, s);
          ctx.stroke();
          ctx.fillStyle = fill;
          ctx.beginPath();
          ctx.arc(0, 0, Math.max(0.6, particle.size * 0.6), 0, TAU);
          ctx.fill();
          break;
        }
        case "flame": {
          const h = particle.size * (2.6 + Math.sin(t * particle.flicker + particle.phase) * 0.35);
          const width = particle.size * 1.05;
          ctx.fillStyle = fill;
          ctx.beginPath();
          ctx.moveTo(0, -h);
          ctx.bezierCurveTo(width, -h * 0.34, width * 0.92, h * 0.38, 0, h * 0.6);
          ctx.bezierCurveTo(-width * 0.92, h * 0.38, -width, -h * 0.34, 0, -h);
          ctx.fill();
          ctx.fillStyle = rgba(this.colors.glow || [255, 238, 196], alpha * 0.9);
          ctx.beginPath();
          ctx.ellipse(0, h * 0.12, width * 0.2, h * 0.26, 0, 0, TAU);
          ctx.fill();
          break;
        }
        case "streak": {
          ctx.strokeStyle = fill;
          ctx.lineWidth = particle.size;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(particle.size * 1.5, particle.size * 12);
          ctx.stroke();
          break;
        }
        case "petal": {
          ctx.rotate(particle.angle + Math.sin(t * 0.6 + particle.phase) * 0.6);
          ctx.fillStyle = fill;
          ctx.beginPath();
          ctx.ellipse(0, 0, particle.size, particle.size * 0.42, 0, 0, TAU);
          ctx.fill();
          ctx.strokeStyle = rgba(rgb, alpha * 0.55);
          ctx.lineWidth = 0.5;
          ctx.beginPath();
          ctx.moveTo(-particle.size * 0.8, 0);
          ctx.lineTo(particle.size * 0.8, 0);
          ctx.stroke();
          break;
        }
        case "moth": {
          const flap = preset.flap ? 0.35 + Math.abs(Math.sin(t * 3.4 + particle.phase)) * 0.65 : 0.7;
          ctx.rotate(Math.sin(t * 0.5 + particle.phase) * 0.4);
          ctx.fillStyle = fill;
          ctx.beginPath();
          ctx.ellipse(-particle.size * 0.55, -particle.size * 0.1, particle.size * 0.75, particle.size * 0.4 * flap, -0.5, 0, TAU);
          ctx.ellipse(particle.size * 0.55, -particle.size * 0.1, particle.size * 0.75, particle.size * 0.4 * flap, 0.5, 0, TAU);
          ctx.fill();
          ctx.strokeStyle = rgba(rgb, alpha * 0.8);
          ctx.lineWidth = 0.5;
          ctx.beginPath();
          ctx.moveTo(-particle.size * 0.1, -particle.size * 0.25);
          ctx.quadraticCurveTo(-particle.size * 0.45, -particle.size, -particle.size * 0.8, -particle.size * 1.15);
          ctx.moveTo(particle.size * 0.1, -particle.size * 0.25);
          ctx.quadraticCurveTo(particle.size * 0.45, -particle.size, particle.size * 0.8, -particle.size * 1.15);
          ctx.stroke();
          break;
        }
        case "shard": {
          ctx.rotate(particle.angle);
          ctx.fillStyle = fill;
          ctx.beginPath();
          ctx.moveTo(0, -particle.size);
          ctx.lineTo(particle.size * 0.55, particle.size * 0.7);
          ctx.lineTo(-particle.size * 0.4, particle.size * 0.4);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = rgba([255, 255, 255], alpha * 0.5);
          ctx.lineWidth = 0.4;
          ctx.beginPath();
          ctx.moveTo(0, -particle.size * 0.7);
          ctx.lineTo(0, particle.size * 0.4);
          ctx.stroke();
          break;
        }
        case "ray": {
          ctx.rotate(-0.35 + Math.sin(t * 0.1 + particle.phase) * 0.06);
          const gradient = ctx.createLinearGradient(0, 0, 0, -particle.size * 5);
          gradient.addColorStop(0, rgba(rgb, alpha));
          gradient.addColorStop(1, rgba(rgb, 0));
          ctx.fillStyle = gradient;
          ctx.fillRect(-particle.size * 0.25, -particle.size * 5, particle.size * 0.5, particle.size * 5);
          break;
        }
        case "cloud": {
          const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, particle.size * 2.4);
          gradient.addColorStop(0, rgba(rgb, alpha));
          gradient.addColorStop(1, rgba(rgb, 0));
          ctx.fillStyle = gradient;
          ctx.beginPath();
          ctx.ellipse(0, 0, particle.size * 2.4, particle.size * 0.9, 0, 0, TAU);
          ctx.fill();
          break;
        }
        case "blob": {
          ctx.fillStyle = fill;
          ctx.beginPath();
          ctx.ellipse(0, 0, particle.size * 1.5, particle.size, Math.sin(t * 0.2 + particle.phase), 0, TAU);
          ctx.ellipse(particle.size * 0.6, particle.size * 0.2, particle.size * 0.8, particle.size * 0.55, 1.2, 0, TAU);
          ctx.fill();
          break;
        }
        default: {
          ctx.fillStyle = fill;
          ctx.beginPath();
          ctx.arc(0, 0, particle.size, 0, TAU);
          ctx.fill();
        }
      }
      ctx.restore();
    }
  }

  destroy() {
    this.stop();
    this.observer?.disconnect();
    window.removeEventListener("resize", this.resize);
    document.removeEventListener("visibilitychange", this.onVisibility);
    this.particles = [];
  }
}

/* --------------------------------------------------------------------------
   Parallaxe au pointeur (desktop, désactivée si mouvement réduit)
   -------------------------------------------------------------------------- */

function bindParallax(layer) {
  if (reducedMotion()) return () => {};
  let pending = 0;
  let targetX = 0;
  let targetY = 0;

  const onMove = (event) => {
    targetX = (event.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
    targetY = (event.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
    if (pending) return;
    pending = requestAnimationFrame(() => {
      pending = 0;
      layer.style.setProperty("--u-px", targetX.toFixed(3));
      layer.style.setProperty("--u-py", targetY.toFixed(3));
    });
  };

  window.addEventListener("pointermove", onMove, { passive: true });
  return () => {
    window.removeEventListener("pointermove", onMove);
    if (pending) cancelAnimationFrame(pending);
  };
}

/* --------------------------------------------------------------------------
   Montage
   -------------------------------------------------------------------------- */

export function emblemMarkup(emblem) {
  const name = emblem || "star";
  return `
    <span class="universe-emblem" data-emblem="${name}" aria-hidden="true">
      <span class="emblem-halo"></span>
      <span class="emblem-ring"></span>
      <span class="emblem-ring emblem-ring-b"></span>
      <span class="emblem-core"></span>
      <span class="emblem-spark"></span>
    </span>`;
}

export function mountAtmosphere(scene, poem, universe) {
  if (!scene || !poem || !universe) return { destroy() {} };

  const reduced = reducedMotion();
  const layer = document.createElement("div");
  layer.className = "universe";
  layer.dataset.motion = universe.motion || "drift";
  layer.dataset.particles = universe.particles || "dust";
  layer.setAttribute("aria-hidden", "true");
  layer.style.setProperty("--u-veil", poem.palette.bg);
  layer.style.setProperty("--u-glow", poem.palette.glow);
  layer.style.setProperty("--u-accent", poem.palette.accent);
  layer.style.setProperty("--u-soft", poem.palette.accent2);
  layer.style.setProperty("--u-ink", poem.palette.ink);
  layer.style.setProperty("--u-tint", universe.tint || poem.palette.accent2);
  (universe.palette || []).forEach((color, index) => {
    layer.style.setProperty(`--s${index + 1}`, color);
  });

  const [first, second, third] = universe.images;
  layer.innerHTML = `
    <div class="universe-image universe-image-a" style="background-image:url('${universeImage(first)}')"></div>
    ${second ? `<div class="universe-image universe-image-b" style="background-image:url('${universeImage(second)}')"></div>` : ""}
    ${third ? `<div class="universe-image universe-image-c" style="background-image:url('${universeImage(third)}')"></div>` : ""}
    <canvas class="universe-field" aria-hidden="true"></canvas>
    <div class="universe-light"></div>
    <div class="universe-aura"></div>
    <div class="universe-veil"></div>
    <canvas class="universe-particles" aria-hidden="true"></canvas>
    <div class="universe-grain"></div>
  `;

  const body = scene.querySelector(".scene-body");
  if (body) body.before(layer);
  else scene.appendChild(layer);
  scene.classList.add("has-universe");

  const fieldLayer = new LightField(layer.querySelector(".universe-field"), {
    palette: universe.palette,
    kind: universe.field,
    seed: poem.id,
  });

  const field = reduced
    ? null
    : new ParticleField(layer.querySelector(".universe-particles"), PARTICLE_PRESETS[universe.particles] || DEFAULT_PRESET, {
        motion: universe.motion,
        colors: {
          glow: hexToRgb(poem.palette.glow),
          accent: hexToRgb(poem.palette.accent),
          soft: hexToRgb(poem.palette.accent2),
          ink: hexToRgb(poem.palette.ink),
        },
      });

  const unbindParallax = bindParallax(layer);

  return {
    layer,
    destroy() {
      fieldLayer.destroy();
      field?.destroy();
      unbindParallax();
      layer.remove();
      scene.classList.remove("has-universe");
    },
  };
}
