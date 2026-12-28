// the practice court 練習場: the rules round the rules. A Game that never ends, in three kinds: 'shot' (nobody guards, the ball comes back at once), 'attack' (always his ball), 'guard' (the rival attacks again and again).
// No drawing here, so that it also runs in Node (dev/drill.mjs). The screen for it is drillhud.js. A normal match never loads this file
//   const g = new Drill({ …what Game takes, kind, lvA, lvG, breath, slow, all })
//   g.setKind(k)  g.setLevel(l)  l: 0 1 2, for 'attack' also -1 = he only stands there     g.goto('low' | 'mid' | 'far')  puts him there with the ball     g.setOpt('breath' | 'slow' | 'all', on)     g.aimAt(id | null)  a move of skills.js that shall come whenever it can     g.clear()  the numbers of this kind from 0
//   g.rec   the numbers of the present kind; g.fb what is to be said about the last shot (or the last defence); g.done the moves seen so far; g.news { id, t } the newest of them
import { Game, LEVELS } from './game.js?v=93e96c72f3'; import { LV as KLV } from './king.js?v=93e96c72f3'; import { SKILLS, SKILL } from './skills.js?v=93e96c72f3'; import { clamp } from './m3.js?v=93e96c72f3';
const hyp = Math.hypot, SLOW = .6, FREE = Object.fromEntries(SKILLS.map(s => [s.id, true])), STAND = { ...LEVELS[0], name: '立つだけ', speed: 0, bite: -9, steal: 0, contest: 0, block: 0, body: .5 };
export const MOVES = SKILLS.filter(s => !s.team), NEAR = new Set(['euro', 'clutch', 'knee']);   // NEAR: these want a man in front of him, so they never come where nobody guards
const shots = () => ({ n: 0, in: 0, green: 0, row: 0, best: 0, zone: { low: [0, 0], mid: [0, 0], far: [0, 0] } }), stops = () => ({ n: 0, in: 0, blk: 0, stl: 0, miss: 0, row: 0, best: 0 });
// a jump against a shot: so many seconds before the ball leaves the hand the button has to be pressed, and how much earlier or later still reaches it (dev/drill.mjs block)
export const LEAP = { at: .26, half: .12 };
export class Drill extends Game {
  constructor(o) {
    super({ ...o, target: 1e9 }); this.kind = ['shot', 'attack', 'guard'].includes(o.kind) ? o.kind : 'shot'; this.lvA = clamp(o.lvA ?? 0, -1, 2); this.lvG = clamp(o.lvG ?? 0, 0, 2); this.opt = { breath: o.breath ?? true, slow: !!o.slow, all: !!o.all }; this.spot = { shot: 'mid', attack: 'far', guard: 'far' }; this.recs = { shot: shots(), attack: shots(), guard: stops() }; this.fb = null; this.done = new Set(); this.news = null; this.aim = null; this.K0 = this.men[0].K; this.lend(); this.restart();
  }
  get rec() { return this.recs[this.kind]; } get pace() { return this.opt.slow ? SLOW : 1; } get alone() { return this.kind === 'shot'; } get still() { return this.kind === 'attack' && this.lvA < 0; }
  // ------------------------------------------------ what the panel asks for
  setKind(k) { if (k === this.kind) return; this.kind = k; this.fb = null; this.restart(); }
  setLevel(l) { if (this.kind === 'guard') this.lvG = clamp(l, 0, 2); else this.lvA = clamp(l, -1, 2); if (!this.alone) this.restart(); }
  setOpt(k, on) { this.opt[k] = !!on; if (k === 'all') this.lend(); }
  goto(p) { this.spot[this.kind] = p; this.restart(); }
  clear() { this.recs[this.kind] = this.kind === 'guard' ? stops() : shots(); this.fb = null; this.shotIs = null; }
  aimAt(id) { this.aim = id; this.men[0].sty = id ? { fav: [id] } : {}; }
  own(id) { return !!this.K0.can[id]; }   // is it his in a real match?
  // every move for everybody: also the jump that a dunk needs
  lend() { this.men[0].K = this.opt.all ? { ...this.K0, can: FREE, dunk: Math.max(this.K0.dunk, 0) } : this.K0; }
  restart() { const l = this.kind === 'guard' ? this.lvG : this.lvA; this.lv = l < 0 ? STAND : this.men[1].sty?.king ? KLV : LEVELS[l];   /* against 1v1 KING there is only his own strength */ this.level = Math.max(0, l); this.slow = null; this.ts = 1; this.faded = false; this.shotIs = null; this.newPoint(0); }
  // ------------------------------------------------ where a point begins
  newPoint(off) {
    if (!this.kind) return super.newPoint(off); super.newPoint(this.kind === 'guard' ? 1 : 0); this.fell = false; this.scorer = null; this.told = false; this.missT = 0; this.early = false; this.leap = null; this.score[0] = this.score[1] = 0; this.men[1].gone = this.alone; const p = this.spot[this.kind], a = this.A, d = this.D;
    if (!this.alone && p === 'far') return; const h = p === 'far' ? 6.95 : p === 'mid' ? 4.7 : this.alone ? 1.75 : 2.7, an = (this.rnd() - .5) * (p === 'low' ? 1.6 : p === 'mid' ? 1.1 : .5), S = Math.sin(an), C = Math.cos(an), g = p === 'low' ? 1.2 : 1.45; this.seat(a, S * h, C * h, 'off'); if (this.alone) { this.phase = 'live'; this.pt = 1; this.veil(); } else this.seat(d, S * (h - g), C * (h - g), 'def', a); this.ball.p = a.ballAt(); this.ball.last = [...this.ball.p];
  }
  seat(m, x, z, role, at) { m.reset(x, z, at ? Math.atan2(at.x - x, at.z - z) : Math.atan2(-x, -z)); m.role = role; m.has = role === 'off'; m.style = m.has ? 'hold' : 'guard'; m.ctl.look = at ? [at.x, 1.4, at.z] : [0, 2, 0]; m.walk(1e-4); m.aim(m.P); m.L.set(m.P); m.V.fill(0); m.update(1 / 240); }
  // nobody guards: the other one is not drawn (gone) and stands where the camera and the rules do not mind him, far ahead in the middle of the picture
  veil() { const c = this.cam, m = this.men[0], g = this.men[1], x = c.l[0] - c.p[0], z = c.l[2] - c.p[2], l = hyp(x, z) || 1; g.x = m.x + x / l * 8; g.z = m.z + z / l * 8; g.vx = g.vz = 0; }
  // ------------------------------------------------ one picture
  tick(real) {
    const m = this.men[0], rest = () => { if (this.opt.breath) { m.stam = 3; m.fat = 0; m.puff = false; } }; rest(); if (this.kind !== 'guard') this.clock = 99; super.tick(real * this.pace); rest();
    if (this.shotIs && (this.phase === 'loose' || this.phase === 'live' || this.phase === 'point' && this.scorer !== m || this.phase === 'air' && this.rimT && !this.willIn && this.off0())) this.settle(false);
    this.lost = /live|check/.test(this.phase) && !this.pas ? 0 : (this.lost || 0) + real; if (this.lost > 9) { this.lost = 0; this.restart(); this.ui.fade(0); }   // whatever happened: nobody waits longer than this
  }
  fence() { super.fence(); if (this.alone) this.veil(); }
  camera(real, dt) { if (this.alone && this.cam.cut) { super.camera(real, dt); this.veil(); this.cam.cut = true; } super.camera(real, dt); }
  look() { super.look(); const m = this.men[0]; if (this.alone && m.has && !m.shot) m.ctl.look = [0, 2.2, 0]; }
  // ------------------------------------------------ the course of a point
  rules(dt) {
    if (this.alone) { this.breakCheck(); const p = this.phase, t = this.pt; if (!this.pas && !this.men[0].has && (p === 'point' && t > .24 || p === 'loose' && t > .06 || p === 'live' || p === 'air' && (t > 3 || this.rimT && !this.willIn && this.off0()))) this.feed(); return; }
    if (this.phase === 'live') this.missT = 0; if ((this.phase === 'loose' && this.pt > 1.1 || this.missT && this.t - this.missT > 1.15) && /loose|air/.test(this.phase) && !this.men.some(m => m.busy && /grab|pick/.test(m.kind) && !m.a.lose)) { this.phase = 'point'; this.pt = .5; this.scorer = null; }   // nobody has to run after a ball here
    if (this.phase === 'point') { if (!this.told) { this.told = true; if (this.kind === 'guard') this.judged(); } const end = this.scorer ? this.shotMan?.shot?.kind === 'dunk' ? 1.3 : 1 : .9; if (this.pt > end - .17 && !this.faded) { this.faded = true; this.hi = null; this.ui.fade(1); } if (this.pt > end) { this.faded = false; this.newPoint(0); this.ui.fade(0); } return this.breakCheck(); }
    super.rules(dt);
  }
  // the ball flies back into his hands, wherever he is by now (the flight is the one of a pass, team.js)
  feed() {
    const b = this.ball, m = this.men[0], D = hyp(b.p[0] - m.x, b.p[2] - m.z), a = m.a, left = m.busy && !m.open ? Math.max(0, (a.c.ev.free ?? a.c.len) - a.tc) + .12 : 0; if (this.shotIs) this.settle(false); this.phase = 'live'; this.pt = 1; this.rimT = 0; this.scorer = null; this.stolen = null; this.fell = false; this.hi = null; this.score[0] = this.score[1] = 0; m.role = 'off'; m.shot = null; m.party = 0; m.handsUp = false; b.mode = 'free'; b.in = false; b.net = 0; b.w = [6, 0, 0]; this.pas = { by: m, to: m, t: 0, T: Math.max(clamp(D / 12, .34, .75), left), p0: [...b.p], low: false, over: false, oop: false, met: false, seen: new Set() }; this.hands(m);
  }
  caught(m, P) { super.caught(m, P); if (!this.alone) return; if (this.early && this.inp.hold) this.queue.push({ k: 'shoot', at: this.t, early: true }); this.early = false; }
  fight() { if (!this.alone) super.fight(); }
  // no ball in the hands: he goes where the thumb says, nothing else
  roam(m) { const c = m.ctl, i = this.inp, w = this.way(i.x, i.y); m.handsUp = false; m.role = 'off'; c.x = w[0]; c.z = w[1]; c.run = !!i.run; }
  thumbs(m, dt) { if (this.alone && !m.has) return this.roam(m); super.thumbs(m, dt); }
  chase(m, me) { if (this.alone) { if (me) this.roam(m); return; } if (m.id === 1 && this.still) return; super.chase(m, me); }
  after(m) { if (this.alone) { if (m.id === 0) this.roam(m); return; } super.after(m); }
  guardAI(m, dt, help) { if (!help && (m.gone || this.still)) { m.ctl.v = [0, 0]; m.handsUp = false; return; } super.guardAI(m, dt, help); }
  // the big button is already down while the ball is on its way back: he shoots as soon as he has it
  button(k, on, e = {}) {
    const m = this.men[0], big = k === 'shoot' || k === 'block'; if (this.alone && !m.has) { this.early = big && on; return; } if (this.alone && big && !on && !m.shot) this.queue = this.queue.filter(q => !q.early); super.button(k, on, e);
  }
  letGo(m, lateS = 0, easy = false) { super.letGo(m, lateS * this.pace, easy); }
  // ------------------------------------------------ what he did, and how well
  form(m, name, x) { const id = m.id === 0 && this.aim, s = id && SKILL[id]; if (!s || !s.forms?.some(f => f.startsWith(name + '.'))) return super.form(m, name, x); let c; for (let i = 0; i < 6; i++) { if (m.forms) m.forms[name] = null; c = super.form(m, name, x); if (c.skill === id) break; } return c; }
  begin(m, name, o) { const a = super.begin(m, name, o); if (m.id === 0) { if (name === 'behind') this.mark('fancy'); if (name === 'spin') this.mark('roll'); } return a; }
  mark(id) { if (!id || this.done.has(id)) return; this.done.add(id); this.news = { id, t: this.t }; const m = this.men[0]; this.fx.confetti([m.x, 2.5, m.z], .3); this.snd.play('crowd_yes', { v: .9 }); this.ui.crowd?.('cheer', 1); }
  release(m) {
    const s = m.shot, had = m.has; super.release(m); if (!had || !s || m.id !== 0) return; const q = this.shotQ, R = this.recs[this.kind], z = s.three ? 'far' : s.kind !== 'jump' || s.d < 2.3 ? 'low' : 'mid'; if (this.kind === 'guard') return; const half = s.fix?.half ?? s.half, err = s.fix?.err ?? (s.rel === null ? half + .12 : s.rel - s.T);
    this.shotIs = { z }; R.n++; R.zone[z][1]++; const word = s.kind === 'dunk' ? 'dunk' : !(half > 0) ? 'none' : s.easy ? 'easy' : Math.abs(err) <= half ? 'perfect' : err < 0 ? 'early' : 'late'; if (word === 'perfect') R.green++; this.fb = { id: (this.fbId = (this.fbId || 0) + 1), word, err, half, kind: s.kind, held: s.rel === null, near: (q?.c || 0) > .4, deep: (s.deep || 0) > .25, win: null, blocked: false }; if (!q) this.settle(false, true); this.mark(s.skill);
  }
  off0() { const p = this.ball.p; return p[1] < 2.75 || Math.hypot(p[0], p[2]) > .7; }   // the ball has left the ring for good: not told before that
  settle(made, blocked = false) { const s = this.shotIs, R = this.recs[this.kind]; this.shotIs = null; if (!s || !R.zone) return; if (made) { R.in++; R.zone[s.z][0]++; R.row++; R.best = Math.max(R.best, R.row); } else { R.row = 0; this.missT = this.t; } if (this.fb) { this.fb.win = made; this.fb.blocked = blocked; } }
  scored() { const s = this.shotIs, me = this.shotMan?.id === 0; super.scored(); if (me && s) this.settle(true); }
  blocked(g) { super.blocked(g); if (g.id === 0 && this.kind === 'guard') this.how = 'block'; else if (g.id === 1 && this.shotIs) this.settle(false, true); }
  lose(a, by, self) { if (this.kind === 'guard' && a.id === 1) this.how = self ? 'drop' : 'steal'; super.lose(a, by, self); }
  turnover(w) { if (this.kind === 'guard') this.how = 'time'; super.turnover(w); }
  // on guard: was the jump in time? Seen from the moment in which the ball leaves the hand
  jump(m) { if (m.id === 0 && this.kind === 'guard' && this.phase === 'live') { const a = this.A, s = a.shot; this.leap = { t: this.t, err: s && s.rel === null && a.busy ? LEAP.at - (s.T - a.a.t) : s ? .3 : null, kind: s?.kind }; } super.jump(m); }
  judged() {
    const R = this.recs.guard, won = !this.scorer, how = won ? this.how || 'miss' : 'in', l = this.leap; R.n++; if (won) { R.in++; R.row++; R.best = Math.max(R.best, R.row); R[how === 'block' ? 'blk' : /steal|drop/.test(how) ? 'stl' : 'miss']++; } else R.row = 0; this.how = null; this.leap = null;
    this.fb = { id: (this.fbId = (this.fbId || 0) + 1), word: how, win: won, err: l ? l.err : undefined, half: LEAP.half, jump: !!l, kind: this.shotMan?.shot?.kind };
  }
}
