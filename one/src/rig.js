// the body of a player, four heads tall: where its joints are, how a pose is written down, and how a pose becomes the places of the 15 parts.
// Metres. The frame of the player: origin on the floor under him, +z to the front, +y up, +x to HIS LEFT. Angles in radians.
// Rest: he stands straight in a T: legs down, arms out to the sides, palms to the floor, fingers outwards, thumbs to the front, shoes to the front.
import { clamp, sstep, qmul, qrot, qexp, qyaw, qaxes, nlerp } from './m3.js?v=67206166d0';
const hyp = Math.hypot;
// joint of every part in the rest pose (left side; the right side has -x)
export const J = { hips: [0, .80, 0], chest: [0, .94, 0], head: [0, 1.43, 0], arm: [.205, 1.31, -.01], fore: [.470, 1.31, -.01], hand: [.720, 1.31, -.01], thigh: [.10, .77, 0], calf: [.10, .425, 0], foot: [.10, .09, 0] };
export const BONES = ['hips', 'chest', 'head', 'armL', 'foreL', 'handL', 'armR', 'foreR', 'handR', 'thighL', 'calfL', 'footL', 'thighR', 'calfR', 'footR'];
export const restOf = (n, Q = J) => { const s = n.endsWith('R') ? -1 : 1, p = Q[n] || Q[n.slice(0, -1)]; return [p[0] * s, p[1], p[2]]; };
export const LEN = { arm: .265, fore: .25, palm: .07, thigh: .345, calf: .335, ankle: .09, toe: .12, heel: .06 }, TALL = 1.95, BALL = .12, GRIP = .150;   // GRIP: from the middle of the ball to the middle of the palm that holds it
// a man with a body of his own (body.js): his joints at rest and the lengths of his limbs, or null for one built like J and LEN. Longer legs make the trunk shorter, from the floor to the shoulders he stays as tall as he was.
// up(y): where a height of the figure as modelled lies on him; the skin (figureC.js) is bent with the same function. The parts of a man (newParts) carry his measures: T.rest = measure(body)
export const upOf = leg => { const d = (leg - 1) * (LEN.thigh + LEN.calf), a = J.foot[1], b = J.thigh[1], c = 1.25; return y => y <= a || y >= c ? y : y < b ? a + (y - a) * leg : c - (c - y) * (c - b - d) / (c - b); };
export function measure(b) {
  if (!b || b.sh === 1 && b.arm === 1 && b.leg === 1 && b.hand === 1) return null; const up = upOf(b.leg), x = J.arm[0] * b.sh, Q = {}; for (const k in J) Q[k] = [J[k][0], up(J[k][1]), J[k][2]];
  Q.arm[0] = x; Q.fore[0] = x + LEN.arm * b.arm; Q.hand[0] = x + (LEN.arm + LEN.fore) * b.arm; return { J: Q, LEN: { ...LEN, arm: LEN.arm * b.arm, fore: LEN.fore * b.arm, palm: LEN.palm * b.hand, thigh: LEN.thigh * b.leg, calf: LEN.calf * b.leg }, arm: b.arm, grip: (b.hand - 1) * .03, hip: Q.hips[1] / J.hips[1] };
}

