/* HOOP LIFE 試合の動き (v3.3.0): how the ten badges and the ball move in a match. Nothing is drawn or played in here: arena.js draws what this file says, and hands in (as E)
   what should be seen and heard at a moment. So the whole match can be run without a screen (test/moves.test.cjs).
   Units are metres and seconds. x across the court, z along it; side 0 attacks z = -HZ. Inside a play a place is [across, distance from the hoop], the same for both teams.
   The rules the movement follows: nobody starts or stops together with the others; far ways are crossed as in a time-lapse and the move itself gets its own time; a defender sees his man
   a moment late, so a feint really beats him; badges make room for each other; the ball never jumps, it is always carried, thrown or loose. */
export const HZ = 12.42, HY = 3.05, SL = ['PG', 'SG', 'SF', 'PF', 'C'], TR = 1.12;
const PI = Math.PI, hyp = Math.hypot, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), lerp = (a, b, k) => a + (b - a) * k, near = (dt, r) => 1 - Math.exp(-dt * r);
const SZ = { PG: .95, SG: .98, SF: 1, PF: 1.04, C: 1.08 }, QK = { PG: .93, SG: .95, SF: .98, PF: 1.04, C: 1.07 }; // the size, and how long a way takes
/* where five attackers stand: wide, horns, four out. All of them may be mirrored */
const FORM = [
  { PG: [0, 9.2], SG: [-6.1, 6.7], SF: [6.1, 6.3], PF: [-6.3, 1.2], C: [3.3, 2.5] },
  { PG: [.4, 9.8], SG: [-6.5, 1.4], SF: [6.5, 1.8], PF: [-3.3, 5.9], C: [3.3, 5.5] },
  { PG: [-2.7, 9.0], SG: [3.4, 8.9], SF: [6.4, 4.2], PF: [-6.3, 4.6], C: [2.0, 1.7] }
];

