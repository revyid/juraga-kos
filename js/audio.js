// Juragan Kos v1.0 — Adaptive WebAudio Engine (4-Time BGM, Rain/City Ambience, Diegetic SFX, 4-Channel Mixer)
(function (global) {
  'use strict';

  const SCALES = {
    pagi:  [261.63, 293.66, 329.63, 392.00, 440.00, 523.25], // C major pentatonic warm acoustic
    siang: [293.66, 329.63, 369.99, 440.00, 493.88, 587.33], // D major bright urban
    sore:  [220.00, 261.63, 293.66, 329.63, 392.00, 440.00], // A minor / C sunset warm
    malam: [196.00, 220.00, 261.63, 293.66, 329.63, 392.00]  // Soft lo-fi evening
  };

  const JKAudio = {
    ctx: null,
    ready: false,
    muted: false,
    vol: { master: 0.7, bgm: 0.45, sfx: 0.75, ambience: 0.45 },
    timeOfDay: 'pagi',
    weather: 'cerah',
    bgmTimer: null,
    ambNode: null,
    ambGain: null,
    stepIdx: 0,

    init() {
      if (this.ready) {
        if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
        return;
      }
      const AC = global.AudioContext || global.webkitAudioContext;
      if (!AC) return;
      try {
        this.ctx = new AC();
        this.ready = true;
        this.startBGM();
        this.setupAmbience();
      } catch (_) {}
    },

    setVolumes(v) {
      this.vol = { ...this.vol, ...v };
      if (this.ambGain && this.ctx) {
        const target = this.muted ? 0 : this.getAmbTarget();
        this.ambGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.2);
      }
    },

    toggleMute() {
      this.muted = !this.muted;
      this.setVolumes({});
      return this.muted;
    },

    setMood(timeOfDay, weather) {
      this.timeOfDay = SCALES[timeOfDay] ? timeOfDay : 'pagi';
      this.weather = weather || 'cerah';
      if (this.ambGain && this.ctx) {
        const target = this.muted ? 0 : this.getAmbTarget();
        this.ambGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.5);
      }
    },

    getAmbTarget() {
      const base = this.vol.master * this.vol.ambience;
      if (this.weather === 'badai') return base * 0.22;
      if (this.weather === 'hujan') return base * 0.14;
      return base * 0.025;
    },

    setupAmbience() {
      if (!this.ctx) return;
      try {
        const len = this.ctx.sampleRate * 2;
        const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
        const data = buf.getChannelData(0);
        let b0 = 0, b1 = 0, b2 = 0;
        for (let i = 0; i < len; i++) {
          const w = Math.random() * 2 - 1;
          b0 = 0.997 * b0 + w * 0.029;
          b1 = 0.985 * b1 + w * 0.032;
          b2 = 0.950 * b2 + w * 0.048;
          data[i] = (b0 + b1 + b2) * 0.35;
        }
        const src = this.ctx.createBufferSource();
        src.buffer = buf;
        src.loop = true;

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 950;

        const gain = this.ctx.createGain();
        gain.gain.value = this.muted ? 0 : this.getAmbTarget();

        src.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);
        src.start();
        this.ambNode = src;
        this.ambGain = gain;
      } catch (_) {}
    },

    startBGM() {
      if (this.bgmTimer) clearInterval(this.bgmTimer);
      this.bgmTimer = setInterval(() => {
        if (!this.ready || !this.ctx || this.muted || this.ctx.state !== 'running') return;
        const g = this.vol.master * this.vol.bgm;
        if (g <= 0.01) return;
        const scale = SCALES[this.timeOfDay] || SCALES.pagi;
        const pattern = [0, 2, 4, 2, 1, 3, 5, 3];
        const note = scale[pattern[this.stepIdx % pattern.length]];
        this.stepIdx++;
        this.playPluck(note, g * 0.11, this.timeOfDay === 'malam' ? 0.9 : 0.55);
        if (this.stepIdx % 4 === 0) {
          this.playPluck(scale[0] * 0.5, g * 0.09, 1.1);
        }
      }, 680);
    },

    playPluck(freq, gainVal, dur) {
      if (!this.ctx) return;
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = this.timeOfDay === 'malam' ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(Math.max(0.001, gainVal), t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + dur + 0.05);
    },

    sfx(type) {
      if (!this.ready || !this.ctx || this.muted) return;
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      const g = this.vol.master * this.vol.sfx;
      if (g <= 0.01) return;
      const t = this.ctx.currentTime;

      const tone = (freq, endFreq, dur, wave, amp, delay = 0) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = wave;
        osc.frequency.setValueAtTime(freq, t + delay);
        if (endFreq) osc.frequency.exponentialRampToValueAtTime(endFreq, t + delay + dur);
        gain.gain.setValueAtTime(0.0001, t + delay);
        gain.gain.exponentialRampToValueAtTime(Math.max(0.001, amp * g), t + delay + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + delay + dur);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(t + delay);
        osc.stop(t + delay + dur + 0.03);
      };

      if (type === 'click') {
        tone(520, 340, 0.055, 'triangle', 0.16);
      } else if (type === 'coin') {
        tone(880, 920, 0.12, 'sine', 0.2, 0);
        tone(1318.5, 1340, 0.22, 'sine', 0.18, 0.07);
      } else if (type === 'build') {
        tone(180, 90, 0.11, 'square', 0.14, 0);
        tone(240, 120, 0.13, 'triangle', 0.18, 0.09);
      } else if (type === 'bell') {
        tone(1046.5, 1046.5, 0.35, 'sine', 0.2, 0);
        tone(1567.9, 1567.9, 0.42, 'sine', 0.14, 0.06);
      } else if (type === 'success') {
        tone(523.25, 523.25, 0.16, 'triangle', 0.2, 0);
        tone(659.25, 659.25, 0.18, 'triangle', 0.2, 0.09);
        tone(783.99, 783.99, 0.32, 'triangle', 0.22, 0.18);
      } else if (type === 'warn') {
        tone(260, 210, 0.12, 'sawtooth', 0.12, 0);
        tone(220, 175, 0.16, 'sawtooth', 0.12, 0.13);
      }
    }
  };

  global.JKAudio = JKAudio;
})(window);