// ---- a pose is a row of numbers
//   hip [x,y,z] offset of the hips from their rest place (y -.15 = knees bent)     hipR [pitch, yaw, roll]     ch, hd [pitch, yaw, roll] of trunk and head, seen from the player's frame, not from the part below
//   pitch + = leans to the front, yaw + = turns to his left, roll + = leans to his left
//   lf, rf [x, y, z, yaw, pitch] the shoe: place of the sole under the ankle; pitch + = on the toes (heel up), - = on the heel      lk, rk: knee outwards
//   lh, rh [x, y, z] middle of the palm, from the shoulder, along the axes of the player's frame (.58 = arm straight)     le, re [x, y, z] where the elbow points     lp, rp [x, y, z] where the palm faces      lb, rb: the wrist, + = hand bent to the palm side, - = cocked back
//   ls, rs: shoulder pulled up (m)      ball [x, y, z]      hold [l, r]: 1 = this hand lies on the ball, on the side its palm looks away from       sq: 1 = normal, .9 = squashed, 1.1 = stretched
const F = {}; let n_ = 0; for (const [k, n] of Object.entries({ hip: 3, hipR: 3, ch: 3, hd: 3, lf: 5, lk: 1, rf: 5, rk: 1, lh: 3, le: 3, lp: 3, lb: 1, ls: 1, rh: 3, re: 3, rp: 3, rb: 1, rs: 1, ball: 3, hold: 2, sq: 1 })) { F[k] = [n_, n]; n_ += n; }
export const FIELD = F, N = n_;
export const STAND = { hip: [0, -.02, 0], hipR: [0, 0, 0], ch: [.03, 0, 0], hd: [0, 0, 0], lf: [.125, 0, 0, .18, 0], lk: 0, rf: [-.125, 0, 0, -.18, 0], rk: 0, lh: [.12, -.54, .04], le: [.55, -.1, -.8], lp: [-1, 0, 0], lb: .1, ls: 0, rh: [-.12, -.54, .04], re: [-.55, -.1, -.8], rp: [1, 0, 0], rb: .1, rs: 0, ball: [-.36, .5, .24], hold: [0, 0], sq: 1 };
export function put(P, o) { for (const k in o) { const f = F[k]; if (!f) throw Error('pose: ' + k); const v = o[k]; if (f[1] === 1 && typeof v === 'number') P[f[0]] = v; else for (let i = 0; i < v.length; i++) P[f[0] + i] = v[i]; } return P; }
export const pose = (o = {}, base = null) => { const P = new Float32Array(N); if (base) P.set(base); else put(P, STAND); return put(P, o); };
// left and right exchanged
const SW = [['lf', 'rf'], ['lk', 'rk'], ['lh', 'rh'], ['le', 're'], ['lp', 'rp'], ['lb', 'rb'], ['ls', 'rs']], NEG = new Uint8Array(N), TO = new Uint8Array(N); { for (let i = 0; i < N; i++) TO[i] = i; for (const [a, b] of SW) for (let i = 0; i < F[a][1]; i++) { TO[F[a][0] + i] = F[b][0] + i; TO[F[b][0] + i] = F[a][0] + i; } TO[F.hold[0]] = F.hold[0] + 1; TO[F.hold[0] + 1] = F.hold[0]; for (const k of ['hip', 'lh', 'rh', 'le', 're', 'lp', 'rp', 'ball']) NEG[F[k][0]] = 1; for (const k of ['hipR', 'ch', 'hd']) NEG[F[k][0] + 1] = NEG[F[k][0] + 2] = 1; for (const k of ['lf', 'rf']) NEG[F[k][0]] = NEG[F[k][0] + 3] = 1; }
export function mirror(P, out = new Float32Array(N)) { for (let i = 0; i < N; i++) out[i] = NEG[i] ? -P[TO[i]] : P[TO[i]]; return out; }

