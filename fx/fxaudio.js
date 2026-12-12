/* HOOP LIFE FX audio: layered procedural SFX with bus compression + reverb, scheduled BGM. FX.A.play(name, opts) */
(() => {
  'use strict';
  const FX = window.FX = window.FX || {};
  const A = FX.A = { ctx: null, muted: false, vol: .9 };
  let C, master, comp, rev, revIn, dry, noiseBuf, bgm = null, duckG;
  const R = (a, b) => a + Math.random() * (b - a);

  A.init = function (ctx) {
    if (C) return; C = A.ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    comp = C.createDynamicsCompressor(); comp.threshold.value = -16; comp.knee.value = 10; comp.ratio.value = 5; comp.attack.value = .003; comp.release.value = .18;
    master = C.createGain(); master.gain.value = A.vol; duckG = C.createGain();
    duckG.connect(comp); comp.connect(master); master.connect(C.destination);
    dry = C.createGain(); dry.connect(duckG);
    rev = C.createConvolver(); rev.buffer = impulse(2.4, 2.6); revIn = C.createGain(); revIn.gain.value = .28; revIn.connect(rev); rev.connect(duckG);
    noiseBuf = C.createBuffer(1, C.sampleRate * 2, C.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  };
  A.stopAll = function () { // cut every one-shot already scheduled (used when the player skips ahead)
    if (!C) return; const t = C.currentTime; for (const g of [dry, revIn]) { g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(0, t + .06); }
    const old = [dry, revIn]; setTimeout(() => old.forEach(g => g.disconnect()), 200);
    dry = C.createGain(); dry.connect(duckG); revIn = C.createGain(); revIn.gain.value = .28; revIn.connect(rev);
    duckG.gain.cancelScheduledValues(t); duckG.gain.setValueAtTime(1, t);
  };
  A.bus = () => dry; // current one-shot bus (stopAll swaps it)
  A.resume = () => { if (C && C.state !== 'running') C.resume(); };
  A.setVol = v => { A.vol = v; if (master) master.gain.setTargetAtTime(v, C.currentTime, .03); };
  function impulse(sec, decay) { const n = C.sampleRate * sec, b = C.createBuffer(2, n, C.sampleRate); for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, decay); } return b; }
  function out(node, wet = .3, pan = 0) { let n = node; if (pan && C.createStereoPanner) { const p = C.createStereoPanner(); p.pan.value = pan; n.connect(p); n = p; } n.connect(dry); if (wet) { const g = C.createGain(); g.gain.value = wet; n.connect(g); g.connect(revIn); } }
  function env(g, t, a, peak, hold, rel) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.setValueAtTime(peak, t + a + hold); g.gain.exponentialRampToValueAtTime(0.0001, t + a + hold + rel); }
  function osc(type, f, t, dur, peak, o = {}) { const s = C.createOscillator(), g = C.createGain(); s.type = type; s.frequency.setValueAtTime(f, t); if (o.to) s.frequency.exponentialRampToValueAtTime(o.to, t + (o.glide || dur)); if (o.det) s.detune.value = o.det; env(g, t, o.a || .005, peak, o.hold || 0, dur); s.connect(g); let n = g; if (o.lp) { const f2 = C.createBiquadFilter(); f2.type = 'lowpass'; f2.frequency.setValueAtTime(o.lp, t); if (o.lpTo) f2.frequency.exponentialRampToValueAtTime(o.lpTo, t + dur); f2.Q.value = o.q || .7; g.connect(f2); n = f2; } out(n, o.wet ?? .25, o.pan || 0); s.start(t); s.stop(t + (o.a || .005) + (o.hold || 0) + dur + .05); return s; }
  function noise(t, dur, peak, o = {}) { const s = C.createBufferSource(); s.buffer = noiseBuf; s.loop = true; const f = C.createBiquadFilter(); f.type = o.type || 'bandpass'; f.frequency.setValueAtTime(o.f || 1000, t); if (o.to) f.frequency.exponentialRampToValueAtTime(o.to, t + (o.glide || dur)); f.Q.value = o.q || 1; const g = C.createGain(); env(g, t, o.a || .003, peak, o.hold || 0, dur); s.connect(f); f.connect(g); out(g, o.wet ?? .3, o.pan || 0); s.start(t, R(0, 1)); s.stop(t + (o.a || .003) + (o.hold || 0) + dur + .05); return s; }
  const NOTE = n => 440 * Math.pow(2, (n - 69) / 12);

  const S = {
    tick(t) { osc('square', 1800, t, .03, .05, { wet: 0 }); },
    click(t, o) { noise(t, .04, .25, { f: 3500, q: 2, wet: .05 }); osc('sine', 900 * (o.p || 1), t, .05, .12, { to: 500, wet: .05 }); },
    stop(t, o) { const p = o.p || 1; noise(t, .06, .35, { type: 'lowpass', f: 1400 * p, wet: .1 }); osc('triangle', 220 * p, t, .09, .25, { to: 110 * p, wet: .1 }); },
    whoosh(t, o) { const d = o.d || .45, up = o.up !== false; noise(t, d, o.v || .45, { f: up ? 300 : 3000, to: up ? 3500 : 250, q: 1.4, a: d * .55, wet: .2, pan: o.pan || 0 }); },
    impact(t, o) { const v = o.v || 1; osc('sine', 150, t, .55 * v + .2, .9 * v, { to: 38, glide: .35, wet: .15 }); noise(t, .25, .7 * v, { type: 'lowpass', f: 900, to: 120, wet: .35 }); noise(t, .08, .45 * v, { f: 4200, q: .8, wet: .4 }); osc('square', 70, t, .2, .2 * v, { to: 40, lp: 400, wet: .1 }); },
    boom(t, o) { const v = o.v || 1; S.impact(t, { v }); noise(t + .02, 1.6, .5 * v, { type: 'lowpass', f: 500, to: 60, wet: .5 }); osc('sine', 55, t, 1.4, .6 * v, { to: 30, wet: .2 }); },
    heart(t) { osc('sine', 62, t, .18, .8, { to: 40, wet: .05 }); osc('sine', 60, t + .23, .22, .6, { to: 38, wet: .05 }); },
    riser(t, o) { const d = o.d || 1.6; noise(t, .05, .5, { type: 'highpass', f: 400, to: 6000, glide: d, a: d, wet: .3 }); for (const det of [-12, 0, 9]) osc('sawtooth', 110, t, .08, .09, { to: 880, glide: d, a: d, det, lp: 600, lpTo: 5000, wet: .2 }); },
    drop(t) { osc('sine', 900, t, .6, .2, { to: 60, glide: .6, wet: .2 }); },
    glint(t, o) { const b = o.f || 2600; for (let i = 0; i < 4; i++) osc('sine', b * (1 + i * .5) * R(.98, 1.02), t + i * .035, .5 - i * .08, .09, { wet: .6, pan: R(-.6, .6) }); },
    shimmer(t, o) { const n = o.n || 10; for (let i = 0; i < n; i++) osc('sine', NOTE(84 + [0, 4, 7, 11, 12, 16, 19][i % 7]) * (i > 6 ? 2 : 1), t + i * .045, .7, .05, { wet: .7, pan: R(-.8, .8) }); },
    glass(t, o) { const v = o.v || 1; noise(t, .25, .7 * v, { type: 'highpass', f: 2500, wet: .4 }); for (let i = 0; i < 22; i++) { const tt = t + R(0, .55) * Math.pow(Math.random(), 1.5); osc('sine', R(2500, 7800), tt, R(.05, .25), R(.03, .09) * v, { wet: .6, pan: R(-.9, .9) }); noise(tt, .02, .2 * v, { f: R(3000, 8000), q: 5, wet: .3 }); } S.impact(t, { v: .6 * v }); },
    metal(t, o) { const f = o.f || 220, v = o.v || 1; for (const [r, a] of [[1, .5], [2.76, .3], [5.4, .18], [8.93, .1], [13.3, .06]]) osc('sine', f * r, t, 1.6 / Math.sqrt(r), a * .4 * v, { wet: .45 }); noise(t, .03, .5 * v, { f: 5000, q: 1, wet: .2 }); },
    thunder(t, o) { const v = o.v || 1; noise(t, .12, .9 * v, { type: 'highpass', f: 1500, wet: .3 }); for (let i = 0; i < 9; i++) noise(t + R(0, .25), .015, .6 * v, { f: R(2000, 6000), q: 3, wet: .2 }); noise(t + .05, 2.2, .7 * v, { type: 'lowpass', f: 380, to: 70, a: .15, wet: .6 }); osc('sine', 48, t + .05, 1.8, .5 * v, { to: 32, wet: .3 }); },
    zap(t) { for (let i = 0; i < 6; i++) noise(t + i * .03, .025, .4, { f: R(1500, 5000), q: 6, wet: .15 }); osc('sawtooth', 1200, t, .2, .08, { to: 200, lp: 3000, wet: .2 }); },
    fire(t, o) { const d = o.d || 1.2; noise(t, d, .45, { type: 'lowpass', f: 600, to: 1800, a: .08, hold: d * .3, wet: .3 }); for (let i = 0; i < 18; i++) noise(t + R(0, d), .02, .25, { f: R(1500, 4000), q: 4, wet: .1 }); },
    crowd(t, o) { const d = o.d || 2.5, v = o.v || .5; for (const f of [500, 900, 1500]) noise(t, d * .7, v * .35, { f, q: .6, a: d * .3, hold: d * .2, wet: .5 }); },
    silence(t, o) { const d = o.d || 1; duckG.gain.cancelScheduledValues(t); duckG.gain.setValueAtTime(duckG.gain.value, t); duckG.gain.linearRampToValueAtTime(.0001, t + .05); duckG.gain.setValueAtTime(.0001, t + d); duckG.gain.linearRampToValueAtTime(1, t + d + .02); },
    chord(t, o) { // brass-like stinger. kind: red | gold | rainbow | premium
      const k = o.kind || 'gold'; const sets = { red: [50, 57, 62, 65], gold: [50, 57, 62, 66, 69], rainbow: [48, 55, 60, 64, 67, 72, 76], premium: [45, 52, 57, 61, 64, 69, 73] };
      const ns = sets[k] || sets.gold, d = o.d || (k === 'red' ? .8 : 1.8);
      for (const n of ns) for (const det of [-8, 7]) osc('sawtooth', NOTE(n), t, d, .07, { det, a: .02, lp: 700, lpTo: 2600, q: 1.5, wet: .4 });
      osc('sine', NOTE(ns[0] - 12), t, d, .35, { wet: .1 });
      if (k === 'rainbow' || k === 'premium') S.shimmer(t + .05, { n: 14 });
    },
    coin(t) { osc('square', 988, t, .08, .06, { lp: 4000, wet: .3 }); osc('square', 1319, t + .07, .35, .06, { lp: 4000, wet: .4 }); },
    reel(t, o) { const d = o.d || 1; for (let i = 0; i < d * 18; i++) noise(t + i / 18, .02, .12, { f: 2200, q: 3, wet: 0 }); },
    swish(t) { noise(t, .35, .35, { f: 5000, to: 1500, q: 1, wet: .2 }); },
    stamp(t) { S.impact(t, { v: .55 }); noise(t, .05, .4, { f: 2500, q: 1, wet: .1 }); },
    card(t) { noise(t, .18, .3, { f: 2000, to: 5000, q: 1.2, wet: .2 }); },
    /* card reveal (fx/reveal.js) */
    rumble(t, o) { const d = o.d || 1.5; noise(t, d, .55, { type: 'lowpass', f: 140, to: 260, a: d * .6, wet: .45 }); osc('sine', 46, t, d, .32, { a: d * .5, wet: .2 }); },
    doors(t) { S.metal(t, { f: 98, v: .45 }); noise(t + .04, .9, .4, { type: 'lowpass', f: 700, to: 180, a: .25, wet: .45 }); S.whoosh(t + .12, { d: .7, v: .3 }); },
    lightsOff(t) { osc('sine', 72, t, .55, .7, { to: 34, wet: .45 }); noise(t, .14, .55, { type: 'lowpass', f: 1400, to: 180, wet: .55 }); },
    lights(t, o) { const p = o.p || 1; noise(t, .05, .75, { f: 1900 * p, q: 1.4, wet: .55 }); osc('sine', 95 * p, t, .38, .62, { to: 48, wet: .5 }); osc('sawtooth', 118, t + .02, .7, .028, { lp: 650, wet: .35, a: .05 }); },
    bounce(t, o) { const v = o.v || 1; osc('sine', 160, t, .14, .75 * v, { to: 62, glide: .1, wet: .45 }); noise(t, .035, .35 * v, { f: 1300, q: 1.2, wet: .45 }); },
    statTick(t, o) { const p = o.p || 1; osc('triangle', 1250 * p, t, .05, .085, { wet: .05 }); noise(t, .02, .14, { f: 6200, q: 2, wet: 0 }); },
    hintUp(t, o) { const lv = o.lv || 1, base = [0, 72, 74, 76, 79][lv] || 72;
      [0, 4, 7, 12].forEach((n, i) => osc('sine', NOTE(base + n), t + i * .045, .55, .085, { wet: .5, pan: (i - 1.5) * .3 }));
      osc('sawtooth', NOTE(base - 24), t, .5, .08, { lp: 900, lpTo: 2600, wet: .3 });
      noise(t, .28, .28, { f: 800, to: 5200, q: 1, a: .2, wet: .3 });
      if (lv >= 2) S.impact(t, { v: .3 + lv * .12 });
      if (lv >= 3) S.glint(t + .08, { f: 2600 });
      if (lv >= 4) { S.shimmer(t + .1, { n: 14 }); S.chord(t, { kind: 'rainbow', d: 1.2 }); } },
  };
  /* the same sound with the same settings started again within 35 ms (two tiles of the same colour stopping together,
     two scenes on the same beat) only doubles the loudness, so the second one is dropped */
  const recent = new Map(); A.stats = { played: 0, dropped: 0 };
  A.play = function (name, o = {}) {
    if (!C || A.muted || FX.opts?.mute) return; A.resume(); const t = C.currentTime + (o.at || 0) + .005;
    const key = name + JSON.stringify(o), prev = recent.get(key);
    if (prev !== undefined && Math.abs(t - prev) < .035) { A.stats.dropped++; return; }
    A.stats.played++;
    recent.set(key, t); if (recent.size > 200) recent.clear();
    try { if (A.sample && A.sample(name, t, o)) return; } catch (e) { console.warn(e); }
    const f = S[name]; if (f) try { f(t, o); } catch (e) { console.warn(e); }
  };
  A.dur = { silence: 0 };

  /* scheduled BGM loop (premium / RUSH). style: 'premium' | 'rush' */
  A.bgm = function (style = 'premium', bpm) {
    if (!C || A.muted || FX.opts?.mute) return; A.stopBgm(); const b = { on: true, style, g: C.createGain() }; b.g.gain.value = .0001; b.g.connect(duckG); b.g.gain.exponentialRampToValueAtTime(.8, C.currentTime + .4);
    const bp = bpm || (style === 'rush' ? 150 : 132), q = 60 / bp / 4; let step = 0, next = C.currentTime + .05;
    const prog = style === 'rush' ? [[45, 52, 57], [43, 50, 55], [41, 48, 53], [43, 50, 55]] : [[45, 52, 57, 60], [41, 48, 53, 57], [43, 50, 55, 59], [40, 47, 52, 56]];
    const lead = style === 'rush' ? [69, 72, 76, 72, 74, 72, 69, 67] : [81, 79, 76, 79, 81, 84, 83, 79];
    const v = (n, t, d, type, peak, o = {}) => { const s = C.createOscillator(), g = C.createGain(); s.type = type; s.frequency.value = NOTE(n); env(g, t, .005, peak, 0, d); s.connect(g); if (o.lp) { const f = C.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = o.lp; g.connect(f); f.connect(b.g); } else g.connect(b.g); s.start(t); s.stop(t + d + .05); };
    const nz = (t, d, peak, f, type = 'highpass') => { const s = C.createBufferSource(); s.buffer = noiseBuf; const fl = C.createBiquadFilter(); fl.type = type; fl.frequency.value = f; const g = C.createGain(); env(g, t, .002, peak, 0, d); s.connect(fl); fl.connect(g); g.connect(b.g); s.start(t, R(0, 1)); s.stop(t + d + .05); };
    const sched = () => {
      if (!b.on) return;
      while (next < C.currentTime + .2) {
        const s16 = step % 16, bar = Math.floor(step / 16) % 4, ch = prog[bar];
        if (s16 % 4 === 0) { const s = C.createOscillator(), g = C.createGain(); s.frequency.setValueAtTime(150, next); s.frequency.exponentialRampToValueAtTime(40, next + .12); env(g, next, .002, .9, 0, .18); s.connect(g); g.connect(b.g); s.start(next); s.stop(next + .25); }
        if (s16 === 4 || s16 === 12) nz(next, .16, .35, 1800, 'bandpass');
        if (s16 % 2 === 1) nz(next, .04, .12, 7000);
        if (s16 % 2 === 0) v(ch[0] - 12, next, q * 1.6, 'sawtooth', .12, { lp: 500 });
        if (s16 % 4 === 2) for (const n of ch) v(n + 12, next, q * 1.5, 'square', .025, { lp: 2400 });
        if (style === 'premium' ? s16 % 2 === 0 : s16 % 4 === 0) v(lead[(step / (style === 'premium' ? 2 : 4) | 0) % 8], next, q * 1.8, 'square', .04, { lp: 3200 });
        step++; next += q;
      }
      b.timer = setTimeout(sched, 50);
    };
    sched(); bgm = b;
  };
  A.stopBgm = function (fade = .6) { if (!bgm) return; const b = bgm; bgm = null; b.on = false; clearTimeout(b.timer); try { b.g.gain.cancelScheduledValues(C.currentTime); b.g.gain.setValueAtTime(b.g.gain.value, C.currentTime); b.g.gain.exponentialRampToValueAtTime(.0001, C.currentTime + fade); setTimeout(() => b.g.disconnect(), fade * 1000 + 200); } catch (e) { } };
  A.bgmOn = () => !!bgm;
})();
