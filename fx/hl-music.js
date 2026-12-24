/* HOOP LIFE ▸ the music (v3.0.0). Loops in snd/music, calculated for this game (no sample, no recording).
   A song is one loop, or two of the same length that run together: the second one is laid on top when things heat up.
   Nobody calls "play" from the screens: `ask` says a few times a second what is on the screen, so no screen can forget to stop or start it. */
(() => {
  const DIR = 'snd/music/', TWO = { match: 'arena' }, NEW = { home: '?v=2' }, GAIN = { home: .64, board1: .52, board2: .52, board3: .48, board4: .45, board5: .45, fever: .56, match: .62, arena: .66 }, B150 = .4;
  const M = { ctx: null, ask: null, vol: 60, now: '', soft: false, err: 0 }; let bus, low, room, meta = null, want = null, cur = null, asked = 0, off = false;
  const buf = {}, busy = {};
  const top = n => n.startsWith('board') ? 'fever' : TWO[n], names = n => [n, top(n)].filter(Boolean), base = n => GAIN[n] || .5, ready = n => names(n).every(k => buf[k]);
  const get = k => busy[k] ||= (async () => { try { meta ||= fetch(DIR + 'music.json').then(r => r.json()); const m = await meta, r = await fetch(DIR + k + '.mp3' + (NEW[k] || '')); if (!m[k] || !r.ok) throw Error(k); const a = await r.arrayBuffer(); buf[k] = await new Promise((y, n) => M.ctx.decodeAudioData(a, y, n)); buf[k].m = m[k]; } catch (e) { M.err++; meta = null; setTimeout(() => { delete busy[k]; }, 20000); } })();
  // a decoded minute of sound is 20 MB: only what is played now or next is kept
  const tidy = keep => { for (const k of Object.keys(buf)) if (!keep.includes(k)) { delete buf[k]; delete busy[k]; } };
  const glide = (p, v, t) => { const c = M.ctx.currentTime; p.cancelScheduledValues(c); p.setTargetAtTime(v, c, Math.max(.004, t / 3)); };

  function begin(n, at, fade) {
    const c = M.ctx, L = names(n).map((k, i) => { const s = c.createBufferSource(), g = c.createGain(), m = buf[k].m; s.buffer = buf[k]; s.loop = true; s.loopStart = m.at; s.loopEnd = m.at + m.len; g.gain.setValueAtTime(0, at); if (!i) g.gain.setTargetAtTime(base(k), at, fade / 3); s.connect(g); g.connect(room); s.start(at, m.at); return { s, g, k }; });
    const old = cur; cur = { n, L, t0: at, lay: 0 }; M.now = n; if (old) stop(old, at, fade);
  }
  function stop(o, at, fade) { for (const x of o.L) { x.g.gain.cancelScheduledValues(at); x.g.gain.setTargetAtTime(0, at, fade / 4); try { x.s.stop(at + fade * 2 + .1); } catch { } } }

  function step() {
    const c = M.ctx; if (!c || c.state !== 'running' || off) return; const q = M.ask && M.vol > 0 ? M.ask() : null; asked = q;
    if (!q || !q.n) { if (cur) { stop(cur, c.currentTime, q && q.fade || .8); cur = null; M.now = ''; } if (q && q.next) names(q.next).forEach(get); return; }
    if (want !== q.n) { want = q.n; names(q.n).forEach(get); }
    if ((!cur || cur.n !== q.n) && ready(q.n)) {
      // inside a life the next song comes in on the first beat of a bar; from another screen it starts on the beat the lights of the board follow
      const t = c.currentTime + .06, same = cur && cur.n.startsWith('board') && q.n.startsWith('board'), at = same ? cur.t0 + Math.ceil((t - cur.t0) / 1.6) * 1.6 : q.n.startsWith('board') ? Math.ceil(t / B150) * B150 : t;
      begin(q.n, at, same ? .05 : cur ? .7 : .35); const nx = /^board([1-4])$/.exec(q.n), keep = [...names(q.n), ...nx ? ['board' + (+nx[1] + 1)] : []]; if (nx) setTimeout(() => get('board' + (+nx[1] + 1)), 3000); setTimeout(() => cur && cur.n === q.n && tidy(keep), 2500);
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
