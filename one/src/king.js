// 1v1 KING, the last boss (owner: the strongest numbers, the strongest attack and defence, moves of his own, threes, dunks and the middle, never to be foreseen). Mixed into Game (game.js); nothing in here runs for anybody else (style.king)
// He plays from a deck of short plans and never takes one of the last two again; what went in comes a little more often, what failed less. Two moves nobody else has: 股抜き (the ball through the legs of the guard, he runs round him and takes it up again) and ひとりアリウープ (off the glass to himself)
import { FIELD as F } from './rig.js?v=93e96c72f3'; import { BOARD, R as BR } from './ball.js?v=93e96c72f3'; import { HOPS } from './players.js?v=93e96c72f3'; import { late } from './game.js?v=93e96c72f3'; import { clamp, lerp, sstep } from './m3.js?v=93e96c72f3';
const hyp = Math.hypot, un = (x, z) => { const l = hyp(x, z) || 1; return [x / l, z / l]; };
// how well the computer plays him (see LEVELS in game.js)
export const LV = { name: 'KING', delay: .115, speed: 1.02, bite: .30, hold: 1.8, jumper: .84, lay: .92, green: .42, press: 1.28, think: .42, steal: .32, contest: .97, block: .46, drive: 1, see: .2, dunk: 1, body: 1, push: 4.5, adapt: .95, atk: 1, slip: .15, close: .47, reb: .5 };
// his numbers end at 999 like everybody's. What would go beyond that (style.over 1 … 1.44) he shows as better play
export const harder = (L, over) => { const o = clamp(((over || 1) - 1) / .44, 0, 1); return o ? { ...L, delay: L.delay * (1 - .22 * o), bite: L.bite * (1 - .6 * o), hold: L.hold + .5 * o, block: L.block + .12 * o, contest: Math.min(1, L.contest + .03 * o), jumper: L.jumper + .06 * o, close: L.close + .12 * o, think: L.think * (1 - .25 * o) } : L; };
// name, how often, from how far out it may start (metres to the hoop), the steps
const DECK = [
  ['three', 1.2, 6.9, r => [['size', .1 + r() * .7], ['shoot']]],
  ['cross3', 1.0, 6.9, r => [['size', r() * .5], ['cross'], ['shoot']]],
  ['step3', 1.3, 6.2, r => [['go'], ['run', .22 + r() * .15], ['back'], ['shoot']]],
  ['deep', .5, 7.0, r => [['size', .3], ['back'], ['shoot']]],
  ['mid', 1.2, 5.6, r => [['go'], ['into', 4.4 + r() * .9], [r() < .5 ? 'cross' : 'back'], ['shoot']]],
  ['drive', 1.3, 3, r => [[r() < .5 ? 'jab' : 'cross'], ['go'], ['finish']]],
  ['nut', 1.2, 4.8, r => [['near', 1.0], ['nut'], ['finish']]],
  ['glass', 1.0, 5, r => [[r() < .5 ? 'cross' : 'size', .25], ['go'], ['glass']]],
  ['chain', 1.0, 3.4, r => [['cross'], ['cross'], ['cross'], [r() < .5 ? 'go' : 'back'], [r() < .5 ? 'shoot' : 'finish']]],
  ['sleep', .8, 4, r => [['stand', .8 + r() * .9], ['go'], [r() < .6 ? 'finish' : 'back'], ['shoot']]],
  ['fake', .9, 3, () => [['fake'], ['go'], ['finish']]],
  ['same', .8, 3, r => [['same'], ['go'], r() < .5 ? ['finish'] : ['into', 4.6], ['shoot']]],
  ['in', 1.2, 0, () => [['finish']]],
  ['fade', 1.1, 2.4, () => [['back'], ['shoot']]]];
