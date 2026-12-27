/* HOOP LIFE ▸ the music (v3.0.0). Loops in snd/music: the boards are calculated for this game (no sample, no recording); home, match and arena are songs by the owner (v3.8.0, made with Suno).
   A song is one loop, or two of the same length that run together: the second one is laid on top when things heat up.
   Nobody calls "play" from the screens: `ask` says a few times a second what is on the screen, so no screen can forget to stop or start it. */
(() => {
  const DIR = 'snd/music/', FILE = { home: 'home2', match: 'match2', arena: 'arena2' }, GAIN = { home: .404, board1: .52, board2: .52, board3: .48, board4: .45, board5: .45, fever: .56, match: .395, arena: .406 }, B150 = .4;
  // match goes on into arena (its last part, for the fourth quarter) on a beat 1. home comes back where it was, at the start of those four bars: who looks in for a moment does not hear the same opening every time
  const NEXT = { match: 'arena' }, BAR = n => n.startsWith('board') ? 1.6 : n === 'match' || n === 'arena' ? 2.4 : 0, kin = (a, b) => BAR(a) && BAR(a) === BAR(b), BACK = { home: 16 }, left = {};
  const M = { ctx: null, ask: null, vol: 60, now: '', soft: false, err: 0 }; let bus, low, room, meta = null, want = null, cur = null, asked = 0, off = false;
  const buf = {}, busy = {};
  const top = n => n.startsWith('board') ? 'fever' : '', names = n => [n, top(n)].filter(Boolean), base = n => GAIN[n] || .5, ready = n => names(n).every(k => buf[k]);
  // the songs are long: 32 kHz takes a third less memory, and a phone does not tell the difference
  const unpack = (a, long) => new Promise((y, n) => { let c = M.ctx; if (long) try { const O = window.OfflineAudioContext || window.webkitOfflineAudioContext; c = new O(1, 1, 32000); } catch (e) { } c.decodeAudioData(a, y, n); });
  const get = k => busy[k] ||= (async () => { try { meta ||= fetch(DIR + 'music.json?v=380').then(r => r.json()); const m = await meta, r = await fetch(DIR + (FILE[k] || k) + '.mp3'); if (!m[k] || !r.ok) throw Error(k); const a = await r.arrayBuffer(); buf[k] = await unpack(a, FILE[k]); buf[k].m = m[k]; } catch (e) { M.err++; meta = null; setTimeout(() => { delete busy[k]; }, 20000); } })();
  // a decoded minute of sound is 20 MB: only what is played now or next is kept
  const tidy = keep => { for (const k of Object.keys(buf)) if (!keep.includes(k)) { delete buf[k]; delete busy[k]; } };
  const glide = (p, v, t) => { const c = M.ctx.currentTime; p.cancelScheduledValues(c); p.setTargetAtTime(v, c, Math.max(.004, t / 3)); };

  function begin(n, at, fade) {
    const c = M.ctx, m0 = buf[n].m, ph = BACK[n] ? BACK[n] * 60 / m0.bpm : 0, off0 = ph && left[n] ? Math.floor(left[n] / ph) * ph % m0.len : 0, L = names(n).map((k, i) => { const s = c.createBufferSource(), g = c.createGain(), m = buf[k].m; s.buffer = buf[k]; s.loop = true; s.loopStart = m.at + (m.i || 0); s.loopEnd = s.loopStart + m.len;   /* i: heard only once, before the loop */ g.gain.setValueAtTime(0, at); if (!i) g.gain.setTargetAtTime(base(k), at, fade / 3); s.connect(g); g.connect(room); s.start(at, m.at + off0); return { s, g, k }; });
    const old = cur; cur = { n, L, t0: at, lay: 0, off0 }; M.now = n; if (old) stop(old, at, fade);
  }
  function stop(o, at, fade) { if (BACK[o.n] && buf[o.n]) left[o.n] = (o.off0 + Math.max(0, at - o.t0)) % buf[o.n].m.len; for (const x of o.L) { x.g.gain.cancelScheduledValues(at); x.g.gain.setTargetAtTime(0, at, fade / 4); try { x.s.stop(at + fade * 2 + .1); } catch { } } }

  function step() {
    const c = M.ctx; if (!c || c.state !== 'running' || off) return; const q = M.ask && M.vol > 0 ? M.ask() : null; asked = q;
    if (!q || !q.n) { if (cur) { stop(cur, c.currentTime, q && q.fade || .8); cur = null; M.now = ''; } if (q && q.next) names(q.next).forEach(get); return; }
    if (want !== q.n) { want = q.n; names(q.n).forEach(get); }
    if ((!cur || cur.n !== q.n) && ready(q.n)) {
      // inside a life the next song comes in on the first beat of a bar; from another screen it starts on the beat the lights of the board follow
      const t = c.currentTime + .06, same = cur && kin(cur.n, q.n), bar = BAR(q.n), at = same ? cur.t0 + Math.ceil((t - cur.t0) / bar) * bar : q.n.startsWith('board') ? Math.ceil(t / B150) * B150 : t;
      begin(q.n, at, same ? .05 : cur ? .7 : .35); const nx = /^board([1-4])$/.exec(q.n), go = nx ? 'board' + (+nx[1] + 1) : NEXT[q.n], keep = [...names(q.n), ...go ? [go] : []]; if (go) setTimeout(() => get(go), nx ? 3000 : 900); setTimeout(() => cur && cur.n === q.n && tidy(keep), 2500);
    }
    if (cur && cur.L[1]) { const v = cur.n === q.n ? q.lay || 0 : 0; if (Math.abs(v - cur.lay) > .01) { cur.lay = v; const g = cur.L[1].g.gain; glide(g, v * base(cur.L[1].k), v > .5 ? .12 : .8); } }
    hush(!!q.soft, q.soft === 2 ? .12 : .35);
  }
  // behind a menu, in slow motion and before the last shot the song goes on as if from the next room
  function hush(on, t) { if (M.soft === on || !M.ctx) return; M.soft = on; glide(low.frequency, on ? 430 : 19000, on ? t : t * .6); glide(room.gain, on ? .72 : 1, t); }

  M.start = (c, out) => {
    if (M.ctx || !c) return; M.ctx = c; room = c.createGain(); low = c.createBiquadFilter(); low.type = 'lowpass'; low.frequency.value = 19000; low.Q.value = .6; bus = c.createGain(); room.connect(low); low.connect(bus); bus.connect(out || c.destination); M.volume(M.vol); setInterval(step, 110);
    const D = window.DropSnd; if (D && D.slow) { const f = D.slow; D.slow = (on, len) => { if (M.now.startsWith('board')) { hush(!!on, .1); M.slow = !!on; } return f(on, len); }; }
  };
  M.volume = v => { M.vol = v; if (bus) glide(bus.gain, v / 60, .1); };
  // the page goes to the background: the song stops and starts again when it is back
  M.sleep = on => { off = on; if (on && cur && M.ctx) { stop(cur, M.ctx.currentTime, .15); cur = null; M.now = ''; } };
  document.addEventListener('visibilitychange', () => M.sleep(document.hidden));
  M.state = () => ({ now: M.now, want: want, asked, soft: M.soft, lay: cur ? cur.lay : 0, buf: Object.keys(buf), err: M.err, ctx: M.ctx && M.ctx.state });
  window.HLMusic = M;
})();
