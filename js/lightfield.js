/**
 * CHAMP DE LUMIÈRE PROCÉDURAL
 * ---------------------------------------------------------------------------
 * Une toile très basse résolution (puis floutée en CSS) dessine la lumière
 * propre à chaque univers : aube, eau, dunes, braise, nuit, prisme, jardin,
 * feu, aurore. Aucune image, aucun shader : uniquement des dégradés et des
 * courbes animées lentement.
 *
 * La couche se coupe sous `prefers-reduced-motion` (une seule image fixe) et
 * s'allège automatiquement quand la cadence baisse.
 */

import {
  prefersReducedMotion,
  currentQuality,
  onQualityChange,
  pixelRatioCap,
} from "./motion.js";

const TAU = Math.PI * 2;

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function mulberry(seed) {
  let value = seed >>> 0;
  return () => {
    value += 0x6d2b79f5;
    let t = value;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function softBlob(ctx, x, y, radius, color, alpha) {
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, Math.max(1, radius));
  gradient.addColorStop(0, color);
  gradient.addColorStop(0.42, color);
  gradient.addColorStop(1, "rgba(0,0,0,0)");
  ctx.globalAlpha = alpha;
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, TAU);
  ctx.fill();
  ctx.globalAlpha = 1;
}

export class LightField {
  constructor(canvas, options = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d", { alpha: true });
    this.palette = options.palette?.length ? options.palette : ["#ffd58a", "#bfe6ff", "#f4ecdc", "#0c1f1c"];
    this.kind = options.kind || "night";
    this.seed = options.seed || 1;
    this.width = 0;
    this.height = 0;
    this.elapsed = options.staticTime || 9;
    this.frame = null;
    this.last = 0;
    this.running = false;
    this.fpsCap = 26;

    this.random = mulberry(this.seed * 7919 + 17);
    this.particles = this.makeParticles();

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
    this.unsubscribeQuality = onQualityChange((quality) => {
      this.fpsCap = quality === "low" ? 14 : quality === "mid" ? 20 : 26;
    });
    this.fpsCap = currentQuality() === "low" ? 14 : currentQuality() === "mid" ? 20 : 26;

    this.resize();
    if (prefersReducedMotion()) {
      this.draw(0);
    } else {
      this.start();
    }
  }

  makeParticles() {
    const count = this.kind === "night" ? 90 : this.kind === "prism" ? 16 : 34;
    const list = [];
    for (let index = 0; index < count; index += 1) {
      list.push({
        x: this.random(),
        y: this.random(),
        radius: 0.05 + this.random() * 0.22,
        speed: 0.3 + this.random() * 0.9,
        phase: this.random() * TAU,
        drift: (this.random() - 0.5) * 0.5,
        tone: Math.floor(this.random() * this.palette.length),
        alpha: 0.18 + this.random() * 0.42,
        scale: 0.5 + this.random() * 0.9,
      });
    }
    return list;
  }

  resize() {
    const rect = this.canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    // Résolution volontairement basse : le flou CSS fait le reste.
    const scale = 0.26 * clamp(pixelRatioCap(), 1, 1.6);
    const width = Math.max(120, Math.round(rect.width * scale));
    const height = Math.max(160, Math.round(rect.height * scale));
    if (width === this.width && height === this.height) return;
    this.width = width;
    this.height = height;
    this.canvas.width = width;
    this.canvas.height = height;
    this.draw(this.elapsed);
  }

  start() {
    if (this.running || document.hidden || prefersReducedMotion()) return;
    this.running = true;
    this.last = 0;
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
    const delta = timestamp - this.last;
    if (delta < 1000 / this.fpsCap) {
      this.frame = requestAnimationFrame(this.tick);
      return;
    }
    this.elapsed += Math.min(delta / 1000, 0.12);
    this.last = timestamp;
    this.draw(this.elapsed);
    this.frame = requestAnimationFrame(this.tick);
  }

  draw(time) {
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;
    if (!w || !h) return;
    ctx.clearRect(0, 0, w, h);
    ctx.globalCompositeOperation = "lighter";
    const painter = this[`draw_${this.kind}`] || this.draw_night;
    painter.call(this, ctx, w, h, time);
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;
  }

  color(index) {
    return this.palette[index % this.palette.length];
  }

