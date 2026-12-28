// the sounds of the court by day. Three files in assets/snd (hits.m4a, air.m4a, music.m4a), found through table.json. How they are made: work/snd
//   const snd = createSound()                      { base } = other folder for the files, { context } = play into this context (tests)
//   snd.load()                                     fetch and decode, any time, needs no touch. Resolves true or false, never rejects: without sound the game goes on. The music comes behind it by itself
//   snd.unlock()                                   call it inside the first touch (click, touchend, pointerup). May be called again
//   snd.play(name, { v = 1, rate = 1, pan = 0, at = 0, pts })   v loudness 0..1 (for hits: how hard, a weak hit is also duller), rate speed and pitch, pan -1 left..1 right, at seconds from now; 'score' with pts 2 is the bigger one, the same as 'score2'. Sounds with notes that fit the music (score, perfect, dizzy …) keep their pitch whatever rate says
//   snd.loop('match' | 'menu' | 'day', v, fade)    without v it gets the level that fits the other sounds; fade in seconds, without it the music starts at once. 'match' and 'menu' take turns by themselves. ready(name): fetch a piece of music before it is needed. loop before load/unlock is remembered
//                                                  'king': the music against 1v1 KING; 'hall': the people in a hall, runs beside the music
//   snd.stop(name, fade)                           stop() without a name ends everything
//   snd.volume(v)  snd.music(v)  snd.mute(on)      all sounds; only the music (0..1); silence
//   snd.names                                      fills up when load is done. Wrong names do nothing
const DIR = new URL('../assets/snd/', import.meta.url).href, MAX = 24, LOUD = 1.26, LEVEL = .805;   // LOUD: how hard everything goes into the limiter (+2 dB). LEVEL takes back the gain that the browser's compressor adds by itself (measured)
// other words for the same sound. The game may name one moment twice (block and hit, slam and dunk): it is heard once
const ALIAS = { ball: 'dribble', dribble_hard: 'dribble', dribble_soft: 'bounce', hand: 'palm', slap: 'palm', poke: 'swipe', reach: 'swipe', knock: 'snatch', steal: 'snatch', block: 'hit', foot: 'step', steps: 'step', slide: 'skid', brake: 'skid', land: 'touch', landing: 'touch', body: 'thud', fall: 'thud', glass: 'board', dunk: 'slam', replay: 'whoosh', green: 'perfect', score1: 'score', stars: 'dizzy', surprise: 'bang', tick: 'roll', tap: 'ui_tap', click: 'ui_tap', ok: 'ui_ok', cheer: 'crowd_yes', aww: 'crowd_no', night: 'day', air: 'day', ambience: 'day' };
// a weak hit is not a quiet copy of a hard one: under .5 the ball uses its own soft bounces (they are 6 dB quieter in the table, so the loudness runs on without a step)
const WEAK = { dribble: ['bounce', .5] }, HIT = new Set(['dribble', 'bounce', 'rim', 'board', 'touch', 'bump', 'hit', 'thud']), CROWD = new Set(['ooh', 'oof', 'crowd_yes', 'crowd_no', 'crowd_big']), TUNED = new Set(['score', 'score2', 'win', 'lose', 'end', 'perfect', 'dizzy', 'bang', 'roll', 'ui_tap', 'ui_ok']);   // TUNED: their notes fit the music, so slow motion (rate) does not bend them
const GAP = { rim: .06, board: .06, dribble: .05, bounce: .05, squeak: .09, skid: .12, ui_tap: .02, hit: .09, snatch: .09, thud: .2, dizzy: .5, bang: .15, perfect: .3, slam: .4, score: .3, score2: .3, win: 1, lose: 1, end: 1 }, LOW = new Set(['step', 'palm', 'squeak', 'swipe', 'effort', 'release', 'skid']), HIGH = new Set(['slam', 'thud', 'swish', 'perfect', 'score', 'score2', 'win', 'lose', 'end', 'bang', 'crowd_big', 'ooh', 'crowd_yes', 'crowd_no']);
// the music steps back for a moment when something important is heard: [how far 0..1, seconds]
const DIP = { slam: [.55, .8], thud: [.4, .35], hit: [.3, .2], snatch: [.2, .15], perfect: [.3, .3], score: [.45, .45], score2: [.5, .65], bang: [.3, .2], crowd_big: [.25, .9], ooh: [.2, .7], win: [.9, 1.7], lose: [.85, 1.4], end: [.85, 1.4] };
const num = (x, d) => Number.isFinite(x = +x) ? x : d, clamp = (x, a, b) => Math.min(b, Math.max(a, x)), has = (o, k) => Object.prototype.hasOwnProperty.call(o, k), mod = (a, b) => (a % b + b) % b;

