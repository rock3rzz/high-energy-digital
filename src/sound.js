export class Sound {
  constructor() { this.on = false; this.ctx = null; }
  init() {
    if (this.ctx) return;
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) return;
    const ctx = this.ctx = new C();
    this.master = ctx.createGain(); this.master.gain.value = 0; this.master.connect(ctx.destination);
    this.musicLP = ctx.createBiquadFilter(); this.musicLP.type = 'lowpass'; this.musicLP.frequency.value = 2400; this.musicLP.Q.value = 0.5;
    this.music = ctx.createGain(); this.music.gain.value = 0.55;
    this.musicLP.connect(this.music); this.music.connect(this.master);
    this.droneLP = this.musicLP;
    const len = ctx.sampleRate * 2, buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    this.noise = buf;
    this.beds = {};
    this.powered = false; this.cur = null;
    const load = (name) => fetch(`./audio/bed-${name}.mp3`).then((r) => r.arrayBuffer()).then((b) => ctx.decodeAudioData(b)).then((buf) => { this.beds[name] = buf; return buf; });
    this.sfx = {}; this.loadSfx();
    this.ready = load('intro').then(() => { this.startBed(); return load('main'); }).then(() => { if (this.powered) this.startBed(); }).catch(() => {});
  }
  loadSfx() {
    const ctx = this.ctx;
    const names = ['activate', 'tick', 'charge', 'lock-sub', 'lock-zap', 'swish-1', 'swish-2', 'swish-3', 'click', 'hover', 'menu', 'tunnel', 'sparkle', 'wall', 'reviews', 'end', 'sent'];
    this.sfxReady = Promise.all(names.map((n) => fetch(`./audio/sfx/${n}.mp3`).then((r) => r.arrayBuffer()).then((b) => ctx.decodeAudioData(b)).then((buf) => { this.sfx[n] = buf; }).catch(() => {})));
  }
  play(name, gain = 1, rate = 1, force = false) {
    if (!this.ctx || (!this.on && !force)) return;
    const buf = this.sfx[name];
    if (!buf) { if (name === 'activate') this.sfxReady.then(() => { if (this.on) this.play(name, gain, rate); }); return; }
    const ctx = this.ctx, src = ctx.createBufferSource(), g = ctx.createGain();
    src.buffer = buf; src.playbackRate.value = rate; g.gain.value = gain;
    src.connect(g); g.connect(this.master); src.start();
    return { src, g };
  }
  swish() { let n; do { n = 1 + Math.floor(Math.random() * 3); } while (n === this.lastSwish); this.lastSwish = n; this.play(`swish-${n}`, 0.22, 0.95 + Math.random() * 0.1); }
  startBed() {
    if (!this.ctx) return;
    const name = this.powered && this.beds.main ? 'main' : 'intro';
    if (!this.beds[name] || (this.cur && this.cur.name === name)) return;
    const ctx = this.ctx, t = ctx.currentTime, src = ctx.createBufferSource(), g = ctx.createGain();
    src.buffer = this.beds[name]; src.loop = true;
    if (name === 'intro') { src.loopStart = 2.95; src.loopEnd = 14.95; } else { src.loopStart = 27.373; src.loopEnd = 111.373; }
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + (name === 'main' ? 0.08 : 1.5));
    src.connect(g); g.connect(this.musicLP); src.start(t);
    if (this.cur) { const o = this.cur; o.g.gain.cancelScheduledValues(t); o.g.gain.setValueAtTime(o.g.gain.value, t); o.g.gain.linearRampToValueAtTime(0, t + 1.6); o.src.stop(t + 1.7); }
    this.cur = { name, src, g };
  }
  power() {
    this.powered = true;
    if (!this.ctx) return;
    this.musicLP.frequency.cancelScheduledValues(this.ctx.currentTime);
    this.musicLP.frequency.setTargetAtTime(18000, this.ctx.currentTime, 0.25);
    this.startBed();
  }
  toggle(powered) {
    this.init(); if (!this.ctx) return false;
    if (powered && !this.powered) { this.powered = true; this.musicLP.frequency.value = 18000; this.startBed(); }
    this.on = !this.on; this.ctx.resume();
    this.master.gain.setTargetAtTime(this.on ? 0.9 : 0, this.ctx.currentTime, 0.25);
    return this.on;
  }
  heat(h) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    if (!this.powered) this.musicLP.frequency.setTargetAtTime(2400 + h * 9000, t, 0.1);
    if (h > 0.01 && this.on) {
      if (!this.chg && this.sfx.charge) { this.chg = this.play('charge', 0); }
      if (this.chg) { this.chg.g.gain.setTargetAtTime(0.25 + h * 0.6, t, 0.05); this.chg.src.playbackRate.setTargetAtTime(0.92 + h * 0.18, t, 0.1); }
    } else if (this.chg) {
      const c = this.chg; this.chg = null;
      c.g.gain.setTargetAtTime(0, t, 0.08); c.src.stop(t + 0.5);
    }
  }
  whoosh(dur = 1.6, gain = 0.5) {
    if (!this.ctx || !this.on) return;
    const ctx = this.ctx, t = ctx.currentTime, s = ctx.createBufferSource(); s.buffer = this.noise;
    const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 1.2;
    f.frequency.setValueAtTime(200, t); f.frequency.exponentialRampToValueAtTime(3200, t + dur * 0.7);
    const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + dur * 0.5); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    s.connect(f); f.connect(g); g.connect(this.master); s.start(t); s.stop(t + dur);
  }
  tick(pitch = 1) { this.play('tick', 0.35, pitch); }
  hit() {
    if (this.chg) { const c = this.chg, t = this.ctx.currentTime; this.chg = null; c.g.gain.setTargetAtTime(0, t, 0.03); c.src.stop(t + 0.3); }
    this.play('lock-sub', 0.8); this.play('lock-zap', 0.45);
    this.power();
  }
}
