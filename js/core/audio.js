// Tone.js 音訊：各場景環境聲、操作音效、可開關的輕背景樂；語音旁白時自動壓低
let Tone, master, bed, fxBus, music, nodes = [], cur = null, ready = false;
export const audio = {
  on: true, music: false, vol: .6,
  async start() {
    if (ready) return; await new Promise((ok, no) => { if (window.Tone) return ok(); const s = document.createElement('script'); s.src = 'vendor/tone.js'; s.onload = ok; s.onerror = no; document.head.append(s); });
    Tone = window.Tone; await Tone.start(); master = new Tone.Gain(this.on ? this.vol : 0).toDestination(); bed = new Tone.Gain(.5).connect(master); fxBus = new Tone.Gain(.7).connect(master); ready = true; if (cur) { const c = cur; cur = null; this.scene(c); } if (this.music) this.setMusic(true);
  },
  get ready() { return ready; },
  setOn(v) { this.on = v; master?.gain.rampTo(v ? this.vol : 0, .3); }, setVol(v) { this.vol = v; if (this.on) master?.gain.rampTo(v, .2); },
  duck(v) { bed?.gain.rampTo(v ? .2 : .5, .5); music?.g.gain.rampTo(v ? .05 : .16, .6); },
  /* 環境聲：[{noise:'pink',f:400,q:1,g:.1,lfo:.1,type}|{drone:[55,82],g:.05}] */
  scene(spec) {
    if (spec === cur) return; cur = spec; if (!ready) return; nodes.forEach(n => { try { n.dispose(); } catch {} }); nodes = [];
    for (const s of spec || []) {
      if (s.noise) { const n = new Tone.Noise(s.noise), f = new Tone.Filter(s.f || 600, s.type || 'lowpass'); f.Q.value = s.q || .7; const g = new Tone.Gain(0).connect(bed); n.connect(f); f.connect(g); n.start(); g.gain.rampTo(s.g, 2); nodes.push(n, f, g); if (s.lfo) { const l = new Tone.LFO(s.lfo, s.g * .35, s.g * 1.3); l.connect(g.gain); l.start('+2.1'); nodes.push(l); } }
      if (s.drone) for (const h of s.drone) { const o = new Tone.Oscillator(h, 'sine'), g = new Tone.Gain(0).connect(bed); o.connect(g); o.start(); g.gain.rampTo(s.g, 3); nodes.push(o, g); }
    }
  },
  fx(k) {
    if (!ready || !this.on) return; const t = Tone.now(); const once = (n, ms = 2500) => setTimeout(() => n.dispose(), ms);
    const F = {
      tap: () => { const s = new Tone.Synth({ oscillator: { type: 'triangle' }, envelope: { attack: .002, decay: .08, sustain: 0, release: .05 }, volume: -16 }).connect(fxBus); s.triggerAttackRelease('A5', .05, t); once(s, 500); },
      ok: () => { const s = new Tone.PolySynth(Tone.Synth, { envelope: { attack: .005, decay: .3, sustain: .1, release: .5 }, volume: -14 }).connect(fxBus);['E5', 'G#5', 'B5'].forEach((n, i) => s.triggerAttackRelease(n, .25, t + i * .08)); once(s); },
      no: () => { const s = new Tone.Synth({ oscillator: { type: 'triangle' }, volume: -14 }).connect(fxBus); s.triggerAttackRelease('E3', .18, t); s.triggerAttackRelease('C3', .25, t + .18); once(s); },
      star: () => { const s = new Tone.PolySynth(Tone.Synth, { oscillator: { type: 'sine' }, envelope: { attack: .01, decay: .8, sustain: 0, release: .8 }, volume: -16 }).connect(fxBus);['D5', 'A5', 'F#6'].forEach((n, i) => s.triggerAttackRelease(n, .4, t + i * .12)); once(s); },
      thud: () => { const s = new Tone.MembraneSynth({ volume: -8 }).connect(fxBus); s.triggerAttackRelease('C1', .4, t); once(s); },
      clang: () => { const s = new Tone.MetalSynth({ envelope: { attack: .001, decay: .5, release: .3 }, harmonicity: 5.1, modulationIndex: 20, resonance: 2600, octaves: 1.2, volume: -26 }).connect(fxBus); s.triggerAttackRelease('C3', .3, t); once(s); },
      gavel: () => { const s = new Tone.MembraneSynth({ pitchDecay: .01, octaves: 3, envelope: { attack: .001, decay: .12, sustain: 0 }, volume: -8 }).connect(fxBus); s.triggerAttackRelease('G3', .08, t); s.triggerAttackRelease('G3', .08, t + .28); once(s); },
      horn: () => { const s = new Tone.PolySynth(Tone.Synth, { oscillator: { type: 'sawtooth' }, envelope: { attack: .15, decay: .1, sustain: .8, release: .6 }, volume: -24 }).connect(fxBus); s.triggerAttackRelease(['A1', 'E2'], 1.6, t); once(s, 4000); },
      steam: () => { const n = new Tone.Noise('white'), f = new Tone.Filter(2600, 'highpass'), e = new Tone.AmplitudeEnvelope({ attack: .05, decay: .8, sustain: 0, release: .2 }); n.chain(f, e, fxBus); n.volume.value = -22; n.start(t).stop(t + 1.4); e.triggerAttackRelease(.8, t);[n, f, e].forEach(x => once(x)); },
      coin: () => { const s = new Tone.MetalSynth({ envelope: { attack: .001, decay: .25, release: .2 }, harmonicity: 8, resonance: 5000, octaves: .8, volume: -28 }).connect(fxBus); s.triggerAttackRelease('A5', .1, t); once(s); },
      alarm: () => { const s = new Tone.Synth({ oscillator: { type: 'square' }, volume: -28 }).connect(fxBus);[0, .3, .6].forEach(d => { s.triggerAttackRelease('A5', .12, t + d); s.triggerAttackRelease('E5', .12, t + d + .14); }); once(s); },
      rain: () => { const n = new Tone.Noise('pink'), e = new Tone.AmplitudeEnvelope({ attack: .6, decay: 2, sustain: .2, release: 1.5 }); n.chain(e, fxBus); n.volume.value = -20; n.start(t).stop(t + 5); e.triggerAttackRelease(3, t);[n, e].forEach(x => once(x, 6500)); },
      splash: () => { const n = new Tone.Noise('white'), f = new Tone.Filter(900, 'bandpass'), e = new Tone.AmplitudeEnvelope({ attack: .02, decay: .5, sustain: 0, release: .2 }); n.chain(f, e, fxBus); n.volume.value = -14; n.start(t).stop(t + 1); e.triggerAttackRelease(.4, t);[n, f, e].forEach(x => once(x)); },
      boom: () => { const n = new Tone.Noise('brown'), f = new Tone.Filter(160, 'lowpass'), e = new Tone.AmplitudeEnvelope({ attack: .01, decay: 1.6, sustain: 0, release: .5 }); n.chain(f, e, fxBus); n.volume.value = -4; n.start(t).stop(t + 2.4); e.triggerAttackRelease(1.6, t);[n, f, e].forEach(x => once(x, 3500)); },
    };
    try { F[k]?.(); } catch {}
  },
  /* 自編的簡單和弦琶音（非既有曲目） */
  chords: [['D3', 'A3', 'F#4', 'E4'], ['B2', 'F#3', 'D4', 'A4'], ['G2', 'D3', 'B3', 'F#4'], ['A2', 'E3', 'C#4', 'B3']],
  setMusic(v) {
    this.music = v; if (!ready) return; if (!v) { music?.g.gain.rampTo(0, .6); const m = music; music = null; setTimeout(() => m && [m.l, m.s, m.r, m.g].forEach(x => x.dispose()), 900); return; } if (music) return;
    const g = new Tone.Gain(.16).connect(master), r = new Tone.Reverb({ decay: 5, wet: .5 }).connect(g), s = new Tone.PolySynth(Tone.Synth, { oscillator: { type: 'triangle' }, envelope: { attack: .08, decay: 1.2, sustain: .15, release: 2.5 } }).connect(r); let i = 0; const ch = this.chords;
    const l = new Tone.Loop(tm => { const c = ch[Math.floor(i / 8) % ch.length]; s.triggerAttackRelease(c[[0, 1, 2, 3, 2, 1, 3, 2][i % 8]], 1.1, tm, .5); i++; }, .62).start(0); Tone.getTransport().start(); music = { g, r, s, l };
  },
};
