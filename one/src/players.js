// who plays: eight abilities and a height for each man, and what they do in the game. BASE (OVR 150, where most players of HOOP LIFE are) and 195 cm = the game as it was made. No drawing here
import { canOf } from './skills.js?v=2f70409bab'; import { bodyOf, traitsOf, given } from './body.js?v=2f70409bab';
export const ABIL = [
  ['sht', 'シュート', '低いと緑が小さく、場所も動く'], ['fin', '決定力', 'レイアップの緑が広がる'], ['hdl', 'ドリブル', '技が速くなる。低いとこぼす'], ['ath', '身体能力', '出足と走りが速く、ダンクも出る'],
  ['def', '守備', '自動でつく動きが速くなる'], ['reb', 'リバウンド', 'こぼれ球に手が届く'], ['iq', 'IQ', 'ブロックの早押しを助ける'], ['pas', 'パス', 'フェイクに相手がかかる']];   // the eight of HOOP LIFE. One against one nobody passes: eyes and hands that sell a pass sell a fake
export const CM = [165, 225], AB = [0, 999], TALL = 195, BASE = 150;
// where he plays: the body and the feet he was born with, on top of the eight numbers. cm: his usual height; the rest is what effect() adds. SF = the game as it was made
export const POS = [
  { id: 'PG', cm: 183, say: '足が速く、いちばん抜きやすい', t: { sp: .045, hdl: .45, green: .04, fin: -.03, stay: 0, reach: -.03, reb: -.05, wind: .15, acc: -.14, tempo: .08, power: -.35 } },
  { id: 'SG', cm: 190, say: '外から決めやすく、足も速い', t: { sp: .02, hdl: .2, green: .12, fin: -.01, stay: 0, reach: -.02, reb: -.03, wind: .05, acc: -.06, tempo: .03, power: -.15, step: .14 } },
  { id: 'SF', cm: 195, say: '苦手がなく、何でもできる', t: {} },
  { id: 'PF', cm: 203, say: 'ゴール下とリバウンドに強い', t: { sp: -.035, hdl: -.35, green: -.05, fin: .03, stay: .1, reach: .02, reb: .03, wind: -.05, acc: .12, tempo: -.05, power: .3, rim: .07 } },
  { id: 'C', cm: 211, say: 'ブロックに強いが、足は遅い', t: { sp: -.035, hdl: -.55, green: -.10, fin: .06, stay: .15, reach: .05, reb: .05, wind: -.06, acc: .24, tempo: -.11, power: .6, rim: .14, big: 1 } }];
// what he is good at. Every type has the same mean (BASE), so that what differs is the way to play
export const TYPES = [
  { id: 'even', name: 'バランス', ab: { sht: 150, fin: 150, hdl: 150, ath: 150, def: 150, reb: 150, iq: 150, pas: 150 } },
  { id: 'shot', name: 'シュート', ab: { sht: 202, fin: 129, hdl: 150, ath: 133, def: 133, reb: 129, iq: 161, pas: 163 } },
  { id: 'fast', name: 'スピード', ab: { sht: 139, fin: 146, hdl: 189, ath: 192, def: 133, reb: 103, iq: 131, pas: 167 } },
  { id: 'big', name: 'ゴール下', ab: { sht: 118, fin: 182, hdl: 103, ath: 129, def: 176, reb: 196, iq: 150, pas: 146 } },
  { id: 'wall', name: '守備', ab: { sht: 120, fin: 133, hdl: 120, ath: 167, def: 201, reb: 159, iq: 171, pas: 129 } },
  { id: 'dunk', name: 'ダンク', ab: { sht: 99, fin: 196, hdl: 141, ath: 189, def: 137, reb: 163, iq: 129, pas: 146 } }];
