// one player: where he is, how fast, which move he is in, and the pose of this picture. Wishes (from the thumb or from the computer) come in through ctl. Real seconds, metres
import { FIELD as F, N, newParts, solve, GRIP, dress, palmOf, jointOf, headOf, pose, mirror, measure } from './rig.js?v=7ef70030de'; import { loco, cycle } from './loco.js?v=7ef70030de'; import { CLIPS } from './clips.js?v=7ef70030de';
import { clamp, lerp, sstep, wrap, damp, decay } from './m3.js?v=7ef70030de';
const hyp = Math.hypot, PI = Math.PI, sin = Math.sin, cos = Math.cos;
// how it feels. run: full speed with the ball, go: after the burst, out: out of a change of hands; acc, stop, turn: half-lives (s) of getting faster, of stopping, of turning round
export const FEEL = { run: 6.7, tired: 4.1, go: 8.8, out: 7.9, guard: 5.9, chase: 6.9, acc: .045, stop: .050, turn: .042, near: 2.3 };
const HL = { body: .045, feet: .045, ball: .035 }, B = F.ball[0], SQ = F.sq[0], HOLD = F.hold[0], ONE = 1 / 60;
const toHoop = (x, z) => Math.atan2(-x, -z);
// the faster somebody on guard runs to the side, the more his hips turn into the way; chest and eyes stay with the ball
const open = a => { const d = Math.abs(a); return Math.sign(a) * (d < .5 ? d * .8 : d < 2.2 ? .4 + (d - .5) * .72 : 1.62 + (d - 2.2) * .2); };
export class Man {
  constructor(g, id, fig) { this.g = g; this.id = id; this.fig = fig; this.P = pose(); this.L = pose(); this.G = new Float32Array(N); this.G1 = new Float32Array(N); this.G0 = new Float32Array(N); this.V = new Float32Array(N); this.D = new Float32Array(N); this.DV = new Float32Array(N); this.T = newParts(); this.S = 1; this.K = null; this.reset(0, 6 + id, PI); }
  reset(x, z, yaw) {
    Object.assign(this, { x, z, y: 0, yaw, vx: 0, vz: 0, wx: 0, wz: 0, lx: 0, lz: 0, ex: 0, ez: 0, ph: .2, b: .3, per: .52, side: -1, mode: 'free', a: null, has: false, drib: 0, role: 'off', style: 'free', ctl: { x: 0, z: 0, run: false, v: null, face: null, look: null }, up: 0, handsUp: false, late: 0, slowT: 0, boost: 0, hy: 0, hp: 0, tw: 0, t: this.id * 3, stam: 3, fat: 0, puff: false, effort: -9, shot: null, last: '', lastT: -9, lock: [null, null], mood: 'calm', low: 0, pace: 1, whip: false, stars: false, seen: false, chain: 0, party: 0, cutT: 0, cutD: null, lateV: [0, 0], ph0: undefined, b0: undefined, skT: -9, ox: 0, oz: 0, st0: '' });
    this.D.fill(0); this.DV.fill(0); this.V.fill(0); this.aim(this.G); this.P.set(this.G); this.L.set(this.G); solve(this.P, this.T, GRIP / this.S);
  }
  get speed() { return hyp(this.vx, this.vz); } get busy() { return this.mode === 'act'; } get air() { return this.y > .04; } get vel() { return [this.vx, this.vz]; } get kind() { return this.a ? this.a.c.name : ''; }
  get down() { return this.busy && /fall|stumble/.test(this.kind); } get beaten() { return this.busy && /fall|stumble|heavy/.test(this.kind); }
  // the ball: drib 0 = in both hands, he may still dribble; 1 = he dribbles; 2 = taken up again, from now on only a shot, a fake or a jab
  // ---- places. a point of the player's frame in the world (with his squash), and back
  out(l) { const s = this.P[SQ], k = 1 / Math.sqrt(s), q = k * this.S, x = l[0] * q, z = l[2] * q, S = sin(this.yaw), C = cos(this.yaw); return [this.x + x * C + z * S, this.y + l[1] * s * this.S, this.z + z * C - x * S]; }
  into(x, z) { const s = Math.sqrt(this.P[SQ]) / this.S, dx = (x - this.x) * s, dz = (z - this.z) * s, S = sin(this.yaw), C = cos(this.yaw); return [dx * C - dz * S, dx * S + dz * C]; }
  ballAt() { const P = this.P, p = this.out([P[B], P[B + 1], P[B + 2]]); p[1] = Math.max(.12, p[1]); return p; }
  palm(left) { return this.out(palmOf(this.T, left)); } joint(n) { return this.out(jointOf(this.T, n)); } head() { return this.out(headOf(this.T)); }
  foot(i) { const o = i ? F.rf[0] : F.lf[0]; return this.out([this.P[o], 0, this.P[o + 2]]); }
  // ---- the new pose takes over from whatever he looks like now: the difference dies away within a tenth of a second
  cut(next) { const { P, G, G1, D, DV, V } = this; next(G, 0); this.G0.set(G); next(G1, ONE); for (let i = 0; i < N; i++) { D[i] = P[i] - G[i]; DV[i] = clamp(V[i] - (G1[i] - G[i]) / ONE, -9, 9); } }
  // ---- moves. o: { m: mirrored, … }
  start(name, o = {}) {
    const c = o.clip || CLIPS[name]; if (!c) throw Error('no move ' + name); const m = o.m ?? false; this.mode = 'act'; this.a = { c, t: 0, tc: 0, m, v0: [this.vx, this.vz], y0: this.yaw, x0: this.x, z0: this.z, seen: {}, ...o }; this.unlock(0); this.unlock(1); this.cut((P, t) => this.sample(P, t)); this.last = name; this.lastT = this.g.t; return this.a;
  }
  sample(P, t) { const a = this.a; if (a.m) { a.c.sample(t, this.M ||= new Float32Array(N)); mirror(this.M, P); } else a.c.sample(t, P); if (a.c.stride) this.stride(P, t - a.tc); return P; }
  // legs that run on during a move of the arms (pass, take): from about 1 m/s on they come from the walk, d seconds ahead of now, and the hips go with them for the most part
  stride(P, d) { const v = this.speed / this.S, w = sstep(.7, 2.2, v); if (w <= 0) return; const Q = this.Q ||= new Float32Array(N), st = this.style, p = this.ph, h = F.hip[0], r = F.hipR[0]; this.style = 'hold'; this.ph = (p + d * v / cycle(this.lx, this.lz) + 1) % 1; this.aim(Q); this.style = st; this.ph = p; for (let i = F.lf[0]; i < F.lh[0]; i++) P[i] += (Q[i] - P[i]) * w; for (let i = 0; i < 3; i++) { P[h + i] += (Q[h + i] - P[h + i]) * w * .6; P[r + i] += (Q[r + i] - P[r + i]) * w * .5; } }
  free() { if (this.mode !== 'act') return; const a = this.a; this.mode = 'free'; this.a = null; this.y = 0; this.lx = this.lz = 0; this.local(1); if (a.exit) a.exit(); this.unlock(0); this.unlock(1); this.st0 = this.style = this.kindOfWalk(); this.soft(); }
  // from the pose of now softly into the walk
  soft() { this.cut((P, t) => { const p = this.ph, b = this.b; this.ph = (p + t * this.speed / this.S / cycle(this.lx, this.lz)) % 1; this.b = (b + t / this.per) % 1; this.aim(P); this.ph = p; this.b = b; }); }
  ev(n) { return this.a?.c.ev[n]; }
  get open() { return this.mode === 'free' || !!this.a.c.ev.free && this.a.tc >= this.a.c.ev.free && !this.air; }   // a new move may begin
  // ---- shoes that stay where they are in the world while they push
  unlock(i) { this.lock[i] = null; }
  // the shoe lets go of the floor: it starts from the place where it stood, with the speed it had, and swings into the pose
  lift(i, dt) { const l = this.lock[i], o = i ? F.rf[0] : F.lf[0], q = this.into(l.x, l.z), P = this.P, w = [q[0], 0, q[1], this.yaw + wrap(l.yaw - this.yaw) - this.yaw]; for (const k of [0, 2, 3]) { P[o + k] = w[k]; this.D[o + k] = w[k] - this.G[o + k]; this.DV[o + k] = clamp((w[k] - this.L[o + k] - this.G[o + k] + this.G0[o + k]) / dt, -9, 9); } this.lock[i] = null; }
  plant(dt) {
    const a = this.a, P = this.P; for (const i of [0, 1]) {
      const o = i ? F.rf[0] : F.lf[0], list = a ? a.c.plant[(i === 1) !== a.m ? 'r' : 'l'] : null, on = !!list && !(a.c.stride && this.speed > 1.2) && list.some(q => a.tc >= q[0] && a.tc < q[1]); let l = this.lock[i]; if (on && !l && !(a.off && a.off[i] > a.tc)) { const w = this.out([P[o], 0, P[o + 2]]); l = this.lock[i] = { x: w[0], z: w[2], yaw: this.yaw + P[o + 3] }; } if (!on && l) { this.lift(i, dt); l = null; }
      if (l) { const q = this.into(l.x, l.z), h = F.hip[0], dx = q[0] - P[h] - (i ? -.1 : .1), dz = q[1] - P[h + 2]; if (hyp(dx, dz) > .60) { this.lift(i, dt); (a.off ||= [0, 0])[i] = 9; } else { P[o] = q[0]; P[o + 2] = q[1]; P[o + 3] = wrap(l.yaw - this.yaw); } }
    }
  }
  // ---- free movement
  // wishes -> speed he wants (world), and where he wants to face
  kindOfWalk() { const p = this.g.phase; return this.has ? this.drib === 1 ? 'ball' : 'hold' : this.role === 'def' && !/loose|air|point|over/.test(p) && !this.ctl.chase ? 'guard' : 'free'; }
  want(dt) {
    const c = this.ctl, m = Math.min(1, hyp(c.x, c.z)), g = this.g, hoop = toHoop(this.x, this.z); let vx = 0, vz = 0, face = hoop, sp = 0; this.style = this.kindOfWalk();
    if (this.has && this.drib !== 1) ; else if (this.has) {
      const top = lerp(FEEL.run, FEEL.tired, this.fat); sp = m < .12 ? 0 : c.run || m > .85 ? top : m < .5 ? lerp(1.4, 2.8, (m - .12) / .38) : lerp(2.8, 5.2, (m - .5) / .35); sp = Math.min(sp, top) * this.pace; if (this.boost > 0) { this.boost -= dt; if (sp > 2) sp = lerp(sp, Math.max(sp, FEEL.go * this.pace * (1 - .55 * this.fat)), clamp(this.boost / .22, 0, 1)); } if (this.slowT > 0) { this.slowT -= dt; sp *= .45; } if (sp) { vx = c.x / m * sp; vz = c.z / m * sp; if (sp > 2.6) face = Math.atan2(vx, vz); }
    } else if (this.role === 'def' && !/loose|air|point|over/.test(g.phase)) {
      const t = g.guardPoint(this); face = Math.atan2(t[0] - this.x, t[1] - this.z); if (c.v) { vx = c.v[0]; vz = c.v[1]; } if (this.late > 0) { this.late -= dt; const k = clamp(1 - this.late / .16, 0, 1); vx = lerp(this.lateV[0], vx, k); vz = lerp(this.lateV[1], vz, k); } if (this.slowT > 0) { this.slowT -= dt; vx *= .5; vz *= .5; }
      const s = hyp(vx, vz); if (c.chase && s > 1) face = Math.atan2(vx, vz); else if (s > 2.6) { const d = wrap(Math.atan2(vx, vz) - face), k = sstep(2.6, 4.6, s); face += open(d) * k; }
    } else { sp = m < .12 ? 0 : lerp(1.2, FEEL.chase, (m - .12) / .88) * this.pace; if (this.slowT > 0) { this.slowT -= dt; sp *= .4; } if (sp) { vx = c.x / m * sp; vz = c.z / m * sp; } const t = c.look; face = sp > 2 ? Math.atan2(vx, vz) : t ? Math.atan2(t[0] - this.x, t[2] - this.z) : this.yaw; if (g.phase === 'point' && sp > .5) face = Math.atan2(vx, vz); }
    if (c.face != null) face = c.face; this.wx = vx; this.wz = vz; return face;
  }
  local(k = 0, dt = ONE) { const q = this.S, S = sin(this.yaw) / q, C = cos(this.yaw) / q, x = this.vx * C - this.vz * S, z = this.vx * S + this.vz * C; if (k) { this.lx = x; this.lz = z; } else { this.lx = damp(this.lx, x, .022, dt); this.lz = damp(this.lz, z, .022, dt); } }
  walk(dt) {
    const face = this.want(dt); if (this.style !== this.st0) { if (this.st0) this.soft(); this.st0 = this.style; } const s0 = this.speed, sw = hyp(this.wx, this.wz), hl = (sw < s0 - .5 ? FEEL.stop : FEEL.acc) * ((this.role === 'def' ? this.K?.hold : this.K?.acc) ?? 1) * (1 + 1.2 * this.fat); this.vx = damp(this.vx, this.wx, hl, dt); this.vz = damp(this.vz, this.wz, hl, dt); const d = wrap(face - this.yaw), step = d * (1 - Math.pow(2, -dt / (sw > 2.4 ? FEEL.turn * (this.K?.acc ?? 1) : .075))); this.yaw = wrap(this.yaw + clamp(step, -16 * dt, 16 * dt)); this.x += this.vx * dt; this.z += this.vz * dt; this.y = 0;
    this.local(0, dt); const S = sin(this.yaw), C = cos(this.yaw), ax = (this.wx - this.vx) / 5, az = (this.wz - this.vz) / 5, turn = clamp(d * s0 * .10, -.6, .6); this.ex = damp(this.ex, clamp(ax * C - az * S + turn, -1, 1), .035, dt); this.ez = damp(this.ez, clamp(ax * S + az * C, -1, 1), .035, dt);
    const v = this.speed / this.S, T = v > 1.8 ? cycle(this.lx, this.lz) / v : .52; this.ph = (this.ph + v * dt / cycle(this.lx, this.lz) + Math.abs(d) * .05 * dt * 6 + 1) % 1; this.per = damp(this.per, clamp(T, .42, .66), .06, dt); let r = 1 / this.per; if (v > 1.8) { let e = (this.ph + (this.side > 0 ? .5 : 0) - this.b + 2.5) % 1 - .5; r *= 1 + clamp(e * 1.6, -.38, .5); } this.b = (this.b + r * dt) % 1;
    // hard stops and starts leave their marks
    const ch = hyp(this.vx - (this.ox ?? 0), this.vz - (this.oz ?? 0)); this.ox = damp(this.ox ?? 0, this.vx, .08, dt); this.oz = damp(this.oz ?? 0, this.vz, .08, dt); if (ch > 3.1 && this.g.t - (this.skT ?? -9) > .34) { this.skT = this.g.t; this.g.skid(this, ch); }
  }
  // eyes and trunk follow the thing he looks at
  eyes(dt) { const l = this.ctl.look; let y = 0, p = 0; if (l) { const dx = l[0] - this.x, dz = l[2] - this.z, d = hyp(dx, dz); if (d > .25) { y = clamp(wrap(Math.atan2(dx, dz) - this.yaw), -1.15, 1.15); p = clamp(-Math.atan2(l[1] - 1.7 * this.S - this.y, d) * .8, -.55, .35); } } this.hy = damp(this.hy, y, .05, dt); this.hp = damp(this.hp, p, .06, dt); this.tw = damp(this.tw, this.style === 'guard' ? clamp(y, -1, 1) * .62 : this.has ? clamp(y, -.8, .8) * .12 : clamp(y, -1, 1) * .22, .05, dt); }
  aim(P) { const g = this.g; return loco(P, { ph: this.ph, vx: this.lx, vz: this.lz, ex: this.ex, ez: this.ez, mode: this.style, side: this.side, b: this.b, T: this.per, low: Math.max(this.low || 0, .8 * this.fat), tw: this.tw, hy: this.hy, hp: this.hp, up: this.up, bs: g.A && g.A !== this ? -g.A.side : 1, t: this.t }); }
  // hands that go for a free ball follow the ball itself, so that they are there when it comes
  // a pass: they go to the place where the ball will be at `cat`, and the eyes follow it. a.aim: that place, if the rules know it (a ball that still has to bounce cannot be foretold here)
  greet(a, b) { const P = this.P, real = clamp(a.due !== undefined ? a.due - this.g.t : a.c.ev.cat - a.tc, 0, 1), left = real * (this.g.air ?? 1.22), A = a.aim || [b.p[0] + b.v[0] * left, Math.max(.2, b.p[1] + b.v[1] * left - 4.905 * left * left), b.p[2] + b.v[2] * left], p = [A[0] - this.vx * real, A[1], A[2] - this.vz * real], q = this.into(p[0], p[2]), y = (p[1] - this.y) / P[SQ] / this.S, l = hyp(q[0], q[1]) || 1, m = Math.min(1, .85 / l), k = sstep(0, .10, a.t); P[B] += (q[0] * m - P[B]) * k; P[B + 1] += (y - P[B + 1]) * k; P[B + 2] += (q[1] * m - P[B + 2]) * k; const e = this.into(b.p[0], b.p[2]), Y = F.hd[0] + 1; P[Y] += (clamp(Math.atan2(e[0], e[1]), -1.25, 1.25) - P[Y]) * k * .9; }
  meet() { const a = this.a, b = this.g.ball; if (!a || this.has || b.mode !== 'free') return; if (a.c.name === 'take') return this.greet(a, b); if (!/grab|pick/.test(a.c.name)) return; const w = clamp(a.tc / a.c.ev.cat, 0, 1), q = this.into(b.p[0], b.p[2]), P = this.P, y = (b.p[1] - this.y) / P[SQ] / this.S; if (a.tc > a.c.ev.cat + .1 || hyp(q[0], q[1]) > 1.6) return; const k = w * w * (3 - 2 * w); P[B] += (q[0] - P[B]) * k; P[B + 1] += (y - P[B + 1]) * k; P[B + 2] += (q[1] - P[B + 2]) * k; }
  // ---- one picture
  update(dt) {
    if (dt <= 0) return; if (this.K && this.K.body !== this.b_) this.T.rest = measure(this.b_ = this.K.body); this.t += dt; const { P, L, G, D, DV, V } = this; if (this.mode === 'act') this.act(dt); else this.walk(dt); this.eyes(dt); const want = this.handsUp && !this.has ? 1 : 0; this.up = damp(this.up, want, want ? .04 : .07, dt);
    if (this.mode === 'act') { this.sample(G, this.a.tc); this.y = this.a.c.height(this.a.tc) * (this.a.high || 1); } else this.aim(G);
    decay(D, DV, 0, F.lf[0], HL.body, dt); decay(D, DV, F.lf[0], F.lh[0] - F.lf[0], HL.feet, dt); decay(D, DV, F.lh[0], B - F.lh[0], HL.body, dt); decay(D, DV, B, HOLD - B, HL.ball, dt); decay(D, DV, HOLD, N - HOLD, HL.ball, dt); for (let i = 0; i < N; i++) P[i] = G[i] + D[i]; P[HOLD] = clamp(P[HOLD], 0, 1); P[HOLD + 1] = clamp(P[HOLD + 1], 0, 1); this.plant(dt); this.G0.set(G); this.meet(); const lf = F.lf[0] + 1, rf = F.rf[0] + 1; if (P[lf] < 0) P[lf] = 0; if (P[rf] < 0) P[rf] = 0; { const lo = .12 / this.S; if (P[B + 1] < lo) P[B + 1] = lo; }
    for (let i = 0; i < N; i++) { V[i] = (P[i] - L[i]) / dt; L[i] = P[i]; } solve(P, this.T, GRIP / this.S); this.breathe(dt);
  }
  // ---- breath: 3 = full. Running and every move cost some of it, standing and walking bring it back. fat: 0 fresh … 1 worn out (from the last of the three marks on); who has emptied it stays slow until the last mark is full again (puff)
  spend(k) { this.stam = Math.max(0, this.stam - .64 * k / (this.K?.wind ?? 1)); this.effort = this.t; }
  breathe(dt) {
    const p = this.g.phase, c = this.ctl, live = p === 'live', v = this.speed, run = live && v > 3 && (this.has ? c.run || hyp(c.x, c.z) > .85 : this.role === 'def' && c.chase); if (run) this.spend((this.has ? .34 : .16) * dt); else if (!(this.busy && live) && this.t - this.effort > .35) this.stam = Math.min(3, this.stam + dt * (live ? this.has ? lerp(1, .6, clamp(v / 3, 0, 1)) : .9 : 1.4));
    if (this.stam < .06 && !this.puff) { this.puff = true; this.g.puffed?.(this); } else if (this.stam > .95) this.puff = false; this.fat = damp(this.fat, Math.max(this.puff ? .85 : 0, 1 - sstep(.05, 1, this.stam)), .08, dt);
  }
  // ---- the way of the body in every move
  act(dt) {
    const a = this.a, c = a.c, e = c.ev; a.t += dt; if (c.stride) { this.local(0, dt); const v = this.speed / this.S; this.ph = (this.ph + v * dt / cycle(this.lx, this.lz)) % 1; } let tc = a.tc + dt * (a.rate || 1); if (a.loop && tc > a.loop[1]) tc -= a.loop[1] - a.loop[0]; if (a.hold && tc > a.hold.at && !a.hold.go(a.t)) tc = Math.max(a.tc, a.hold.at); if (a.due !== undefined && a.tc < e.cat) { const left = a.due - this.g.t; tc = left < dt / 2 ? e.cat : Math.min(e.cat - .001, Math.max(Math.min(tc, c.ready), e.cat - left, a.tc)); }   /* due: game time at which a pass arrives. He shows his hands and waits, and is at `cat` in the very picture the ball is there */ a.tc = tc; const w = WAY[c.name], s = a.m ? -1 : 1, h = a.to ?? a.y0; if (a.ty) this.yaw = wrap(this.yaw - a.ty); if (a.sx || a.sz) { this.x -= a.sx; this.z -= a.sz; } if (w) w(this, a, tc, dt); if (!a.path) { this.x += this.vx * dt; this.z += this.vz * dt; }
    if (c.turn) { a.ty = s * c.turnAt(tc); this.yaw = wrap(this.yaw + a.ty); } if (c.shift) { const q = c.shiftAt(tc), x = q[0] * s, S = sin(h) * this.S, C = cos(h) * this.S; a.sx = x * C + q[1] * S; a.sz = q[1] * C - x * S; this.x += a.sx; this.z += a.sz; }
    for (const n in e) if (!a.seen[n] && tc >= e[n]) { a.seen[n] = true; this.g.event(this, c.name, n); if (this.a !== a) return; } if (tc >= (a.end ?? c.len)) this.free();
  }
  // a smooth way to the point p until the time T, starting with the speed he has; after it he glides on with v1
  glide(a, p, T, v1 = [0, 0]) { a.path = { x0: this.x, z0: this.z, vx: this.vx, vz: this.vz, p, T, v1 }; }
  along(a, t, dt) { const q = a.path, u = clamp(t / q.T, 0, 1), k = u * u, j = k * u, h0 = 2 * j - 3 * k + 1, h1 = (j - 2 * k + u) * q.T, h2 = 3 * k - 2 * j, h3 = (j - k) * q.T, ox = this.x, oz = this.z; if (t <= q.T) { this.x = h0 * q.x0 + h1 * q.vx + h2 * q.p[0] + h3 * q.v1[0]; this.z = h0 * q.z0 + h1 * q.vz + h2 * q.p[1] + h3 * q.v1[1]; this.vx = (this.x - ox) / dt; this.vz = (this.z - oz) / dt; } else { this.vx = damp(q.v1[0], 0, .16, t - q.T); this.vz = damp(q.v1[1], 0, .16, t - q.T); this.x += this.vx * dt; this.z += this.vz * dt; } }
  go(x, z, hl, dt) { this.vx = damp(this.vx, x, hl, dt); this.vz = damp(this.vz, z, hl, dt); }
  turn(y, hl, dt) { this.yaw = wrap(this.yaw + wrap(y - this.yaw) * (1 - Math.pow(2, -dt / hl))); }
  draw(dt) { const f = this.fig; if (!f) return; dress(this.T, f.bones); const s = this.P[SQ], k = 1 / Math.sqrt(s); f.root.scale.set(k * this.S, s * this.S, k * this.S); f.root.position.set(this.x, this.y, this.z); f.root.rotation.y = this.yaw; f.face(this.mood, [clamp(this.hy * .5, -1, 1), clamp(-this.hp, -1, 1)]); f.update(dt, this.speed); }
}
// a: { dir: way he leaves (unit), to: heading at the end, … }
const past = (m, a, t, dt) => { const s = a.m ? -1 : 1, S = sin(a.y0), C = cos(a.y0); if (t < .07) m.go(a.v0[0] * .5 - C * s * 1.3, a.v0[1] * .5 + S * s * 1.3, .022, dt); else if (t < a.c.ev.cat + .03) m.go(a.dir[0] * a.sp, a.dir[1] * a.sp, .034, dt); else m.go(a.dir[0] * a.sp, a.dir[1] * a.sp, .05, dt); if (t > .06) m.turn(a.to, .055, dt); };
const WAY = {
  cross: past, behind: past, inout: (m, a, t, dt) => { const s = a.m ? -1 : 1, S = sin(a.y0), C = cos(a.y0); if (t < .12) m.go(a.v0[0] * .5 + C * s * 1.6, a.v0[1] * .5 - S * s * 1.6, .025, dt); else m.go(a.dir[0] * a.sp, a.dir[1] * a.sp, .038, dt); if (t > .12) m.turn(a.to, .055, dt); },
  spin(m, a, t, dt) { const u = sstep(.02, .44, t); m.yaw = wrap(a.y0 + wrap(a.to - a.y0) * u - (a.m ? -1 : 1) * 2 * PI * u); if (t < .08) m.go(a.v0[0] * .6, a.v0[1] * .6, .03, dt); else m.go(a.dir[0] * a.sp, a.dir[1] * a.sp, .06, dt); },
  back(m, a, t, dt) { if (t < .085) m.go(0, 0, .018, dt); else if (t < .29) m.go(a.dir[0] * a.sp, a.dir[1] * a.sp, .012, dt); else m.go(0, 0, .022, dt); m.turn(a.to, .04, dt); },
  go(m, a, t, dt) { if (t < .075) m.go(a.v0[0] * .55, a.v0[1] * .55, .025, dt); else m.go(a.dir[0] * a.sp, a.dir[1] * a.sp, .028, dt); if (t > .05) m.turn(a.to, .035, dt); },
  fake(m, a, t, dt) { m.go(0, 0, .045, dt); m.turn(a.to, .04, dt); }, jab(m, a, t, dt) { m.go(0, 0, .04, dt); m.turn(a.to, .05, dt); },
  shot(m, a, t, dt) { const k = Math.min(.18, 1 / (hyp(...a.v0) || 1)); if (t < a.c.ev.land) m.go(a.v0[0] * k, a.v0[1] * k, .045, dt); else if (t > a.c.ev.land) m.go(0, 0, .03, dt); m.turn(a.to, .035, dt); },
  layup(m, a, t, dt) { m.along(a, t, dt); m.turn(a.to, .06, dt); }, dunk(m, a, t, dt) { m.along(a, t, dt); m.turn(a.to, .05, dt); },
  block(m, a, t, dt) { if (a.path) m.along(a, t, dt); else if (t < .10) m.go(a.dir ? a.dir[0] * 1.2 : a.v0[0] * .4, a.dir ? a.dir[1] * 1.2 : a.v0[1] * .4, .05, dt); else if (t > a.c.ev.land) m.go(0, 0, .03, dt); m.turn(a.to, .05, dt); },
  cut(m, a, t, dt) { if (t < .16) m.go(a.dir[0] * a.sp, a.dir[1] * a.sp, .014, dt); else m.go(0, 0, .022, dt); m.turn(a.to, .05, dt); },
  poke(m, a, t, dt) { if (t < .11) m.go(a.dir[0] * a.sp, a.dir[1] * a.sp, .02, dt); else m.go(0, 0, .05, dt); m.turn(a.to, .04, dt); },
  heavy(m, a, t, dt) { m.go(0, 0, .11, dt); }, stumble(m, a, t, dt) { m.go(0, 0, t < .5 ? .30 : .08, dt); }, fall(m, a, t, dt) { m.go(0, 0, t < .38 ? .5 : .055, dt); }, bump(m, a, t, dt) { m.go(0, 0, .085, dt); },
  // pass: softly down to a good half of his speed, and (turn2) round to the receiver before the ball leaves. take: he runs on, only his front turns
  pass(m, a, t, dt) { m.go(a.v0[0] * .55, a.v0[1] * .55, .07, dt); if (a.c.turn2) m.yaw = wrap(a.y0 + wrap(a.to - a.y0) * sstep(-.01, .115, t)); }, take(m, a, t, dt) { m.turn(a.to, .045, dt); },
  grab(m, a, t, dt) { m.along(a, t, dt); m.turn(a.to, .05, dt); }, pick(m, a, t, dt) { m.along(a, t, dt); m.turn(a.to, .04, dt); }, joy(m, a, t, dt) { m.go(0, 0, .08, dt); m.turn(a.to ?? m.yaw, .09, dt); }, sad(m, a, t, dt) { m.go(0, 0, .1, dt); },
};