export function createSound({ base = DIR, context = null } = {}) {
  const W = globalThis, AC = W.AudioContext || W.webkitAudioContext, OC = W.OfflineAudioContext || W.webkitOfflineAudioContext;
  let ctx = null, T = null, hits, air, sh = 0, sa = 0, bus, room, cap, amb, tune, dip, master, sends = {}, vol = 1, mus = 1, quiet = false, job = null, touched = -1e9, away = false, low = { to: 1, till: -1 };
  const names = [], live = new Set(), want = new Map(), rings = new Map(), songs = {}, jobs = {}, last = {}, hist = {};

  // ---------------------------------------------- files
  const get = async (f, k) => { const r = await fetch(base + f); if (!r.ok) throw Error(f + ' ' + r.status); return r[k](); }, isSong = n => T.loop[n].f !== 'air', isTune = n => isSong(n) && !T.loop[n].a;   // a: a file of its own that is no music (the people in the hall): it runs beside the music and does not listen to its volume
  const decode = (d, rate = 48000) => new Promise((ok, no) => { let c; try { c = new OC(1, 1, rate); } catch { c = OC ? new OC(1, 1, 48000) : wire(); } const p = c.decodeAudioData(d, ok, no); p?.then?.(ok, no); });
  // decoders differ in how much silence they leave in front. Each file starts with a short pulse at a known time: where it is found tells the shift
  function shift(b, mark) { const d = b.getChannelData(0), r = b.sampleRate, n = Math.min(d.length, Math.floor(r * .19)); let k = 0, p = 0; for (let i = 0; i < n; i++) { const a = Math.abs(d[i]); if (a > p) { p = a; k = i; } } const s = k / r - mark; return p > .2 && s > -.05 && s < .125 ? s : 0; }
  // a codec smears a little of a hard hit in front of it (MP3 more than AAC). Every sound has a silent millisecond in front: fading that one in, and the last one out, gives a clean start whatever the files are made with
  function trim(b, F, s) { const d = b.getChannelData(0), r = b.sampleRate, m = Math.round(r * .0009); for (const k in F) for (const [a, l] of F[k].v) { const i = Math.round((a + s) * r), e = Math.round((a + s + l) * r) - 1; for (let j = 0; j < m; j++) { d[i + j] *= j / m; d[e - j] *= j / m; } } }
  const moan = e => console.warn('sound: ' + (e?.message || e) + ' (the game goes on without it)');
  function load() {
    return job ??= (async () => {
      if (!OC && !AC && !context) { moan('no Web Audio in this browser'); return false; }
      try {
        const t = await get('table.json', 'json'), [a, b] = await Promise.all([t.files.hits, t.files.air].map(f => get(f, 'arrayBuffer').then(decode)));
        hits = a; air = b; sh = shift(a, t.mark); sa = shift(b, t.mark); trim(a, t.fam, sh); T = t; names.length = 0; names.push(...Object.keys(t.fam), ...Object.keys(t.loop)); if (ctx) furnish(); return true;
      } catch (e) { job = null; moan(e); return false; }
    })();
  }
  // a piece of music is a big file and the last thing anybody waits for: it is fetched when it is asked for (or announced by ready), never holds up the start, and if it fails the other sounds stay. The next loop() tries again. 32 kHz saves a third of the memory and a phone does not tell the difference
  function loadSong(f, any) { if (!T || !(mus > 0 || any) || songs[f] || jobs[f]) return; jobs[f] = get(T.files[f], 'arrayBuffer').then(d => decode(d, 32000)).then(b => { songs[f] = { b, s: shift(b, T.mark) }; rise(); }).catch(e => { delete jobs[f]; moan(e); }); }
  const ready = async n => { if (await load() && has(T.loop, n) && isSong(n)) loadSong(T.loop[n].f); };

  // ---------------------------------------------- the way to the loudspeaker
  const gain = v => { const g = ctx.createGain(); g.gain.value = v; return g; };
  const glide = (p, v, sec, t = ctx.currentTime) => { p.cancelScheduledValues(t); p.setTargetAtTime(v, t, Math.max(.004, sec / 3)); };
  function wire() {
    if (ctx) return ctx;
    if (context) ctx = context; else { if (!AC) return null; try { if (navigator.audioSession) navigator.audioSession.type = 'ambient'; } catch { } try { ctx = new AC({ latencyHint: 'interactive' }); } catch { try { ctx = new AC(); } catch { return ctx = null; } } }
    // sounds -> gentle limiter -> its own make-up gain taken back -> soft ceiling just under full scale -> volume. Wind and music go past the limiter: a hard dribble must not pump them
    bus = gain(LOUD); const lim = ctx.createDynamicsCompressor(), P = { threshold: -5, knee: 5, ratio: 16, attack: .0015, release: .12 }; for (const k in P) lim[k].value = P[k];
    cap = ctx.createWaveShaper(); const N = 4096, c = new Float32Array(N + 1), K = .8, R = .17; for (let i = 0; i <= N; i++) { const x = (i / N * 2 - 1) * 4, a = Math.abs(x); c[i] = a <= K ? x : Math.sign(x) * (K + R * Math.tanh((a - K) / R)); } cap.curve = c;
    const pre = gain(LEVEL / 4); master = gain(quiet ? 0 : vol); bus.connect(lim); lim.connect(pre); pre.connect(cap); amb = gain(LOUD / 4); amb.connect(cap); dip = gain(1); dip.connect(amb); tune = gain(mus); tune.connect(dip); cap.connect(master); master.connect(ctx.destination);
    ctx.addEventListener?.('statechange', rise); if (T) furnish(); return ctx;
  }
  function furnish() {   // needs the files: the echo of the street and one way into it for every kind of sound
    if (!room) { const e = T.echo, R = ctx.sampleRate, q = air.sampleRate / R, a = (e.t + sa) * air.sampleRate, n = Math.floor(e.d * R), b = ctx.createBuffer(2, n, R); for (let k = 0; k < 2; k++) { const s = air.getChannelData(Math.min(k, air.numberOfChannels - 1)), d = b.getChannelData(k); for (let i = 0; i < n; i++) { const x = a + i * q, j = Math.floor(x), f = x - j; d[i] = ((s[j] || 0) * (1 - f) + (s[j + 1] || 0) * f) * e.g * T.rate / R; } } room = ctx.createConvolver(); room.normalize = false; room.buffer = b; room.connect(bus); for (const k in T.fam) if (T.fam[k].r > 0) { sends[k] = gain(T.fam[k].r); sends[k].connect(room); } }
    rise();
  }
  const awake = () => ctx && (ctx === context || ctx.state === 'running');
  function rise() {
    if (!T || !awake()) return; let m = null; for (const n of want.keys()) if (!has(T.loop, n)) want.delete(n); else if (isTune(n)) { if (m) want.delete(m); m = n; }   // only one piece of music: the one that was asked for last
    for (const [n, o] of want) if (!rings.has(n)) ring(n, o.v, o.fade);
  }
  function wake() { if (!ctx || ctx === context || away || ctx.state === 'running' || ctx.state === 'closed') return; try { ctx.resume()?.catch?.(() => { }); } catch { } }
  function unlock() {
    touched = performance.now(); if (!T) load(); if (!wire() || ctx === context) return; if (ctx.state !== 'running') { try { const s = ctx.createBufferSource(); s.buffer = ctx.createBuffer(1, 1, ctx.sampleRate); s.connect(ctx.destination); s.start(0); } catch { } } wake();
  }
  // a call, the lock screen or another tab can stop the sound: the next touch or the way back starts it again
  if (!context && W.document) {
    for (const e of ['touchend', 'pointerup', 'click', 'keydown']) W.addEventListener(e, wake, { capture: true, passive: true });
    document.addEventListener('visibilitychange', () => { away = document.hidden; if (away) { if (ctx?.state === 'running') ctx.suspend()?.catch?.(() => { }); } else wake(); }); W.addEventListener('pageshow', () => { away = false; wake(); });
  }

  // ---------------------------------------------- single sounds
  function end(o, sec = .01) { if (o.dead) return; o.dead = true; live.delete(o); const t = ctx.currentTime; o.g.gain.cancelScheduledValues(t); o.g.gain.setTargetAtTime(0, t, sec / 4); try { o.s.stop(t + sec + .02); } catch { } }
  function play(name, o) {
    let n0 = ALIAS[name] || name, raw = num(o?.v, 1); if (n0 === 'score' && o?.pts > 1) n0 = 'score2'; if (!T || quiet || !(raw > 0) || !has(T.fam, n0) || !ctx) return; if (!awake() && performance.now() - touched > 500) return;
    let t = ctx.currentTime + clamp(num(o?.at, 0), 0, 60); const slam = last.slam ? t - last.slam.t : 9;
    // the slam has its net in it already: the clean swish that the game counts right after it is only the rest of that net. And the band waits until the boom has gone by
    if (n0 === 'swish' && Math.abs(slam) < .7) { n0 = 'net'; raw *= .5; } if ((n0 === 'score' || n0 === 'score2') && slam > -.01 && slam < .26) t += .26 - slam;
    let n = n0, v = Math.min(raw, 1.5); const w = WEAK[n0]; if (w && v < w[1]) { n = w[0]; v /= w[1]; }
    // a ball that rolls along the rim touches it in every frame: one sound for many touches, unless the next one is much harder
    const F = T.fam[n], l = last[n0], gap = CROWD.has(n0) ? .6 : (GAP[n0] ?? .03) * (HIT.has(n0) && raw < .25 ? 2 : 1);
    if (l && Math.abs(t - l.t) < gap && raw < l.v * 1.4) return;
    if (l) { l.t = t; l.v = raw; } else last[n0] = { t, v: raw };
    const pri = HIGH.has(n) ? 2 : LOW.has(n) ? 0 : 1; if (live.size + rings.size >= MAX) { let q = null; for (const x of live) if (x.pri <= pri && (!q || x.pri < q.pri || x.pri === q.pri && x.end < q.end)) q = x; if (!q) return; end(q); }
    const N = F.v.length, H = hist[n] ??= []; let i; do i = Math.floor(Math.random() * N); while (H.includes(i)); H.push(i); if (H.length > Math.min(3, N >> 1)) H.shift();
    const [a, d] = F.v[i], rate = TUNED.has(n) ? 1 : clamp(num(o?.rate, 1), .25, 4) * 2 ** ((Math.random() * 2 - 1) * F.c / 1200), s = ctx.createBufferSource(); s.buffer = hits; s.playbackRate.value = rate;
    const p = clamp(num(o?.pan, 0) + (CROWD.has(n) ? Math.random() * .7 - .35 : 0), -1, 1), pan = p && ctx.createStereoPanner ? ctx.createStereoPanner() : null, g = gain(F.g * v * 10 ** ((Math.random() - .5) * (TUNED.has(n) ? 0 : .07)) * (pan ? Math.SQRT2 : 1)); let tail = g;
    if (HIT.has(n) && v < .75) { const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.Q.value = .5; f.frequency.value = 2200 * 8 ** (v / .75); s.connect(f); f.connect(g); } else s.connect(g);
    if (pan) { pan.pan.value = p; g.connect(pan); tail = pan; } tail.connect(bus); if (sends[n]) tail.connect(sends[n]);
    const x = { s, g, n, n0, pri, end: t + d / rate, dead: false }; live.add(x); s.onended = () => { live.delete(x); try { g.disconnect(); tail.disconnect(); } catch { } }; s.start(t, a + sh, d); if (DIP[n]) duck(DIP[n], v, t);
  }
  function duck([far, hold], v, t) {
    if (!rings.size) return; const to = 1 - far * Math.min(1, v), till = t + hold, p = dip.gain; if (low.till > t && low.to <= to && low.till >= till) return;
    low.to = low.till > t ? Math.min(low.to, to) : to; low.till = Math.max(low.till, till); p.cancelScheduledValues(t); p.setTargetAtTime(low.to, t, .018); p.setTargetAtTime(1, low.till, .22);
  }

  // ---------------------------------------------- wind and music
  function fadeOut(n, sec, t = ctx.currentTime) { const r = rings.get(n); rings.delete(n); glide(r.g.gain, 0, sec, t); try { r.s.stop(t + sec * 2 + .05); } catch { } }
  const loud = (n, v) => clamp(num(v, T.loop[n].v), 0, 4) * T.loop[n].g;
  function ring(n, v, fade) {
    const L = T.loop[n], m = isSong(n), S = songs[L.f]; if (m && !S) return void loadSong(L.f, L.a);
    const s = ctx.createBufferSource(), g = gain(0), a = L.t + (m ? S.s : sa), i = L.i || 0; let t = ctx.currentTime + .01, pos = Math.random() * L.d, f = num(fade, 1.5);
    if (m && !L.a) { const old = [...rings.keys()].filter(isTune); pos = 0; f = num(fade, old.length ? .35 : .03); for (const k of old) fadeOut(k, Math.max(.05, f), t); }   // always from the top; another piece fades under it
    s.buffer = m ? S.b : air; s.loop = true; s.loopStart = a + i; s.loopEnd = a + i + L.d;   // i: what is only heard the first time
    s.connect(g); g.connect(m && !L.a ? tune : amb); g.gain.setValueAtTime(0, ctx.currentTime); glide(g.gain, loud(n, v), Math.max(0, f), t); s.start(t, a + pos); rings.set(n, { s, g });
  }
  function loop(name, v, fade) { const n = ALIAS[name] || name; if (T && !has(T.loop, n)) return; want.delete(n); want.set(n, { v, fade }); const r = rings.get(n); if (r) glide(r.g.gain, loud(n, v), Math.max(0, num(fade, .5))); else rise(); }
  function stop(name, fade = .2) {
    const n = name === undefined ? null : ALIAS[name] || name, f = Math.max(.01, num(fade, .2)); for (const k of [...want.keys()]) if (n === null || k === n) want.delete(k); if (!ctx) return;
    for (const k of [...rings.keys()]) if (n === null || k === n) fadeOut(k, f); for (const x of [...live]) if (n === null || x.n0 === n || x.n === n) end(x, f);
  }
  const level = () => ctx && glide(master.gain, quiet ? 0 : vol, .12);
  return { unlock, load, ready, play, loop, stop, volume(v) { vol = clamp(num(v, 1), 0, 1); level(); }, music(v) { mus = clamp(num(v, 1), 0, 1); if (ctx) glide(tune.gain, mus, .12); if (mus > 0 && T) for (const n of want.keys()) if (has(T.loop, n) && isSong(n)) loadSong(T.loop[n].f); }, mute(on = true) { quiet = !!on; if (quiet && ctx) for (const x of [...live]) end(x, .05); level(); }, names, get info() { return { state: ctx?.state ?? 'none', ready: !!T, music: Object.keys(songs), voices: live.size + rings.size, rings: [...rings.keys()], rate: ctx?.sampleRate, shift: [sh, sa], latency: ctx ? (ctx.baseLatency || 0) + (ctx.outputLatency || 0) : 0 }; } };
}