const lim = (v, [a, b], d) => Number.isFinite(+v) ? Math.min(b, Math.max(a, Math.round(+v))) : d;
// how he looks: a face of looks.js (its number), 0 = one of the two of this game; gear: levels 0 … 4 of shoes, wristband and uniform
export const FACES = Array.from({ length: 141 }, (_, i) => i + 1), LOOK0 = [3, 4], HALLS = [['street', '路上コート'], ['sunset', '夕方の路上'], ['mid', '中学の体育館'], ['high', '高校の体育館'], ['col', '大学の体育館'], ['final', '大アリーナ'], ['day', '海辺の公園']], GEARS = [['h', 'シューズ'], ['w', 'リストバンド'], ['j', 'ユニフォーム']];
// a player as it is kept: { pos, type, cm, ab }. Anything missing or odd becomes the plain one
export function player(p) { const t = TYPES.find(t => t.id === p?.type) || TYPES[0], q = POS.find(q => q.id === p?.pos) || POS[2], ab = {}; for (const [k] of ABIL) ab[k] = lim(p?.ab?.[k] ?? t.ab[k], AB, BASE); const name = typeof p?.name === 'string' ? p.name.trim().slice(0, 16) : ''; return { pos: q.id, type: t.id, cm: lim(p?.cm ?? q.cm, CM, TALL), ab, look: FACES.includes(p?.look) || p?.look === 0 ? p.look : FACES.includes(p?.face) ? p.face : undefined, gear: Object.fromEntries(GEARS.map(([k]) => [k, lim(p?.gear?.[k], [0, k === 'j' && (p?.style?.king || p?.crown) ? 5 : 4], 0)])), ...(name ? { name } : {}), ...(p?.ovr > 0 ? { ovr: Math.round(p.ovr) } : {}), ...(given(p?.bt) ? { bt: given(p.bt) } : {}), ...(p?.style && typeof p.style === 'object' ? { style: p.style } : {}) }; }
export const mean = p => Math.round(ABIL.reduce((s, [k]) => s + p.ab[k], 0) / ABIL.length);
// what the traits of his body add to the same numbers as the position (t), at full measure. Longer arms and bigger hands are drawn longer and measured where they are (man.js palm), so only what the drawing does not do is in here
export const BODY_T = { strong: { acc: .12, power: .24, sp: -.015, first: -.08, feet: -.045 }, light: { acc: -.12, power: -.16, sp: .015, first: .07, feet: .04 }, wing: { arm: .03, press: .03 }, hand: { reb: .015 }, leg: { sp: .006, step: .06 } };
// what a player's numbers do against this rival (q). They are first brought to the scale the game was tuned in (70 = as it was made): half by BASE, half by the level of the two men,
// so that a gap between them always tells, 150 against 150 feels as it was made, and two of 300 feel quicker without breaking the game
// d = tens above 70 (above 100 only half counts), u = tens of cm above 195. All 0 for the plain man
export const PULL = { ab: .70, cm: 1 };
// the body he was born with (body.js), in play. how much he has of a trait: 0 = PLAIN, up to .25 just below the line where the card says it, .7 from the line on, 1 = as much as there is. Good side and price grow together
const amt = (v, at, full) => v <= 0 ? 0 : v < at - 1e-9 ? .25 * v / at : .7 + .3 * Math.min(1, (v - at) / (full - at));
export function build(p) { const b = bodyOf(p.look, p.bt), S = p.cm / TALL, w = b.build - 1; return { body: b, tr: new Set(traitsOf(p.look, p.bt).map(t => t.id)), strong: amt(w, .3, 1), light: amt(-w, .65, 1), wing: amt(b.arm - 1, .05, .08), hand: amt(b.hand - 1, .10, .18), leg: amt(b.leg - 1, .04, .06),
  wide: S * (.36 * Math.pow(b.sh, .8) + (w > 0 ? .040 : .030) * w), deep: S * (.34 + .012 * w) }; }   // wide, deep: half the width and half the depth of his trunk with the arms at it (metres), as somebody runs into it
