/**
 * Moteur d'animation : poussières d'étoiles et feux d'artifice.
 * Tous les canvas sont dimensionnés avec le devicePixelRatio, limités en
 * particules et arrêtés proprement à la fermeture des scènes.
 */

import { prefersReducedMotion, clamp } from "./utils.js";

function setupCanvas(canvas) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const rect = canvas.getBoundingClientRect();
  const width = Math.max(1, rect.width);
  const height = Math.max(1, rect.height);
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  const ctx = canvas.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, width, height };
}

/* ------------------------------------------------------------------ */
/* Poussière d'étoiles                                                 */
/* ------------------------------------------------------------------ */

export class Starfield {
  constructor(canvas, options = {}) {
    this.canvas = canvas;
    this.options = {
      count: 90,
      color: "246, 227, 176",
      maxOpacity: 0.85,
      drift: 5,
      twinkle: 1,
      ...options,
    };
    this.ctx = null;
    this.width = 1;
    this.height = 1;
    this.stars = [];
    this.raf = null;
    this.running = false;
    this.reduced = prefersReducedMotion();
    this.last = 0;
    this.time = 0;
    this.resize = this.resize.bind(this);
    this.loop = this.loop.bind(this);

    if ("ResizeObserver" in window) {
      this.observer = new ResizeObserver(this.resize);
      this.observer.observe(canvas);
    } else {
      window.addEventListener("resize", this.resize, { passive: true });
    }
    this.resize();
  }

  resize() {
    const { ctx, width, height } = setupCanvas(this.canvas);
    this.ctx = ctx;
    this.width = width;
    this.height = height;

    const budget = Math.floor((width * height) / 9000);
    const count = clamp(budget, 26, this.options.count);
    this.stars = Array.from({ length: count }, () => this.makeStar());

    if (this.reduced) this.drawStatic();
  }

  makeStar() {
    const depth = Math.random();
    return {
      x: Math.random() * this.width,
      y: Math.random() * this.height,
      r: 0.5 + depth * 1.7,
      depth,
      phase: Math.random() * Math.PI * 2,
      speed: 0.4 + Math.random() * 1.1,
      opacity: 0.2 + depth * 0.7,
    };
  }

