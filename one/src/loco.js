// standing, walking, running into every direction, with the ball, without it, on guard: one smooth function of the step (ph 0…1) and of the dribble (b 0…1). Nothing is measured or corrected, so nothing can tremble
import { FIELD as F, N, mirror, put, STAND, GRIP } from './rig.js?v=737424f9b9'; import { clamp, lerp, sstep } from './m3.js?v=737424f9b9';
const TAU = Math.PI * 2, cos = Math.cos, sin = Math.sin, hyp = Math.hypot;
const SP = [0, 1, 2, 3.5, 5, 6.5, 8.5], tab = (T, v) => { let i = 0; while (i < SP.length - 2 && v > SP[i + 1]) i++; return lerp(T[i], T[i + 1], clamp((v - SP[i]) / (SP[i + 1] - SP[i]), 0, 1)); };
// way of a whole step cycle (m), share of it on the floor, height the foot is lifted to: forwards, sideways, backwards
const GAIT = { f: { c: [.95, 1.1, 1.55, 2.2, 2.75, 3.2, 3.7], d: [.66, .62, .50, .40, .33, .29, .26], h: [.03, .05, .11, .20, .30, .37, .42] }, l: { c: [.60, .68, .92, 1.25, 1.6, 1.9, 2.2], d: [.66, .60, .52, .46, .42, .40, .40], h: [.03, .04, .06, .09, .12, .14, .16] }, b: { c: [.70, .78, 1.05, 1.4, 1.75, 2, 2.2], d: [.66, .60, .50, .43, .38, .36, .35], h: [.03, .05, .09, .13, .17, .20, .22] } };
const mixG = (k, v, wf, wl, wb) => tab(GAIT.f[k], v) * wf + tab(GAIT.l[k], v) * wl + tab(GAIT.b[k], v) * wb;
// metres that one cycle of steps takes at this speed (vx, vz: speed in the player's frame)
export function cycle(vx, vz) { const v = hyp(vx, vz); if (v < 1e-3) return GAIT.f.c[0]; const x = vx / v, z = vz / v; return mixG('c', v, z > 0 ? z * z : 0, x * x, z < 0 ? z * z : 0); }
const herm = (p0, v0, p1, v1, u) => { const a = u * u, b = a * u; return (2 * b - 3 * a + 1) * p0 + (b - 2 * a + u) * v0 + (3 * a - 2 * b) * p1 + (b - a) * v1; }, bez = (a, b, c, u) => { const w = 1 - u; return a * w * w + 2 * b * u * w + c * u * u; };
// one foot: along the way (0 = under the hips), up, tilt. q: phase of this foot, 0 = it comes down
const FT = [0, 0, 0]; function foot(q, D, A, h, run) {
  const a = A * lerp(.50, .40, run), b = A - a; if (q < D) { const u = q / D; FT[0] = a - A * u; FT[1] = 0; FT[2] = sstep(.50, 1, u) * lerp(.55, .85, run) - lerp(.22, .06, run) * (1 - sstep(0, .22, u)); return FT; }
  const t = (q - D) / (1 - D), v = -A / D * (1 - D) * lerp(.45, .62, run); FT[0] = herm(-b, v, a, v * .8, t); FT[1] = h * Math.pow(sin(Math.PI * Math.pow(t, lerp(.95, .80, run))), 1.15); FT[2] = t < .30 ? lerp(lerp(.55, .85, run), lerp(.7, 1.25, run), sstep(0, .30, t)) : lerp(lerp(.7, 1.25, run), -lerp(.22, .06, run), sstep(.30, .92, t)); return FT;
}
const I = (() => { const o = {}; for (const k in F) o[k] = F[k][0]; return o; })(), set3 = (P, i, x, y, z) => { P[i] = x; P[i + 1] = y; P[i + 2] = z; }, BASE = put(new Float32Array(N), STAND), Q = new Float32Array(N);
// ---- the dribble with the right hand: place of the ball and of the hand. b: 0 = the ball leaves the hand, tf = floor, tc = back in the hand. k: 0 standing … 1 full run, T: seconds of one dribble
const DR = { rel: [[-.35, .58, .25], [-.36, .66, .42]], fl: [[-.38, .12, .28], [-.40, .12, .56]], cat: [[-.36, .64, .24], [-.37, .74, .44]], tf: [.24, .29], tc: [.54, .63] };
function dribble(P, b, k, T, low) {
  const m = (n, i) => lerp(DR[n][0][i], DR[n][1][i], k), tf = lerp(DR.tf[0], DR.tf[1], k), tc = lerp(DR.tc[0], DR.tc[1], k), yr = m('rel', 1) - low * .16, yc = m('cat', 1) - low * .18, R = .12, A = .72, C = 1.35, vr = -A * (yr - R) / (tf * T), vc = (2 - C) * (yc - R) / ((tc - tf) * T), Th = (1 - tc) * T, Tf = tc * T; let x, y, z;
  if (b < tf) { const u = b / tf; x = lerp(m('rel', 0), m('fl', 0), u); z = lerp(m('rel', 2), m('fl', 2), u); y = yr - (yr - R) * (A * u + (1 - A) * u * u); } else if (b < tc) { const u = (b - tf) / (tc - tf); x = lerp(m('fl', 0), m('cat', 0), u); z = lerp(m('fl', 2), m('cat', 2), u); y = R + (yc - R) * (C * u - (C - 1) * u * u); }
  else { const u = (b - tc) / (1 - tc), vx0 = (m('cat', 0) - m('fl', 0)) / (tc - tf), vx1 = (m('fl', 0) - m('rel', 0)) / tf, vz0 = (m('cat', 2) - m('fl', 2)) / (tc - tf), vz1 = (m('fl', 2) - m('rel', 2)) / tf; x = herm(m('cat', 0), vx0 * (1 - tc), m('rel', 0), vx1 * (1 - tc), u); z = herm(m('cat', 2), vz0 * (1 - tc), m('rel', 2), vz1 * (1 - tc), u); y = herm(yc, vc * Th, yr, vr * Th, u); }
  const hy = b < tc ? herm(yr + GRIP, vr * .55 * Tf, yc + GRIP, vc * Tf, b / tc) : y + GRIP; set3(P, I.ball, x, y, z); P[I.rb] = .34 * cos(TAU * (b - .02)); return [x + .02, hy, z - .03];
}
// s: { ph, vx, vz, ex, ez (lean: -1…1, to where he is pushing), mode 'ball' | 'free' | 'guard', side (+1 ball in the left hand), b, T, low, tw (turn of the trunk to the other man), hy, hp (head: yaw, pitch), up (hands of the guard 0…1), bs (side of the ball seen from the guard), t (time) }
export function loco(P, s) {
  const M = s.side > 0, sg = M ? -1 : 1, vx = s.vx * sg, vz = s.vz, ex = (s.ex || 0) * sg, ez = s.ez || 0, ph = (s.ph + (M ? .5 : 0)) % 1, tw = (s.tw || 0) * sg, v = hyp(vx, vz), dx = v > 1e-3 ? vx / v : 0, dz = v > 1e-3 ? vz / v : 1, wl = dx * dx, wf = dz > 0 ? dz * dz : 0, wb = dz < 0 ? dz * dz : 0, g = sstep(.05, .9, v), run = sstep(1.6, 5.5, v) * wf, D = mixG('d', v, wf, wl, wb), A = mixG('c', v, wf, wl, wb) * D, h = mixG('h', v, wf, wl, wb), hold = s.mode === 'hold', ball = s.mode === 'ball' || hold, grd = s.mode === 'guard', low = s.low || 0, up = s.up || 0, br = sin((s.t || 0) * 2.6), bb = hold ? .5 * br : cos(TAU * s.b);
  const p = M ? Q : P; p.set(BASE);
  // feet. Standing: one in front of the other (ball), wide (guard), side by side
  const st = ball ? [.24, .17, .25, -.26, -.13, -.45] : grd ? [.35, .06, .40, -.35, -.03, -.40] : [.135, .02, .16, -.135, -.02, -.20], w = wf * lerp(.12, .085, run) + wb * .14 + wl * (grd ? .30 : .25);
  for (const i of [0, 1]) { const q = (ph + (i ? .5 : 0)) % 1, f = foot(q, D, A, h, run), k = i ? -1 : 1, o = i ? I.rf : I.lf, bk = wb > .5 ? 1 : 0; p[o] = lerp(st[i * 3], k * w, g) + f[0] * dx * g; p[o + 1] = f[1] * g; p[o + 2] = lerp(st[i * 3 + 1], 0, g) + f[0] * dz * g; p[o + 3] = lerp(st[i * 3 + 2], k * lerp(.06, grd ? .22 : .14, wl), g); p[o + 4] = g * (f[2] * (wf + wl * .30) + bk * wb * (q < D ? .35 * (1 - sstep(0, .5, q / D)) : .30)); p[i ? I.rk : I.lk] = grd ? k * .12 * (1 - run) : 0; }
  // hips: down on landing, up in the air; they turn with the front leg and lie a little lower on the free side
  const c1 = cos(TAU * ph), c2 = cos(2 * TAU * (ph - D / 2)), cs = cos(TAU * (ph - D / 2)), deep = ball ? .165 + low * .09 : grd ? .22 : .025, bob = g * (wf * lerp(-.012, .042, sstep(1.2, 4, v)) + (wl + wb) * .022);
  set3(p, I.hip, g * .018 * cs, -lerp(deep, wf * lerp(ball ? .10 : .05, .095, run) + (wl + wb) * (grd ? .20 : .14), g) - bob * c2 - (1 - g) * (ball ? .012 * bb : grd ? .014 * sin((s.t || 0) * 14) : -.006 * br), -.02 - .03 * run);
  set3(p, I.hipR, lerp(ball ? .16 : grd ? .28 : .02, lerp(.10, .20, run) * (wf + wl) + wb * (grd ? .22 : .06), g) + ez * .12, tw * .15 - .17 * c1 * g * wf + (ball ? -.10 * (1 - g) : 0), ex * .14 - .05 * cs * g * wf);
  // trunk: against the hips, leaning to where he pushes
  const lean = lerp(ball ? .36 + low * .12 : grd ? .42 : .03 + .008 * br, wf * lerp(ball ? .26 : .12, .44, run) + wl * (grd ? .38 : .24) + wb * (grd ? .34 : .14), g);
  set3(p, I.ch, lean + ez * .24 + g * wf * .03 * c2, tw + .20 * c1 * g * wf * (ball ? .6 : 1) + (ball ? -.13 : 0), ex * .30 + dx * .07 * g + (ball ? -.03 - .025 * bb : 0));
  set3(p, I.hd, clamp(lean * .10 + (s.hp || 0) + ez * .05, -.6, .6), (s.hy || 0) * sg, ex * .10);
  // arms. u: 1 = in front. They swing against the legs
  for (const i of [0, 1]) {
    const k = i ? -1 : 1, q = i ? -c1 : c1, u = (1 - q) / 2, H = i ? I.rh : I.lh, E = i ? I.re : I.le, L = i ? I.rp : I.lp, wr = i ? I.rb : I.lb; if (ball && i) continue; let x, y, z;
    if (grd) { const hi = i ? (s.bs || 0) > 0 : (s.bs || 0) < 0, sw = .03 * sin((s.t || 0) * 5 + i * 2), R = run * g; x = lerp(.42, .20, R); y = lerp(hi ? -.02 : -.24, -.24, R) + sw; z = lerp(.28, .24 + (u - .5) * .5, R); x = lerp(x, .14, up); y = lerp(y, .52, up); z = lerp(z, .20, up); set3(p, L, k * -.10, lerp(.15, .25, up), 1); set3(p, E, k * .45, lerp(-1, -.3, up), lerp(-.4, .4, up)); p[wr] = -.30; p[i ? I.rs : I.ls] = .05 * up; }
    else { const Rr = sstep(1.2, 4.2, v) * (wf + wl * .7 + wb * .5) * g, W = g * (1 - Rr) * .22 * (u - .5); x = lerp(.13, bez(.13, .17, .03, u), Rr); y = lerp(-.535 + .004 * br, bez(-.36, -.50, -.09, u), Rr); z = lerp(.05 + W, bez(-.22, .10, .35, u), Rr); set3(p, L, -k, 0, .15); set3(p, E, k * .5, -.2, -1); p[wr] = .12; if (ball) { const R2 = Rr; x = lerp(.19, bez(.20, .20, .10, u), R2); y = lerp(-.24, bez(-.30, -.38, -.15, u), R2); z = lerp(.35 + .01 * cos(TAU * s.b), bez(.0, .18, .36, u), R2); set3(p, L, -.3, -.5, lerp(1, .2, R2)); set3(p, E, .7, -.7, -.4); p[wr] = -.1; } }
    set3(p, H, k * x, y, z);
  }
  // the ball in both hands, not dribbled (yet or any more): beside the hip away from the rival, always a little on the move
  if (hold) { const t = s.t || 0, a = sin(t * 2.1), c = sin(t * 3.3 + 1); set3(p, I.ball, -.13 + .07 * a, .86 + .035 * c, .36 + .02 * a); p[I.hold] = p[I.hold + 1] = 1; set3(p, I.lh, -.10, -.36, .30); set3(p, I.lp, -1, .1, 0); set3(p, I.le, .8, -.4, -.3); set3(p, I.rh, -.02, -.36, .28); set3(p, I.rp, .6, -.6, .3); set3(p, I.re, -.7, -.4, -.4); p[I.lb] = 0; p[I.rb] = -.3; }
  else if (ball) { const kb = sstep(.8, 5, v) * (wf + wl * .5), h = dribble(p, s.b, kb, s.T || .55, low * (1 - g) + .15 * (1 - kb)), S = shoulderR(p); set3(p, I.rh, h[0] - S[0], h[1] - S[1], h[2] - S[2]); set3(p, I.rp, .12, -1, .10); set3(p, I.re, -.62, -.1, -.75); p[I.hold + 1] = 0; }
  if (M) mirror(Q, P); return P;
}
// the right shoulder of a pose in the player's frame (the same sum as in rig.js, for poses whose hand lies on the ball)
const rot = (p, w, r, v) => { const cy = cos(w), sy = sin(w), x = v[0] * cy + v[2] * sy, y = v[1], z = v[2] * cy - v[0] * sy, a = hyp(p, r); if (a < 1e-6) return [x, y, z]; const ux = p / a, uz = -r / a, c = cos(a), n = sin(a), d = (ux * x + uz * z) * (1 - c); return [x * c - uz * y * n + ux * d, y * c + (uz * x - ux * z) * n, z * c + ux * y * n + uz * d]; };
export function shoulderR(p, left = false) { const s = left ? 1 : -1, h = rot(p[I.hipR], p[I.hipR + 1], p[I.hipR + 2], [0, .14, 0]), c = rot(p[I.ch], p[I.ch + 1], p[I.ch + 2], [s * .205, .37 + p[left ? I.ls : I.rs], -.01]); return [p[I.hip] + h[0] + c[0], .80 + p[I.hip + 1] + h[1] + c[1], p[I.hip + 2] + h[2] + c[2]]; }
