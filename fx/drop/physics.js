// Ball drop rules and physics. Pure: used by the page and by the simulation, so the odds measured are the odds played.
// Board units are px on a 360 x 500 board, y down. The path of a ball decides what it scores; nothing is drawn beforehand.
(root => {
  const W = 360, L = 11, R = 349, RIM = 430, BR = 8.4, PR = 3.6, RR = 2.6, DT = 1 / 480, G = 6600, E = typeof process !== 'undefined' && process.env.HD ? JSON.parse(process.env.HD) : {};
  const V = E.V || [0, 1, 2, 3, 6, 15], WID = E.W || [70, 52, 35, 28, 24.4, 23];          // gain and width of the six hoops
  const GR = E.gr || 6, GY = E.gy || 24;                                      // a guard pin over the rainbow hoop throws most balls to its empty neighbours
  const ROWS = 7, COL = 38, Y0 = 104, ROW = 43;
  const PINS = []; for (let r = 0; r < ROWS; r++) { const n = r % 2 ? 9 : 10; for (let i = 0; i < n; i++) { let x = W / 2 + (i - (n - 1) / 2) * COL; if (x < 34) x = r % 2 ? 13 : 0; if (x > 326) x = r % 2 ? 347 : 0; /* studs on the walls, so no ball can slide straight down */ if (x) PINS.push([x, Y0 + r * ROW, r]); } }
  const byRow = []; PINS.forEach((p, i) => (byRow[p[2]] ||= []).push(i));
  const pick = (a, rnd) => a[Math.floor(rnd() * a.length)];
  const BOARDS = [ // the rainbow always sits between two empty hoops; gold leans on small ones
    [2, 1, 0, 5, 0, 2, 4, 1, 3], [1, 3, 1, 4, 1, 2, 0, 5, 0], [0, 5, 0, 1, 3, 2, 1, 4, 1], [3, 1, 2, 0, 5, 0, 1, 4, 1], [1, 4, 0, 2, 3, 1, 0, 5, 0], [2, 3, 1, 0, 5, 0, 4, 1, 1]];
  // o.gold: extra width of the gold hoop, o.gr: size of the pin over the rainbow, o.map: hoop levels swapped by a training card, o.gates: one or two
  function board(rnd, o = {}) {
    let k = pick(o.set || BOARDS, rnd).slice(); const wid = WID.slice(); wid[4] = Math.max(22.9, wid[4] + (o.gold || 0)); if (o.zero) wid[0] *= o.zero; if (rnd() < .5) k.reverse();
    const big = l => l > 3, s = k.reduce((a, x) => a + wid[x], 0), fx = k.filter(big).reduce((a, x) => a + wid[x], 0), fr = (R - L - fx) / (s - fx), ws = k.map(l => big(l) ? wid[l] : Math.max(23, wid[l] * fr)), wide = ws.map((w, i) => w > 34 ? i : -1).filter(i => i >= 0), over = ws.reduce((a, w) => a + w, 0) - (R - L), sw = wide.reduce((a, i) => a + ws[i], 0); wide.forEach(i => { ws[i] -= over * ws[i] / sw; }); let x = L; // gold and rainbow keep their true width (a ball needs 22.2 to fit), the rest share what is left
    const lv = k.slice(); for (let n = o.hard || 0; n > 0; n--) { const c = lv.map((l, i) => i).filter(i => lv[i] === (lv.includes(1) ? 1 : 2)); if (c.length) lv[pick(c, rnd)] = 0; } // o.hard: a stronger defence closes that many of the weakest hoops
    const slots = k.map((l, i) => { const w = ws[i], q = { l: o.map ? o.map[lv[i]] : lv[i], x0: x, x1: x + w, x: x + w / 2 }; x += w; return q; });
    const c = Math.floor(rnd() * 7), at = i => ({ x: W / 2 + (i - 3) * COL, y: Y0 + 2 * ROW + ROW / 2, w: o.gw || 56 }), gates = [at(c)]; if (o.gates > 1) gates.push(at((c + 3 + Math.floor(rnd() * 2)) % 7));
    const star = pick(byRow[3 + Math.floor(rnd() * 3)].filter(i => PINS[i][0] > 50 && PINS[i][0] < 310), rnd);
    // env (fx/hl-courts.js): g gravity, e bounce, wind sideways (its side is drawn with the board), mv and mw how far and how fast the ×2 ring swings
    const e = o.env || {}, env = { g: e.g || 1, e: e.e || 0, wind: e.wind ? e.wind * (rnd() < .5 ? -1 : 1) : 0, mv: e.mv || 0, mw: e.mw || 0 };
    return { slots, gates, star, gr: o.gr || GR, env, gear: o.gear || null, tri: o.tri ? 1 : 0 };
  }
  // one ball from (x,y): returns its path at 120 Hz, what it touched and where it went in; a ball through the gate also returns its twin
  const gateX = (b, g, T) => { const m = b.env && b.env.mv; return m ? Math.max(L + 32, Math.min(R - 32, g.x + Math.sin(T * b.env.mw) * m)) : g.x; };
  // T0: when it is let go (only a swinging ring asks)
  function drop(b, x, rnd, from, T0 = 0) {
    const env = b.env || { g: 1, e: 0, wind: 0 }, gg = G * env.g, gx = b.gear || {}; let thrown = false; // gx: the gears of this life (fx/hl-gear.js)
    let px = Math.max(L + BR, Math.min(R - BR, x)) + (rnd() - .5) * 3, py = 34, vx = (rnd() - .5) * 20, vy = 260, t = 0, split = false;
    if (from) { px = from.x; py = from.y; vx = from.vx; vy = from.vy; t = from.t; split = true; }
    const path = [], hits = [], kids = [], t0 = t; let star = -1, n = 0, near = 0, sy = py, st = t;
    const bump = (cx, cy, r, kind, id) => { const dx = px - cx, dy = py - cy, d = Math.hypot(dx, dy), m = BR + r; if (d >= m || !d) return; const a = Math.atan2(dy, dx) + (rnd() - .5) * .16, nx = Math.cos(a), ny = Math.sin(a), vn = vx * nx + vy * ny;
      px = cx + dx / d * m; py = cy + dy / d * m; if (vn < 0) { const e = (kind === 'rim' ? .38 : .46) + env.e; vx -= (1 + e) * vn * nx; vy -= (1 + e) * vn * ny; if (-vn > 40) hits.push({ t, x: px, y: py, kind, id, v: -vn }); } };
    for (; n < 4800; n++) {
      if (n % 4 === 0) path.push(px, py);
      vy += gg * DT; vx = vx * .9988 + env.wind * DT; const oy = py; px += vx * DT; py += vy * DT; t += DT;
      if (px < L + BR) { px = L + BR; vx = Math.abs(vx) * .6; } if (px > R - BR) { px = R - BR; vx = -Math.abs(vx) * .6; }
      if (gx.mag && py > RIM - 150) { let m = 0, md = 95; for (const s of b.slots) if (s.l > 3 && Math.abs(s.x - px) < md) { m = s.x - px; md = Math.abs(m); } if (m) vx += Math.sign(m) * Math.min(1, md / 14) * gx.mag * DT; }
      const r = Math.round((py - Y0) / ROW);
      if (t - t0 < 3.2) for (let q = r - 1; q <= r + 1; q++) if (byRow[q] && q >= (gx.prc || 0)) for (const i of byRow[q]) { const p = PINS[i]; if (Math.abs(p[0] - px) < 18) { const h = hits.length; bump(p[0], p[1], i === b.star ? 6 : PR, i === b.star ? 'star' : 'pin', i); if (i === b.star && star < 0 && hits.length > h) star = t; } }
      if (py > RIM - 60 && t - t0 < 3.4) for (const s of b.slots) { if (s.l === 5) { bump(s.x, RIM - GY, b.gr, 'guard', 0); } if (s.x0 > L + 1) bump(s.x0, RIM, RR, 'rim', 0); if (s.l === 5 && Math.abs(px - s.x) < 15 && py > RIM - 13) near ||= t; }
      if (!split) for (const [gi, g] of b.gates.entries()) if (oy < g.y && py >= g.y && Math.abs(px - gateX(b, g, T0 + t)) < g.w / 2) { split = true; const k = 90 + rnd() * 70; kids.push({ x: px, y: py, vx: vx - k, vy: vy * .7, t }); if (b.tri) kids.push({ x: px, y: py, vx: vx + (rnd() - .5) * 40, vy: vy * .55, t }); vx += k; vy *= .7; hits.push({ t, x: px, y: py, kind: 'gate', id: gi }); break; }
      if (py > sy + 4) { sy = py; st = t; } else if (t - st > .3) { st = t; sy = py; vx = (rnd() < .5 ? -1 : 1) * (170 + rnd() * 120); vy = -150; } // wedged or balancing: a nudge sends it on
      if (py > RIM + 5) {
        const s = gx.rub && !thrown && b.slots.find(s => px >= s.x0 && px < s.x1); if (!s || s.l || rnd() >= gx.rub) break;
        thrown = true; hits.push({ t, x: px, y: RIM, kind: 'rub', id: b.slots.indexOf(s) }); py = RIM - 10; vy = -(900 + rnd() * 220); vx = (rnd() < .5 ? -1 : 1) * (150 + rnd() * 190); sy = py; st = t;
      }
    }
    const i = b.slots.findIndex(s => px >= s.x0 && px < s.x1), slot = i < 0 ? (px < W / 2 ? 0 : b.slots.length - 1) : i;
    path.push(px, py);
    return [{ t0, t1: t, path, hits, star, slot, near, split: !!from }, ...kids.flatMap(k => drop(b, 0, rnd, k, T0))];
  }
  const up = l => l < 4 ? l + 1 : l;            // three hits on the star pin lift every hoop under gold by one until the year ends
  const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const RULE = { gap: .085, feverGap: .048 };
  const api = { W, L, R, RIM, BR, PR, GR, GY, V, WID, PINS, board, drop, gateX, up, rng, RULE };
  root.HoopDrop = api; if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
