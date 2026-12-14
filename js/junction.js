/**
 * JONCTIONS ENTRE LES SCÈNES
 * ---------------------------------------------------------------------------
 * Dix transitions plein écran dessinées sur un canvas 2D : lightWipe,
 * fogDissolve, inkBleed, doorPush, prismSplit, radialBloom, curtain,
 * verticalSeam, timelapse, lanternRise.
 *
 * Le principe est toujours le même : un voile couvre l'écran, la scène est
 * remplacée à couvert, puis le voile se retire. Les durées raccourcissent sur
 * téléphone et en qualité moyenne ou basse. Sous `prefers-reduced-motion`,
 * simple fondu de 600 ms.
 */

import { prefersReducedMotion, currentQuality } from "./motion.js";

const TAU = Math.PI * 2;

/* Durées adaptées à l'appareil : la transition reste une respiration, mais
   courte sur téléphone pour que le poème apparaisse vite. */
function phaseDurations() {
  const quality = currentQuality();
  if (quality === "low") return [260, 240];
  if (quality === "mid") return [380, 340];
  return [820, 740];
}

function easeInOut(value) {
  return value < 0.5
    ? 2 * value * value
    : 1 - ((-2 * value + 2) ** 2) / 2;
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function rgba(hex, alpha) {
  const value = String(hex || "#000").replace("#", "");
  const full = value.length === 3 ? value.split("").map((c) => c + c).join("") : value;
  const int = Number.parseInt(full, 16);
  if (!Number.isFinite(int)) return `rgba(0,0,0,${alpha})`;
  return `rgba(${(int >> 16) & 255}, ${(int >> 8) & 255}, ${int & 255}, ${alpha})`;
}

function fill(ctx, w, h, color, alpha) {
  if (alpha <= 0) return;
  ctx.globalAlpha = clamp(alpha, 0, 1);
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, w, h);
  ctx.globalAlpha = 1;
}

export class Junction {
  constructor() {
    this.canvas = null;
    this.ctx = null;
    this.running = false;
    this.token = 0;
    this.width = 0;
    this.height = 0;
    this.resize = this.resize.bind(this);
  }

  mount() {
    if (this.canvas) return;
    const canvas = document.createElement("canvas");
    canvas.className = "junction-canvas";
    canvas.setAttribute("aria-hidden", "true");
    canvas.hidden = true;
    document.body.appendChild(canvas);
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d", { alpha: true });
    window.addEventListener("resize", this.resize, { passive: true });
  }

  resize() {
    if (!this.canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, currentQuality() === "high" ? 1.5 : 1);
    const width = Math.round(window.innerWidth * dpr);
    const height = Math.round(window.innerHeight * dpr);
    if (width === this.width && height === this.height) return;
    this.width = width;
    this.height = height;
    this.canvas.width = width;
    this.canvas.height = height;
    const scale = dpr;
    this.ctx.setTransform(scale, 0, 0, scale, 0, 0);
    this.cssWidth = window.innerWidth;
    this.cssHeight = window.innerHeight;
  }

  draw(name, palette, coverage, time) {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const w = this.cssWidth || window.innerWidth;
    const h = this.cssHeight || window.innerHeight;
    const colors = palette?.length ? palette : ["#0a1023", "#ffd58a", "#bfe6ff", "#ffffff"];
    const p = clamp(coverage, 0, 1);
    ctx.clearRect(0, 0, w, h);
    ctx.globalCompositeOperation = "source-over";
    const painter = this[`paint_${name}`] || this.paint_fogDissolve;
    painter.call(this, ctx, w, h, p, colors, time);
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;
  }

  async play(name, swap, palette = []) {
    if (this.running) {
      swap();
      return;
    }
    this.mount();
    this.resize();
    this.running = true;
    const token = ++this.token;
    const reduced = prefersReducedMotion();
    this.canvas.hidden = false;

    if (reduced) {
      await this.fade(token, palette[3] || "#0a1023", 0, 1, 300);
      if (this.token !== token) return;
      swap();
      await this.fade(token, palette[3] || "#0a1023", 1, 0, 300);
      if (this.token !== token) return;
      this.finish(token);
      return;
    }

    const [cover, uncover] = phaseDurations();
    await this.phase(token, name, palette, "cover", cover);
    if (this.token !== token) return;
    swap();
    await new Promise((resolve) => setTimeout(resolve, 40));
    await this.phase(token, name, palette, "uncover", uncover);
    if (this.token !== token) return;
    this.finish(token);
  }

