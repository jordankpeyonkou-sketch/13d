/**
 * Moteur audio.
 * - Une seule ambiance à la fois ; l'ancienne est toujours coupée avant.
 * - Ambiances synthétisées en Web Audio (aucun fichier lourd à charger).
 * - Musique principale optionnelle via CONFIG.audio.musicUrl.
 * - Le contexte audio n'est créé qu'après une interaction (politique navigateur).
 * - Préférences (actif / volume) persistées.
 */

import { CONFIG } from "./config.js";
import {
  getAudioEnabled,
  getVolume,
  setAudioEnabled,
  setVolume as persistVolume,
} from "./storage.js";
import { clamp } from "./utils.js";

const AMBIENCES = new Set([
  "night",
  "birds",
  "rain",
  "storm",
  "forest",
  "waves",
  "fire",
  "chimes",
  "wind",
  "clock",
  "choir",
  "snow",
  "abstract",
  "apotheosis",
]);

export class AudioEngine {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.compressor = null;
    this.ambienceBus = null;
    this.reverb = null;
    this.reverbSend = null;
    this.musicGain = null;
    this.musicSource = null;
    this.noiseBuffer = null;
    this.active = null;
    this.desired = null;
    this.enabled = getAudioEnabled();
    this.volume = getVolume();
    this.unlocked = false;
    this.music = null;
    this.onChange = null;
    this.hidden = false;