export function makeMoves(E, rnd = Math.random) {
  const T = [0, 1].flatMap(side => SL.map((k, i) => ({
    side, k, i, n: side * 5 + i, man: (1 - side) * 5 + i, p: { x: 0, z: 0 }, v: { x: 0, z: 0 }, q: { x: 0, z: 0 }, u: { x: 0, z: 0 }, o: { x: 0, z: 0 }, w: { x: 0, z: 0 }, see: { x: 0, z: 0 }, home: { x: 0, z: 0 },
    mode: 'hold', plan: null, eye: 13, help: 0, stun: 0, mob: 1, y: 0, jn: 0, s: 1, st: 1, S: 1, hot: 0, glow: 0, dim: 1, joy: 0, sad: 0,
    lean: 0, vl: 0, lx: 0, lu: 0, sa: 0, sq: 0, vq: 0, yaw: 0, spin: 0, ph: i * 1.7 + side, hop: 0, ex: 0, ey: 0, e: 0, sp: 0, f: rnd() * 9
  })));
  const ball = { x: 0, y: 1.4, z: 0, vx: 0, vy: 0, vz: 0, by: null, fly: 0, n: 0, hand: 1, ht: 1, up: 0, upT: 0, side: 0, ph: 0 }; // hand, up: where he holds it now, ht, upT: where it is going; side: how far out over his head
  const M = { T, ball, W: 0, skip: false, pace: 1, focus: 0, path: [] }, waits = [], ways = [], bag = {};
  let gen = 0, slow = 1, slowT = 1, slowL = 0, stop = 0, focusT = 0, tipped = true;
  const tok = (side, k) => T[side * 5 + Math.max(0, SL.indexOf(k))];

  /* ---------- time ---------- */
  const wait = s => new Promise(r => { if (M.skip) return r(); waits.push([M.W + s, r]); });
  const way = (T0, f) => new Promise(r => { if (M.skip) { f(1); return r(); } ways.push({ t: 0, T: T0, f, r }); });
  /* something that belongs to this play only: when the next play has begun it does not happen any more */
  const later = (s, f) => { const g = gen; wait(s).then(() => { if (g === gen && !M.skip) f(); }); };
  const slowmo = (k, real) => { slowT = k; slowL = real; }, hit = real => { stop = Math.max(stop, real); };

  /* ---------- ways ---------- */
  /* from where he is seen now, with the speed he has now, to a place in T0 seconds; v: the speed he passes it with; bend: how far the way swings out to the side */
  function go(t, [x, z], T0, o = {}) {
    if (o.delay > .004 && !M.skip) return later(o.delay, () => go(t, [x, z], T0, { ...o, delay: 0 }));
    const c = 28 / Math.max(28, hyp(t.u.x, t.u.z)), v0 = [t.u.x * c, t.u.z * c], v1 = o.v || [0, 0]; t.p.x = t.q.x; t.p.z = t.q.z; t.o.x = t.o.z = 0; t.stun = 0;
    const co = (a, b, u, w) => { const D = b - a - u * T0, d = w - u; return [a, u, (10 * D - 4 * d * T0) / T0 ** 3, (-15 * D + 7 * d * T0) / T0 ** 4, (6 * D - 3 * d * T0) / T0 ** 5]; }, dx = x - t.p.x, dz = z - t.p.z, L = hyp(dx, dz) || 1;
    t.plan = { t: 0, T: T0, x: co(t.p.x, x, v0[0], v1[0]), z: co(t.p.z, z, v0[1], v1[1]), b: o.bend || 0, nx: -dz / L, nz: dx / L, v1, to: o.then || 'hold' }; t.mode = 'plan'; t.home.x = x; t.home.z = z;
  }
  const poly = (c, t) => c[0] + t * (c[1] + t * t * (c[2] + t * (c[3] + t * c[4])));
  function spring(t, x, z, w, c, dt) {
    let ax = w * w * (x - t.p.x) - 2 * c * w * t.v.x, az = w * w * (z - t.p.z) - 2 * c * w * t.v.z; const a = hyp(ax, az), v = hyp(t.v.x, t.v.z); if (a > 380) { ax *= 380 / a; az *= 380 / a; }
    t.v.x += ax * dt; t.v.z += az * dt; if (v > 30) { t.v.x *= 30 / v; t.v.z *= 30 / v; } t.p.x += t.v.x * dt; t.p.z += t.v.z * dt;
  }
  /* between a man and the hoop he attacks; nearer to the man with the ball, a little toward the ball otherwise */
  function between(ax, az, side, on) { const hz = side ? HZ : -HZ; let dx = -ax, dz = hz - az; const d = hyp(dx, dz) || 1, gap = Math.min(on ? 2.2 : 2.7, d * .52); return [ax + dx / d * gap, az + dz / d * gap]; }
  function step(t, dt) {
    t.stun = Math.max(0, t.stun - dt);
    if (t.mode === 'plan') { const P = t.plan; P.t += dt; if (P.t >= P.T) { const k = P.T; t.p.x = poly(P.x, k); t.p.z = poly(P.z, k); t.v.x = P.v1[0]; t.v.z = P.v1[1]; t.mode = P.to; t.plan = null; if (t.mode === 'guard') { const a = T[t.man]; t.see.x = a.q.x; t.see.z = a.q.z; } } else { const s = P.t / P.T, b = P.b * 16 * s * s * (1 - s) * (1 - s), x = poly(P.x, P.t) + P.nx * b, z = poly(P.z, P.t) + P.nz * b; t.v.x = (x - t.p.x) / dt; t.v.z = (z - t.p.z) / dt; t.p.x = x; t.p.z = z; } }
    else if (t.stun > 0) { const k = Math.exp(-dt * 5.5); t.v.x *= k; t.v.z *= k; t.p.x += t.v.x * dt; t.p.z += t.v.z * dt; }
    else if (t.mode === 'guard') {
      const a = T[t.man], k = near(dt, t.eye), on = ball.by === a; t.see.x += (a.q.x - t.see.x) * k; t.see.z += (a.q.z - t.see.z) * k; let [x, z] = between(t.see.x, t.see.z, a.side, on); const h = on ? 0 : Math.max(t.help, .09); x = lerp(x, ball.x, h); z = lerp(z, ball.z + (a.side ? 1 : -1) * 1.6, h);
      spring(t, x, z, (on ? 17 : 11) / QK[t.k], .74, dt);
    } else spring(t, t.home.x + Math.sin(M.W * 2.1 + t.f) * .34, t.home.z + Math.cos(M.W * 1.7 + t.f * 2) * .28, 9, .8, dt);
    t.p.x = clamp(t.p.x, -19, 19); t.p.z = clamp(t.p.z, -16, 16);
  }
  /* they make room for each other, measured as it looks on the screen; the one with the move gives way least, one in the air not at all */
  function room(dt) {
    const mx = E.port ? 1 : .76, mz = E.port ? .83 : 1; for (const t of T) t.w.x = t.w.z = 0;
    for (let i = 1; i < 10; i++) for (let j = 0; j < i; j++) {
      const a = T[i], b = T[j]; if (Math.abs(a.y - b.y) > 1.1) continue; const r = (a.S + b.S) * TR * .97; let dx = (a.q.x - b.q.x) * mx, dz = (a.q.z - b.q.z) * mz; if (Math.abs(dx) >= r || Math.abs(dz) >= r) continue; let d = hyp(dx, dz); if (d >= r) continue; if (d < .05) { dx = (i - j) * .05; dz = .04; d = hyp(dx, dz); }
      const k = (r - d) / d, wa = a.mob, wb = b.mob, w = wa + wb || 1; a.w.x += dx / mx * k * wa / w; a.w.z += dz / mz * k * wa / w; b.w.x -= dx / mx * k * wb / w; b.w.z -= dz / mz * k * wb / w;
    }
    const k = near(dt, 17), f = Math.exp(-dt * 3.2); for (const t of T) { const w = hyp(t.w.x, t.w.z), c = w > 2.4 ? 2.4 / w : 1; t.o.x = (t.o.x + t.w.x * c * k) * f; t.o.z = (t.o.z + t.w.z * c * k) * f; }
  }

  /* ---------- the body of a badge: steps, lean, squash, where it looks ---------- */
  function body(t, dt) {
    const port = E.port, ux = port ? t.u.x : -t.u.z, uy = port ? -t.u.z * .83 : -t.u.x * .76, sp = t.sp = hyp(t.u.x, t.u.z), st = Math.min(1, sp / 9);
    t.sa += (clamp((ux - t.lu) / dt, -260, 260) - t.sa) * near(dt, 26); t.lu = ux; t.ph += dt * (3.2 + Math.min(20, sp * .95)) / QK[t.k]; const air = Math.min(1, t.y * 1.6);
    t.hop = Math.abs(Math.sin(t.ph)) * (.05 + .24 * st + t.joy * .45) * (1 - air) * (1 - t.sad * .8);
    const lt = clamp(-(ux * .011 + t.sa * .0014), -.40, .40) * (1 - air * .4) + Math.sin(t.ph) * (.03 + .10 * st) * (1 - air) * (1 - t.sad) + t.lx; t.lx *= Math.exp(-dt * (t.stun > 0 ? 1.2 : 7));
    t.vl += ((lt - t.lean) * 300 - t.vl * 19) * dt; t.lean += t.vl * dt; t.vq += (-t.sq * 430 - t.vq * 21) * dt; t.sq = clamp(t.sq + t.vq * dt, -.34, .34);
    const e = clamp((sp - 8) * .0058, 0, .20); t.e += (e - t.e) * near(dt, 24); if (sp > 1) { const n = hyp(ux, uy) || 1; t.ex = ux / n; t.ey = uy / n; }
    const bx = port ? ball.x - t.q.x : t.q.z - ball.z, w = Math.min(1, sp / 8), yt = clamp(bx * .10, -.42, .42) * (1 - w) + clamp(ux * .05, -.72, .72) * w; t.yaw += (yt * (1 - t.sad) - t.yaw) * near(dt, 13);
    t.s += (t.st - t.s) * near(dt, 11); t.S = t.s * SZ[t.k] * (1 - t.sad * .07); t.glow += ((t.hot || ball.by === t ? 1 : 0) - t.glow) * near(dt, 12); t.dim += ((t.hot || ball.by === t ? 1 : 1 - .26 * M.focus) * (1 - t.sad * .45) - t.dim) * near(dt, 8); t.joy *= Math.exp(-dt * 1.9);
  }
  const dip = (t, a) => { t.vq -= a; }; // goes down in the knees, or is pressed flat when he lands
  function up(t, T0, f, land = 5) { const n = ++t.jn, y0 = t.y; return way(T0, k => { if (t.jn === n) t.y = Math.max(0, f(k) + y0 * (1 - k) ** 2); }).then(() => { if (t.jn === n) { t.y = 0; if (!M.skip) dip(t, land); } }); }
  const jump = (t, h, T0) => { dip(t, -2.4); return up(t, T0, k => h * (4 * k * (1 - k)) ** .8, 3.5 + h * 2); };
  const turn = (t, dir, T0) => way(T0, k => { t.spin = dir * 2 * PI * (k < .5 ? 2 * k * k : 1 - 2 * (1 - k) ** 2); }).then(() => { t.spin = 0; });
  /* beaten: he goes on the wrong way, tips over and needs a moment */
  function beat(t, [vx, vz], s, tip) { t.mode = 'guard'; t.plan = null; t.p.x = t.q.x; t.p.z = t.q.z; t.o.x = t.o.z = 0; t.v.x = vx; t.v.z = vz; t.stun = s; const r = E.port ? vx : -vz; t.lx = (tip || .62) * (r > 0 ? -1 : 1); dip(t, 3); t.see.x = T[t.man].q.x; t.see.z = T[t.man].q.z; }

  /* ---------- the ball ---------- */
  /* a badge stands upright on the screen, not in the hall: a place on it is so much to the right and so much up on the screen from its middle (in its own radius) */
  const SC = () => E.port ? [1, 0, 0, .557, -.830] : [0, -1, -.758, .652, 0]; // right: x, z; up: x, y, z
  function on(t, a, b, c = .3) { const [rx, rz, ux, uy, uz] = SC(), r = TR * t.S, y = r * (1 + t.sq) + .1 + t.y + t.hop; return [t.q.x + (rx * a + ux * b) * r + (E.port ? 0 : c), y + uy * b * r, t.q.z + (rz * a + uz * b) * r + (E.port ? c : 0)]; }
  const hand = t => on(t, ball.ht * .92, -.35);
  /* how high he has to be, d in front of the hoop, for the ring to be at the lower edge of his badge */
  const over = (d, side) => { const c = E.port ? .557 : .652, z = E.port ? .830 * (side ? -1 : 1) * d : 0; return (HY * c + z + TR * 1.62 * .86) / c - TR * 1.62 - .1; };
  /* through the air to b(), h higher in the middle than a straight line */
  function toss(b, T0, h, side) { const B = ball, n = ++B.n, a = [B.x, B.y, B.z]; B.by = null; B.fly = side + 1; return way(T0, k => { if (B.n !== n) return; const q = b(k), x = lerp(a[0], q[0], k), y = lerp(a[1], q[1], k) + h * 4 * k * (1 - k), z = lerp(a[2], q[2], k); B.x = x; B.y = y; B.z = z; }).then(() => { if (B.n === n) B.fly = 0; return B.n === n; }); }
  const take = t => { ball.n++; ball.fly = 0; ball.by = t; ball.upT = 0; ball.up = 0; ball.side = 0; };
  async function pass(to, T0 = .15, h = .5) { E.sfx('pass'); { const r = E.port ? ball.x - to.q.x : to.q.z - ball.z; ball.ht = r < 0 ? -1 : 1; ball.hand = ball.ht; } const ok = await toss(() => hand(to), T0, h, to.side); if (ok) { take(to); dip(to, 1.6); const r = E.port ? ball.x - to.q.x : to.q.z - ball.z; to.lx += clamp(r, -1, 1) * .08; } }
  /* the ball comes to the one who brings it up, from wherever it is */
  function give(t, d = .02) { if (ball.by === t) return; const L = hyp(ball.x - t.q.x, ball.z - t.q.z); if (M.skip) return take(t); later(d, () => { pass(t, clamp(.07 + L * .0095, .10, .30), .4 + L * .06); }); }
  function loose(vx, vy, vz) { const B = ball; B.n++; B.by = null; B.fly = 0; B.vx = vx; B.vy = vy; B.vz = vz; }
  function balls(dt) {
    const B = ball, t = B.by, port = E.port; M.path.unshift([B.x, B.y, B.z, M.W, B.fly ? 1 : t ? 0 : Math.min(.7, hyp(B.vx, B.vy, B.vz) * .03)]); if (M.path.length > 26) M.path.pop(); // where the ball has been, in even steps of time B.hand += (B.ht - B.hand) * near(dt, 24); B.up += (B.upT - B.up) * near(dt, 30);
    if (t) {
      const f0 = Math.cos(B.ph); B.ph += dt * (8.5 + Math.min(13, t.sp * .5)); if (f0 * Math.cos(B.ph) < 0 && B.up < .4) E.sfx('dribble', t);
      const r = B.hand * 1.08 * t.S, up = on(t, B.hand * B.side, 1.16), low = [t.q.x + (port ? r : .5) + t.u.x * .012, .42 + Math.abs(Math.cos(B.ph)) * 1.1 * t.S + t.y, t.q.z + (port ? .5 : -r) + t.u.z * .012], k = near(dt, 42), g = [0, 1, 2].map(i => lerp(low[i], up[i], B.up));
      B.x += t.u.x * dt; B.z += t.u.z * dt; B.x += (g[0] - B.x) * k; B.y += (g[1] - B.y) * near(dt, 50); B.z += (g[2] - B.z) * k;
    } else if (!B.fly) { B.vy -= 30 * dt; B.x += B.vx * dt; B.y += B.vy * dt; B.z += B.vz * dt; if (B.y < .42) { B.y = .42; if (B.vy < -3) E.sfx('floor', -B.vy); B.vy *= -.58; B.vx *= .8; B.vz *= .8; } }
  }

  /* ---------- helpers of the plays ---------- */
  const frame = (side, m) => { const s = side ? -1 : 1; return { side, s, m, P: (x, d) => [x * m * s, (d - HZ) * s], V: (x, d) => [x * m * s, d * s] }; };
  const secs = L => clamp(.17 + L * .0205, .25, .64), swap = () => { ball.ht = -ball.ht; };
  const pickV = (k, L) => { const n = L.length; let b = bag[k]; if (!b || !b.length) { b = bag[k] = L.slice(); for (let i = n - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } if (n > 1 && b[b.length - 1] === bag['_' + k]) b.unshift(b.pop()); } return bag['_' + k] = b.pop(); };
  /* everybody to his place, each on a way and in a time of his own. ex: { SF: { at: [x, d], v: [x, d], T, delay } } for those with a part in the play */
  function flow(f, ex = {}, n = Math.floor(rnd() * 3)) {
    gen++; const F = FORM[n], at = {}; M.focus = 0; focusT = 0;
    for (const t of T) { t.st = 1; t.hot = 0; t.mob = 1; t.help = 0; t.eye = 13; t.sad = 0; if (t.mode === 'plan') t.plan.to = t.plan.to || 'hold'; }
    SL.forEach((k, i) => {
      const a = T[f.side * 5 + i], b = T[(1 - f.side) * 5 + i], e = ex[k] || {}, j = e.at ? 0 : .7, [x, d] = e.at || F[k], w = f.P(x + (rnd() - .5) * j, d + (rnd() - .5) * j), L = hyp(w[0] - a.q.x, w[1] - a.q.z), T0 = Math.max(e.T || Math.min(secs(L) * QK[k], e.at ? .50 : 9), L / 38); // never faster than the eye can follow
      go(a, w, T0, { v: e.v && f.V(...e.v), delay: e.delay ?? rnd() * .05, bend: e.bend ?? (rnd() - .5) * Math.min(2.4, L * .16) }); if (e.at) a.mob = .4; at[k] = T0 + (e.delay || 0);
      const g = between(w[0], w[1], f.side, !!e.ball), G = hyp(g[0] - b.q.x, g[1] - b.q.z); go(b, g, Math.max(Math.min(secs(G) * QK[k] * 1.02, e.at ? T0 + .02 : 9), G / 36), { delay: e.at ? 0 : .01 + rnd() * .06, bend: (rnd() - .5) * Math.min(2.2, G * .15), then: 'guard' });
    });
    return at;
  }
  const star = (me, s = 1.26) => { for (const t of T) if (t !== me && t.hot) { t.hot = 0; t.st = 1; } me.hot = 1; me.st = s; me.mob = .14; focusT = 1; };
  /* those near a blow are thrown back */
  function blow(x, z, r, a, me) { for (const t of T) { if (t === me) continue; const dx = t.q.x - x, dz = t.q.z - z, d = hyp(dx, dz) || .3; if (d < r) { const k = a * (1 - d / r); t.lx += (E.port ? dx : -dz) / d * -.35 * (1 - d / r); if (t.mode !== 'plan') { t.v.x += dx / d * k; t.v.z += dz / d * k; } else { t.w.x += dx / d * k * .05; } dip(t, 2.5 * (1 - d / r)); } } }
  function basket(o, side, big) { const z = side ? HZ : -HZ; ball.by = null; ball.x = 0; ball.z = z; E.basket(side, big, o); for (const t of T) if (t.side === side) t.joy = Math.max(t.joy, .5 + rnd() * .4); loose((rnd() - .5) * 2.4, -7, (side ? -1 : 1) * (1 + rnd() * 2)); o.done?.(); }
  /* the jump shot: down in the knees, up, the ball leaves a moment before the top */
  async function shoot(o, me, f, { h = 1.25, T0 = .46, arc = 3.1, drift } = {}) {
    dip(me, 3.4); ball.upT = 1; if (drift) go(me, f.P(...drift), .40); await wait(.045); jump(me, h, .46); await wait(.125); E.sfx('release', me); const ok = toss(() => [0, HY + .1, -HZ * f.s], T0, arc, f.side); dip(me, -1.5);
    for (const k of ['PF', 'C']) { const t = tok(f.side, k); if (t !== me) go(t, f.P((t.q.x * f.m * f.s > 0 ? 1 : -1) * (1.7 + rnd() * .5), 1.3 + rnd() * .8), .40, { delay: .04 + rnd() * .06 }); } await ok; basket(o, f.side, 0);
  }
  /* to the hoop and up, the ball softly against the glass */
  async function layup(o, me, f, x, big = 0) {
    const c = x > 0 ? 1 : -1; ball.upT = 1; ball.side = .55; dip(me, 3); go(me, f.P(-c * .5, .1), .34, { v: f.V(-c * 2, -2) }); jump(me, 1.75, .48); await wait(.12); const g = f.P(c * .38, -.86); await toss(() => [g[0], HY + .72, g[1]], .10, .22, f.side); E.sfx('glass'); await toss(() => [0, HY + .05, -HZ * f.s], .075, .06, f.side); basket(o, f.side, big);
  }
  /* off the floor, over everybody and down through the ring. The top of it stands almost still */
  async function slam(o, me, f, { from = 1, T0 = .25, foe } = {}) {
    dip(me, 4.5); me.st = 1.62; ball.upT = 1; E.sfx('rise', me); E.cam(f.side, 'dunk'); const n = ++me.jn, Y = over(.3, f.side), y1 = me.y; go(me, f.P(from * .12, .30), T0 + .02, { v: [0, 0] });
    if (foe) { go(foe, f.P(-from * .35, 1.45), .15, { then: 'guard' }); later(.05, () => jump(foe, 1.5, .42)); } later(T0 * .52, () => slowmo(.30, .13));
    await way(T0, k => { if (me.jn === n) me.y = Math.max(0, lerp(y1, Y, 1 - (1 - k) ** 2.3)); }); ball.by = null; ball.n++; ball.fly = f.side + 1; const y0 = ball.y, x0 = ball.x, z0 = ball.z, m = ball.n; hit(.045);
    await way(.05, k => { if (ball.n === m) { ball.x = lerp(x0, 0, k); ball.z = lerp(z0, -HZ * f.s, k); ball.y = lerp(y0, HY - .1, k); } }); basket(o, f.side, 1); E.rim(f.side); me.vq = 5; if (foe) beat(foe, f.V((foe.q.x * f.m * f.s >= 0 ? 1 : -1) * 5, 11), .62, .9); blow(0, -HZ * f.s, 7.5, 9, me);
    way(.46, k => { if (me.jn !== n) return; const h = .40; me.y = k < h ? Y - Y * .16 * (k / h) ** .5 : Y * .84 * (1 - ((k - h) / (1 - h)) ** 2); if (k < h) me.lx = Math.sin(k / h * PI * 2) * .20; }).then(() => { if (me.jn === n) { me.y = 0; if (!M.skip) { dip(me, 8); E.wave(me.q.x, me.q.z, f.side, .8); } } });
  }
  const mate = me => tok(me.side, me.k === 'PG' ? 'SG' : 'PG'), big = (me, side) => tok(side, me.k === 'C' ? 'PF' : 'C');

  /* ---------- the plays: every kind has several ways to happen ---------- */
  const PLAY = {
    '3pt': [
      /* the ball goes into the paint, the defence follows it, and it comes out again to the one who waits */
      async function kick(o, me, side) {
        const f = frame(side, rnd() < .5 ? 1 : -1), h = mate(me), S = { PG: [5.9, 5.2], SG: [6.5, 1.6], SF: [6.1, 4.6], PF: [5.4, 6.3], C: [3.2, 7.9] }[me.k], foe = T[me.man]; const at = flow(f, { [me.k]: { at: S, delay: 0 }, [h.k]: { at: [-.7, 4.1], v: [1, -7], T: .46, delay: 0, bend: 1.4, ball: 1 } }); give(h); foe.help = .5; E.cam(side, .9);
        await wait(Math.max(.42, at[me.k] - .10)); star(me); h.lx += .2; go(h, f.P(-2.2, 1.5), .42, { v: f.V(-1, 1) }); await pass(me, .14, .35); foe.help = 0; go(foe, f.P(S[0] - 1.9, S[1] + .2), .24, { v: f.V(5, 1), then: 'guard' }); later(.10, () => jump(foe, 1.0, .40)); await shoot(o, me, f, { T0: .47, arc: 3.2 });
      },
      /* hard toward the hoop, a stop, one long step back: the defender keeps going without him */
      async function back(o, me, side) {
        const f = frame(side, rnd() < .5 ? 1 : -1), foe = T[me.man], at = flow(f, { [me.k]: { at: [2.3, 5.7], v: [.5, -9], delay: 0, ball: 1, bend: 1 } }); give(me); foe.eye = 20; E.cam(side, .9); await wait(Math.max(.36, at[me.k])); star(me); dip(me, 5); E.spark(me.q.x, .3, me.q.z, 8, side, 3); me.lx += .22 * f.m * (E.port ? f.s : 1);
        later(.03, () => beat(foe, f.V(-1.5, -9.5), .5, .55)); swap(); go(me, f.P(4.1, 8.3), .20, { v: f.V(.6, 1.4) }); await wait(.17); await shoot(o, me, f, { h: 1.3, T0: .48, arc: 3.4, drift: [4.3, 8.7] });
      },
      /* a feint: the defender flies past, a step to the side, a free shot */
      async function fake(o, me, side) {
        const f = frame(side, rnd() < .5 ? 1 : -1), h = mate(me), S = { PG: [4.6, 6.8], SG: [5.9, 5.0], SF: [6.1, 4.4], PF: [5.2, 6.4], C: [3.6, 7.6] }[me.k], foe = T[me.man], at = flow(f, { [me.k]: { at: S, delay: 0 }, [h.k]: { at: [-1.6, 8.9], T: .34, delay: 0, ball: 1 } }); give(h); E.cam(side, .9);
        await wait(Math.max(.30, at[me.k] - .12)); star(me); await pass(me, .15, .4); dip(me, 3); ball.upT = .8; later(.03, () => { go(foe, f.P(S[0] + .9, S[1] + 2.1), .40, { v: f.V(3, 5), then: 'guard', bend: .9 }); jump(foe, 1.7, .46); }); await wait(.13); ball.upT = 0; go(me, f.P(S[0] - 1.9, S[1] + .5), .17, { v: f.V(-1, .3) }); await wait(.15); await shoot(o, me, f, { T0: .46 });
      }
    ],
    drive: [
      /* crossover: one step the wrong way, the ball changes the hand, the defender is still going there */
      async function cross(o, me, side) {
        const f = frame(side, rnd() < .5 ? 1 : -1), foe = T[me.man], b = T[big(me, side).man], at = flow(f, { [me.k]: { at: [2.7, 7.0], v: [3, -6], delay: 0, ball: 1, bend: 1.2 } }); give(me); foe.eye = 24; E.cam(side, .9); ball.ht = E.port ? f.m * f.s : f.m; await wait(Math.max(.34, at[me.k])); star(me);
        go(me, f.P(4.1, 6.3), .12, { v: f.V(-2, -4) }); await wait(.10); swap(); dip(me, 3.4); beat(foe, f.V(8.5, -2), .55, .75); E.sfx('cut', me); E.spark(me.q.x, .3, me.q.z, 10, side, 4); go(me, f.P(1.3, 4.4), .17, { v: f.V(-5, -17) }); await wait(.15); go(me, f.P(.9, 1.6), .15, { v: f.V(-2, -11) }); go(b, f.P(-.9, 1.9), .20, { then: 'guard' }); later(.12, () => jump(b, 1.1, .40)); await wait(.13); await layup(o, me, f, .9);
      },
      /* back to the defender, once around him */
      async function spin(o, me, side) {
        const f = frame(side, rnd() < .5 ? 1 : -1), foe = T[me.man], at = flow(f, { [me.k]: { at: [-2.5, 6.1], v: [2, -10], delay: 0, ball: 1, bend: -1 } }); give(me); foe.eye = 22; E.cam(side, .9); await wait(Math.max(.34, at[me.k])); star(me); dip(foe, 3); beat(foe, f.V(-3.2, -3.4), .42, .5);
        E.sfx('cut', me); turn(me, f.m * (E.port ? f.s : 1), .25); go(me, f.P(.9, 3.7), .23, { v: f.V(1, -14), bend: 1.1 * f.m }); await wait(.11); swap(); await wait(.10); go(me, f.P(.7, 1.5), .14, { v: f.V(-1, -10) }); await wait(.12); await layup(o, me, f, .7);
      },
      /* one step left, one step right, past the one who came to help */
      async function euro(o, me, side) {
        const f = frame(side, rnd() < .5 ? 1 : -1), b = T[big(me, side).man], at = flow(f, { [me.k]: { at: [3.7, 6.6], v: [-5, -13], delay: 0, ball: 1 } }); give(me); E.cam(side, .9); await wait(Math.max(.34, at[me.k])); star(me); go(b, f.P(-.2, 2.7), .17, { then: 'hold' });
        go(me, f.P(-1.5, 3.9), .19, { v: f.V(-3, -5) }); await wait(.16); dip(me, 3.4); me.lx += (E.port ? f.s : 1) * f.m * .34; go(b, f.P(-1.9, 2.3), .15); later(.06, () => jump(b, 1.2, .38)); go(me, f.P(1.3, 1.7), .17, { v: f.V(1, -9) }); await wait(.07); me.lx -= (E.port ? f.s : 1) * f.m * .55; swap(); await wait(.08); await layup(o, me, f, 1.1);
      },
      /* gives the ball away, runs behind his man and gets it back at the hoop */
      async function cut(o, me, side) {
        const f = frame(side, rnd() < .5 ? 1 : -1), b = big(me, side), foe = T[me.man], at = flow(f, { [me.k]: { at: [4.4, 7.6], delay: 0, ball: 1 }, [b.k]: { at: [-2.3, 5.6], delay: 0 } }, 0); give(me); E.cam(side, .9); await wait(Math.max(.32, at[me.k] - .03)); star(me); await pass(b, .13, .3); foe.help = .45;
        go(me, f.P(5.2, 6.9), .09, { v: f.V(-4, -9) }); await wait(.07); E.sfx('cut', me); go(me, f.P(1.5, 2.2), .22, { v: f.V(-5, -11), bend: -.8 * f.m }); await wait(.09); b.lx += .16; await pass(me, .13, -.5); foe.help = 0; await layup(o, me, f, 1.2);
      }
    ],
    dunk: [
      /* straight at the hoop and over the one who stands there */
      async function poster(o, me, side) {
        const f = frame(side, rnd() < .5 ? 1 : -1), foe = T[big(me, side).man], at = flow(f, { [me.k]: { at: [3.3, 6.3], v: [-3, -14], delay: 0, ball: 1, bend: 1 } }); give(me); E.cam(side, 'dunk'); await wait(Math.max(.34, at[me.k])); star(me, 1.34); beat(T[me.man], f.V(3, -5), .3, .4); go(me, f.P(1.1, 2.9), .17, { v: f.V(-3, -16) }); E.sfx('cut', me); await wait(.155); await slam(o, me, f, { from: 1, foe });
      },
      /* thrown up at the hoop, caught in the air, put down */
      async function oop(o, me, side) {
        const f = frame(side, rnd() < .5 ? 1 : -1), h = mate(me), at = flow(f, { [me.k]: { at: [-5.5, 1.9], delay: 0 }, [h.k]: { at: [2.0, 8.0], T: .34, delay: 0, ball: 1 } }, 0); give(h); E.cam(side, 'dunk'); await wait(Math.max(.32, at[me.k] - .16)); star(me, 1.34); dip(h, 3); jump(h, .5, .3); await wait(.05); E.sfx('pass'); const top = () => { const [x, z] = f.P(-.2, .7), y = over(.7, side) * .86; return on({ q: { x, z }, S: 1.5, sq: 0, y, hop: 0 }, 0, 1.16); }, fly = toss(top, .37, 2.0, side);
        go(me, f.P(-2.2, 1.9), .20, { v: f.V(11, -3) }); await wait(.17); dip(me, 4.5); me.st = 1.5; const n = ++me.jn; go(me, f.P(-.2, .7), .22, { v: f.V(3, -2) }); { const Y = over(.7, side) * .86; up(me, .5, k => k < .45 ? Y * (1 - (1 - k / .45) ** 2.2) : Y, 0); } await fly; take(me); ball.upT = 1; ball.up = 1; hit(.03); await slam(o, me, f, { from: -1, T0: .13 });
      },
      /* alone in front of everybody: a long ball, two steps, up. One tries to reach him */
      async function run(o, me, side) {
        const f = frame(side, rnd() < .5 ? 1 : -1), h = mate(me), foe = T[me.man], ex = { [me.k]: { at: [2.2, 5.0], v: [-3, -20], T: .47, delay: 0 }, [h.k]: { at: [-1.5, 10.6], T: .40, delay: .02 } }; for (const k of SL) if (k !== me.k && k !== h.k) ex[k] = { at: FORM[2][k], delay: .09 + rnd() * .07 }; flow(f, ex, 2); E.cam(side, 'dunk'); later(.10, () => star(me, 1.34)); later(.12, () => give(me, 0)); if (ball.by && ball.by.side !== side) give(h, 0);
        await wait(.44); go(me, f.P(.9, 2.8), .13, { v: f.V(-3, -17) }); E.sfx('cut', me); await wait(.12); if (ball.by !== me) take(me); go(foe, f.P(.9, 2.6), .16, { v: f.V(0, -8), then: 'guard' }); await slam(o, me, f, { from: 1 }); beat(foe, f.V(3, 5), .5, .7);
      }
    ],
    block: [
      /* from the other side of the paint, over the ball */
      async function help(o, me, side) {
        const other = 1 - side, f = frame(other, rnd() < .5 ? 1 : -1), a = tok(other, ['SF', 'SG', 'PF', 'PG'].filter(k => k !== me.k)[Math.floor(rnd() * 3)]), at = flow(f, { [a.k]: { at: [2.9, 6.4], v: [-2, -11], delay: 0, ball: 1 } }); give(a); E.cam(other, .9); await wait(Math.max(.34, at[a.k])); beat(T[a.man], f.V(6, -2), .4, .5); go(a, f.P(1.0, 2.2), .19, { v: f.V(-2, -12) }); star(me); a.st = 1.12;
        go(me, f.P(-1.7, 1.9), .17, { v: f.V(6, -1) }); await wait(.15); ball.upT = 1; dip(a, 3); jump(a, 1.35, .46); go(a, f.P(.3, .9), .30); await wait(.05); dip(me, 4); jump(me, 2.35, .52); go(me, f.P(.1, 1.25), .16); await wait(.115); swat(o, me, a, f, side);
        await wait(.30);
      },
      /* he has run the whole court behind him and pins the ball on the glass */
      async function chase(o, me, side) {
        const other = 1 - side, f = frame(other, rnd() < .5 ? 1 : -1), a = tok(other, ['PG', 'SG', 'SF'].filter(k => k !== me.k)[Math.floor(rnd() * 2)]), ex = { [a.k]: { at: [2.0, 4.6], v: [-2, -16], T: .46, delay: 0, ball: 1 } }; for (const k of SL) if (k !== a.k) ex[k] = { at: FORM[2][k], delay: .08 + rnd() * .08 }; flow(f, ex, 2); give(a, 0); E.cam(other, .92); star(me, 1.3); go(me, f.P(3.6, 9.6), .40, { v: f.V(-3, -26) });
        await wait(.42); go(a, f.P(1.0, 1.6), .15, { v: f.V(-1, -8) }); go(me, f.P(1.9, 4.2), .15, { v: f.V(-4, -26) }); await wait(.13); ball.upT = 1; dip(a, 3); jump(a, 1.3, .46); go(a, f.P(.3, .5), .30); await wait(.03); dip(me, 5); E.sfx('rise', me); jump(me, 2.5, .54); go(me, f.P(.8, .9), .17); await wait(.12); swat(o, me, a, f, side); await wait(.30);
      }
    ],
    steal: [
      /* he has read the pass */
      async function lane(o, me, side) {
        const other = 1 - side, f = frame(other, rnd() < .5 ? 1 : -1), v = tok(other, me.k === 'PG' ? 'SG' : 'PG'), w = T[me.man], at = flow(f, { [v.k]: { at: [-1.8, 8.6], T: .34, delay: 0, ball: 1 }, [w.k]: { at: [5.6, 7.4], delay: 0 } }, 0); give(v); E.cam(other, .95); await wait(Math.max(.32, at[w.k] - .08)); E.sfx('pass'); toss(() => hand(w), .22, .4, other); v.lx += .2; go(me, f.P(3.1, 8.7), .10, { v: f.V(0, 16) }); await wait(.095); await away(o, me, side, [v, w]);
      },
      /* a quick hand: the ball jumps loose, he is there first */
      async function poke(o, me, side) {
        const other = 1 - side, f = frame(other, rnd() < .5 ? 1 : -1), v = T[me.man], at = flow(f, { [v.k]: { at: [1.4, 7.7], v: [-1, -3], delay: 0, ball: 1 } }, 0); give(v); E.cam(other, .95); await wait(Math.max(.34, at[v.k])); go(me, f.P(1.2, 6.9), .08, { v: f.V(0, 6) }); await wait(.06); const p = f.V(-3, 17); hit(.04); loose(p[0], 7, p[1]); E.sfx('poke', me); E.spark(ball.x, 1, ball.z, 14, side, 5); beat(v, f.V(3, -5), .55, .7); go(me, f.P(.6, 9.6), .15, { v: f.V(0, 20) }); await wait(.12); await away(o, me, side, [v]);
      }
    ]
  };
  /* which of the ways fits: a big man does not step back for three, a small one does not back in */
  const LIKE = { '3pt': { PF: [0, 2], C: [0, 2] }, drive: { PG: [0, 2, 3, 1], SG: [0, 2, 3], SF: [0, 1, 2, 3], PF: [1, 3, 2], C: [1, 3] }, dunk: { PG: [2, 0], SG: [2, 0, 1], C: [0, 1] }, block: { PG: [1], SG: [1, 0], C: [0, 0, 1] } };
  /* the ball is hit out of the air */
  function swat(o, me, a, f, side) { const x = a.q.x, z = a.q.z, c = rnd() < .5 ? -1 : 1; hit(.07); const p = f.V(c * 26, 17); loose(p[0], 8, p[1]); E.block(me, x, 3.3, z); me.lx += .2; beat(a, f.V(-c * 3, 9), .7, .95); a.jn++; const y0 = a.y; way(.26, k => { a.y = y0 * (1 - k * k); }).then(() => dip(a, 6)); o.done?.(); }
  /* the other way, all alone; the others turn round too late */
  async function away(o, me, side, L) {
    const f = frame(side, me.q.x * (side ? -1 : 1) >= 0 ? 1 : -1), D = Math.abs(me.q.z - (side ? HZ : -HZ)), T0 = clamp(.10 + D * .021, .30, .50), high = ['SF', 'PF', 'C'].includes(me.k) || rnd() < .3; gen++; take(me); star(me, 1.34); E.steal(me); E.cam(side, high ? 'dunk' : .92); for (const t of L) if (t.stun <= 0) beat(t, [t.u.x * .5, t.u.z * .5], .34, .5);
    T.forEach(t => { if (t === me || L.includes(t)) return; const [x, d] = FORM[2][t.k]; go(t, f.P(x * .92 + (rnd() - .5), t.side === side ? d + 2.4 : d * .7 + 4.4), .62, { delay: .08 + rnd() * .10, bend: (rnd() - .5) * 1.6 }); }); go(T[me.man], f.P(1.0, 4.2), T0 + .16, { delay: .10 });
    go(me, f.P(1.5, 3.1), T0, { v: f.V(-2, -17), bend: (rnd() - .5) * 1.4 }); const tr = way(T0, () => E.trail(me)); await tr; if (high) await slam(o, me, f, { from: 1, T0: .23 }); else { go(me, f.P(.8, 1.5), .10, { v: f.V(-2, -12) }); await wait(.08); await layup(o, me, f, .8, .3); }
  }

  /* the last shot: everybody makes room, one plays with the ball until the clock is at nothing */
  async function clutch(o, me, side) {
    const f = frame(side, rnd() < .5 ? 1 : -1), three = o.pts > 2, foe = T[me.man], C = [[-6.6, 1.6], [6.6, 1.9], [-6.3, 6.6], [6.4, 6.2]], ex = { [me.k]: { at: [0, 9.8], delay: 0, ball: 1 } }; let c = 0; for (const k of SL) if (k !== me.k) ex[k] = { at: C[c++], delay: rnd() * .06 }; const at = flow(f, ex, 0); give(me); E.cam(side, 1); foe.eye = 20; await wait(Math.max(.40, at[me.k])); star(me, 1.5); for (const t of T) if (t !== me) t.hot = 0; E.dark(true, me); E.cam(side, 'close');
    const clock = way(1.08, k => { o.clock?.(3 * (1 - k)); E.light(me); }), go1 = (x, d, T0, v) => { swap(); dip(me, 2.6); E.sfx('cut', me); go(me, f.P(x, d), T0, { v: f.V(...v) }); };
    await wait(.14); go1(1.5, 9.1, .16, [-2, -1]); await wait(.17); go1(-1.6, 8.6, .18, [2, -1]); await wait(.19); go1(1.9, three ? 7.2 : 6.6, .17, [1, -8]); beat(foe, f.V(-6, -2), .26, .5); await wait(.18);
    if (three) { dip(me, 5); go(me, f.P(3.0, 8.9), .22, { v: f.V(.5, 1) }); later(.02, () => beat(foe, f.V(-1, -8), .34, .5)); } else go(me, f.P(1.5, 4.0), .20, { v: f.V(-.6, -1.2) }); await wait(.19); later(.10, () => { go(foe, f.P(three ? 2.4 : 1.1, three ? 7.6 : 2.7), .16, { then: 'guard' }); jump(foe, 1.6, .5); });
    dip(me, 4); ball.upT = 1; await clock; o.clock?.(0); jump(me, 1.6, .60); await wait(.12); E.sfx('buzz', me); slowT = .42; slowL = 9; for (const t of T) if (t !== me) { t.mode = t.mode === 'plan' ? 'hold' : t.mode; t.home.x = t.q.x; t.home.z = t.q.z; }
    await toss(() => [0, HY + .1, -HZ * f.s], .54, 3.5, side); slowT = 1; slowL = 0; E.dark(false); basket(o, side, 1); E.last(side); blow(0, -HZ * f.s, 5, 5, me);
    for (const t of T) { if (t.side === side && t !== me) go(t, [clamp(me.q.x + Math.sin(t.i * 1.26 + 1) * 2.1, -7, 7), me.q.z + Math.cos(t.i * 1.26 + 1) * 2.2], .52, { delay: .08 + rnd() * .12 }); else if (t.side !== side) t.sad = 1; } later(.12, () => { me.joy = 1; jump(me, 1.9, .5); }); await wait(.48);
  }

  /* ---------- what arena.js calls ---------- */
  Object.assign(M, {
    /* both teams run in from the side in a line and stand around the middle for the tip */
    enter() {
      gen++; waits.length = ways.length = 0; slow = slowT = 1; slowL = stop = 0; focusT = M.focus = 0; for (const k in bag) delete bag[k]; tipped = false;
      const S = { C: [0, 1.25], SG: [-3.8, 2.2], SF: [3.8, 2.4], PF: [2.1, 5.0], PG: [-1.7, 6.0] };
      T.forEach(t => { const c = t.side ? -1 : 1, j = [4, 1, 2, 3, 0][t.i]; Object.assign(t, { mode: 'hold', plan: null, stun: 0, mob: 1, help: 0, y: 0, s: 1, st: 1, hot: 0, glow: 0, dim: 1, joy: .4, sad: 0, lean: 0, vl: 0, lx: 0, lu: 0, sa: 0, sq: 0, vq: 0, spin: 0, e: 0, yaw: 0 }); t.jn++; t.q.x = t.p.x = -c * (8.6 + j * 2.3); t.q.z = t.p.z = c * (7.2 + j * .5); t.u.x = c * 14; t.u.z = 0; t.v.x = t.v.z = t.o.x = t.o.z = 0; const [x, d] = S[t.k]; go(t, [x * c, d * c], .50 + j * .022, { bend: c * (1.6 - j * .3) }); });
      M.path.length = 0; Object.assign(ball, { x: 0, y: 1.2, z: 0, vx: 0, vy: 0, vz: 0, by: null, fly: 0, up: 0, upT: 0, hand: 1, ht: 1 }); ball.n++; later(.36, () => { if (tipped) return; toss(() => [0, 3.4, 0], .50, 1.6, 2); later(.12, () => { jump(T[4], 2.0, .5); jump(T[9], 1.9, .5); }); });
    },
    async play(o) {
      const me = tok(o.side, o.k), L = PLAY[o.t] || PLAY.drive, n = (o.pre || []).length; (o.pre || []).forEach((g, i) => { wait(.03 + i * Math.min(.07, .40 / n)).then(g); });
      if (!tipped) { tipped = true; const c = tok(o.t === 'block' || o.t === 'steal' ? 1 - o.side : o.side, 'C'); if (c.y < .4) jump(c, 1.8, .4); await wait(.05); }
      if (o.clutch) await clutch(o, me, o.side); else await L[o.v ?? pickV(o.t + o.k, (LIKE[o.t] || {})[o.k] || L.map((_, i) => i))](o, me, o.side); if (!M.skip) await wait(.035);
    },
    /* the quarter is over: one turn around the middle, and on */
    async quarter(n) { gen++; focusT = 0; for (const t of T) { t.st = 1; t.hot = 0; t.mob = 1; const c = t.side ? -1 : 1, a = (t.i / 5) * PI * 2 + n * 1.3 + (t.side ? .63 : 0), r = 4.6 + (t.i % 2) * 1.5, w = 15 * (n % 2 ? 1 : -1); go(t, [Math.sin(a) * r, Math.cos(a) * r * 1.02 + c * .5], .33 + (t.i % 3) * .03, { v: [Math.cos(a) * w, -Math.sin(a) * w], delay: rnd() * .04 }); } E.cam(-1, 1.02); if (ball.by) { const t = ball.by; ball.upT = 0; } await wait(.22); },
    /* the winners around their best one, the others hang their heads */
    async finish(win, k) {
      gen++; focusT = 0; const s = win ? 0 : 1, me = T.find(t => t.side === s && t.hot) || tok(s, k || 'SF'), cx = clamp(me.q.x * .5, -3, 3), cz = clamp(me.q.z * .55, -4.5, 4.5); E.cam('at', cz);
      T.forEach(t => { t.mob = 1; if (t.side === s) { t.sad = 0; t.joy = 1; if (t === me) { t.hot = 1; t.mob = .1; t.st = 1.5; go(t, [cx, cz], .32); later(.30, () => jump(t, 1.9, .46)); } else { const i = t.i - (t.i > me.i ? 1 : 0), a = i / 4 * PI * 2 + .6; t.hot = 1; t.st = 1.12; go(t, [cx + Math.sin(a) * 3.1, cz + Math.cos(a) * 3.2], .36 + i * .03, { delay: i * .02, bend: 1 }); later(.40 + i * .07, () => jump(t, 1.5, .42)); } } else { t.hot = 0; t.st = 1; t.sad = 1; const a = t.i / 5 * PI * 2; go(t, [clamp(t.q.x * 1.1 + Math.sin(a), -7, 7), clamp(t.q.z + Math.sign(t.q.z - cz || 1) * 2.5, -13, 13)], .9, {}); } });
      if (ball.by) loose(2, 5, 3); await wait(.34); if (!M.skip) E.win(s, cx, cz); await wait(.62);
    },
    tick(real) {
      stop = Math.max(0, stop - real); if (slowL > 0) { slowL -= real; if (slowL <= 0) slowT = 1; } slow += (slowT - slow) * near(real, slowT < slow ? 40 : 16); M.focus += (focusT - M.focus) * near(real, 7); const all = real * M.pace * (stop > 0 ? .03 : slow), N = Math.max(1, Math.ceil(all / .0175)), dt = all / N;
      for (let q = 0; q < N; q++) {
        M.W += dt; for (let i; (i = M.skip ? waits.length - 1 : waits.findIndex(w => w[0] <= M.W)) >= 0;) waits.splice(i, 1)[0][1]();
        for (let i = 0; i < ways.length;) { const w = ways[i]; w.t += dt / w.T; const k = M.skip ? 1 : Math.min(1, w.t); w.f(k); if (k >= 1) { ways.splice(ways.indexOf(w), 1); w.r(); } else i++; }
        room(dt); for (const t of T) { step(t, dt); const x = t.p.x + t.o.x, z = t.p.z + t.o.z, k = near(dt, 60); t.u.x += ((x - t.q.x) / dt - t.u.x) * k; t.u.z += ((z - t.q.z) / dt - t.u.z) * k; t.q.x = x; t.q.z = z; } for (const t of T) body(t, dt); balls(dt);
      }
      return all;
    },
    way, clear() { gen++; while (waits.length) waits.pop()[1](); while (ways.length) ways.pop().r(); }, tok, names: Object.fromEntries(Object.entries(PLAY).map(([k, L]) => [k, L.map(f => f.name)]))
  });
  return M;
}