  phase(token, name, palette, direction, duration) {
    return new Promise((resolve) => {
      const start = performance.now();
      const step = (now) => {
        if (this.token !== token) {
          resolve();
          return;
        }
        const linear = Math.min(1, (now - start) / duration);
        const eased = easeInOut(linear);
        let coverage;
        if (direction === "cover") coverage = eased;
        else if (direction === "uncover") coverage = 1 - eased;
        else coverage = linear;
        this.draw(name, palette, coverage, now / 1000);
        if (linear < 1) requestAnimationFrame(step);
        else resolve();
      };
      requestAnimationFrame(step);
    });
  }

  fade(token, color, from, to, duration) {
    return new Promise((resolve) => {
      const start = performance.now();
      const step = (now) => {
        if (this.token !== token) {
          resolve();
          return;
        }
        const linear = Math.min(1, (now - start) / duration);
        const alpha = from + (to - from) * easeInOut(linear);
        const ctx = this.ctx;
        const w = this.cssWidth || window.innerWidth;
        const h = this.cssHeight || window.innerHeight;
        ctx.clearRect(0, 0, w, h);
        fill(ctx, w, h, color, alpha);
        if (linear < 1) requestAnimationFrame(step);
        else resolve();
      };
      requestAnimationFrame(step);
    });
  }

  finish(token) {
    if (this.token !== token) return;
    this.running = false;
    this.canvas.hidden = true;
    this.ctx?.clearRect(0, 0, this.width, this.height);
  }

  cancel() {
    this.token += 1;
    this.running = false;
    if (this.canvas) this.canvas.hidden = true;
  }

  /* --- Les dix peintures ------------------------------------------------ */