// ---- pose -> parts. T gets 8 numbers for each part: place, turn (quaternion), length (1 = as built; along the part)
export const PART = 8, newParts = () => new Float32Array(BONES.length * PART);
const o3 = () => [0, 0, 0], cr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], un = a => { const l = hyp(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const perp = (p, u, alt) => { let d = p[0] * u[0] + p[1] * u[1] + p[2] * u[2], v = [p[0] - u[0] * d, p[1] - u[1] * d, p[2] - u[2] * d]; if (hyp(...v) < 1e-3) { d = alt[0] * u[0] + alt[1] * u[1] + alt[2] * u[2]; v = [alt[0] - u[0] * d, alt[1] - u[1] * d, alt[2] - u[2] * d]; } return un(v); };
// two parts from A to a target t. Close to full length it gives way softly instead of snapping straight; further away the parts get longer, at most `max` times
function reach(A, t, l1, l2, pole, max) {
  const v = [t[0] - A[0], t[1] - A[1], t[2] - A[2]], D = Math.max(hyp(...v), 1e-4), L = l1 + l2, s = L * .955, u = [v[0] / D, v[1] / D, v[2] / D]; let d = D; if (D > s) d = s + (L * .998 - s) * (1 - Math.exp(-(D - s) / (L * .998 - s))); const k = clamp(D / d, 1, max), e = d * k; l1 *= k; l2 *= k; const dd = Math.max(e, Math.abs(l1 - l2) + .04), a = (l1 * l1 - l2 * l2 + dd * dd) / (2 * dd), h = Math.sqrt(Math.max(0, l1 * l1 - a * a)), p = perp(pole, u, [0, 0, 1]);
  return { m: [A[0] + u[0] * a + p[0] * h, A[1] + u[1] * a + p[1] * h, A[2] + u[2] * a + p[2] * h], e: [A[0] + u[0] * dd, A[1] + u[1] * dd, A[2] + u[2] * dd], k, u };
}
const lean = (p, w, r) => qmul(qexp([p, 0, -r]), qyaw(w)), set = (T, i, p, q, s = 1) => { const o = i * PART; T[o] = p[0]; T[o + 1] = p[1]; T[o + 2] = p[2]; T[o + 3] = q[0]; T[o + 4] = q[1]; T[o + 5] = q[2]; T[o + 6] = q[3]; T[o + 7] = s; }, at = (p, q, v) => { const r = qrot(q, v); return [p[0] + r[0], p[1] + r[1], p[2] + r[2]]; };
const J0 = J, LEN0 = LEN;
export function solve(P, T, grip = GRIP) {
  const M = T.rest, J = M ? M.J : J0, LEN = M ? M.LEN : LEN0, g = k => { const f = F[k]; return P.subarray(f[0], f[0] + f[1]); }, hip = g('hip'), hr = g('hipR'), ch = g('ch'), hd = g('hd'), hq = lean(hr[0], hr[1], hr[2]), hp = [hip[0], M ? (J0.hips[1] + hip[1]) * M.hip : J.hips[1] + hip[1], hip[2]], cp = at(hp, hq, [0, J.chest[1] - J.hips[1], 0]), cq = lean(ch[0], ch[1], ch[2]), c0 = M && at([hip[0], J0.hips[1] + hip[1], hip[2]], hq, [0, J0.chest[1] - J0.hips[1], 0]);   // c0: where the trunk of the plain man would be. The poses are written for him: a hand at a goal goes to the same place
  set(T, 0, hp, hq); set(T, 1, cp, cq); set(T, 2, at(cp, cq, [0, J.head[1] - J.chest[1], 0]), lean(hd[0], hd[1], hd[2]));
  for (const s of [1, -1]) {
    const L = s > 0, gr = M ? grip + M.grip : grip, i = L ? 3 : 6, c = L ? 'l' : 'r', f = g(c + 'f'), h = g(c + 'h'), el = g(c + 'e'), pa = g(c + 'p'), bend = P[F[c + 'b'][0]], up = P[F[c + 's'][0]], hold = P[F.hold[0] + (L ? 0 : 1)];
    // arm: the middle of the palm goes to its place; the wrist may be bent
    const S = at(cp, cq, [s * J.arm[0], J.arm[1] - J.chest[1] + up, J.arm[2]]), tg = [S[0] + h[0], S[1] + h[1], S[2] + h[2]], pn = un([pa[0], pa[1], pa[2]]);
    if (M) { const b = g('ball'), Z = at(c0, cq, [s * J0.arm[0], J0.arm[1] - J0.chest[1] + up, J0.arm[2]]), x = Z[0] + h[0], y = Z[1] + h[1], z = Z[2] + h[2], w = sstep(.19, .32, hyp(x - b[0], y - b[1], z - b[2])), a = M.arm * w, n = M.grip * (1 - w); tg[0] = x + (S[0] - Z[0]) * w + h[0] * (a - w) - pn[0] * n; tg[1] = y + (S[1] - Z[1]) * w + h[1] * (a - w) - pn[1] * n; tg[2] = z + (S[2] - Z[2]) * w + h[2] * (a - w) - pn[2] * n; }   // a free hand hangs from his own shoulder at the length of his own arm; one that is at the ball stays there and the elbow bends more
    if (hold > 0) { const b = g('ball'); for (let k = 0; k < 3; k++) tg[k] += (b[k] - pn[k] * gr - tg[k]) * hold; }
    let to = tg, r, N_, W; for (let k = 0; k < 3; k++) { r = reach(S, to, LEN.arm, LEN.fore + LEN.palm, el, 1.38); const fd = un([r.e[0] - r.m[0], r.e[1] - r.m[1], r.e[2] - r.m[2]]); N_ = perp(pn, fd, [0, -1, .3]); const c_ = Math.cos(bend), s_ = Math.sin(bend), fg = [fd[0] * c_ + N_[0] * s_, fd[1] * c_ + N_[1] * s_, fd[2] * c_ + N_[2] * s_]; r.fd = fd; r.fg = fg; W = [r.m[0] + fd[0] * LEN.fore * r.k, r.m[1] + fd[1] * LEN.fore * r.k, r.m[2] + fd[2] * LEN.fore * r.k]; const pm = [W[0] + fg[0] * LEN.palm, W[1] + fg[1] * LEN.palm, W[2] + fg[2] * LEN.palm]; if (k === 2 || Math.abs(bend) < .02) break; to = [to[0] + tg[0] - pm[0], to[1] + tg[1] - pm[1], to[2] + tg[2] - pm[2]]; }
    const ad = un([r.m[0] - S[0], r.m[1] - S[1], r.m[2] - S[2]]), ep = perp(el, ad, [0, 0, -1]), X = [ad[0] * s, ad[1] * s, ad[2] * s], Z = [-ep[0], -ep[1], -ep[2]]; set(T, i, S, qaxes(X, cr(Z, X), Z), r.k);
    const c_ = Math.cos(bend), s_ = Math.sin(bend), nn = [N_[0] * c_ - r.fd[0] * s_, N_[1] * c_ - r.fd[1] * s_, N_[2] * c_ - r.fd[2] * s_], basis = (f, n) => { const X = [f[0] * s, f[1] * s, f[2] * s], Y = [-n[0], -n[1], -n[2]]; return qaxes(X, Y, cr(X, Y)); }, fz = perp(el, r.fd, [0, 0, -1]), FX = [r.fd[0] * s, r.fd[1] * s, r.fd[2] * s], FZ = [-fz[0], -fz[1], -fz[2]]; set(T, i + 1, r.m, nlerp(qaxes(FX, cr(FZ, FX), FZ), basis(r.fd, N_), .5), r.k); set(T, i + 2, W, basis(r.fg, nn));
    // leg: heel up turns the shoe round its toes, toes up round the heel
    const fq = qyaw(f[3]), pt = f[4], pv = pt > 0 ? LEN.toe : -LEN.heel, cp_ = Math.cos(pt), sp_ = Math.sin(pt), ank = at([f[0], f[1], f[2]], fq, [0, LEN.ankle * cp_ + pv * sp_, pv - pv * cp_ + LEN.ankle * sp_]), H = at(hp, hq, [s * J.thigh[0], J.thigh[1] - J.hips[1], 0]), ko = P[F[c + 'k'][0]], y = f[3] * .7 + hr[1] * .3 + s * ko, l = reach(H, ank, LEN.thigh, LEN.calf, [Math.sin(y), .15, Math.cos(y)], 1.14);
    const td = un([l.m[0] - H[0], l.m[1] - H[1], l.m[2] - H[2]]), cd = un([l.e[0] - l.m[0], l.e[1] - l.m[1], l.e[2] - l.m[2]]), kp = [Math.sin(y), .15, Math.cos(y)], j = L ? 9 : 12, leg = d => { const Y = [-d[0], -d[1], -d[2]], Z = perp(kp, d, [0, 1, 0]); return qaxes(cr(Y, Z), Y, Z); }; set(T, j, H, leg(td), l.k); set(T, j + 1, l.m, leg(cd), l.k); set(T, j + 2, l.e, qmul(fq, qexp([pt, 0, 0])));
  } return T;
}
// place of a joint, of the middle of a palm, in the player's frame
export const jointOf = (T, n) => { const o = BONES.indexOf(n) * PART; return [T[o], T[o + 1], T[o + 2]]; };
export const headOf = (T, up = .26) => { const o = BONES.indexOf('head') * PART, r = qrot([T[o + 3], T[o + 4], T[o + 5], T[o + 6]], [0, up, 0]); return [T[o] + r[0], T[o + 1] + r[1], T[o + 2] + r[2]]; };
export const palmOf = (T, left) => { const o = (left ? 5 : 8) * PART, r = qrot([T[o + 3], T[o + 4], T[o + 5], T[o + 6]], [(T.rest ? T.rest.LEN : LEN).palm * (left ? 1 : -1), 0, 0]); return [T[o] + r[0], T[o + 1] + r[1], T[o + 2] + r[2]]; };
// writes the parts to the bones of a figure (all bones are direct children of its root)
export function dress(T, bones) { for (let i = 0; i < BONES.length; i++) { const b = bones[BONES[i]], o = i * PART; b.position.set(T[o], T[o + 1], T[o + 2]); b.quaternion.set(T[o + 3], T[o + 4], T[o + 5], T[o + 6]); const s = T[o + 7]; if (i > 2) { if (i < 9) { if (i % 3 !== 2) b.scale.x = s; } else if (i % 3 !== 2) b.scale.y = s; } } }
void o3;