  /* --- Aurore : rubans verticaux qui ondulent ---------------------------- */
  draw_aurora(ctx, w, h, t) {
    for (let band = 0; band < 5; band += 1) {
      const baseX = ((band + 0.5) / 5) * w + Math.sin(t * 0.09 + band) * w * 0.08;
      const width = w * (0.1 + (band % 3) * 0.03);
      const gradient = ctx.createLinearGradient(baseX, 0, baseX + width, h);
      gradient.addColorStop(0, this.color(band));
      gradient.addColorStop(0.5, this.color(band + 1));
      gradient.addColorStop(1, "rgba(0,0,0,0)");
      ctx.globalAlpha = 0.16 + 0.05 * Math.sin(t * 0.2 + band);
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.moveTo(baseX, -h * 0.1);
      for (let step = 0; step <= 8; step += 1) {
        const y = (step / 8) * h * 1.2 - h * 0.1;
        const sway = Math.sin(t * 0.16 + step * 0.7 + band * 1.3) * w * 0.05;
        ctx.lineTo(baseX + sway, y);
      }
      for (let step = 8; step >= 0; step -= 1) {
        const y = (step / 8) * h * 1.2 - h * 0.1;
        const sway = Math.sin(t * 0.12 + step * 0.55 + band * 1.1) * w * 0.09;
        ctx.lineTo(baseX + width + sway, y);
      }
      ctx.closePath();
      ctx.fill();
    }
    this.drawStars(ctx, w, h, t, 0.4);
  }

  /* --- Eau : vagues horizontales et scintillements ----------------------- */
  draw_water(ctx, w, h, t) {
    const horizon = h * 0.36;
    const glow = ctx.createLinearGradient(0, 0, 0, h);
    glow.addColorStop(0, this.color(2));
    glow.addColorStop(0.36, this.color(3));
    glow.addColorStop(1, "rgba(0,0,0,0)");
    ctx.globalAlpha = 0.34;
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);
    ctx.globalAlpha = 1;

    for (let row = 0; row < 9; row += 1) {
      const y = horizon + (row / 9) * h * 0.7;
      ctx.beginPath();
      for (let step = 0; step <= 26; step += 1) {
        const x = (step / 26) * w;
        const wave =
          Math.sin(x * 0.035 + t * 0.35 + row * 0.9) * (1.4 + row * 0.7) +
          Math.sin(x * 0.011 - t * 0.2 + row) * (2 + row * 1.2);
        if (step === 0) ctx.moveTo(x, y + wave);
        else ctx.lineTo(x, y + wave);
      }
      ctx.strokeStyle = this.color(row % 2 ? 2 : 3);
      ctx.globalAlpha = 0.2 + row * 0.015;
      ctx.lineWidth = 1 + row * 0.35;
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    this.drawStars(ctx, w, h, t, 0.5);
  }

  /* --- Dunes : collines superposées ------------------------------------- */
  draw_dunes(ctx, w, h, t) {
    const layers = 5;
    for (let layer = 0; layer < layers; layer += 1) {
      const yBase = h * (0.44 + layer * 0.11);
      ctx.beginPath();
      ctx.moveTo(0, h);
      for (let step = 0; step <= 24; step += 1) {
        const x = (step / 24) * w;
        const y =
          yBase +
          Math.sin(x * 0.012 + layer * 1.7 + t * 0.06) * h * 0.07 +
          Math.sin(x * 0.031 - t * 0.09 + layer) * h * 0.025;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fillStyle = this.color(layer);
      ctx.globalAlpha = 0.2 + layer * 0.06;
      ctx.fill();
    }
    const sun = ctx.createRadialGradient(w * 0.72, h * 0.24, 0, w * 0.72, h * 0.24, w * 0.5);
    sun.addColorStop(0, this.color(3));
    sun.addColorStop(1, "rgba(0,0,0,0)");
    ctx.globalAlpha = 0.3;
    ctx.fillStyle = sun;
    ctx.fillRect(0, 0, w, h);
    ctx.globalAlpha = 1;
  }

  /* --- Feu : braises qui montent ---------------------------------------- */
  draw_fire(ctx, w, h, t) {
    for (const particle of this.particles) {
      const rise = ((particle.y - t * 0.05 * particle.speed) % 1 + 1) % 1;
      const x = particle.x * w + Math.sin(t * particle.speed + particle.phase) * w * 0.05;
      const y = h - rise * h * 0.9;
      const radius = particle.radius * w * (0.7 + (1 - rise) * 0.8);
      softBlob(ctx, x, y, radius, this.color(particle.tone ? 2 : 1), particle.alpha * (0.4 + rise * 0.6));
    }
    const base = ctx.createRadialGradient(w / 2, h, 0, w / 2, h, w * 0.8);
    base.addColorStop(0, this.color(2));
    base.addColorStop(0.5, this.color(1));
    base.addColorStop(1, "rgba(0,0,0,0)");
    ctx.globalAlpha = 0.5;
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, w, h);
    ctx.globalAlpha = 1;
  }

  /* --- Braise douce : mêmes braises, plus diffuses ----------------------- */
  draw_embers(ctx, w, h, t) {
    for (const particle of this.particles) {
      const x = particle.x * w + Math.sin(t * 0.12 * particle.speed + particle.phase) * w * 0.08;
      const y = ((particle.y - t * 0.012 * particle.speed) % 1 + 1) % 1 * h;
      softBlob(ctx, x, y, particle.radius * w, this.color(particle.tone ? 1 : 2), particle.alpha * 0.5);
    }
  }

