/* the movement of a match (fx/match/moves.js) without a screen: every way of every play, both teams, both ways to hold the screen. node test/moves.test.cjs [rounds] */
const path = require('path'), { pathToFileURL } = require('url');
(async () => {
  const { makeMoves, SL } = await import(pathToFileURL(process.env.MOVES || path.join(__dirname, '..', 'fx', 'match', 'moves.js')).href), N = +process.argv[2] || 2, bad = [];
  const rng = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  async function run(plan, port, seed, skipAt = 1e9) {
    let done = 0, pre = 0, end = false, err = null, t = 0, baskets = 0; const E = new Proxy({ port, basket: () => baskets++ }, { get: (o, k) => k in o ? o[k] : () => { } }), M = makeMoves(E, rng(seed)); M.pace = 1.17; M.enter(); const r = { ball: 0, fast: 0, nan: 0, half: 0, n: 0, len: 0 }; let last = null;
    (async () => { for (const x of plan) { if (x.q) await M.quarter(x.q); else if (x.end !== undefined) await M.finish(x.end); else await M.play({ ...x, pre: Array.from({ length: x.pre || 0 }, () => () => { pre++; }), done: () => { done++; } }); } })().then(() => { end = true; }, e => { err = e; end = true; });
    while (!end && t < 40) {
      if (t > skipAt) M.skip = true; M.tick(1 / 60); t += 1 / 60; for (let i = 0; i < 12; i++) await null; const P = M.T.map(a => [a.q.x, a.y, a.q.z, a.S]), b = [M.ball.x, M.ball.y, M.ball.z]; if (!P.flat().concat(b).every(Number.isFinite)) r.nan++;
      if (last) { r.ball = Math.max(r.ball, Math.hypot(b[0] - last.b[0], b[1] - last.b[1], b[2] - last.b[2])); P.forEach((p, i) => { r.fast = Math.max(r.fast, Math.hypot(p[0] - last.P[i][0], p[2] - last.P[i][2]) * 60); }); } last = { P, b }; r.n++;
      const mx = port ? 1 : .76, mz = port ? .83 : 1; for (let i = 0; i < 10; i++) for (let j = 0; j < i; j++) if (Math.hypot((P[i][0] - P[j][0]) * mx, (P[i][2] - P[j][2]) * mz + (P[i][1] - P[j][1]) * .5) < .5 * 1.12 * (P[i][3] + P[j][3])) r.half++;
    }
    return { ...r, half: r.half / r.n, done, pre, err: err && String(err.stack).slice(0, 200), len: t, end, baskets };
  }
  let runs = 0, cover = 0; const ways = makeMoves(new Proxy({}, { get: () => () => { } })).names;
  for (const port of [true, false]) for (const [t, L] of Object.entries(ways)) for (let v = 0; v < L.length; v++) for (const k of SL) for (const side of [0, 1]) for (let q = 0; q < N; q++) {
    const r = await run([{ side: 1 - side, k: SL[(q + v) % 5], t: ['3pt', 'drive', 'dunk'][q % 3], pts: 2, pre: 1 }, { side, k, t, v, pts: t === 'block' ? 0 : 2, pre: 3 }], port, 11 + q * 13 + v); runs++; cover += r.half; const say = `${t}/${L[v]} ${k} side ${side} ${port ? 'upright' : 'wide'} seed ${11 + q * 13 + v}`;
    if (r.err || !r.end) bad.push(say + ' broke: ' + r.err); else if (r.done !== 2 || r.pre !== 4 || r.baskets !== (t === 'block' ? 1 : 2)) bad.push(`${say} counted ${r.done} plays, ${r.pre} small ones, ${r.baskets} baskets`); else if (r.nan || r.ball > 3.2 || r.fast > 125 || r.len > 4.6) bad.push(`${say} nan ${r.nan} ball ${r.ball.toFixed(1)} m fast ${r.fast.toFixed(0)} m/s length ${r.len.toFixed(1)} s`);
  }
  const match = [{ side: 0, k: 'SG', t: '3pt', pts: 3, pre: 2 }, { side: 1, k: 'PG', t: 'drive', pts: 2, pre: 3 }, { q: 1 }, { side: 1, k: 'C', t: 'dunk', pts: 2 }, { side: 0, k: 'PF', t: 'dunk', pts: 2 }, { q: 2 }, { side: 0, k: 'PG', t: 'steal', pts: 2 }, { side: 1, k: 'C', t: 'block', pts: 0 }, { q: 3 }, { side: 0, k: 'SF', t: 'drive', pts: 2 }, { side: 1, k: 'SF', t: '3pt', pts: 3 }];
  for (const port of [true, false]) for (const pts of [2, 3]) for (const side of [0, 1]) { const r = await run([...match, { side, k: SL[pts + side], t: pts > 2 ? '3pt' : 'drive', pts, clutch: 1 }, { end: !side }], port, 5 + pts); runs++; if (r.err || !r.end || r.done !== 9 || r.nan || r.len > 16) bad.push(`a whole match, last shot ${pts} side ${side}: ${JSON.stringify(r)}`); }
  for (const at of [.1, .7, 2.2, 5, 9.5, 11.2, 12.4]) { const r = await run([...match, { side: 0, k: 'SG', t: '3pt', pts: 3, clutch: 1 }, { end: true }], true, 3, at); runs++; if (r.err || !r.end || r.done !== 9 || r.pre !== 5 || r.len > at + .3) bad.push(`skipped at ${at}: ${JSON.stringify(r)}`); }
  cover /= runs; if (cover > .75) bad.push('badges cover each other too much: ' + cover.toFixed(2) + ' pairs by half in a picture'); console.log(bad.length ? 'FAILED\n  ' + bad.slice(0, 12).join('\n  ') : 'ALL PASSED', `${runs} runs, ${Object.values(ways).flat().length} ways, pairs covering each other by half: ${cover.toFixed(2)}`); process.exit(bad.length ? 1 : 0);
})();
