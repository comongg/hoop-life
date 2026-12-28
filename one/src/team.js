// 2対2 and 3対3: what the 1v1 does not need. Passes, the places of the men without the ball, help on guard, the wider camera. Mixed into Game (game.js); nothing in here runs with one man a side
import { FEEL } from './man.js?v=93e96c72f3'; import { FIELD as F } from './rig.js?v=93e96c72f3'; import { HOPS } from './players.js?v=93e96c72f3'; import { clamp, lerp, sstep, wrap, damp } from './m3.js?v=93e96c72f3';
const hyp = Math.hypot, un = (x, z) => { const l = hyp(x, z) || 1; return [x / l, z / l]; }, dist = (a, b) => hyp(a.x - b.x, a.z - b.z);
// where a man without the ball may wait. in: near the hoop, for those who cannot shoot
const SPOTS = [[0, 7.7], [4.5, 6.1], [-4.5, 6.1], [6.3, 3.4], [-6.3, 3.4], [7.0, .8], [-7.0, .8], [2.3, 4.6, 1], [-2.3, 4.6, 1], [2.4, 1.2, 1], [-2.4, 1.2, 1]].map(([x, z, near]) => ({ x, z, near: !!near }));
export const TEAM = {
  // ------------------------------------------------ the start of a point: the first man has the ball at the top, the others stand wide, every guard between his man and the hoop
  lineUp(off) {
    const s = this.rnd() < .5 ? 1 : -1; this.user = this.me; this.aimed = null; this.men.forEach((m, i) => { m.mk = i ^ 1; m.plan = null; m.sx = undefined; m.jumpAt = 0; });
    for (const m of this.men) { const k = m.id >> 1; if (!k) continue; const x = (k === 1 ? s : -s) * (4.7 + this.rnd() * .5), z = 5.3 - this.rnd() * .9, h = hyp(x, z), q = m.tm === off ? 1 : 1 - 1.7 / h; m.reset(x * q, z * q, 0); m.role = m.tm === off ? 'off' : 'def'; m.style = m.tm === off ? 'free' : 'guard'; }
  },
  // the end of the match: the others stand behind the two in front
  stands(a, d) { let i = 0, j = 0; for (const m of this.men) { if (m === a || m === d) continue; const s = m.tm === a.tm ? [[-1.25, 4.6, .25], [-2.15, 3.5, .4]][i++ % 2] : [[.35, 2.5, -.1], [2.75, 2.8, -.5]][j++ % 2]; m.reset(...s); } },
  // who has the ball from now on; the thumb goes with it: to the man with the ball, or to the one who guards him
  hold(m) { if (this.n < 2) { this.hd = m.id; return; } this.hd = m.id; this.user = m.tm === this.me ? m.id : m.mk; this.hist.length = 0; this.gd = null; this.brk = null; this.jumpAt = 0; this.readT = -9; this.rep = this.jabs = 0; this.goneT = 0; for (const o of this.men) o.jumpAt = 0; },
  // two guards change their men
  change(p, q) { const a = this.men[p.mk], b = this.men[q.mk]; p.mk = b.id; b.mk = p.id; q.mk = a.id; a.mk = q.id; this.gd = null; this.jumpAt = 0; p.sx = q.sx = undefined; },
  // 切り替え: the team mate who stands best between ball and hoop takes the ball over
  swap() {
    const me = this.men[this.user], live = this.phase === 'live', a = this.A, h = hyp(a.x, a.z) || 1, p = live ? { x: a.x * (1 - 1.1 / h), z: a.z * (1 - 1.1 / h) } : { x: this.ball.p[0], z: this.ball.p[2] }, L = this.men.filter(m => m.tm === this.me && m !== me && !m.down).sort((x, y) => dist(x, p) - dist(y, p)); if (!L.length) return; if (live && a.tm === this.me) return;
    if (live) this.change(this.D, L[0]); this.user = L[0].id; this.queue.length = 0; this.snd.play('whip', { v: .5 }); this.fx.pop([L[0].x, 1.1 * L[0].S, L[0].z], { kind: 'catch', v: .5 });
  },
  // the buttons only a team has. true: done here
  teamButton(k, on) {
    const m = this.men[this.user], live = this.phase === 'live' || this.phase === 'check', put = k => { this.queue = this.queue.filter(o => o.k !== k); this.queue.push({ k, x: 0, at: this.t }); if (this.queue.length > 3) this.queue.shift(); }; if (k === 'swap' || k === 'pass' && !m.has && m.tm !== this.off) { if (on) this.swap(); return true; } if (k === 'pass') { if (on && live && m.tm === this.off) put('pass'); return true; }
    if (m.has || !live || m.tm !== this.off) return false; if (on) put(k === 'block' ? 'shoot' : k === 'steal' ? 'fake' : k === 'stop' ? 'cross' : k); else if (k === 'shoot' || k === 'block') { const q = this.queue.find(q => q.k === 'shoot'); if (q) q.easy = true; } return true;   // the ball is on its way to him: what is pressed now he does as soon as he has it
  },
  // ------------------------------------------------ passes
  free(q) { let g = 9; for (const d of this.foes(q)) if (!d.beaten) g = Math.min(g, dist(d, q)); return g; },
  // how far the nearest rival is from the way of the ball
  lane(m, q) { const dx = q.x - m.x, dz = q.z - m.z, L = hyp(dx, dz) || 1; let g = 9; for (const d of this.foes(m)) { if (d.beaten) continue; const x = d.x - m.x, z = d.z - m.z, al = (x * dx + z * dz) / L; if (al > .5 && al < L - .1) g = Math.min(g, Math.abs(x * dz - z * dx) / L + (al < 1 ? .25 : 0)); } return g; },
  // whom he would pass to. w: where the stick points in the world; without it the one who can do most with the ball
  mate(m, w) { let b = null, s = -9; for (const q of this.men) { if (q.tm !== m.tm || q === m || q.down) continue; const u = un(q.x - m.x, q.z - m.z), v = w ? (u[0] * w[0] + u[1] * w[1]) * 2 + .06 * Math.min(3, this.free(q)) : this.worth(q) + .12 * Math.min(1.2, this.lane(m, q)); if (v > s) { s = v; b = q; } } return b; },
  // a lob for somebody who runs to the ring with nobody before him
  lob(m, q) { const { h, f } = this.frame(q), D = dist(m, q); if (!q.K.can.oop || q.K.dunk < HOPS || !q.open || h < 1.5 || h > 5 || q.z < h * .28 || q.fat > .7 || q.vx * f[0] + q.vz * f[1] < 2.6 || D < 1.6 || D > 9.5) return false; for (const d of this.foes(m)) if (this.inFront(q, d) && dist(d, q) < 1.1) return false; return true; },
  pass(m, q) {
    if (!m.has || !m.open || !q) return false; const yaw = Math.atan2(q.x - m.x, q.z - m.z), an = wrap(yaw - m.yaw), D = dist(m, q), clip = this.form(m, 'pass', { side: Math.abs(an), cross: an * m.side < 0, far: D > 6 && Math.abs(an) < 2.2, front: this.foes(m).some(d => dist(d, m) < 1.5 && Math.abs(wrap(Math.atan2(d.x - m.x, d.z - m.z) - yaw)) < .7) }), side = clip.turn2 === false;
    const a = this.begin(m, 'pass', { m: side ? clip.across ? an < 0 : an > 0 : m.side > 0, clip, to: side ? m.yaw : yaw }); a.q = q; m.spend(.1); m.boost = 0; return true;
  },
  // the ball leaves the hands
  passed(m) {
    const q = m.a?.q, b = this.ball; if (!m.has || !q || this.phase !== 'live' && this.phase !== 'check') return; const oop = this.lob(m, q), low = !!m.a.c.low && !oop, p0 = m.ballAt(), K = m.K.d.pas; m.has = false; m.whip = false; m.drib = 0; m.shot = null; const D = hyp(q.x - p0[0], q.z - p0[2]); let T = clamp(D / clamp(13 + .5 * K, 10, 18), .17, .85) * (low ? 1.12 : 1);
    this.hold(q); if (q.tm === this.off) this.queue.length = 0;
    if (oop) { const w = this.want; q.has = true; this.want = { ...w, kind: 'dunk' }; const ok = this.shootStart(q); this.want = w; q.has = false; if (ok) { q.shot.oop = true; T = Math.max(.2, q.shot.T - .08); } }
    b.mode = 'free'; b.in = false; b.net = 0; b.p = p0; b.last = [...p0]; const u = un(q.x - p0[0], q.z - p0[2]); b.w = [-u[1] * 9, 0, u[0] * 9]; this.pas = { by: m, to: q, t: 0, T, p0, low, over: m.a?.c.form === 'over', oop: oop && !!q.shot, met: false, seen: new Set() }; if (!this.pas.oop) this.hands(q); m.plan = null; this.snd.play('swipe', { v: .8, pan: clamp(m.x / 7, -1, 1) });
  },
  // he shows his hands while the ball flies. A runner runs on and turns only his front
  hands(q) { const P = this.pas; if (P.met || !q.open) return; P.met = true; const sp = q.speed, to = Math.atan2(P.p0[0] - q.x, P.p0[2] - q.z), h = sp > 2.6 ? Math.atan2(q.vx, q.vz) : to, off = wrap(to - h); q.start('take', { clip: this.form(q, 'take', { v: sp, y: P.low ? .7 : P.over ? 1.95 : 1.26 }), m: off > .1, to: h + (Math.abs(off) > 1.2 ? off - Math.sign(off) * 1.2 : 0), due: this.t + P.T - P.t }); q.a.aim = [q.x, 1.2, q.z]; },
  // the ball on its way: it always comes to where his hands are, however he runs. A rival whose hands are at it may have it
  flight(dt) {
    const P = this.pas, b = this.ball, q = P.to; P.t += dt; const u = clamp(P.t / P.T, 0, 1), w = un(P.p0[0] - q.x, P.p0[2] - q.z), goal = P.oop && q.kind === 'dunk' ? q.ballAt() : [q.x + w[0] * .60 * q.S, q.y + (P.low ? .88 : P.over ? 1.75 : 1.26) * q.S, q.z + w[1] * .60 * q.S], y = P.low ? u < .6 ? lerp(P.p0[1], .13, Math.pow(u / .6, 1.25)) : lerp(.13, goal[1], 1 - Math.pow(1 - (u - .6) / .4, 1.7)) : lerp(P.p0[1], goal[1], u) + 4 * (P.oop ? 1.1 : Math.min(.9, 1.5 * P.T * P.T)) * u * (1 - u), p = [lerp(P.p0[0], goal[0], u), y, lerp(P.p0[2], goal[2], u)];
    if (P.low && !P.hit && u >= .6) { P.hit = true; this.floor(P.by, .8); } b.v = [(p[0] - b.p[0]) / dt, (p[1] - b.p[1]) / dt, (p[2] - b.p[2]) / dt]; b.p = p;
    for (const d of this.foes(q)) { if (P.seen.has(d) || d.beaten || p[1] > 2.05 * d.S + (d.air ? .7 : 0)) continue; const g = hyp(p[0] - d.x, p[2] - d.z), r = .62 + d.K.arm * .5; if (g > r) continue; P.seen.add(d); const k = clamp((.30 + .05 * d.K.d.def + .035 * d.K.d.iq - .06 * P.by.K.d.pas + (this.mine(d) ? .12 : (this.L(d).steal - .19) * .6)) * lerp(1, .55, g / r) * (u < .12 ? .45 : u > .85 ? .6 : 1) * (P.low ? .7 : 1), .03, .8); if (this.rnd() < k) return this.cutOffPass(d, u); }
    if (P.oop) { if (q.kind !== 'dunk') { P.oop = false; P.T = Math.max(P.T, P.t + .15); } } else { if (!P.met) this.hands(q); if (q.kind === 'take') { const l = Math.max(0, P.T - P.t); q.a.due = this.t + l; q.a.aim = [goal[0] + q.vx * l, goal[1], goal[2] + q.vz * l]; } }
    if (u >= 1) { this.pas = null; if (q.down || q.air && !P.oop) { this.phase = 'loose'; this.pt = 0; this.shotMan = P.by; this.stolen = null; b.launch([b.v[0] * .3, 1.5, b.v[2] * .3]); return; } this.caught(q, P); }
  },
  cutOffPass(d) { const b = this.ball, P = this.pas, s = this.rnd(), n = un(d.x - b.p[0], d.z - b.p[2]); this.pas = null; this.shotMan = P.by; this.stolen = d; if (P.to.shot && P.to.kind === 'dunk') P.to.shot = null; this.phase = 'loose'; this.pt = 0; b.launch([n[0] * 1.6 + b.v[0] * .12 + (s - .5) * 1.5, 2.3, n[1] * 1.6 + b.v[2] * .12]); this.ui.say('パスカット', { side: d.tm }); this.fx.pop(b.p, { kind: 'hit', v: .7 }); this.snd.play('snatch', { v: 1 }); this.snd.play('steal', { v: .7 }); },
  // the ball is in his hands: it stays where it was for this picture and is drawn in from there
  caught(m, P) {
    const b = this.ball; b.mode = 'hand'; const q = m.into(b.p[0], b.p[2]), i = F.ball[0], s = m.P[F.sq[0]], l = [q[0], (b.p[1] - m.y) / s / m.S, q[1]]; for (const o of this.men) if (o !== m) { o.has = false; o.shot = null; } m.has = true; m.drib = 0; for (let k = 0; k < 3; k++) { m.D[i + k] = l[k] - m.G[i + k]; m.DV[i + k] = 0; m.P[i + k] = l[k]; } if (!P.oop) { m.shot = null; if (!m.busy) { m.side = 1; m.style = 'hold'; m.soft(); m.st0 = 'hold'; } }
    this.snd.play('catch', { v: .8, pan: clamp(m.x / 7, -1, 1) }); this.fx.pop(b.p, { kind: 'catch', v: .5 }); const g = this.free(m); this.ai = { t: .3 + this.rnd() * .4, st: 'size', dir: this.rnd() < .5 ? 1 : -1, n: 0, way: null, w: .3, hd: 0, hn: 1, ht: g > 1.8 ? .03 + this.rnd() * .10 : .12 + this.rnd() * .3, pt: g > 1.8 ? .6 : .35 }; m.goT = -9; m.last = ''; for (const e of this.queue) e.at = this.t;
  },
  // ------------------------------------------------ the computer with the ball: is somebody else better off?
  // points a man may hope for from where he is (or where he will be in a moment)
  worth(q, t = .3) { const x = q.x + q.vx * t, z = q.z + q.vz * t, h = hyp(x, z), d = q.K.d, run = q.role === 'off' && !q.has && q.speed > 3 && h < 3.4; let g = 9; for (const o of this.foes(q)) if (!o.beaten) g = Math.min(g, hyp(o.x + o.vx * t * .5 - x, o.z + o.vz * t * .5 - z) - o.K.arm - (hyp(o.x, o.z) < h ? 0 : -.5)); const v = h < 2.7 || run ? .95 + .045 * d.fin : h < 6.75 ? lerp(.66, .46, (h - 2.7) / 4) + .05 * d.sht : 2 * (.37 + .045 * d.sht) * (h > 8 ? .55 : 1); return v * lerp(.42, 1, sstep(.8, 2.3, g)); },
  passAI(m, dt, h) {
    const s = this.ai; s.pt = (s.pt ?? .5) - dt; if (s.pt > 0 || !m.open || m.busy && m.shot || this.clock < .5) return false; s.pt = .15 + this.rnd() * .06; const two = this.foes(m).filter(d => !d.beaten && dist(d, m) < 1.7).length > 1, front = this.inFront(m, this.rival(m)), own = this.worth(m) + (m.drib === 2 ? -.3 : front ? .02 : h < 6 ? .42 : .22) - (two ? .25 : 0) - (s.rest ? .1 : 0); let b = null, v = -9;
    for (const q of this.men) { if (q.tm !== m.tm || q === m || q.down || dist(q, m) < 1.4) continue; const l = this.lane(m, q), risk = 1 - sstep(.35, 1.1, l + .04 * m.K.d.pas), w = this.worth(q) - .7 * risk + (this.lob(m, q) ? .35 : 0); if (w > v) { v = w; b = q; } } if (!b) return false;
    const d = v - own, iq = .02 * m.K.d.iq; if (d > .17 - iq && this.rnd() < .7 || d > -.12 && front && this.free(b) > 1.7 && this.rnd() < .05 || m.drib === 2 && d > -.2 && this.rnd() < .6) return this.pass(m, b); return false;
  },
  // ------------------------------------------------ without the ball, the own side has it: a free place far from the others, now and then a run to the ring
  spaceAI(m, dt, me) {
    const c = m.ctl, A = this.A, i = this.inp, P = this.pas; if (P?.to === m) { const l = hyp(i.x, i.y); if (me && l > .25) { const w = this.way(i.x, i.y); c.x = w[0]; c.z = w[1]; } else { const u = un(P.p0[0] - m.x, P.p0[2] - m.z), k = m.speed > 2.5 ? .9 : .28; c.x = lerp(u[0] * .3, m.vx / (m.speed || 1), m.speed > 2.5 ? 1 : 0) * k; c.z = lerp(u[1] * .3, m.vz / (m.speed || 1), m.speed > 2.5 ? 1 : 0) * k; } return; }
    let p = m.plan; const h = hyp(m.x, m.z); if (p) p.t -= dt; if (!p || p.t <= 0 || !p.cut && hyp(A.x - p.x, A.z - p.z) < 2.4 && p.t < 1.6 || p.cut && h < 1.4) p = m.plan = this.place(m, p); const dx = p.x - m.x, dz = p.z - m.z, d = hyp(dx, dz), k = clamp(d / .55, 0, 1) * (p.cut ? 1 : d > 2.2 ? .86 : .5); if (d > .16) { c.x = dx / d * k; c.z = dz / d * k; }
  },
  place(m, old) {
    const A = this.A, d = this.other(m), hm = hyp(m.x, m.z), ha = hyp(A.x, A.z), mates = this.men.filter(o => o.tm === m.tm && o !== m && o !== A), busy = mates.some(o => o.plan?.cut), tight = dist(d, m) < 1.5 && hyp(d.x, d.z) > hm - .75 || d.beaten; if (A.has && !busy && !old?.cut && ha > 3 && hm > 2.4 && this.rnd() < (tight ? .75 : .16 + .02 * m.K.d.ath + .02 * m.K.d.fin + (old?.pass ? .5 : 0))) return { x: (m.x > 0 ? .45 : -.45), z: .95, t: 1.7, cut: true };
    const drive = ha < 5 && A.has && A.speed > 3; let b = null, v = -99; for (const s of SPOTS) { let w = -.13 * hyp(s.x - m.x, s.z - m.z) + .55 * Math.min(5, hyp(s.x - A.x, s.z - A.z)) + this.rnd() * 1.1 + (s.near ? .17 * (m.K.d.fin - m.K.d.sht) + .5 * m.K.u - 1.0 - (drive ? .8 : 0) : .10 * m.K.d.sht); for (const o of mates) w += .5 * Math.min(4.2, hyp(s.x - (o.plan?.x ?? o.x), s.z - (o.plan?.z ?? o.z))); if (w > v) { v = w; b = s; } } return { x: b.x, z: b.z, t: 1.5 + this.rnd() * 1.9, cut: false };
  },
  // ------------------------------------------------ without the ball on guard: between his man and the hoop, a step towards the ball; the nearest one helps when the man with the ball is past his guard
  between(m) { const o = this.other(m), a = this.A; return [lerp(o.x, a.x, .45), lerp(o.z, a.z, .45)]; },
  helper() {   // who helps now (once a picture)
    if (this.helpAt === this.t) return this.helpM; this.helpAt = this.t; const a = this.A, d = this.D, h = hyp(a.x, a.z), gone = a.has && h < 6.4 && h > .6 && (d.beaten || d.air || d.late > 0 || hyp(d.x, d.z) > h + .1 || dist(a, d) > 1.9); this.goneT = gone ? (this.goneT || 0) + 1 / 60 : Math.max(0, (this.goneT || 0) - 1 / 30); if (this.goneT <= 0) return this.helpM = null; const G = { x: a.x * (1 - 1 / h), z: a.z * (1 - 1 / h) }; let b = null, g = 5.5; for (const m of this.foes(a)) if (m !== d && !m.beaten && m.open) { const q = dist(m, G) - (m === this.helpM ? .6 : 0); if (q < g) { g = q; b = m; } } return this.helpM = b;
  },
  helpAI(m, dt) {
    const a = this.A, o = this.other(m), L = this.L(m), c = m.ctl, hl = L.delay * .8 * m.K.eye; m.sx = m.sx === undefined ? o.x : damp(m.sx, o.x + o.vx * hl * .6, hl, dt); m.sz = m.sz === undefined || m.sx === o.x ? o.z : damp(m.sz, o.z + o.vz * hl * .6, hl, dt); const h = hyp(m.sx, m.sz) || 1, D = dist(o, a), sag = h < 3 ? .7 : clamp(1.05 + (D - 2.5) * .16 - .04 * o.K.d.sht, .8, 1.9), u = un(a.x - m.sx, a.z - m.sz); let x = m.sx - m.sx / h * Math.min(sag, h * .7) + u[0] * Math.min(.7, D * .1), z = m.sz - m.sz / h * Math.min(sag, h * .7) + u[1] * Math.min(.7, D * .1), run = false;
    const help = this.helper() === m && this.goneT > L.delay * 1.3; if (help) { const ha = hyp(a.x, a.z) || 1, ax = a.x + a.vx * .16, az = a.z + a.vz * .16; x = ax - ax / ha * .85; z = az - az / ha * .85; run = true; if (this.goneT > .55 && dist(m, a) < 1.5 && (m.tm !== this.me || this.auto) && !a.shot) { this.change(this.D, m); this.goneT = 0; } }
    const dx = x - m.x, dz = z - m.z, d = hyp(dx, dz); c.chase = d > (c.chase ? .8 : 1.7); const top = (c.chase || run ? FEEL.chase * .97 : FEEL.guard) * L.speed * lerp(1, m.K.grd, .6) * m.K.sp * (1 - .24 * m.fat); let gx = 0, gz = 0; if (d > .14 || o.speed > 1.5) { gx = o.vx * (help ? 0 : .6) + dx * 5; gz = o.vz * (help ? 0 : .6) + dz * 5; const n = hyp(gx, gz); if (n > top) { gx *= top / n; gz *= top / n; } } c.v = [gx, gz];
    const S = a.shot, g = dist(m, a); if (!S || !a.busy) { m.seen = false; m.jumpAt = 0; } else if (!m.seen && a.a.t > L.delay * .9) { m.seen = true; if (g < (S.kind === 'jump' ? 1.9 : 2.5) + m.K.arm && this.rnd() < L.contest * m.K.wit * .8) m.jumpAt = this.t + Math.max(0, S.T - a.a.t - .29 + ((m.sure = this.rnd() < L.block * m.K.wit) ? (this.rnd() - .4) * .08 : .10 + this.rnd() * .14)); } m.handsUp = !!S && g < 2.8; if (m.jumpAt && this.t >= m.jumpAt) { m.jumpAt = 0; if (m.open) this.jump(m); }
  },
  // a ball that is anybody's: the nearest of each side goes for it, the second stands ready, the third keeps away
  crowd(m, p, d) { const c = m.ctl, k = this.men.filter(o => o.tm === m.tm && o !== m && hyp(p[0] - o.x, p[2] - o.z) < d).length; if (!k) return; const r = k === 1 ? 1.15 : 2.7, q = clamp((d - r) / .6, 0, 1); c.x *= q; c.z *= q; },
  // ------------------------------------------------ from further behind and higher up, so that the others are in the picture; steadier than against one
  wideCam(real) {
    const c = this.cam, go = (n, w, hl) => c.cut || c[n] === undefined ? c[n] = w : c[n] = damp(c[n], w, hl, real), a = this.phase === 'air' || this.phase === 'point' ? this.shotMan || this.A : this.A, h = hyp(a.x, a.z) || 1, k = sstep(1.5, 5, h), w = un(lerp(0, -a.x / h, .5 * k), lerp(-1, -a.z / h, .5 * k) - .001), hl = c.cut ? 1e-6 : .42; c.dir[0] = damp(c.dir[0], w[0], hl, real); c.dir[1] = damp(c.dir[1], w[1], hl, real); const u = un(c.dir[0], c.dir[1]);
    c.push = damp(c.push, 0, .45, real); c.kick = damp(c.kick, 0, .25, real); c.ex = c.ex1 = c.ex2 = 0; const fx = go('fx', a.x * .84 + .75, .16), fz = go('fz', a.z, .16), B = go('B', 6.3 + (this.n > 2 ? .4 : 0) + 1.5 * (1 - sstep(2, 6, h)), .4), y = go('y', 3.3, .4), px = fx - u[0] * B, pz = Math.min(12.9, fz - u[1] * B), D = hyp(px, pz) + .01, b = this.ball, lift = go('lift', this.phase === 'air' && b.mode === 'free' ? clamp(b.p[1] - 3, 0, 2.4) : 0, .12), low = Math.atan2(y - .1, Math.max(1.5, hyp(px - fx, pz - fz))), up = Math.atan2(3.95 + lift - y, Math.max(2, D)), pt = go('pit', (up - low) / 2 - .035, .22), fv = go('fv', (up + low) * 57.3 + 9, .26), v = un(lerp(u[0], -px / D, .55), lerp(u[1], -pz / D, .55)); c.p = [px, y, pz]; c.l = [px + v[0] * 8, y + Math.tan(pt) * 8, pz + v[1] * 8]; c.fov = clamp(fv, 42, 56) + c.kick * 2 - c.push * 5; c.shake = damp(c.shake, 0, .085, real); c.cut = false;
  },
};