    this.handleVisibility = () => {
      if (!this.ctx) return;
      this.hidden = document.hidden;
      if (document.hidden) {
        this.ctx.suspend().catch(() => {});
        this.music?.pause();
      } else if (this.enabled) {
        this.ctx.resume().catch(() => {});
        this.music?.play().catch(() => {});
        if (this.desired && !this.active) this.startAmbience(this.desired, 0.8);
      }
    };
    document.addEventListener("visibilitychange", this.handleVisibility);
  }

  notify() {
    if (typeof this.onChange === "function") {
      this.onChange({ enabled: this.enabled, volume: this.volume, ambience: this.active?.name || null });
    }
  }

  /* ---------------- Initialisation ---------------- */

  async unlock() {
    this.unlocked = true;
    try {
      this.ensureContext();
      if (this.ctx && this.ctx.state === "suspended") await this.ctx.resume();
      if (this.enabled) {
        this.rampMaster(this.volume, 0.6);
        if (this.desired) this.startAmbience(this.desired, 1.4);
        this.startMusic();
      }
    } catch (error) {
      /* audio indisponible : l'expérience reste intacte */
    }
    this.notify();
  }

  ensureContext() {
    if (this.ctx) return this.ctx;
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return null;
    this.ctx = new AudioContextClass();

    this.master = this.ctx.createGain();
    this.master.gain.value = 0;
    this.master.connect(this.ctx.destination);

    // Un limiteur doux : musique et ambiances ne saturent jamais.
    this.compressor = this.ctx.createDynamicsCompressor();
    this.compressor.threshold.value = -18;
    this.compressor.knee.value = 24;
    this.compressor.ratio.value = 3;
    this.compressor.attack.value = 0.02;
    this.compressor.release.value = 0.3;
    this.compressor.connect(this.master);

    // Bus des ambiances : 70 % du volume global, sous la musique.
    this.ambienceBus = this.ctx.createGain();
    this.ambienceBus.gain.value = 0.7;
    this.ambienceBus.connect(this.compressor);

    // Une réverbération commune donne de l'espace aux sons synthétisés.
    this.reverb = this.ctx.createConvolver();
    this.reverb.buffer = this.makeImpulse(2.8, 2.5);
    this.reverbSend = this.ctx.createGain();
    this.reverbSend.gain.value = 0.16;
    this.reverbSend.connect(this.reverb);
    this.reverb.connect(this.compressor);

    // La musique passe par le graphe : fondu et volume maître partagés.
    this.musicGain = this.ctx.createGain();
    this.musicGain.gain.value = 0;
    this.musicGain.connect(this.compressor);

    this.noiseBuffer = this.makeNoiseBuffer();
    return this.ctx;
  }

  makeImpulse(seconds = 2.6, decay = 2.4) {
    const ctx = this.ctx;
    const length = Math.floor(ctx.sampleRate * seconds);
    const buffer = ctx.createBuffer(2, length, ctx.sampleRate);
    for (let channel = 0; channel < 2; channel += 1) {
      const data = buffer.getChannelData(channel);
      for (let i = 0; i < length; i += 1) {
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, decay);
      }
    }
    return buffer;
  }

  duckAmbience(amount = 0.5, seconds = 2.4) {
    if (!this.ctx || !this.ambienceBus) return;
    const now = this.ctx.currentTime;
    const target = this.ambienceBus.gain;
    target.cancelScheduledValues(now);
    target.setValueAtTime(target.value, now);
    target.linearRampToValueAtTime(clamp(amount, 0.05, 1), now + seconds);
  }

  fadeMusic(target, seconds = 2.4) {
    if (!this.ctx || !this.musicGain) return;
    const now = this.ctx.currentTime;
    const gain = this.musicGain.gain;
    gain.cancelScheduledValues(now);
    gain.setValueAtTime(gain.value, now);
    gain.linearRampToValueAtTime(clamp(target, 0, 1), now + seconds);
  }

  makeNoiseBuffer() {
    const ctx = this.ctx;
    const length = Math.floor(ctx.sampleRate * 3);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      last = last * 0.985 + white * 0.015;
      data[i] = last * 3.2;
    }
    return buffer;
  }

  rampMaster(value, seconds = 0.4) {
    if (!this.ctx || !this.master) return;
    const now = this.ctx.currentTime;
    this.master.gain.cancelScheduledValues(now);
    this.master.gain.setValueAtTime(this.master.gain.value, now);
    this.master.gain.linearRampToValueAtTime(clamp(value, 0, 1), now + seconds);
  }

  /* ---------------- Contrôles ---------------- */

  async setEnabled(enabled) {
    this.enabled = Boolean(enabled);
    setAudioEnabled(this.enabled);

    if (this.enabled) {
      this.unlock();
      if (this.desired) this.startAmbience(this.desired, 0.8);
      this.startMusic();
      this.rampMaster(this.volume, 0.5);
    } else {
      this.rampMaster(0, 0.45);
      this.stopMusic();
      window.setTimeout(() => {
        if (!this.enabled) this.stopAmbience(0.2);
      }, 520);
    }
    this.notify();
  }

  toggle() {
    return this.setEnabled(!this.enabled);
  }

  setVolume(value) {
    this.volume = clamp(Number(value) || 0, 0, 1);
    persistVolume(this.volume);
    if (this.ctx && this.enabled) {
      const now = this.ctx.currentTime;
      this.master.gain.cancelScheduledValues(now);
      this.master.gain.setValueAtTime(this.master.gain.value, now);
      this.master.gain.linearRampToValueAtTime(this.volume, now + 0.15);
    }
    if (this.music && !this.musicSource) this.music.volume = this.volume * CONFIG.audio.musicVolume;
    this.notify();
  }

  /* ---------------- Musique ---------------- */

  startMusic() {
    if (!this.enabled || !CONFIG.audio.musicUrl) return;
    if (!this.music) {
      this.music = new Audio(CONFIG.audio.musicUrl);
      this.music.loop = true;
      this.music.preload = "auto";
      this.music.volume = 1;
    }
    if (this.hidden) return;

    if (this.ctx && this.musicGain && !this.musicSource) {
      try {
        this.musicSource = this.ctx.createMediaElementSource(this.music);
        this.musicSource.connect(this.musicGain);
        this.music.volume = 1;
      } catch (error) {
        this.musicSource = null;
      }
    }
    if (!this.musicSource) this.music.volume = this.volume * CONFIG.audio.musicVolume;

    this.music.play().catch(() => {});
    if (this.musicSource) this.fadeMusic(CONFIG.audio.musicVolume, 4);
    this.duckAmbience(0.7, 3);
  }

  stopMusic(fade = 1.4) {
    if (!this.music) return;
    if (!this.musicSource) {
      try { this.music.pause(); } catch (error) {}
      this.duckAmbience(0.7, 1.2);
      return;
    }
    this.fadeMusic(0, fade);
    this.duckAmbience(0.7, fade + 0.8);
    const music = this.music;
    window.setTimeout(() => {
      if (this.music === music && !this.enabled) {
        try { music.pause(); } catch (error) {}
      }
    }, fade * 1000 + 90);
  }

  /* ---------------- Ambiances ---------------- */

  playAmbience(name) {
    this.desired = AMBIENCES.has(name) ? name : "night";
    if (!this.enabled || !this.unlocked) return;
    if (!this.ensureContext()) return;
    if (this.ctx.state === "suspended") this.ctx.resume().catch(() => {});
    if (this.active && this.active.name === this.desired) return;
    this.startAmbience(this.desired, 2.2);
    this.notify();
  }

  startAmbience(name, fade = 1.1) {
    if (!this.ctx || !this.enabled || this.hidden) return;
    const builder = this.builders()[name];
    if (!builder) return;

    this.stopAmbience(1.6);

    const gain = this.ctx.createGain();
    const now = this.ctx.currentTime;
    gain.gain.setValueAtTime(0, now);
    gain.connect(this.ambienceBus || this.master);
    if (this.reverbSend) gain.connect(this.reverbSend);
    const api = { name, gain, nodes: [gain], timers: [], starts: [], stopped: false };

    try {
      builder.call(this, api);
    } catch (error) {
      api.nodes.forEach((node) => {
        try { node.disconnect(); } catch (e) {}
      });
      return;
    }

    gain.gain.linearRampToValueAtTime(1, now + fade);
    this.active = api;
    this.notify();
  }

  stopAmbience(fade = 0.8) {
    const api = this.active;
    if (!api) return;
    this.active = null;
    api.stopped = true;
    api.timers.forEach((timer) => window.clearTimeout(timer));
    api.timers = [];

    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    try {
      api.gain.gain.cancelScheduledValues(now);
      api.gain.gain.setValueAtTime(api.gain.gain.value, now);
      api.gain.gain.linearRampToValueAtTime(0.0001, now + fade);
    } catch (error) {
      /* ignoré */
    }
    window.setTimeout(() => {
      api.nodes.forEach((node) => {
        try { node.stop?.(); } catch (e) {}
        try { node.disconnect(); } catch (e) {}
      });
    }, fade * 1000 + 80);
    this.notify();
  }

  /* ---------------- Briques sonores ---------------- */

  noiseSource(api) {
    const source = this.ctx.createBufferSource();
    source.buffer = this.noiseBuffer;
    source.loop = true;
    source.start();
    api.nodes.push(source);
    return source;
  }

  osc(api, type, frequency) {
    const osc = this.ctx.createOscillator();
    osc.type = type;
    osc.frequency.value = frequency;
    osc.start();
    api.nodes.push(osc);
    return osc;
  }

  gain(api, value = 0) {
    const gain = this.ctx.createGain();
    gain.gain.value = value;
    api.nodes.push(gain);
    return gain;
  }

  filter(api, type, frequency, q = 0.7) {
    const filter = this.ctx.createBiquadFilter();
    filter.type = type;
    filter.frequency.value = frequency;
    filter.Q.value = q;
    api.nodes.push(filter);
    return filter;
  }

  lfo(api, rate, depth, param) {
    const osc = this.osc(api, "sine", rate);
    const gain = this.gain(api, depth);
    osc.connect(gain).connect(param);
    return { osc, gain };
  }

  /** Planifie une fonction répétée à intervalle aléatoire, nettoyable. */
  every(api, minMs, maxMs, fn) {
    const tick = () => {
      if (api.stopped) return;
      try { fn(); } catch (error) { /* ignoré */ }
      const timer = window.setTimeout(tick, minMs + Math.random() * (maxMs - minMs));
      api.timers.push(timer);
    };
    const timer = window.setTimeout(tick, minMs + Math.random() * (maxMs - minMs));
    api.timers.push(timer);
  }

  chirp(api, { freq = 2200, spread = 900, duration = 0.16, volume = 0.014 } = {}) {
    const now = this.ctx.currentTime;
    const osc = this.osc(api, "sine", freq);
    const gain = this.gain(api, 0);
    const panner = this.ctx.createStereoPanner ? this.ctx.createStereoPanner() : null;
    if (panner) {
      panner.pan.value = Math.random() * 1.4 - 0.7;
      api.nodes.push(panner);
    }
    osc.connect(gain);
    if (panner) gain.connect(panner).connect(api.gain);
    else gain.connect(api.gain);

    const f0 = freq + Math.random() * 400;
    osc.frequency.setValueAtTime(f0, now);
    osc.frequency.exponentialRampToValueAtTime(f0 + spread, now + duration * 0.35);
    osc.frequency.exponentialRampToValueAtTime(f0 - spread * 0.35, now + duration);
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration + 0.05);
    osc.stop(now + duration + 0.08);
    window.setTimeout(() => {
      try { osc.disconnect(); gain.disconnect(); panner?.disconnect(); } catch (e) {}
    }, (duration + 0.2) * 1000);
  }

  bell(api, frequency, volume = 0.025, duration = 2.4) {
    const now = this.ctx.currentTime;
    const partials = [1, 2.01, 2.98, 4.2];
    partials.forEach((ratio, index) => {
      const osc = this.osc(api, "sine", frequency * ratio);
      const gain = this.gain(api, 0);
      osc.connect(gain).connect(api.gain);
      const amp = volume / (index + 1.3);
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(amp, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration / (index * 0.6 + 1));
      osc.stop(now + duration + 0.1);
      window.setTimeout(() => {
        try { osc.disconnect(); gain.disconnect(); } catch (e) {}
      }, (duration + 0.2) * 1000);
    });
  }

  pad(api, frequencies, volume = 0.02, type = "sine") {
    const now = this.ctx.currentTime;
    const bus = this.gain(api, 0);
    bus.connect(api.gain);
    bus.gain.setValueAtTime(0, now);
    bus.gain.linearRampToValueAtTime(volume, now + 2.5);
    frequencies.forEach((frequency, index) => {
      const osc = this.osc(api, type, frequency);
      const detune = this.osc(api, "sine", 0.05 + index * 0.017);
      const detuneGain = this.gain(api, 1.6 + index * 0.4);
      detune.connect(detuneGain).connect(osc.detune);
      osc.connect(bus);
    });
    return bus;
  }

  /* ---------------- Constructeurs ---------------- */

  builders() {
    return {
      night: (api) => {
        this.pad(api, [110, 164.81, 220], 0.018, "sine");
        const crickets = this.gain(api, 0.012);
        const filter = this.filter(api, "highpass", 1800);
        crickets.connect(filter).connect(api.gain);
        this.every(api, 900, 2400, () => {
          const now = this.ctx.currentTime;
          const osc = this.osc(api, "sine", 3200 + Math.random() * 600);
          const g = this.gain(api, 0);
          osc.connect(g).connect(crickets);
          g.gain.setValueAtTime(0, now);
          g.gain.linearRampToValueAtTime(1, now + 0.01);
          g.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);
          osc.stop(now + 0.14);
        });
      },

      birds: (api) => {
        const wind = this.noiseSource(api);
        const lp = this.filter(api, "lowpass", 500);
        const g = this.gain(api, 0.035);
        wind.connect(lp).connect(g).connect(api.gain);
        this.every(api, 900, 2800, () => this.chirp(api));
        this.every(api, 2600, 5200, () =>
          this.chirp(api, { freq: 1500, spread: 500, duration: 0.22, volume: 0.01 })
        );
        this.every(api, 1600, 3200, () => this.chirp(api, { freq: 2800, spread: 700, volume: 0.008 }));
      },

      rain: (api) => {
        const source = this.noiseSource(api);
        const hp = this.filter(api, "highpass", 700);
        const lp = this.filter(api, "lowpass", 7000);
        const g = this.gain(api, 0.13);
        source.connect(hp).connect(lp).connect(g).connect(api.gain);
        const body = this.noiseSource(api);
        const lp2 = this.filter(api, "lowpass", 420);
        const g2 = this.gain(api, 0.05);
        body.connect(lp2).connect(g2).connect(api.gain);
        this.every(api, 700, 2600, () => {
          const now = this.ctx.currentTime;
          const drop = this.osc(api, "sine", 1800 + Math.random() * 1400);
          const dg = this.gain(api, 0);
          drop.connect(dg).connect(api.gain);
          dg.gain.setValueAtTime(0, now);
          dg.gain.linearRampToValueAtTime(0.003, now + 0.005);
          dg.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);
          drop.stop(now + 0.08);
        });
      },

      storm: (api) => {
        this.builders().rain(api);
        const rumble = this.osc(api, "sine", 42);
        const rg = this.gain(api, 0.035);
        rumble.connect(rg).connect(api.gain);
        this.lfo(api, 0.09, 8, rumble.frequency);
        this.every(api, 6000, 13000, () => {
          const now = this.ctx.currentTime;
          const src = this.noiseSource(api);
          const lp = this.filter(api, "lowpass", 180);
          const g = this.gain(api, 0);
          src.connect(lp).connect(g).connect(api.gain);
          g.gain.setValueAtTime(0, now);
          g.gain.linearRampToValueAtTime(0.18, now + 0.08);
          g.gain.exponentialRampToValueAtTime(0.0001, now + 2.4);
          src.stop(now + 2.5);
        });
      },

      forest: (api) => {
        const wind = this.noiseSource(api);
        const bp = this.filter(api, "bandpass", 380, 0.8);
        const g = this.gain(api, 0.045);
        wind.connect(bp).connect(g).connect(api.gain);
        this.every(api, 1800, 5200, () => this.chirp(api, { freq: 1900, spread: 500, volume: 0.008 }));
        this.every(api, 2200, 6000, () => this.chirp(api, { freq: 3100, spread: 900, volume: 0.006 }));
        this.every(api, 3000, 7000, () => {
          const now = this.ctx.currentTime;
          const rustle = this.noiseSource(api);
          const f = this.filter(api, "highpass", 2400);
          const rg = this.gain(api, 0);
          rustle.connect(f).connect(rg).connect(api.gain);
          rg.gain.setValueAtTime(0, now);
          rg.gain.linearRampToValueAtTime(0.012, now + 0.08);
          rg.gain.exponentialRampToValueAtTime(0.0001, now + 0.5);
          rustle.stop(now + 0.6);
        });
      },

      waves: (api) => {
        const source = this.noiseSource(api);
        const lp = this.filter(api, "lowpass", 800);
        const g = this.gain(api, 0.07);
        source.connect(lp).connect(g).connect(api.gain);
        this.lfo(api, 0.075, 0.05, g.gain);
        this.lfo(api, 0.05, 320, lp.frequency);
        const deep = this.noiseSource(api);
        const lp2 = this.filter(api, "lowpass", 200);
        const g2 = this.gain(api, 0.035);
        deep.connect(lp2).connect(g2).connect(api.gain);
      },

      fire: (api) => {
        const source = this.noiseSource(api);
        const lp = this.filter(api, "lowpass", 600);
        const g = this.gain(api, 0.05);
        source.connect(lp).connect(g).connect(api.gain);
        this.lfo(api, 0.8, 0.02, g.gain);
        this.every(api, 90, 340, () => {
          const now = this.ctx.currentTime;
          const crackle = this.noiseSource(api);
          const bp = this.filter(api, "bandpass", 1200 + Math.random() * 2600, 1.2);
          const cg = this.gain(api, 0);
          crackle.connect(bp).connect(cg).connect(api.gain);
          cg.gain.setValueAtTime(0, now);
          cg.gain.linearRampToValueAtTime(0.01 + Math.random() * 0.02, now + 0.004);
          cg.gain.exponentialRampToValueAtTime(0.0001, now + 0.04 + Math.random() * 0.08);
          crackle.stop(now + 0.15);
        });
      },

      chimes: (api) => {
        this.pad(api, [220, 329.63, 440], 0.009, "sine");
        this.every(api, 1800, 4200, () => {
          const notes = [523.25, 659.25, 783.99, 880, 1046.5];
          this.bell(api, notes[(Math.random() * notes.length) | 0], 0.012, 2.8);
        });
      },

      wind: (api) => {
        const source = this.noiseSource(api);
        const bp = this.filter(api, "bandpass", 500, 0.7);
        const g = this.gain(api, 0.09);
        source.connect(bp).connect(g).connect(api.gain);
        this.lfo(api, 0.06, 340, bp.frequency);
        this.lfo(api, 0.04, 0.035, g.gain);
      },

      clock: (api) => {
        const pad = this.pad(api, [130.81, 196], 0.01, "triangle");
        this.every(api, 1000, 1000, () => {
          const now = this.ctx.currentTime;
          const tick = this.noiseSource(api);
          const bp = this.filter(api, "bandpass", 2800, 2);
          const g = this.gain(api, 0);
          tick.connect(bp).connect(g).connect(api.gain);
          g.gain.setValueAtTime(0, now);
          g.gain.linearRampToValueAtTime(0.02, now + 0.002);
          g.gain.exponentialRampToValueAtTime(0.0001, now + 0.03);
          tick.stop(now + 0.05);
        });
        this.every(api, 4000, 4000, () => {
          const now = this.ctx.currentTime;
          const osc = this.osc(api, "sine", 880);
          const g = this.gain(api, 0);
          osc.connect(g).connect(api.gain);
          g.gain.setValueAtTime(0, now);
          g.gain.linearRampToValueAtTime(0.008, now + 0.01);
          g.gain.exponentialRampToValueAtTime(0.0001, now + 1.2);
          osc.stop(now + 1.3);
        });
      },

      choir: (api) => {
        this.pad(api, [146.83, 220, 293.66, 440], 0.018, "triangle");
        const shimmer = this.noiseSource(api);
        const bp = this.filter(api, "bandpass", 1200, 0.9);
        const g = this.gain(api, 0.012);
        shimmer.connect(bp).connect(g).connect(api.gain);
        this.lfo(api, 0.08, 600, bp.frequency);
        this.every(api, 4000, 8000, () => this.bell(api, 587.33, 0.007, 3.2));
      },

      snow: (api) => {
        this.builders().wind(api);
        this.every(api, 2400, 5200, () => {
          const notes = [880, 1046.5, 1318.5, 1567.98];
          this.bell(api, notes[(Math.random() * notes.length) | 0], 0.005, 3);
        });
      },

      abstract: (api) => {
        this.pad(api, [98, 146.83, 196, 246.94], 0.014, "sine");
        this.lfo(api, 0.03, 0.006, api.gain.gain);
        this.every(api, 3200, 7000, () => this.bell(api, 329.63, 0.007, 3.5));
      },

      apotheosis: (api) => {
        this.pad(api, [130.81, 196, 261.63, 329.63, 392], 0.02, "sine");
        this.pad(api, [523.25, 659.25, 783.99], 0.009, "triangle");
        this.every(api, 900, 1700, () => {
          const notes = [523.25, 659.25, 783.99, 1046.5];
          this.bell(api, notes[(Math.random() * notes.length) | 0], 0.011, 2.6);
        });
        this.every(api, 2600, 4600, () => this.chirp(api, { freq: 2400, spread: 800, volume: 0.004 }));
      },
    };
  }
}
