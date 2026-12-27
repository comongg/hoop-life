// the ball: free flight with floor, rim, board and net; and the planning of a shot so that it really goes in, or really rims out
import { G, clamp, lerp, add, sub, mulv, dot, cross, len, unit, qmul, qnorm, qexp } from './m3.js';
export const R = .12, RIM = [0, 3.05, 0], RR = .2286 + .009, TUBE = .009, BOARD = { z: -.381, x: .915, y0: 2.90, y1: 3.97, t: .04 };
const E = { floor: .80, rim: .56, board: .74 };
// one small step of free flight. ev collects what was touched
export function fly(s, dt, ev) {
  const p = s.p, v = s.v; v[1] -= G * dt; const y0 = p[1]; p[0] += v[0] * dt; p[1] += v[1] * dt; p[2] += v[2] * dt;
  // ring
  const r = Math.hypot(p[0], p[2]); if (Math.abs(p[1] - RIM[1]) < .2 && r > 1e-4 && r < .45) { const c = [p[0] / r * RR, RIM[1], p[2] / r * RR], d = sub(p, c), l = len(d); if (l < R + TUBE) { const n = mulv(d, 1 / l); hit(s, n, E.rim, .25); const q = add(c, n, R + TUBE + 1e-4); p[0] = q[0]; p[1] = q[1]; p[2] = q[2]; ev && ev('rim', s.hit); } }
  // through the hoop, from above
  if (y0 >= RIM[1] && p[1] < RIM[1] && Math.hypot(p[0], p[2]) < RR - .02 && v[1] < 0) { s.in = true; s.net = 1; ev && ev('in', len(v)); }
  if (s.net) { const a = Math.exp(-9 * dt); v[0] *= a; v[2] *= a; if (v[1] < -2.6) v[1] += (-2.6 - v[1]) * (1 - Math.exp(-14 * dt)); if (p[1] < 2.62) s.net = 0; const h = Math.hypot(p[0], p[2]), m = lerp(.085, .11, clamp((p[1] - 2.65) / .4, 0, 1)); if (h > m && p[1] < 3.0) { p[0] *= m / h; p[2] *= m / h; } }
  // board: a thin box
  if (p[2] < BOARD.z + R && p[2] > BOARD.z - BOARD.t - R && Math.abs(p[0]) < BOARD.x + R && p[1] > BOARD.y0 - R && p[1] < BOARD.y1 + R) { const c = [clamp(p[0], -BOARD.x, BOARD.x), clamp(p[1], BOARD.y0, BOARD.y1), clamp(p[2], BOARD.z - BOARD.t, BOARD.z)], d = sub(p, c), l = len(d); if (l < R) { const n = l > 1e-5 ? mulv(d, 1 / l) : [0, 0, v[2] < 0 ? 1 : -1]; hit(s, n, E.board, .12); const q = add(c, n, R + 1e-4); p[0] = q[0]; p[1] = q[1]; p[2] = q[2]; ev && ev('board', s.hit); } }
  if (p[1] < R) { const vy = v[1]; hit(s, [0, 1, 0], vy > -.9 ? .3 : E.floor, .16); p[1] = R; ev && ev('floor', -vy); }
}
// bounce off a surface with normal n; part of the sideways speed changes into spin and back
function hit(s, n, e, mu) { const v = s.v, vn = dot(v, n); if (vn >= 0) { s.hit = 0; return; } const j = -(1 + e) * vn; s.hit = -vn; const surf = add(sub(v, mulv(n, vn)), mulv(cross(s.w, n), -R)), l = len(surf); let q = add(v, n, j); if (l > 1e-4) { const k = Math.min(mu * j, l * .4), t = mulv(surf, -k / l); q = add(q, t); s.w = add(s.w, cross(mulv(n, -R), t), 1 / (.66 * R * R)); } v[0] = q[0]; v[1] = q[1]; v[2] = q[2]; }
const clone = (p, v, w) => ({ p: [...p], v: [...v], w: [...w], in: false, net: 0, hit: 0 });
// speed that takes the ball from p0 to the point t with the launch angle a (radians)
export function throwTo(p0, t, a) { const dx = t[0] - p0[0], dz = t[2] - p0[2], d = Math.hypot(dx, dz) || 1e-3, h = t[1] - p0[1], T = Math.sqrt(Math.max(.02, 2 * (d * Math.tan(a) - h) / G)); return { v: [dx / T, h / T + G * T / 2, dz / T], T }; }
// the same, but given by the height of the top of its path
export function lobTo(p0, t, top) { const dx = t[0] - p0[0], dz = t[2] - p0[2], y = Math.max(top, p0[1] + .12, t[1] + .1), vy = Math.sqrt(2 * G * (y - p0[1])), T = (vy + Math.sqrt(2 * G * (y - t[1]))) / G; return { v: [dx / T, vy, dz / T], T }; }
// a shot from p0. made: shall it go in? kind: 'jump' | 'layup'. clean: swish (green)
// float: a soft high one over the hands of the big man
export function shoot(p0, made, { kind = 'jump', clean = false, float = false, err = 0, rnd = Math.random } = {}) {
  const d = Math.hypot(p0[0], p0[2]), dir = unit([-p0[0], 0, -p0[2]]), side = [dir[2], 0, -dir[0]], a0 = kind === 'layup' ? 1.18 : float ? lerp(1.2, 1.08, clamp((d - 2) / 4, 0, 1)) : lerp(1.02, .9, clamp((d - 2) / 5, 0, 1)); let best = null;
  for (let i = 0; i < 60; i++) {
    let along = 0, lat = 0, a = a0 + (rnd() - .5) * .04, target = [...RIM];
    if (made) { if (clean) { along = (rnd() - .5) * .03; lat = (rnd() - .5) * .03; } else { along = (rnd() - .4) * .22; lat = (rnd() - .5) * .16; } }
    else { const s = err || (rnd() < .5 ? -1 : 1); if (rnd() < .75) { along = s * lerp(.15, .27, rnd()); lat = (rnd() - .5) * .14; } else { along = (rnd() - .5) * .1; lat = (rnd() < .5 ? -1 : 1) * lerp(.16, .25, rnd()); } }
    // from the side of the board or very near: off the glass
    const glass = kind === 'layup' && (i & 1) === 0 && p0[2] > -.1 && Math.abs(p0[0]) > .25; if (glass) { const m = -.381 + R, x = p0[0] * (m) / Math.max(.2, p0[2] - m) * .0 + p0[0] * .28; target = [x + lat * .4, 3.36 + (rnd() - .5) * .14, m]; along = 0; }
    const near = kind === 'layup' || d < 1.9, t = glass ? target : add(add(target, dir, along), side, lat), q = near ? lobTo(p0, t, (glass ? 3.62 : 3.5) + rnd() * .16 + (d > 1 ? .15 : 0) + (float ? .55 : 0)) : throwTo(p0, t, a), w = mulv(side, kind === 'layup' ? 3 : float ? -5 : -14), s = clone(p0, q.v, w); let rim = 0, bad = false, far = false; for (let k = 0; k < 900 && !s.in; k++) { fly(s, 1 / 240, (n) => { if (n === 'rim' || n === 'board') rim++; }); if (s.v[1] < 0 && s.p[1] < 2.6) break; }
    // a miss comes down where the two men can fight for it
    if (!made && !s.in) { for (let k = 0; k < 400 && s.p[1] > 1.1; k++) fly(s, 1 / 240); if (s.p[2] < -.75 || Math.hypot(s.p[0], s.p[2]) > 3.6) far = true; }
    if (!made && !rim) bad = rnd() < .85; if (made && clean && rim && kind === 'jump') bad = true; const ok = s.in === made && !bad && (!far || i > 44); if (ok) return { v: q.v, w, rim }; if (s.in === made && !best) best = { v: q.v, w, rim };
  }
  return best || { v: throwTo(p0, RIM, a0).v, w: [0, 0, 0], rim: 0 };
}
export class Ball {
  constructor() { this.p = [0, R, 6]; this.v = [0, 0, 0]; this.w = [0, 0, 0]; this.q = [0, 0, 0, 1]; this.mode = 'free'; this.in = false; this.net = 0; this.hit = 0; this.acc = 0; this.last = [0, R, 6]; this.sq = 1; }
  launch(v, w = [0, 0, 0]) { this.mode = 'free'; this.v = [...v]; this.w = [...w]; this.in = false; this.net = 0; this.acc = 0; }
  free(dt, ev) { this.acc += dt; const h = 1 / 240; let n = 0; while (this.acc >= h && n++ < 40) { fly(this, h, ev); this.acc -= h; } }
  // called once a picture, whatever moved the ball: its turning, and its speed when a hand moved it
  roll(dt) { if (this.mode !== 'free') { this.v = mulv(sub(this.p, this.last), 1 / Math.max(dt, 1e-3)); } this.last = [...this.p]; this.q = qnorm(qmul(qexp(mulv(this.w, dt)), this.q)); }
}