  paint_lightWipe(ctx, w, h, p, colors) {
    const edge = w * (1.15 - p * 1.3);
    const gradient = ctx.createLinearGradient(edge, 0, edge + w * 0.75, h);
    gradient.addColorStop(0, rgba(colors[3], clamp(p * 1.2, 0, 1)));
    gradient.addColorStop(0.45, rgba(colors[1], p));
    gradient.addColorStop(1, rgba(colors[0], p));
    ctx.globalAlpha = 1;
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, w, h);
    const bloom = ctx.createRadialGradient(edge, h * 0.45, 0, edge, h * 0.45, w * 0.7);
    bloom.addColorStop(0, rgba("#ffffff", p * 0.8));
    bloom.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = bloom;
    ctx.fillRect(0, 0, w, h);
  }

  paint_fogDissolve(ctx, w, h, p, colors, time) {
    fill(ctx, w, h, rgba(colors[0], 1), p * 0.9);
    for (let index = 0; index < 14; index += 1) {
      const x = (0.5 + 0.5 * Math.sin(time * 0.08 + index * 2.1)) * w;
      const y = (0.5 + 0.5 * Math.cos(time * 0.06 + index * 1.3)) * h;
      const radius = w * (0.22 + (index % 4) * 0.09);
      const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
      const color = colors[1 + (index % 3)];
      gradient.addColorStop(0, rgba(color, p * 0.3));
      gradient.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, w, h);
    }
    fill(ctx, w, h, rgba(colors[0], 1), p * 0.18);
  }

  paint_inkBleed(ctx, w, h, p, colors, time) {
    const cx = w * 0.28;
    const cy = h * 0.68;
    const maxRadius = Math.hypot(w, h) * 0.82;
    const radius = p * maxRadius;
    ctx.beginPath();
    const steps = 72;
    for (let step = 0; step <= steps; step += 1) {
      const angle = (step / steps) * TAU;
      const wobble =
        1 +
        0.05 * Math.sin(angle * 5 + time * 0.4) +
        0.035 * Math.sin(angle * 9 - time * 0.25);
      const x = cx + Math.cos(angle) * radius * wobble;
      const y = cy + Math.sin(angle) * radius * wobble;
      if (step === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fillStyle = rgba(colors[0], 1);
    ctx.globalAlpha = clamp(p * 1.2, 0, 1);
    ctx.fill();
    ctx.globalAlpha = 1;
    const inner = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(1, radius * 0.7));
    inner.addColorStop(0, rgba(colors[1], 0.18 * p));
    inner.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = inner;
    ctx.fillRect(0, 0, w, h);
  }

  paint_doorPush(ctx, w, h, p, colors) {
    const panel = (w / 2) * p;
    const gradientLeft = ctx.createLinearGradient(0, 0, panel, 0);
    gradientLeft.addColorStop(0, rgba(colors[0], 1));
    gradientLeft.addColorStop(1, rgba(colors[1], 0.78));
    ctx.fillStyle = gradientLeft;
    ctx.fillRect(0, 0, panel + 1, h);
    const gradientRight = ctx.createLinearGradient(w, 0, w - panel, 0);
    gradientRight.addColorStop(0, rgba(colors[0], 1));
    gradientRight.addColorStop(1, rgba(colors[1], 0.78));
    ctx.fillStyle = gradientRight;
    ctx.fillRect(w - panel - 1, 0, panel + 1, h);
    const seam = ctx.createLinearGradient(w / 2 - 30, 0, w / 2 + 30, 0);
    seam.addColorStop(0, "rgba(255,255,255,0)");
    seam.addColorStop(0.5, rgba(colors[2], 0.9 * p));
    seam.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = seam;
    ctx.fillRect(w / 2 - 30, 0, 60, h);
    ctx.fillStyle = rgba("#ffffff", 0.85 * p);
    ctx.fillRect(w / 2 - 1.3, 0, 2.6, h);
  }

  paint_prismSplit(ctx, w, h, p, colors) {
    fill(ctx, w, h, rgba(colors[0], 1), p);
    const bar = w * 0.16;
    for (let index = 0; index < 8; index += 1) {
      const x = ((index / 8) * 1.2 - 0.1) * w;
      const shift = (index % 3) * 9 * p;
      ctx.globalAlpha = p * 0.3;
      ctx.fillStyle = index % 3 === 0 ? "#ff3355" : index % 3 === 1 ? "#33ffcc" : "#5577ff";
      ctx.fillRect(x + shift, 0, bar, h);
    }
    ctx.globalAlpha = 1;
    const glow = ctx.createLinearGradient(0, 0, w, h);
    glow.addColorStop(0, rgba(colors[2], 0.4 * p));
    glow.addColorStop(0.5, rgba(colors[1], 0.12 * p));
    glow.addColorStop(1, rgba(colors[3], 0.4 * p));
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);
  }

  paint_radialBloom(ctx, w, h, p, colors) {
    const maxRadius = Math.hypot(w, h) * 0.7;
    const radius = p * maxRadius;
    const cx = w * 0.5;
    const cy = h * 0.62;
    const gradient = ctx.createRadialGradient(cx, cy, Math.max(0, radius * 0.55), cx, cy, Math.max(1, radius));
    gradient.addColorStop(0, rgba(colors[1], p));
    gradient.addColorStop(0.62, rgba(colors[1], p * 0.9));
    gradient.addColorStop(0.94, rgba(colors[3], p));
    gradient.addColorStop(1, rgba(colors[0], p));
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(cx, cy, Math.max(1, radius), 0, TAU);
    ctx.fill();
    if (p > 0.55) {
      fill(ctx, w, h, rgba(colors[3], 1), (p - 0.55) * 1.6);
    }
  }

  paint_curtain(ctx, w, h, p, colors) {
    const panel = (w / 2) * p;
    const paintPanel = (x, width, direction) => {
      const gradient = ctx.createLinearGradient(x, 0, x + width, 0);
      gradient.addColorStop(0, rgba(colors[0], 1));
      gradient.addColorStop(0.5, rgba(colors[1], 0.85));
      gradient.addColorStop(1, rgba(colors[0], 1));
      ctx.fillStyle = gradient;
      ctx.fillRect(x, 0, width, h);
      for (let fold = 0; fold < 7; fold += 1) {
        const foldX = x + (fold / 7) * width;
        const shade = ctx.createLinearGradient(foldX, 0, foldX + width / 7, 0);
        shade.addColorStop(0, "rgba(0,0,0,0.24)");
        shade.addColorStop(0.5, "rgba(255,255,255,0.06)");
        shade.addColorStop(1, "rgba(0,0,0,0.24)");
        ctx.fillStyle = shade;
        ctx.fillRect(foldX, 0, width / 7, h);
      }
      ctx.fillStyle = rgba("#ffffff", 0.12);
      ctx.fillRect(direction > 0 ? x + width - 1.5 : x, 0, 1.5, h);
    };
    paintPanel(0, panel + 1, 1);
    paintPanel(w - panel - 1, panel + 1, -1);
  }

  paint_verticalSeam(ctx, w, h, p, colors) {
    fill(ctx, w, h, rgba(colors[0], 1), p * 0.85);
    const width = Math.max(2, w * p * 1.1);
    const gradient = ctx.createLinearGradient(w / 2 - width / 2, 0, w / 2 + width / 2, 0);
    gradient.addColorStop(0, "rgba(255,255,255,0)");
    gradient.addColorStop(0.5, rgba(colors[3], clamp(p * 1.4, 0, 1)));
    gradient.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = gradient;
    ctx.fillRect(w / 2 - width / 2, 0, width, h);
    ctx.fillStyle = rgba(colors[2], p * 0.5);
    ctx.fillRect(w / 2 - width * 0.18, 0, width * 0.36, h);
  }

  paint_timelapse(ctx, w, h, p, colors, time) {
    fill(ctx, w, h, rgba(colors[0], 1), p);
    const shift = (time * 0.04) % 1;
    const gradient = ctx.createLinearGradient(0, -h + h * 2 * p, 0, h);
    gradient.addColorStop(0, rgba(colors[3], p));
    gradient.addColorStop(0.4, rgba(colors[2], p));
    gradient.addColorStop(0.7, rgba(colors[1], p));
    gradient.addColorStop(1, rgba(colors[0], p));
    ctx.globalAlpha = 0.85;
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, w, h);
    ctx.globalAlpha = 1;
    for (let index = 0; index < 26; index += 1) {
      const angle = (index / 26) * TAU + time * 0.02 + shift;
      const radius = (0.2 + (index % 5) * 0.16) * h;
      const x = w / 2 + Math.cos(angle) * radius;
      const y = h * 0.28 + Math.sin(angle) * radius;
      ctx.strokeStyle = rgba(colors[3], p * 0.35);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - Math.cos(angle) * 22, y - Math.sin(angle) * 22);
      ctx.stroke();
    }
  }

  paint_lanternRise(ctx, w, h, p, colors, time) {
    fill(ctx, w, h, rgba(colors[3], 1), p * 0.96);
    for (let index = 0; index < 22; index += 1) {
      const seed = index * 137.5;
      const drift = Math.sin(time * 0.5 + index) * w * 0.04;
      const x = ((index * 0.173 + 0.08) % 1) * w + drift;
      const rise = ((index * 0.137 + time * 0.05) % 1) * h;
      const y = h - rise * h * 0.9;
      const radius = w * (0.02 + (index % 4) * 0.008);
      const glow = ctx.createRadialGradient(x, y, 0, x, y, radius * 4);
      glow.addColorStop(0, rgba(colors[1], p * 0.9));
      glow.addColorStop(0.3, rgba(colors[2], p * 0.4));
      glow.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = glow;
      ctx.fillRect(x - radius * 4, y - radius * 4, radius * 8, radius * 8);
      ctx.fillStyle = rgba(colors[2], p * 0.85);
      ctx.beginPath();
      ctx.ellipse(x, y, radius * 0.8, radius, 0, 0, TAU);
      ctx.fill();
    }
    const warm = ctx.createLinearGradient(0, h, 0, h * 0.5);
    warm.addColorStop(0, rgba(colors[1], p * 0.5));
    warm.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = warm;
    ctx.fillRect(0, 0, w, h);
  }
}

export function exitJunctionFor(poem) {
  return poem?.junction || "fogDissolve";
}