export const KING = {
  // a new point: what the man against him did in the last one. fk: attacks in a row with a fake, jmp: how sure he is that a hand jumps at every shot of his. At 7 points, or three behind, he gets serious, once in a match: more of his own moves, no more waiting; his shots do not get better by it
  kingPoint(off) {
    const K = this.kg ||= { last: [], like: {}, n: 0 }; if (K.off === 1) K.jmp = clamp((K.jmp || 0) + (K.jumped ? 1 : -.5), 0, 3); if (K.off === 0) K.fk = K.faked ? (K.fk || 0) + 1 : Math.max(0, (K.fk || 0) - 1); K.off = off; K.jumped = K.faked = K.told = K.trick = false;
    if (!K.fire && this.score && (this.score[0] >= 7 || this.score[0] - this.score[1] >= 3)) { K.fire = true; this.ui.king?.('fire'); }
  },
  kingSaw() { const K = this.kg; K.faked = true; if ((K.fk || 0) >= 2 && !K.told) { K.told = true; this.ui.say('読まれた', { side: 1 }); } },
  wise() { return Math.pow(.42, Math.min(3, this.kg?.fk || 0)); },
  // his attack for this picture. true: done here
  kingAI(m, dt, front, beat, g, h, f, l) {
    const s = this.ai, c = m.ctl, r = this.rnd, K = this.kg ||= { last: [], like: {}, n: 0 }; const run = (x, z, k = 1) => { const u = un(x, z); c.x = u[0] * k; c.z = u[1] * k; c.run = k > .9; }, next = () => { s.i++; s.kt = 0; s.side = 0; };
    if (!s.plan || m.drib === 0 && s.i > 1) this.kingPlan(m, h, g); s.kt += dt;
    const hoop = (q = 0) => { const k = front ? .72 : q; if (!s.side) { const d = this.D, lat = (d.x - m.x) * l[0] + (d.z - m.z) * l[1]; s.side = Math.abs(lat) > .12 ? -Math.sign(lat) : r() < .5 ? 1 : -1; } run(f[0] + l[0] * s.side * k, f[1] + l[1] * s.side * k); };
    const jump = () => { const w = this.want; this.want = { ...w, kind: 'jump' }; const ok = this.shootStart(m); this.want = w; return ok; };
    if (m.drib === 2) { if (m.open) { if (h < 2.6) this.shootStart(m); else jump(); } return true; }
    if (this.clock < 1.4 && m.open) { if (h < 5) this.shootStart(m); else jump(); return true; }
    // whatever he had in mind: a guard who is gone is punished at once
    if (m.drib === 1 && m.open && (beat || this.D.air || !front && g > 1.5) && !/finish|shoot|glass|nut/.test(s.plan[s.i]?.[0] || '') && s.kt > .1) { if (h > 6.8 && h < 8.2 && r() < 5 * dt) { jump(); return true; } if (h <= 6.8) { s.plan = [[r() < .3 ? 'glass' : 'finish']]; s.i = 0; s.kt = 0; } }
    if (m.drib === 1 && m.open && front && g > 2.5 && h < 7.9 && h > 3 && m.speed < 5 && r() < 6 * dt) { jump(); return true; }
    const p = s.plan[s.i]; if (!p) { s.plan = null; return true; } const hold = m.drib === 0;
    switch (p[0]) {
      case 'size': if (hold && m.open) this.dribble(m); if (!s.way || r() < 1.6 * dt) { const a = r() < .5 ? -1 : 1, b = h > 7.2 ? .8 : r() * .4; s.way = un(l[0] * a + f[0] * b, l[1] * a + f[1] * b); } run(s.way[0], s.way[1], .45); if (s.kt > p[1] * (K.fire ? .6 : 1)) next(); return true;
      case 'stand': if (s.kt > p[1] * (K.fire ? .6 : 1)) next(); return true;   // he only looks, with the ball where it is
      case 'near': if (hold && m.open) this.dribble(m); if (g > 1.7) run(f[0], f[1], g > 2.4 ? .8 : .5); if (g <= 1.75 && front || s.kt > p[1]) next(); return true;
      case 'jab': if (!hold) { p[0] = 'cross'; return true; } if (m.open) { this.jab(m, r() < .5 ? -1 : 1); next(); } return true;
      case 'fake': if (!hold) { next(); return true; } if (m.open) { this.fake(m); next(); } return true;
      case 'cross': if (m.open) { if (!this.cross(m, -m.side)) s.plan = null; else next(); } return true;
      case 'same': if (m.open) { if (!this.cross(m, m.side)) s.plan = null; else next(); } return true;   // he shows it to the one side and stays on the other
      case 'back': if (m.open) { if (!this.back(m)) s.plan = null; else next(); } return true;
      case 'go': if (m.open) { this.go(m) || this.dribble(m); s.dash = this.t; next(); } return true;
      case 'run': hoop(.1); if (s.kt > p[1]) next(); return true;
      case 'into': hoop(.1); if (h < p[1] || s.kt > 1.3) next(); return true;
      case 'nut': if (m.open && (!front || g > 2.1 || h < 3.6 || !this.nut(m))) next(); return true;
      case 'shoot': if (m.open) { if (K.jmp >= 1 && !K.trick && g < 2.1 && front && h < 7.8 && this.clock > 2 && r() < .27 * K.jmp) { K.trick = true; this.fake(m); if (m.drib !== 2) { s.plan = [['go'], ['finish']]; s.i = 0; s.kt = 0; } return true; } jump(); } return true;   // who jumps at every shot is shown one that is none
      case 'glass': if (this.glass(m, front, g, h)) return true; if (s.kt > 1.1 || h < 2.6) p[0] = 'finish'; hoop(.05); return true;
      case 'finish': {
        hoop(.06); if (!m.open) return true; const tight = front && g < 1.45;
        if (h < 2.4 || h < 5 && !tight && m.speed > 3.1) { if (this.shootStart(m)) return true; }
        if (tight && s.kt > .28) { const w = r(); s.kt = 0; s.side = 0; if (h > 3.4 && w < .42) this.cross(m, r() < .8 ? -m.side : m.side); else if (h > 2.8 && w < .68) { if (this.back(m)) { s.plan = [['shoot']]; s.i = 0; } } else if (h < 3.4) this.shootStart(m); else if (w > .84) s.plan = [['nut'], ['finish']], s.i = 0; }
        if (s.kt > 1.5) s.plan = null; return true;
      }
    }
    s.plan = null; return true;
  },
  // which plan. Close to the hoop only those that begin there
  kingPlan(m, h, g) {
    const s = this.ai, K = this.kg, D = DECK.filter(d => h > d[2] && !K.last.includes(d[0]) && (d[0] !== 'fake' || m.drib === 0) && (d[0] !== 'in' || h < 5.5)), w = d => d[1] * (K.like[d[0]] || 1) * (g > 2.1 && /three|cross3|deep/.test(d[0]) ? 1.7 : 1) * (g < 1.5 && /drive|nut|glass|same/.test(d[0]) ? 1.4 : 1) * (/three|cross3|step3|deep|mid|fade/.test(d[0]) ? 1 - .2 * (K.jmp || 0) : /drive|glass|chain|nut/.test(d[0]) ? 1 + .15 * (K.jmp || 0) : 1) * (K.fire && /nut|glass|chain|step3/.test(d[0]) ? 1.6 : 1); let n = 0; for (const d of D) n += w(d); let q = this.rnd() * n, d = D[0]; for (const e of D) if ((q -= w(e)) <= 0) { d = e; break; }
    d ||= DECK[12]; s.name = d[0]; s.plan = d[3](this.rnd); s.i = 0; s.kt = 0; s.side = 0; s.way = null; K.last.push(d[0]); if (K.last.length > 2) K.last.shift(); K.now = d[0];
  },
  // it went in, or it did not: he remembers which way it was
  kingLearn(good) { const K = this.kg; if (!K?.now) return; K.like[K.now] = clamp((K.like[K.now] || 1) * (good ? 1.18 : .86), .55, 1.7); K.now = ''; },
  // ------------------------------------------------ the two moves of his own. pas.own: a pass to himself
  nut(m) {
    const d = this.D, u = un(d.x - m.x, d.z - m.z); if (!m.has || !m.open || d.air || d.down || this.clock < 2) return false; const w = this.want, { l } = this.frame(m), v = d.vx * l[0] + d.vz * l[1], side = Math.abs(v) > .5 ? -Math.sign(v) : this.rnd() < .5 ? 1 : -1; this.want = { ...w, pass: 'bounce' }; const a = this.begin(m, 'pass', { m: m.side > 0, to: Math.atan2(u[0], u[1]) }); this.want = w; a.own = { u, side }; m.boost = 0; if (m.sty.king || !this.mine(m) && this.mine(d)) { this.fx.pop(m.ballAt(), { kind: 'catch', color: '#ffd23f', v: 1.6 }); this.snd.play('whip', { v: 1 }); this.ui.king?.('nut'); } return true;
  },
  through(m) {
    const q = m.a.own, d = this.D, b = this.ball, p0 = m.ballAt(), G = hyp(d.x - p0[0], d.z - p0[2]) + 1.55; m.has = false; m.whip = false; m.shot = null; m.a.end = m.a.tc + .03; b.mode = 'free'; b.in = false; b.net = 0; b.p = p0; b.last = [...p0]; b.w = [-q.u[1] * 9, 0, q.u[0] * 9];
    this.pas = { by: m, to: m, t: 0, T: clamp(G / 5.6, .42, .7), p0, u: q.u, G, side: q.side, own: 'nut', met: true, seen: new Set() }; if (!this.mine(d)) late(d, .2); this.snd.play('swipe', { v: .9 }); this.snd.play('dash', { v: .8 });
  },
  // off the glass to himself: the dunk begins, the ball takes the way over the board
  canGlass(m, front, g, h) { const { f } = this.frame(m); return m.has && m.drib === 1 && h <= 5.2 && h >= 2.5 && m.z >= h * .3 && Math.abs(m.x) <= 3 && m.K.dunk >= HOPS && m.vx * f[0] + m.vz * f[1] >= 2.8 && !(front && g < 1.5) && !this.D.air; },
  // v4.4.0: who has beaten him may use his two moves (style.arts), with the button フェイク while he dribbles: close in front of the guard the 股抜き, running free to the ring the ひとりアリウープ. Which of them it would be now, '' = an ordinary fake
  artNow(m) { if (!m.arts || this.n > 1 || !m.has || m.drib !== 1 || m.air || this.clock < 2 && !m.arts.includes('glass')) return ''; const { h } = this.frame(m), d = this.D, g = this.gap(), front = this.inFront(m, d); if (m.arts.includes('glass') && m.fat < .7 && this.canGlass(m, front, g, h)) return 'glass'; return m.arts.includes('nut') && front && g < 2.3 && h > 2.8 && !d.air && !d.down && this.clock >= 2 ? 'nut' : ''; },
  art(m) { const k = this.artNow(m), { h } = this.frame(m); if (k === 'glass' && this.glass(m, this.inFront(m, this.D), this.gap(), h)) { m.spend(.6); return true; } if (k && m.arts.includes('nut') && this.nut(m)) { m.spend(.7); this.nutN = (this.nutN || 0) + 1; return true; } return false; },
  // v4.7.0: the man of somebody who has beaten him, moved by the computer (ランク戦): each of the two at most twice in a match, never two within 20 seconds
  artAI(m, dt) {
    const C = m.artC ||= { nut: 0, glass: 0, t: -99 }; if (this.pt < .8 || this.t - C.t < 20) return false; const k = this.artNow(m); if (!k || C[k] > 1 || this.rnd() > (k === 'nut' ? .3 : 1.2) * dt) return false;
    if (k === 'glass' ? !this.glass(m, this.inFront(m, this.D), this.gap(), this.frame(m).h) : !this.nut(m)) return false; C[k]++; C.t = this.t; m.spend(.65); const s = this.ai; s.st = 'go'; s.dir = 0; s.g = .9; s.t = .5; return true;
  },
  glass(m, front, g, h) {
    const d = this.D; if (!m.open || !this.canGlass(m, front, g, h)) return false;
    const w = this.want; this.want = { ...w, kind: 'dunk' }; const ok = this.shootStart(m); this.want = w; if (!ok) return false; const b = this.ball, p0 = m.ballAt(); m.shot.oop = m.shot.alone = true; m.has = false; m.whip = false; b.mode = 'free'; b.in = false; b.net = 0; b.p = p0; b.last = [...p0]; b.w = [6, 0, 0];
    this.pas = { by: m, to: m, t: 0, T: Math.max(.3, m.shot.T - .08), p0, own: 'glass', oop: true, met: true, seen: new Set(), at: [clamp(m.x * .22, -.5, .5), 3.62, BOARD.z + BR] }; this.snd.play('swipe', { v: .9 }); return true;
  },
  // the ball on such a way
  ownFlight(dt) {
    const P = this.pas, b = this.ball, m = P.to, d = this.men[m.mk]; P.t += dt; const u = P.t / P.T; let p;
    if (P.own === 'glass') {
      if (m.kind !== 'dunk') { this.pas = null; this.spill(m, d); return; } const q = m.ballAt(), k = .46, x = clamp(u, 0, 1); if (x < k) { const v = x / k; p = [lerp(P.p0[0], P.at[0], v), lerp(P.p0[1], P.at[1], v) + 1.1 * v * (1 - v), lerp(P.p0[2], P.at[2], v)]; } else { if (!P.hit) { P.hit = true; this.snd.play('board', { v: .9 }); this.fx.pop(P.at, { kind: 'rim', v: .7 }); this.ui.rim(2); } const v = (x - k) / (1 - k); p = [lerp(P.at[0], q[0], v), lerp(P.at[1], q[1], v) + .5 * v * (1 - v), lerp(P.at[2], q[2], v)]; }
      this.carry(p, dt); if (u >= 1) { this.pas = null; this.caught(m, P); } return;
    }
    const x = P.p0[0] + P.u[0] * P.G * u, z = P.p0[2] + P.u[1] * P.G * u, k = .44, w = (u - k) / .95, y = u < k ? lerp(P.p0[1], BR, Math.pow(u / k, 1.2)) : Math.max(BR, BR + 4 * .62 * w * (1 - w)); if (u >= k && !P.hit) { P.hit = true; this.floor(m, .9); this.fx.dust(x, z, { dx: P.u[0], dz: P.u[1], v: .4, n: 4 }); this.ui.say('股抜き', { side: m.tm, big: true }); this.snd.play('ooh', { v: .8 }); this.ui.crowd?.('ooh', .6); }
    this.carry([x, y, z], dt); if (u > .15 && u < .8 && !P.seen.has(d) && hyp(x - d.x, z - d.z) < .8 && !d.beaten) { const hand = d.busy && d.kind === 'poke', leg = d.busy && d.kind === 'cut'; if (hand || leg || !this.mine(d)) { P.seen.add(d); if (this.rnd() < (hand ? .8 : leg ? .5 : this.mine(m) ? clamp(.02 + .10 * (this.nutN || 1) + .02 * d.K.d.def, .06, .6) : .14)) { const king = P.by.sty.king || !this.mine(P.by); this.cutOffPass(d); if (king && this.mine(d)) { this.tally[d.tm].stl++; m.slowT = 1.1; m.start('stumble', { clip: this.form(m, 'stumble'), m: this.rnd() < .5 });   /* he trips over his own trick, so that the ball belongs to the one who read it */ { const b = this.ball, q = un(d.x - b.p[0], d.z - b.p[2]); b.launch([q[0] * 1.9, 2.2, q[1] * 1.9]); } this.ui.say('股抜きを読んだ', { side: d.tm, big: true }); this.snd.play('crowd_yes', { v: .9 }); } return; } } }   // a hand or a leg that is in the way in this moment has the ball
    const g = hyp(x - m.x, z - m.z); if (u > .72 && g < .95 && m.open && !m.air) { this.pas = null; this.regain(m); return; } if (u > 1.55) { this.pas = null; this.spill(m, d); }
  },
  carry(p, dt) { const b = this.ball; b.v = p.map((v, i) => (v - b.p[i]) / dt); b.p = p; },
  spill(m, d) { const b = this.ball; this.shotMan = m; this.stolen = null; this.phase = 'loose'; this.pt = 0; if (m.shot) m.shot = null; b.launch([b.v[0] * .4, Math.max(1.2, b.v[1] * .3), b.v[2] * .4]); void d; },
  // round the guard, to where the ball comes up
  ownRun(m) { const P = this.pas, c = m.ctl; if (P.own !== 'nut' || m.busy && !m.open) return; const d = this.men[m.mk], n = [-P.u[1] * P.side, P.u[0] * P.side], past = (m.x - d.x) * P.u[0] + (m.z - d.z) * P.u[1], u = Math.max(P.t / P.T + .12, .95), x = past < -.15 ? d.x + n[0] * 1.0 + P.u[0] * .35 : P.p0[0] + P.u[0] * P.G * u, z = past < -.15 ? d.z + n[1] * 1.0 + P.u[1] * .35 : P.p0[2] + P.u[1] * P.G * u, w = un(x - m.x, z - m.z); c.x = w[0]; c.z = w[1]; c.run = true; c.look = [this.ball.p[0], 1, this.ball.p[2]]; m.pace *= 1.24; },
  // he takes it up again in the dribble, without stopping
  regain(m) {
    const b = this.ball, i = F.ball[0]; b.mode = 'hand'; const q = m.into(b.p[0], b.p[2]), l = [q[0], (b.p[1] - m.y) / m.P[F.sq[0]] / m.S, q[1]]; m.has = true; m.drib = 1; m.shot = null; m.side = q[0] > 0 ? 1 : -1; m.b = .75; m.style = 'ball'; m.st0 = 'ball'; m.soft(); for (let k = 0; k < 3; k++) { m.D[i + k] = l[k] - m.G[i + k]; m.DV[i + k] = 0; m.P[i + k] = l[k]; } m.boost = .5; m.goT = this.t; this.snd.play('palm', { v: .9 }); const s = this.ai; s.plan = [['finish']]; s.i = 0; s.kt = 0; s.side = 0; const d = this.other(m); if (!this.mine(d)) late(d, .18);
  },
  // ------------------------------------------------ on guard: now and then he jumps into the way of a change of hands, and is wrong one time in four
  kingGuard(m) {
    const a = this.A, c = a.a; if (!a.busy || !/cross|behind|spin|inout/.test(a.kind) || c === this.kSeen || c.t < .09) return; this.kSeen = c; if (!m.open || m.late > 0 || this.gap() > 1.9 || this.t - (this.kCut ?? -9) < 3.2 || this.rnd() > .3 || !c.dir) return; this.kCut = this.t; const { l } = this.frame(a), s = (Math.sign(c.dir[0] * l[0] + c.dir[1] * l[1]) || 1) * (this.rnd() < .74 ? 1 : -1), dir = [l[0] * s, l[1] * s], L = [Math.cos(m.yaw), -Math.sin(m.yaw)], left = dir[0] * L[0] + dir[1] * L[1] > 0; m.start('cut', { m: !left, clip: this.form(m, 'cut'), dir, sp: 5.4 * m.K.sp, to: Math.atan2(a.x - m.x, a.z - m.z) }); m.cutT = this.t; m.cutD = dir; m.spend(.4); this.snd.play('squeak', { v: .6 });
  },
};