  /* --- Prisme : faisceaux obliques --------------------------------------- */
  draw_prism(ctx, w, h, t) {
    for (let beam = 0; beam < 7; beam += 1) {
      const offset = ((beam / 7 + t * 0.012) % 1) * 1.4 - 0.2;
      ctx.save();
      ctx.translate(w * offset, h * 0.5);
      ctx.rotate(-0.55 + Math.sin(t * 0.05 + beam) * 0.04);
      const gradient = ctx.createLinearGradient(0, -h, 0, h);
      gradient.addColorStop(0, this.color(beam));
      gradient.addColorStop(1, "rgba(0,0,0,0)");
      ctx.globalAlpha = 0.12 + 0.03 * Math.sin(t * 0.3 + beam * 1.7);
      ctx.fillStyle = gradient;
      ctx.fillRect(-w * 0.02, -h, w * 0.04, h * 2);
      ctx.restore();
    }
    ctx.globalAlpha = 1;
    this.drawStars(ctx, w, h, t, 0.3);
  }

  /* --- Jardin : bokeh vert et or ---------------------------------------- */
  draw_garden(ctx, w, h, t) {
    for (const particle of this.particles) {
      const x = ((particle.x + Math.sin(t * 0.06 * particle.speed + particle.phase) * 0.12) % 1 + 1) % 1 * w;
      const y = ((particle.y + Math.cos(t * 0.05 * particle.speed + particle.drift) * 0.1) % 1 + 1) % 1 * h;
      softBlob(ctx, x, y, particle.radius * w * 0.9, this.color(particle.tone), particle.alpha * 0.7);
    }
    const haze = ctx.createLinearGradient(0, h * 0.5, 0, h);
    haze.addColorStop(0, "rgba(0,0,0,0)");
    haze.addColorStop(1, this.color(1));
    ctx.globalAlpha = 0.2;
    ctx.fillStyle = haze;
    ctx.fillRect(0, 0, w, h);
    ctx.globalAlpha = 1;
  }

  /* --- Aube : horizon chaud et brume ------------------------------------ */
  draw_dawn(ctx, w, h, t) {
    const glowX = w * (0.5 + Math.sin(t * 0.03) * 0.08);
    const glow = ctx.createRadialGradient(glowX, h * 0.78, 0, glowX, h * 0.78, w * 0.9);
    glow.addColorStop(0, this.color(1));
    glow.addColorStop(0.35, this.color(0));
    glow.addColorStop(1, "rgba(0,0,0,0)");
    ctx.globalAlpha = 0.38;
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);
    ctx.globalAlpha = 1;
    for (const particle of this.particles) {
      const x = ((particle.x + t * 0.004 * particle.speed) % 1) * w;
      const y = particle.y * h * 0.7 + Math.sin(t * 0.08 + particle.phase) * h * 0.04;
      softBlob(ctx, x, y, particle.radius * w, this.color(particle.tone), particle.alpha * 0.3);
    }
  }

  /* --- Nuages : grands volumes lents ------------------------------------ */
  draw_clouds(ctx, w, h, t) {
    for (const particle of this.particles) {
      const x = ((particle.x + t * 0.008 * particle.speed) % 1.2 - 0.1) * w;
      const y = (particle.y * 0.8 + 0.1) * h;
      softBlob(ctx, x, y, particle.radius * w * 1.6, this.color(particle.tone), particle.alpha * 0.5);
    }
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, this.color(2));
    sky.addColorStop(1, "rgba(0,0,0,0)");
    ctx.globalAlpha = 0.24;
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);
    ctx.globalAlpha = 1;
  }

  /* --- Nuit : nébuleuse et étoiles -------------------------------------- */
  draw_night(ctx, w, h, t) {
    for (const particle of this.particles.slice(0, 20)) {
      const x = ((particle.x + Math.sin(t * 0.03 + particle.phase) * 0.05) % 1) * w;
      const y = ((particle.y + Math.cos(t * 0.025 + particle.phase) * 0.04) % 1) * h;
      softBlob(ctx, x, y, particle.radius * w * 1.4, this.color(particle.tone), particle.alpha * 0.35);
    }
    this.drawStars(ctx, w, h, t, 0.9);
  }

  drawStars(ctx, w, h, t, alpha) {
    const subset = this.particles;
    for (let index = 0; index < subset.length; index += 3) {
      const star = subset[index];
      const twinkle = 0.55 + 0.45 * Math.sin(t * (0.6 + star.speed) + star.phase);
      ctx.globalAlpha = alpha * star.alpha * twinkle;
      ctx.fillStyle = this.color(3);
      const radius = Math.max(0.6, star.radius * w * 0.05);
      ctx.beginPath();
      ctx.arc(star.x * w, star.y * h, radius, 0, TAU);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  destroy() {
    this.stop();
    this.observer?.disconnect();
    this.unsubscribeQuality?.();
    window.removeEventListener("resize", this.resize);
    document.removeEventListener("visibilitychange", this.onVisibility);
  }
}
