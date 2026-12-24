/* HOOP LIFE ▸ 奈落スカウト (v2.7.0, owner: the UBA scout of the 店 was no use any more; a gacha with the dread of a three-bowl pachinko machine instead).
   One ball rolls through three bowls with 3, 4 and 5 holes; one hole of each is the good one. How deep it gets decides how strong the player is.
   Every lost ball leans the machine by one, and each step makes the last bowl one percent easier; a jackpot sets it upright again.
   Pure rules: the result is drawn first with the odds that are shown, then a rolling ball that ends in that hole is looked for (roll). No screen, no save. */
(root => {
  "use strict";
  const COST = 50, TEN = 10, COST10 = 450, HOLES = [3, 4, 5], BASE = .2, STEP = .01, MAX = 80;
  /* What a ball gives (owner: a fixed OVR would be worth nothing once everybody has grown). The measure is the average OVR of the five best players the
     owner has raised, at least FLOOR; the number of bowls passed gives the share of it, and how well the skills suit the position (適性 in percent).
     The jackpot is measured by the whole server (owner): 2 to 12% above the best raised player of all the teams that are registered, and never below the
     owner's own best + 5%. Players that came out of the abyss (aby) are not counted: the gacha would feed itself. */
  const FLOOR = 110, PRIZE = [{ lo: .62, hi: .70, fit: 0 }, { lo: .82, hi: .95, fit: 3 }, { lo: 1.02, hi: 1.18, fit: 6 }, { lo: 1.02, hi: 1.10, fit: 10, alone: 1.30 }];
  // the best raised player of the server. Only nonsense is cut (more than three times the third best)
  function best(L) { const a = (L || []).map(Number).filter(x => Number.isFinite(x) && x > 0).sort((x, y) => y - x); return a.length < 3 ? a[0] || 0 : Math.round(Math.min(a[0], a[2] * 3)); }
  function measure(cards, top) { const seen = new Set(), L = (cards || []).filter(c => c && !c.aby && Number.isFinite(+c.ovr) && !(c.id && seen.has(c.id)) && seen.add(c.id || c)).map(c => +c.ovr).sort((x, y) => y - x), five = [0, 1, 2, 3, 4].map(i => L[i] === undefined ? 40 : L[i]); const avg = Math.round(five.reduce((x, y) => x + y, 0) / 5); return { base: Math.max(FLOOR, avg), avg, ace: L[0] || 0, top: Math.max(0, Math.min(999, Math.floor(+top || 0))) }; }
  function range(d, m) { const P = PRIZE[d]; if (d < 3) return [Math.round(m.base * P.lo), Math.round(m.base * P.hi)]; const lo = Math.round(Math.max(m.top ? m.top * P.lo : m.base * P.alone, m.ace * 1.05, m.base * 1.25)); return [lo, Math.round(lo * P.hi)]; }
  const lean = t => Math.max(0, Math.min(MAX, Math.floor(+t || 0)));
  const chance = (bowl, t) => bowl < 2 ? 1 / HOLES[bowl] : Math.min(1, BASE + STEP * lean(t));
  function draw(t, R) { let d = 0; while (d < 3 && R() < chance(d, t)) d++; return d; }
  const after = (t, d) => d === 3 ? 0 : Math.min(MAX, lean(t) + 1);
  // several balls one after the other, each with the lean the one before left
  function pour(t, n, R) { const L = []; let x = lean(t); for (let i = 0; i < n; i++) { const d = api.draw(x, R); L.push({ d, t: x }); x = after(x, d); } return { L, t: x }; }
  // the colour the ball takes on the way in: a hint, true on average (rainbow only when all three are passed)
  const HINT = [[.80, .16, .04, 0, 0], [.52, .34, .13, .01, 0], [.26, .36, .32, .06, 0], [.10, .20, .36, .22, .12]];
  function hint(d, R) { let x = R(); for (let i = 0; i < 5; i++) { if (x < HINT[d][i]) return i; x -= HINT[d][i]; } return 0; }
  const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return 1 + (h >>> 1) % 2147483000; };
  // from: words that belong to this save, for a save that has no seed yet
  const norm = (v, from) => { const n = x => Math.max(0, Math.min(99999, Math.floor(+x || 0))), a = v && typeof v === "object" ? v : {}, d = Array.isArray(a.d) ? a.d : []; return { t: lean(a.t), n: n(a.n), d: [0, 1, 2, 3].map(i => n(d[i])), s: Math.min(999, n(a.s)), k: Number.isInteger(a.k) && a.k > 0 && a.k < 2147483647 ? a.k : from ? hash(String(from)) : 1 + Math.floor(Math.random() * 2147483000) }; }; // k: the seed of this save, so an older copy of it gives the same balls again

  /* ---- the rolling ball. The bowl has radius 1, y up; its middle is a dome, and the holes lie in the lowest ring round it, so the ball passes over
     them again and again until it is too slow. BOWL: q the ring of the holes, h their size, b the ball, o and n how hard the outer wall and the dome push
     back, c and m what slows it, g how fast it sinks over a hole, v the speed at the rim */
  const BOWL = [{ q: 0.50, h: 0.150, b: 0.092, o: 260, n: 220, c: 0.42, m: 0.12, g: 0.8, v: [3.1, 4.0] }, { q: 0.54, h: 0.128, b: 0.078, o: 240, n: 220, c: 0.36, m: 0.1, g: 0.7, v: [3.7, 4.7] }, { q: 0.59, h: 0.108, b: 0.065, o: 220, n: 220, c: 0.3, m: 0.08, g: 0.6, v: [4.6, 5.6] }];
  const DT = 1 / 480;
  const height = (i, r) => { const q = BOWL[i].q, d = r - q; return d > 0 ? .62 * d * d + (r > .93 ? (r - .93) ** 2 * 9 : 0) : .95 * d * d * (1 - .35 * Math.min(1, -d / q)); };
  const holeAt = (i, j) => { const a = Math.PI / 2 + j / HOLES[i] * 2 * Math.PI; return [BOWL[i].q * Math.cos(a), BOWL[i].q * Math.sin(a)]; }; // number 0, the good one, is the nearest to the viewer (+z)
  /* one ball let go at the rim at the angle a0. Returns { p: [x, z, sink, ...] at 120 Hz, hole, T: when it is lost to a hole, ev: [[time, kind 1 quick | 2 slow over an edge, hole]] } */
  function roll1(i, a0, tilt, R) {
    const B = BOWL[i], N = HOLES[i], H = []; for (let j = 0; j < N; j++) H.push(holeAt(i, j));
    const s = R() < .5 ? -1 : 1, v0 = B.v[0] + R() * (B.v[1] - B.v[0]), a = a0 + (R() - .5) * .25; let x = .95 * Math.cos(a), z = .95 * Math.sin(a), vx = -s * Math.sin(a) * v0 + (R() - .5) * .5, vz = s * Math.cos(a) * v0 + (R() - .5) * .5, sink = 0, vs = 0, inn = -1, t = 0;
    const p = [], ev = [], deep = B.b * .62;
    for (let n = 0; n < 480 * 14; n++) {
      if (n % 4 === 0) p.push(x, z, sink);
      const r = Math.hypot(x, z) || 1e-6, d = r - B.q, v = Math.hypot(vx, vz) || 1e-6, f = -(d > 0 ? B.o : B.n) * d;
      vx += (f * x / r - B.c * vx - B.m * vx / v) * DT; vz += (f * z / r - B.c * vz - B.m * vz / v + tilt * .5) * DT; x += vx * DT; z += vz * DT; t += DT;
      let j = -1, dj = 9; for (let q = 0; q < N; q++) { const e = Math.hypot(x - H[q][0], z - H[q][1]); if (e < dj) { dj = e; j = q; } }
      if (dj < B.h) { // over a hole it sinks: a slow ball is lost, a quick one clips the far edge
        inn = j; vs += B.g * (1 + 2.2 * (1 - dj / B.h)) * DT; sink += vs * DT;
        if (sink > deep) { for (let e = 0; e < 54; e++) { vx *= .93; vz *= .93; x += vx * DT * 4; z += vz * DT * 4; const q = Math.hypot(x - H[j][0], z - H[j][1]), m = B.h - B.b * .75; if (q > m) { x = H[j][0] + (x - H[j][0]) / q * m; z = H[j][1] + (z - H[j][1]) / q * m; vx *= -.35; vz *= -.35; } vs += 7 * DT * 4; sink += vs * DT * 4; p.push(x, z, sink); } return { p, hole: j, T: t, ev }; }
      } else if (inn >= 0) { // out over the edge, the slower and deeper the harder it is thrown off its line
        const e = Math.min(1, sink / deep), nx = (x - H[inn][0]) / dj, nz = (z - H[inn][1]) / dj, w = vx * nx + vz * nz; ev.push([t, v < 1.5 ? 2 : 1, inn, e]);
        const cut = 1 - .30 * e; vx = (vx - nx * w * .28 * e) * cut + (R() - .5) * 1.1 * e; vz = (vz - nz * w * .28 * e) * cut + (R() - .5) * 1.1 * e; sink = 0; vs = 0; inn = -1;
      } else if (v < .06) { vx += (R() - .5) * .2; vz += (R() - .5) * .2; } // never comes to rest between two holes
      if (r > .985) { const nx = x / r, nz = z / r, w = vx * nx + vz * nz; if (w > 0) { vx -= 1.4 * w * nx; vz -= 1.4 * w * nz; } x = nx * .985; z = nz * .985; }
    }
    return null;
  }
  /* a ball for the bowl i that ends in the good hole (win) or in another one: of many tries the most breathtaking of a handful is taken */
  const WANT = [[2.6, 4.9], [3.4, 5.4], [4.6, 7.6]];
  function roll(i, win, tilt, a0, R, ms) { // ms: a slow phone takes the best it has after that time
    const L = [], [lo, hi] = WANT[i], t0 = Date.now(); let any = null;
    for (let n = 0; n < 420 && L.length < 9; n++) {
      if (ms && L.length && Date.now() - t0 > ms) break;
      const r = roll1(i, a0, tilt, R); if (!r || (r.hole === 0) !== !!win) continue; any ||= r; if (r.T < lo || r.T > hi) continue;
      const e = r.ev.filter(x => x[0] > r.T - 1.6), good = e.filter(x => x[2] === 0).length, slow = r.ev.filter(x => x[1] === 2).length;
      r.s = r.T * .35 + slow * .9 + (win ? e.filter(x => x[2]).length * 1.1 : good * 1.7) + R() * 1.2; L.push(r);
    }
    if (!L.length) return any; L.sort((a, b) => b.s - a.s); return L[Math.floor(R() * Math.min(3, L.length))];
  }
  /* one more ball for a bowl where others roll already (out: [{ r, off }], off: when it comes in): of a few tries the line that meets the others least.
     o.lim: it is over by then, o.from: it is not lost before that moment */
  function join(out, i, win, off, tilt, a0, R, o) {
    const near = BOWL[i].b * 1.9, lim = o && o.lim || WANT[i][1], from = o && o.from || 0; let top = null, cost = 1e9;
    const t0 = Date.now(); for (let n = 0, got = 0; n < 220 && got < 5; n++) {
      if (top && Date.now() - t0 > 40) break;
      const r = roll1(i, a0, tilt, R); if (!r || (r.hole === 0) !== !!win || r.T > lim || r.T < 1.4 || off + r.T < from) continue; got++; let c = 0;
      for (const q of out) { const d = Math.round((off - q.off) * 120), P = q.r.p; for (let f = 0; f < r.T * 120; f += 8) { const g = f + d; if (g >= 0 && g < q.r.T * 120 && Math.hypot(r.p[f * 3] - P[g * 3], r.p[f * 3 + 1] - P[g * 3 + 1]) < near) c++; } }
      if (c < cost) { cost = c; top = r; if (!c) break; }
    }
    top ||= roll(i, win, tilt, a0, R); if (top) out.push({ r: top, off }); return top;
  }
  // the chance that at least one of n balls passes all three, with the lean rising from ball to ball
  function any3(t, n) { let q = 1; for (let i = 0; i < n; i++) q *= 1 - chance(0, t) * chance(1, t) * chance(2, lean(t) + i); return 1 - q; }
  const api = { COST, TEN, COST10, HOLES, BASE, STEP, MAX, FLOOR, PRIZE, best, measure, range, pour, join, any3, BOWL, WANT, lean, chance, draw, after, hint, HINT, norm, height, holeAt, roll1, roll };
  if (typeof module === "object" && module.exports) module.exports = api; else root.HoopAbyss = api;
})(typeof window === "undefined" ? globalThis : window);
