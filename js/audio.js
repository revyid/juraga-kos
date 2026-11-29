/* ==========================================================================
   RICH LAYERED WEB AUDIO SFX + NOISE BUFFERS + GAMELAN-LOFI BGM
   ========================================================================== */
const AudioSys = {
  ctx: null, noiseBuf: null, bgmTimer: null,
  muted: false, unlocked: false, musicVol: 0.2, sfxVol: 0.5, step: 0, duckBGM: false,

  unlock() {
    if (this.unlocked) { if (this.ctx?.state === 'suspended') this.ctx.resume(); return; }
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      // Create reusable 0.5s white-noise buffer for water splash, zaps, clanks & engine revs
      const len = Math.floor(this.ctx.sampleRate * 0.5);
      this.noiseBuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const ch = this.noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) ch[i] = Math.random() * 2 - 1;
      this.unlocked = true;
      this.startBGM();
    } catch (_) {}
  },

  tone(freq, dur, type = 'sine', vol = 0.2, delay = 0, freqEnd = null) {
    if (this.muted || !this.ctx || document.hidden) return;
    try {
      const t = this.ctx.currentTime + delay;
      const o = this.ctx.createOscillator(), g = this.ctx.createGain();
      o.type = type; o.frequency.setValueAtTime(freq, t);
      if (freqEnd) o.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), t + dur);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(Math.max(0.001, vol), t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(this.ctx.destination);
      o.start(t); o.stop(t + dur + 0.02);
    } catch (_) {}
  },

  noise(dur, filterFreq, q = 2, vol = 0.2, delay = 0, filterType = 'bandpass') {
    if (this.muted || !this.ctx || !this.noiseBuf || document.hidden) return;
    try {
      const t = this.ctx.currentTime + delay;
      const src = this.ctx.createBufferSource(); src.buffer = this.noiseBuf;
      const flt = this.ctx.createBiquadFilter(); flt.type = filterType; flt.frequency.setValueAtTime(filterFreq, t); flt.Q.value = q;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(Math.max(0.001, vol), t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      src.connect(flt); flt.connect(g); g.connect(this.ctx.destination);
      src.start(t); src.stop(t + dur + 0.02);
    } catch (_) {}
  },

  sfx(kind, comboStep = 0) {
    if (this.muted || !this.ctx) return;
    const v = this.sfxVol * 0.3;
    if (kind === 'click') {
      this.tone(520, 0.045, 'triangle', v * 0.45, 0, 620);
    } else if (kind === 'coin') {
      // Crisp Indonesian cash register ka-ching!
      this.noise(0.05, 4200, 1.5, v * 0.35);
      this.tone(1046, 0.09, 'sine', v * 0.85);
      this.tone(1568, 0.22, 'triangle', v * 0.9, 0.055);
      this.tone(2093, 0.18, 'sine', v * 0.5, 0.09);
    } else if (kind === 'combo') {
      const pitch = 523.25 * Math.pow(1.122, Math.min(8, comboStep));
      this.tone(pitch, 0.09, 'triangle', v * 0.8);
      this.tone(pitch * 1.5, 0.14, 'sine', v * 0.7, 0.045);
    } else if (kind === 'splash') {
      // Water droplet + splash burst
      this.noise(0.14, 1600, 2.2, v * 0.75);
      this.tone(680, 0.11, 'sine', v * 0.6, 0, 290);
    } else if (kind === 'wrench') {
      // Metallic wrench clank!
      this.noise(0.07, 2800, 4, v * 0.6);
      this.tone(320, 0.1, 'square', v * 0.4, 0, 210);
      this.tone(1420, 0.16, 'triangle', v * 0.55, 0.01, 980);
    } else if (kind === 'zap') {
      // Electrical breaker switch snap + spark
      this.noise(0.09, 3600, 1.8, v * 0.7, 0, 'highpass');
      this.tone(180, 0.09, 'sawtooth', v * 0.45, 0, 740);
    } else if (kind === 'sizzle') {
      // Warm kitchen pan sizzle + bell ding
      this.noise(0.16, 4800, 1.2, v * 0.4, 0, 'highpass');
      this.tone(1318, 0.18, 'sine', v * 0.65, 0.02);
    } else if (kind === 'horn') {
      // Cute Ojol scooter tin-tin horn!
      this.tone(440, 0.08, 'sawtooth', v * 0.35);
      this.tone(554, 0.08, 'sawtooth', v * 0.35);
      this.tone(440, 0.1, 'sawtooth', v * 0.35, 0.11);
      this.tone(554, 0.1, 'sawtooth', v * 0.35, 0.11);
    } else if (kind === 'meow') {
      // Expressive Si Oren meow glide
      this.tone(580, 0.14, 'triangle', v * 0.55, 0, 820);
      this.tone(820, 0.18, 'sine', v * 0.5, 0.13, 460);
    } else if (kind === 'whoosh') {
      this.noise(0.11, 900, 1.5, v * 0.5);
      this.tone(340, 0.09, 'sine', v * 0.3, 0, 560);
    } else if (kind === 'fix') {
      this.sfx('wrench');
      this.tone(587, 0.12, 'triangle', v * 0.7, 0.08);
      this.tone(880, 0.18, 'sine', v * 0.8, 0.15);
    } else if (kind === 'event') {
      this.tone(523, 0.1, 'triangle', v * 0.7);
      this.tone(659, 0.12, 'triangle', v * 0.75, 0.08);
      this.tone(784, 0.18, 'sine', v * 0.7, 0.16);
    } else if (kind === 'levelup') {
      [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => this.tone(f, 0.2, 'triangle', v * 0.8, i * 0.065));
    } else if (kind === 'err') {
      this.tone(210, 0.12, 'sawtooth', v * 0.45, 0, 130);
      this.noise(0.08, 420, 2, v * 0.45);
    }
  },

  startBGM() {
    if (this.bgmTimer) clearInterval(this.bgmTimer);
    // Warm Pelog/Slendro gamelan-lofi ambient loop
    const scale = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25];
    const pat = [0, 2, 3, 4, 3, 2, 1, 3, 4, 5, 4, 2, 1, 0, 2, 3];
    this.bgmTimer = setInterval(() => {
      if (this.muted || !this.ctx || document.hidden || this.musicVol <= 0.01) return;
      const gainMult = this.duckBGM ? 0.35 : 1.0;
      const n = scale[pat[this.step % pat.length]];
      this.tone(n, 0.55, 'sine', this.musicVol * 0.09 * gainMult);
      if (this.step % 4 === 0) this.tone(n / 2, 0.85, 'triangle', this.musicVol * 0.065 * gainMult);
      this.step++;
    }, 660);
  }
};