export function effect(p, q = p, lvl = (mean(p) + mean(q)) / 2) {   // lvl: the level of the match (team games: the mean of all men, so that everybody is measured with the same rule)
  const raw = p, k0 = 70 / BASE, k1 = 70 / ((BASE + Math.max(30, lvl)) / 2), own = k => Math.min(170, raw.ab[k] * k0); p = { ...raw, ab: {} }; for (const [k] of ABIL) p.ab[k] = Math.min(170, raw.ab[k] * k1);   // own: on the fixed scale, for what he can do at all (dunks, behind the back)
  const d = {}; for (const [k] of ABIL) { const v = p.ab[k]; d[k] = (Math.min(v, 100) + Math.max(0, v - 100) / 2 - 70) / 10 * PULL.ab; } const u = (p.cm - TALL) / 10 * PULL.cm, B = build(p), t = { sp: 0, hdl: 0, green: 0, fin: 0, stay: 0, reach: 0, reb: 0, wind: 0, acc: 0, tempo: 0, power: 0, step: 0, rim: 0, ...POS.find(q => q.id === p.pos)?.t };
  { const W = BODY_T; for (const k in W) for (const q in W[k]) t[q] = (t[q] || 0) + W[k][q] * B[k]; }
  const ath = own('ath'), hop = (Math.min(ath, 100) + Math.max(0, ath - 100) / 2 - 70) / 10 * .85 + u + .4 * B.leg, lim = (v, a, b) => Math.min(b, Math.max(a, v));
  return { S: p.cm / TALL, d, u, body: B.body, tr: B.tr, wide: B.wide, deep: B.deep,
    bulk: B.strong - B.light,                                       // -1 light … 1 strong
    mass: .32 * (B.strong - B.light) + .8 * Math.log(p.cm / TALL),   // logarithm of his weight, 0 = the plain man: who gives way when two run into each other
    first: 1 + (t.first || 0),                                     // the burst of a dash
    slip: B.light,                                                  // gets through beside a guard
    keep: 1 - .28 * B.hand,                                         // a hand that goes for his ball, and a ball that slips away
    far: 1 - .22 * B.hand,                                          // the green of a shot for 2 points
    long: 1 + .07 * B.wing,                                         // the time until a jump shot leaves the hand
    hop: 1 + .06 * B.leg, turn: 1 - .06 * B.leg, limb: B.wing,       // how high he jumps against a shot; how fast his change of hands is
    // how he handles under the thumb
    acc: lim(1 - .075 * d.ath + .09 * u + t.acc, .6, 2.2),          // how long he takes to get going, to stop and to turn
    tempo: lim(1 + .045 * d.hdl - .025 * u + t.tempo, .68, 1.28),   // how fast his moves with the ball are played
    can: canOf(raw.ab),                                              // the moves he is good enough for (skills.js)
    loose: Math.max(0, -d.hdl - t.hdl * 2) * .028,                  // the ball slips away: chance for every change of hands on top of another one
    power: .22 * u + .10 * d.ath + t.power,                         // m/s with which he gets through somebody, or holds him up
    help: lim(1 + .035 * d.def, .75, 1.15) + (t.feet || 0),                         // on guard, under the thumb: how well he follows by himself
    grd: lim(1 + .048 * d.def, .82, 1.2) + (t.feet || 0),                          // the same for the computer: how fast his feet are on guard
    hold: lim(1 + (.09 * u + t.acc) * .5 - .075 * d.ath - .05 * d.def, .55, 1.8),   // on guard: how long he takes to follow a change. A tall man is less slow here than with the ball
    arm: lim(.055 * u + .035 * d.def + t.rim * .3 + (t.arm || 0), -.25, .45),      // so many metres nearer his hand is to the shot than another man's
    wit: lim(1 + .13 * d.def + .10 * u + t.rim, .45, 1.9),          // the computer: how often he goes up against a shot, and how well timed
    rim: lim(.10 * d.def + .11 * u + t.rim, -.5, 1),                // what a lay-up or a dunk over him costs
    sense: lim(.045 * d.iq, 0, .16),                                // a block pressed too early by so many seconds waits for the right moment
    big: !!t.big && ath >= 40 || p.cm >= 210 && ath >= 60, step: 1 + t.step,   // dunks without a run; length of the step back
    dunk: hop, like: Math.min(2.2, Math.max(.35, 1 + .22 * (d.sht - (d.fin + d.ath + d.hdl) / 3))),   // like: how much rather than others he takes the jump shot (the computer)
    sp: 1 + .02 * d.ath - .028 * u + t.sp,        // every speed
    green: (p.ab.sht < 70 ? Math.pow(p.ab.sht / 70, 1.7) : 1 + .09 * d.sht) * (1 + t.green),   // width of the green: 0 = none at all, 70 = as the game was made
    roam: Math.min(.11, .034 * Math.max(0, -d.sht - t.green * 3)),   // and its place changes from shot to shot by up to so many seconds, so that no thumb learns it by heart
    soft2: (p.ab.fin < 70 ? .25 + .75 * p.ab.fin / 70 : 1 + .04 * d.fin) * (1 + t.fin),   // the green of a lay-up
    calm: lim(1 - .055 * d.sht, .68, 1.2),   // how much a hand in the face disturbs his jump shot
    jumper: (d.sht < 0 ? .075 : .03) * d.sht + t.green * .3,                   // a jump shot outside the green
    fin: .03 * d.fin + t.fin, soft: 1 - .06 * d.fin,   // lay-up outside the green; how much a hand in the face disturbs him there
    hdl: .3 * d.hdl - .18 * u + t.hdl, stay: .3 * d.def + t.stay,   // to throw somebody off balance, and to keep it
    eye: 1 - .04 * d.def,                  // how late he sees what the other one does
    press: .05 * d.def + .06 * u + (t.press || 0), reach: .03 * d.def + t.reach,   // hand in the face; metres his block reaches further
    reb: .03 * d.reb + t.reb, bite: .05 * d.iq, take: .03 * d.iq, sell: .07 * d.pas, wind: Math.max(.5, 1 + .05 * d.ath + t.wind) };
}
// who gets up to the ring? Height and 身体能力 together; below HOPS every way to the hoop ends in a lay-up
export const HOPS = -2.2, canDunk = p => effect(player(p)).dunk >= HOPS;