  drawStatic() {
    const ctx = this.ctx;
    if (!ctx) return;
    ctx.clearRect(0, 0, this.width, this.height);
    for (const s of this.stars) {
      ctx.beginPath();
      ctx.fillStyle = `rgba(${this.options.color}, ${s.opacity * this.options.maxOpacity})`;
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  start() {
    if (this.running) return;
    this.running = true;
    if (this.reduced) {
      this.drawStatic();
      return;
    }
    this.last = performance.now();
    this.raf = requestAnimationFrame(this.loop);
  }

  stop() {
    this.running = false;
    if (this.raf !== null) {
      cancelAnimationFrame(this.raf);
      this.raf = null;
    }
  }

  loop(now) {
    if (!this.running) return;
    const dt = Math.min(48, now - this.last) / 1000;
    this.last = now;
    this.time += dt;

    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.width, this.height);

    for (const s of this.stars) {
      s.y -= this.options.drift * s.depth * dt;
      s.phase += dt * s.speed * this.options.twinkle;
      if (s.y < -4) {
        s.y = this.height + 4;
        s.x = Math.random() * this.width;
      }
      const twinkle = 0.55 + Math.sin(s.phase) * 0.45;
      const alpha = s.opacity * this.options.maxOpacity * (0.45 + twinkle * 0.55);
      ctx.beginPath();
      ctx.fillStyle = `rgba(${this.options.color}, ${alpha})`;
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();

      if (s.r > 1.7) {
        ctx.beginPath();
        ctx.fillStyle = `rgba(${this.options.color}, ${alpha * 0.12})`;
        ctx.arc(s.x, s.y, s.r * 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    this.raf = requestAnimationFrame(this.loop);
  }

  destroy() {
    this.stop();
    if (this.observer) this.observer.disconnect();
    else window.removeEventListener("resize", this.resize);
  }
}

/* ------------------------------------------------------------------ */
/* Vague de particules du ciel d'accueil                               */
/* ------------------------------------------------------------------ */

export class WaveField {
  constructor(canvas, options = {}) {
    this.canvas = canvas;
    this.options = {
      count: 54,
      colors: ["243, 223, 168", "217, 140, 166", "138, 164, 214"],
      ...options,
    };
    this.ctx = null;
    this.width = 1;
    this.height = 1;
    this.particles = [];
    this.raf = null;
    this.running = false;
    this.reduced = prefersReducedMotion();
    this.last = 0;
    this.time = 0;

    this.resize = this.resize.bind(this);
    this.loop = this.loop.bind(this);
    this.onVisibility = () => {
      if (document.hidden) this.stop();
      else this.start();
    };

    if ("ResizeObserver" in window) {
      this.observer = new ResizeObserver(this.resize);
      this.observer.observe(canvas);
    } else {
      window.addEventListener("resize", this.resize, { passive: true });
    }
    document.addEventListener("visibilitychange", this.onVisibility);
    this.resize();
  }

  resize() {
    const { ctx, width, height } = setupCanvas(this.canvas);
    this.ctx = ctx;
    this.width = width;
    this.height = height;
    const budget = Math.floor((width * height) / 14000);
    const count = clamp(budget, 20, this.options.count);
    this.particles = Array.from({ length: count }, () => this.makeParticle(true));
    if (this.reduced) this.drawStatic();
  }

  makeParticle(initial = false) {
    return {
      x: initial ? Math.random() * this.width : -10 - Math.random() * 110,
      baseY: Math.random() * this.height,
      amp: 8 + Math.random() * 26,
      freq: 0.004 + Math.random() * 0.008,
      speed: 6 + Math.random() * 16,
      phase: Math.random() * Math.PI * 2,
      size: 0.7 + Math.random() * 1.6,
      alpha: 0.18 + Math.random() * 0.5,
      color: this.options.colors[(Math.random() * this.options.colors.length) | 0],
    };
  }

  drawStatic() {
    const ctx = this.ctx;
    if (!ctx) return;
    ctx.clearRect(0, 0, this.width, this.height);
    for (const p of this.particles) {
      const y = p.baseY + Math.sin(p.x * p.freq + p.phase) * p.amp;
      ctx.fillStyle = `rgba(${p.color}, ${p.alpha})`;
      ctx.beginPath();
      ctx.arc(p.x, y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  start() {
    if (this.running || this.reduced || document.hidden) return;
    this.running = true;
    this.last = performance.now();
    this.raf = requestAnimationFrame(this.loop);
  }

  stop() {
    this.running = false;
    if (this.raf !== null) {
      cancelAnimationFrame(this.raf);
      this.raf = null;
    }
  }

  loop(now) {
    if (!this.running) return;
    const dt = Math.min(48, now - this.last) / 1000;
    this.last = now;
    this.time += dt;

    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.width, this.height);

    for (const p of this.particles) {
      p.x += p.speed * dt;
      if (p.x > this.width + 24) Object.assign(p, this.makeParticle(false));

      const wave = (x) => p.baseY + Math.sin(x * p.freq + p.phase + this.time * 0.45) * p.amp;
      const y = wave(p.x);
      const prevX = p.x - p.speed * 0.14;
      const prevY = wave(prevX);

      ctx.strokeStyle = `rgba(${p.color}, ${p.alpha * 0.5})`;
      ctx.lineWidth = p.size * 0.6;
      ctx.beginPath();
      ctx.moveTo(prevX, prevY);
      ctx.lineTo(p.x, y);
      ctx.stroke();

      ctx.fillStyle = `rgba(${p.color}, ${p.alpha})`;
      ctx.beginPath();
      ctx.arc(p.x, y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }

    this.raf = requestAnimationFrame(this.loop);
  }

  destroy() {
    this.stop();
    this.observer?.disconnect();
    window.removeEventListener("resize", this.resize);
    document.removeEventListener("visibilitychange", this.onVisibility);
    this.particles = [];
  }
}

/* ------------------------------------------------------------------ */
/* Feux d'artifice de la finale                                        */
/* ------------------------------------------------------------------ */

const FX_COLORS = [
  "232, 200, 119",
  "255, 233, 168",
  "217, 140, 166",
  "166, 194, 255",
  "255, 255, 255",
  "214, 178, 116",
];

export class CelebrationFX {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = null;
    this.width = 1;
    this.height = 1;
    this.particles = [];
    this.raf = null;
    this.running = false;
    this.reduced = prefersReducedMotion();
    this.last = 0;
    this.nextBurst = 0;
    this.time = 0;
    this.resize = this.resize.bind(this);
    this.loop = this.loop.bind(this);
    window.addEventListener("resize", this.resize, { passive: true });
    this.resize();
  }

  resize() {
    const { ctx, width, height } = setupCanvas(this.canvas);
    this.ctx = ctx;
    this.width = width;
    this.height = height;
    if (this.reduced) this.drawStatic();
  }

  drawStatic() {
    const ctx = this.ctx;
    if (!ctx) return;
    ctx.clearRect(0, 0, this.width, this.height);
    const gradient = ctx.createRadialGradient(
      this.width * 0.5,
      this.height * 0.35,
      0,
      this.width * 0.5,
      this.height * 0.35,
      this.width * 0.6
    );
    gradient.addColorStop(0, "rgba(232, 200, 119, 0.18)");
    gradient.addColorStop(1, "rgba(232, 200, 119, 0)");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, this.width, this.height);
  }

  start() {
    if (this.running) return;
    this.running = true;
    if (this.reduced) {
      this.drawStatic();
      return;
    }
    this.last = performance.now();
    this.spawnBurst(this.width * 0.5, this.height * 0.28, 1.3);
    this.nextBurst = this.last + 500;
    this.raf = requestAnimationFrame(this.loop);
  }

  stop() {
    this.running = false;
    if (this.raf !== null) {
      cancelAnimationFrame(this.raf);
      this.raf = null;
    }
  }

  spawnBurst(x, y, scale = 1) {
    const count = Math.round(46 * scale);
    const color = FX_COLORS[(Math.random() * FX_COLORS.length) | 0];
    const second = FX_COLORS[(Math.random() * FX_COLORS.length) | 0];
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.15;
      const speed = (55 + Math.random() * 150) * scale;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1,
        decay: 0.45 + Math.random() * 0.4,
        size: 1 + Math.random() * 2.2,
        color: Math.random() > 0.5 ? color : second,
        gravity: 34,
        streak: Math.random() > 0.65,
      });
    }
  }

  loop(now) {
    if (!this.running) return;
    const dt = Math.min(50, now - this.last) / 1000;
    this.last = now;
    this.time += dt;

    if (now > this.nextBurst) {
      const x = this.width * (0.18 + Math.random() * 0.64);
      const y = this.height * (0.16 + Math.random() * 0.38);
      this.spawnBurst(x, y, 0.55 + Math.random() * 0.55);
      this.nextBurst = now + 700 + Math.random() * 900;
    }

    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.width, this.height);
    ctx.globalCompositeOperation = "lighter";

    for (const p of this.particles) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.985;
      p.vy = p.vy * 0.985 + p.gravity * dt;
      p.life -= p.decay * dt;

      if (p.life <= 0) continue;
      const alpha = clamp(p.life, 0, 1);
      ctx.strokeStyle = `rgba(${p.color}, ${alpha})`;
      ctx.fillStyle = `rgba(${p.color}, ${alpha})`;
      ctx.beginPath();
      if (p.streak) {
        ctx.lineWidth = p.size * 0.8;
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x - p.vx * 0.035, p.y - p.vy * 0.035);
        ctx.stroke();
      } else {
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.globalCompositeOperation = "source-over";
    this.particles = this.particles.filter((p) => p.life > 0 && p.y < this.height + 30);
    if (this.particles.length > 520) this.particles.splice(0, this.particles.length - 520);
    this.raf = requestAnimationFrame(this.loop);
  }

  destroy() {
    this.stop();
    window.removeEventListener("resize", this.resize);
    this.particles = [];
  }
}
