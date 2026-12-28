// Everything drawn over the 3D picture. Needs hud.css (adds it by itself if the page did not), assets/font and players.js (types and abilities). No other dependencies.
//
//   const hud = createHud(root, { input })       root = a positioned box over the canvas; input (optional): the hud draws the buttons for the right thumb, tells it where they are, and its hints notice what the player does
//   await hud.ready                               style and fonts are there
//   hud.score(a, b)                               a = the player (orange), b = the other one (blue)
//   hud.clock(s | null)                           seconds left; shown only from 5 down. May be called every frame
//   hud.stamina(side, n)                          side 0 | 1 (or 'a' | 'b'), n = 0…3, fractions fill a dot. May be called every frame
//   hud.meter({ on, x, y, t, a, b, result, ms })  every frame of a shot. x, y = middle of the bar in CSS px, t = progress, a…b = green, all 0…1 of the bar (b - a < .003: no green is drawn).
//                                                 With result 'perfect' | 'early' | 'late' it stops, says how much (ms if given) and goes after .7 s by itself.
//                                                 { on: false } without a result: stands still for .2 s, then fades; a result that comes meanwhile takes over without a gap
//   hud.say(word, { tone, side, x, y, ms, big })  tone 'good' | 'bad' | 'plain'; without x, y it stands beside the score, on the side of the man it is about (side 0 left, 1 right)
//   hud.check(side, ms)                           whose ball: 攻め (side 0) or 守り (side 1). The buttons change with it, and nowhere else
//   hud.hint('offence' | 'defence' | null)        first games only: shows what this player has not done yet, at most three things per call; true if there is something.
//                                                 Call it at the start of every possession (after check) and hint(null) at its end. hint('last'): what is shown may finish, nothing new comes. { all: true } shows everything again. hud.hinting is true while one is up
//   hud.start({ onStart(level) })                 level 'easy' | 'normal' | 'hard'. onStart runs inside the tap, so sound may start there. start(null) takes it away
//                                                 { who: { you, rival }, onPlayers }: also a button with the present pairing; a tap on it calls onPlayers and starts nothing
//   hud.players({ you, rival, onChange(you, rival), onClose, onTap })   the two men: position, height, what he is good at, abilities. Each man is { pos, type, cm, ab }; onChange gets two fresh ones after every change, onClose is the button 決定, onTap (may be left out) comes with taps that only change the view. players(null) takes it away
//                                                 { roster, onCode }: the players of HOOP LIFE, null or { team, list }, and onCode(text) → Promise of a new roster (an error has .why). A man may have a name
//   hud.stage()                                   { x, y, w, h } in px of the hud: what the players screen leaves free for the two men, in the present layout
//   hud.result({ a, b, rec, onAgain(level) })     rec = [wins, losses] so far, may be left out. result(null) takes it away. team or mode ('2対2'): which game the wins are of, said before them
//                                                 { stat }: { you, foe } of game.js (tally), shown as a small table. { rank, res, cue }: a rated match: the rate counts, the bar moves, a new rank has its moment; one button 次の相手へ, which calls onPlayers. cue('up' | 'placed' | 'down' | 'count') for the sound
//   hud.loading(p)                                0…1 while files are coming: the title and a bar. start() takes it away, loading(null) too
//   hud.pause(on); hud.onPause = on => {}         the button and 続ける call onPause; pause(on) from the game (Esc) only shows it. hud.onQuit = () => {}: やめる
//   hud.show(on)                                  score, dots, words, button away (menu, replay)
//   hud.replay(on)                                the tag リプレイ; it stays when show(false) has taken the rest away
//   hud.mode(n)                                   1 | 2 | 3 men a side, before a match. 1 = one against one, as ever; 2 and 3 add the button パス ('pass') / 切り替え ('swap'), its key, its hint and its line in the pause table
//   hud.tags(list | null)                         every frame, team modes: marks over the men of the player's team, [{ id, x, y, me, aim, name, off, ang }]. x, y = the point over his head, px of the hud. me: he is controlled now (arrow and name); aim: he would get the pass (or, without the ball, take the man with it over); the others: a small dot.
//                                                 off: he is outside the picture, the mark stands at the edge and points along ang (radians, 0 = right, + = down); it keeps clear of the edge, the buttons and the score by itself
//   hud.looks([a, b])                             the two faces at the score. Cheap at every change of control: a face that has been there once is only shown again
//   hud.versus({ you, rival, run, team, onStart, onBack })   before a match. team (2 and 3 men): { n, you: [men], rival: [men], names: [a, b] }: the two teams are compared, not the two men. hud.spots(): where they stand
//                                                 { rank }: a rated match (RANK.md): the own rank, what is won and lost, one button; the strength is given. From then on やめる in the pause says that it counts as a loss
//   hud.at(k)                                     [x, y, radius] of a button in px of the hud, 'stick' for the resting place of the stick
//   hud.layout()                                  after a change of size (it also listens by itself);  hud.destroy()

import { badge } from './badge.js?v=ce9768d135'; import { bodyIcon } from './bodyicon.js?v=ce9768d135'; import { traitsOf } from './body.js?v=ce9768d135';
import { ABIL, POS, TYPES, CM, AB, BASE, player, mean, canDunk, FACES as MEN, GEARS, HALLS } from './players.js?v=ce9768d135';

const EASE = 'cubic-bezier(.16,.84,.24,1)', IN = 'cubic-bezier(.5,0,.8,.4)', LEVELS = [['easy', 'やさしい'], ['normal', 'ふつう'], ['hard', '強い']];
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; };
const sideOf = s => s === 1 || s === 'b' ? 1 : 0, clamp = (v, a, b) => v < a ? a : v > b ? b : v, two = v => Math.round(v * 100) / 100;
const digits = s => s.replace(/[0-9]+/g, '<b class="num">$&</b>');
const keep = { get(k, d) { try { return JSON.parse(localStorage.getItem('toon1.' + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem('toon1.' + k, JSON.stringify(v)); } catch { } } };

// one place for every movement, so that a page can be filmed frame by frame through document.getAnimations(). once: it ends where the thing stands anyway, so the picture layer is given back afterwards
const running = new WeakMap();
const play = (e, frames, ms, { once, ...o } = {}) => { const a = e.animate(frames, { duration: ms, easing: EASE, fill: 'both', ...o }), s = running.get(e) || new Set(); running.set(e, s); s.add(a); if (once) a.onfinish = () => { a.cancel(); s.delete(a); }; return a; };
const halt = e => { const s = running.get(e); if (s) { for (const a of s) { a.onfinish = null; a.cancel(); } s.clear(); } };
// something lands on the picture: too big, too small, right. ON: there at once, no fading in (half transparent stickers look like a mistake)
const ON = { opacity: 1, offset: .02 };
const pop = (e, wait = 0, ms = 380, turn = -8) => play(e, [{ opacity: 0, transform: `scale(.35) rotate(${turn}deg)`, easing: 'cubic-bezier(.2,.7,.3,1)' }, ON, { transform: `scale(1.12) rotate(${-turn * .25}deg)`, offset: .42, easing: 'ease-in-out' }, { transform: 'scale(.96)', offset: .7, easing: 'ease-in-out' }, { opacity: 1, transform: 'none' }], ms, { delay: wait, easing: 'linear', once: true });

// ================ drawings. All colours of the screen are these (and the same ones in hud.css)
const INK = '#2b1a4a', CREAM = '#fffaf0';
const svg = (box, inner, cls = '') => `<svg viewBox="${box}"${cls ? ` class="${cls}"` : ''} fill="none" stroke="${INK}" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${inner}</svg>`;
const shape = (d, f, more = '') => `<path d="${d}" fill="${f}"${more}/>`, stroke = (d, w, more = '') => `<path d="${d}" stroke-width="${w}"${more}/>`;
// ---- the two heads, drawn after the two men in the game (curls and an orange headband; a blond flat top, a cut in the brow, heavy eyelids). mood: calm, joy, sad, fierce, sleepy. He looks to the right, the other one to the left: on the score plate they look at each other
const SKIN = [['#b5693c', '#8d472b'], ['#f3bd8d', '#d28d62']], HAIR = ['#2f1d33', '#ffd873'], BROW = ['#2b1a4a', '#54301f'];
function head(r, mood = 'calm') {
  const [sk, sh] = SKIN[r], d = r ? -1 : 1, xs = r ? [21, 38.5] : [27.5, 45], m = r ? 28.6 : 37.4, y = 43, sleepy = mood === 'sleepy', none = ' stroke="none"';
  const eye = (x, k) => {                                                                                      // k: 1 the left one, -1 the right one
    if (mood === 'joy') return stroke(`M${x - 5} ${y + 2.6}Q${x} ${y - 7} ${x + 5} ${y + 2.6}`, 3.6); const px = x + d * 1.5, py = y + (mood === 'sad' ? 1.4 : .4), lid = sleepy ? 1.6 : r && mood === 'calm' ? -1.4 : mood === 'fierce' ? -2.4 : null;
    return `<ellipse cx="${x}" cy="${y}" rx="5.9" ry="6.6" fill="#fff" stroke-width="2.5"/><ellipse cx="${px}" cy="${py}" rx="3.2" ry="4.2" fill="${INK}"${none}/><circle cx="${px + 1.2}" cy="${py - 1.7}" r="1.4" fill="#fff"${none}/>`
      + (lid === null ? '' : `<path d="M${x - 5.9} ${y + lid + (mood === 'fierce' ? -1.4 * k : 0)}A5.9 6.6 0 0 1 ${x + 5.9} ${y + lid + (mood === 'fierce' ? 1.4 * k : 0)}Z" fill="${sk}" stroke-width="2.5"/>`)
      + stroke(mood === 'fierce' ? `M${x - 6.6 * k} ${y - 10.4}L${x + 6 * k} ${y - 5}` : mood === 'sad' ? `M${x - 6 * k} ${y - 7}L${x + 4.6 * k} ${y - 11.6}` : sleepy ? `M${x - 5.4} ${y - 9.4}Q${x} ${y - 11.4} ${x + 5.4} ${y - 9.4}` : r ? `M${x - 5.8 * k} ${y - 9.8}L${x + 5.6 * k} ${y - 8.6}` : `M${x - 4.8} ${y - 8.6}Q${x} ${y - 11.4} ${x + 4.8} ${y - 8.8}`, r ? 4.6 : 3.2, ` stroke="${BROW[r]}"`);
  };
  const mouth = mood === 'joy' ? shape(`M${m - 7.4} 51.4H${m + 7.4}Q${m + 6.4} 59.8 ${m} 59.8T${m - 7.4} 51.4Z`, '#8e2434', ' stroke-width="2.6"') + shape(`M${m - 3.8} 58Q${m} 54.6 ${m + 3.8} 58Q${m} 60 ${m - 3.8} 58Z`, '#ff7d6e', none) : mood === 'fierce' ? shape(`M${m - 7} 52.2H${m + 7}V57.8H${m - 7}Z`, '#fff', ' stroke-width="2.6"') + stroke(`M${m - 2.4} 52.6V57.4M${m + 2.4} 52.6V57.4`, 1.7)
    : stroke(mood === 'sad' ? `M${m - 5} 56.6Q${m} 51.6 ${m + 5} 56.6` : sleepy ? `M${m - 3.6} 54.6H${m + 3.6}` : r ? `M${m - 5} 55.6Q${m} 56 ${m + 5} 53.4` : `M${m - 5.4} 53Q${m + 1} 58.4 ${m + 6} 51.8`, 2.9);
  const ear = (x, a, c) => `<ellipse cx="${x}" cy="43" rx="${a}" ry="${a + 1}" fill="${c}"/>`;
  // you: a round face, curls, the headband with its two tails; the other one: a square chin, shaved temples, a block of hair with points below
  const body = r ? ear(8.6, 4.4, sk) + ear(57.4, 4.4, sh) + shape('M10.4 28V45C10.4 56 20 62 33 62C46 62 55.6 56 55.6 45V28Z', sk) + shape('M54 30V45C54 55 45 60.4 33 60.4C30 60.4 27.4 60.2 25 59.6C39 59 46.4 52 46.4 30Z', sh, none) + shape('M12 28H16.4V35L12 38.6ZM54 28H51V35L54 38.6Z', '#a8714c', none)
      + shape('M8.6 30.6L6.4 8Q6.2 3.8 10.6 3.6L54.8 1.8Q59.4 1.8 59.2 6.2L57.6 30.6L51.6 25.8L45.6 31.6L39.4 26L32.8 32L26.4 26L20.4 31.6L14.6 25.8Z', HAIR[1]) + shape('M8.8 10.6L57.4 8.2L57.1 14L9.3 16.6Z', '#fff0b8', none) + stroke('M20.4 9.4L20.8 23M32.8 9L33 23.4M45.4 8.6L45 23', 2.3, ' stroke="#b5762e"')
    : ear(8.4, 5, sk) + ear(57.6, 5, sh) + shape('M33 14C49 14 57.4 25 57.4 39C57.4 53 47.4 62 33 62C18.6 62 8.6 53 8.6 39C8.6 25 17 14 33 14Z', sk) + shape('M55.8 39C55.8 52 46.4 60.4 33 60.4C30 60.4 27.4 60 25 59.4C39 58 47.6 48 48 29L54.4 29C55.4 32 55.8 35.4 55.8 39Z', sh, none)
      + shape('M10 29A7.2 7.2 0 0 1 9.4 16.4A7.6 7.6 0 0 1 18.6 7.4A8.4 8.4 0 0 1 32.8 3.4A8.4 8.4 0 0 1 47 7A7.6 7.6 0 0 1 56.4 16A7.2 7.2 0 0 1 56 29Z', HAIR[0]) + stroke('M14.6 15.6Q18 11.6 22.4 14M28.4 9.8Q32.8 6.6 37 10.4M43 14.2Q47.6 11.8 51 15.8', 2.5, ' stroke="#7a5a86"')
      + shape('M10.4 27.4C3 23.4-1 26.8-3 32.2L4 31.8L1.6 38.4C7 36.4 11 33.6 12.4 30.2Z', '#ff7415') + shape('M8.6 25.8C20 17.6 46 17.6 57.4 25.8L57.6 34.6C46 27 20 27 8.4 34.6Z', '#ff7415') + stroke('M22 24.4Q31 22.4 40 23.8', 2.4, ' stroke="#ffc08a"') + `<g transform="rotate(-16 49 53.4)"><rect x="44.8" y="51.2" width="8.4" height="4.6" rx="2.3" fill="#ffc9a0" stroke-width="1.7"/></g>`;
  return svg('-3 0 70 64', `<g stroke-width="3.3">${body}${eye(xs[0], 1)}${eye(xs[1], -1)}${mouth}${mood === 'sad' ? shape(r ? 'M5 25Q-1.6 33.6 4 37.4 10.6 36.6 5 25Z' : 'M60.6 21Q54 29.6 59.6 33.4 66.2 32.6 60.6 21Z', '#8fe0ff', ' stroke-width="2.5"') : ''}</g>`, 'h-hd');
}
// ---- a ball in a field of 104 x 104, a star
const ball = (r = 50, w = 5, pale = false) => `<g transform="translate(52 52) scale(${two(r / 50)}) translate(-52 -52)" stroke-width="${two(w * 50 / r)}"><circle cx="52" cy="52" r="50" fill="${pale ? '#ffd9a8' : '#f0772a'}" stroke="none"/><path d="M52 2A50 50 0 0 1 95 78 62 62 0 0 1 14 20 50 50 0 0 1 52 2Z" fill="${pale ? CREAM : '#ff9a4a'}" stroke="none"/><path d="M52 2V102M2 52H102M14 17C36 34 36 70 14 87M90 17C68 34 68 70 90 87"/><circle cx="52" cy="52" r="50"/>${pale ? '' : '<path d="M21 28Q28 18 39 13" stroke="#ffd9b0" stroke-width="7"/>'}</g>`;   // pale: on an orange piece
const starPath = (n, R, r, cx = 0, cy = 0) => { let d = ''; for (let i = 0; i < 2 * n; i++) { const a = -Math.PI / 2 + i * Math.PI / n, q = i % 2 ? r : R; d += `${i ? 'L' : 'M'}${two(cx + Math.cos(a) * q)} ${two(cy + Math.sin(a) * q)}`; } return d + 'Z'; };
// ---- the title: two ones that lean at each other (orange = you, blue = the other one), between them the ball and an n. Three piles as in every lettering: ink, cream edge, the piece itself; so each piece can jump and the word keeps one clean edge
const ONE = 'M30 4H70V104H90V146H6V104H26V52L4 58V24Z', PIECES = [
  { d: ONE, w: 94, h: 150, x: 60, y: 90, r: 9, s: 1.02, c: ['#ff9b45', '#ff7415', '#ffc78f'], cut: 'M-10-10H110V66L-10 96Z', lit: 'M34 13L15 27' },
  { d: 'M0 8H34L36 18C44 8 56 4 68 4C90 4 102 20 102 44V108H64V50C64 41 60 37 53 37C44 37 38 43 38 52V108H0Z', w: 102, h: 110, x: 252, y: 112, r: -4, s: .92, c: ['#ffe27a', '#ffcb4d', '#fff4c4'], cut: 'M-10-10H120V48L-10 70Z', lit: 'M9 17H20' },
  { d: ONE, w: 94, h: 150, x: 348, y: 90, r: -8, s: 1.02, c: ['#6da0ff', '#2f6bff', '#b4cfff'], cut: 'M-10-10H110V62L-10 92Z', lit: 'M34 13L15 27' },
  { w: 104, h: 104, x: 156, y: 104, r: -14, s: 1.06 }], LOGO = [408, 210];
function logo() {
  const pic = (q, i, k) => {                                                                                    // one piece in one pile, in its own small picture
    const s = q.d ? `<path d="${q.d}"/>` : '<circle cx="52" cy="52" r="52"/>', T = (dx, dy) => `transform="translate(${two(q.x + dx)} ${two(q.y + dy)}) rotate(${q.r}) scale(${q.s}) translate(${-q.w / 2} ${-q.h / 2})"`, R = q.d === ONE ? [88, 112] : [86, 86], b = [q.x - R[0], q.y - R[1], R[0] * 2, R[1] * 2 + 14], id = `lg${logo.n = (logo.n || 0) + 1}`;
    const inner = k === 0 ? [0, 1, 2, 3].map(j => `<g ${T(j * 1.6, j * 4)} fill="${INK}" stroke-width="42">${s}</g>`).join('') : k === 1 ? `<g ${T(0, 0)} fill="${CREAM}" stroke="${CREAM}" stroke-width="32">${s}</g>`
      : `<g ${T(0, 0)}><g fill="${INK}" stroke-width="19">${s}</g>${q.d ? `<clipPath id="${id}"><path d="${q.d}"/></clipPath><path d="${q.d}" fill="${q.c[1]}" stroke="${q.c[1]}" stroke-width="5"/><g clip-path="url(#${id})" stroke="none">${shape(q.cut, q.c[0])}</g><path d="${q.lit}" stroke="${q.c[2]}" stroke-width="8"/>` : ball(52, 5)}</g>`;
    return `<i data-p="${i}" style="left:${two(b[0] / LOGO[0] * 100)}%;top:${two(b[1] / LOGO[1] * 100)}%;width:${two(b[2] / LOGO[0] * 100)}%;height:${two(b[3] / LOGO[1] * 100)}%">${svg(b.map(two).join(' '), inner)}</i>`;
  };
  return `<div class="h-logo" role="img" aria-label="1on1">${[0, 1, 2].map(k => PIECES.map((q, i) => pic(q, i, k)).join('')).join('')}</div>`;
}
// ---- icons in a field of 24 x 24: every line has an ink edge. c = colour of the line
const rope = (d, c, w = 3.4, e = 3.2) => stroke(d, w + e) + stroke(d, w, ` stroke="${c}"`), ORB = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#f0772a" stroke-width="1.8"/><path d="M${x} ${y - r}V${y + r}M${x - r} ${y}H${x + r}" stroke-width="1.3"/>`;
const ICO_SWAP = c => rope('M20.4 16.8H5.4M10 12.2L5.2 16.8 10 21.4', CREAM, 3, 3) + rope('M3.6 7.6H18.6M14 3L18.8 7.6 14 12.2', c, 3, 3);
const ico = s => svg('0 0 24 24', s), ICON = {
  stick: c => ico(`<circle cx="12" cy="12" r="9" stroke-width="3"/><circle cx="14.6" cy="9.6" r="4.4" fill="${c}" stroke-width="2.4"/>`),
  shoot: () => ico(`<path d="M7 16.4L8.8 22.4H15.2L17 16.4M10.4 16.6L11.4 22.2M13.6 16.6L12.6 22.2" stroke="${CREAM}" stroke-width="1.7"/><circle cx="12" cy="7.4" r="6.2" fill="${CREAM}" stroke-width="2.2"/><path d="M12 1.4V13.4M6 7.4H18M7.6 3.4C10 5.6 10 9.2 7.6 11.4M16.4 3.4C14 5.6 14 9.2 16.4 11.4" stroke-width="1.35"/>${rope('M4.4 16.4H19.6', '#ffcb4d', 2.4, 2.4)}`),
  cross: c => ico(rope('M4.6 19.4L18.4 14.2 7.4 5.6M7 12V5.2H13.8', c)), back: c => ico(rope('M12 4V19M5.6 13L12 19.4 18.4 13', c)), go: c => ico(rope('M5 19.6L12 12.8 19 19.6', c) + rope('M5 11.4L12 4.6 19 11.4', c)),
  fake: () => ico(`<circle cx="15" cy="8.8" r="6.4" stroke-width="2" stroke-dasharray="3 3.7"/>${ORB(9, 15, 6.4)}`), steal: c => ico(ORB(15.4, 8.6, 6) + rope('M12.6 19.6H4.4M8 15.8L4 19.6 8 23', c, 2.6, 2.8)),
  pass: c => ico(`${rope('M10.6 9.8H20M15.6 4.8L20.6 9.8 15.6 14.8', c, 3.2, 3.1)}${ORB(7.4, 15.4, 6.4)}`), swap: c => ico(ICO_SWAP(c)),
  stop: c => ico(rope('M3.6 12H12.4M8.6 7.6L13 12 8.6 16.4', CREAM, 2.8, 3) + rope('M19 4V20', c, 4, 3)),
  block: () => ico(`<g stroke-width="7.2"><path d="M8 13V6.4M11.7 12V4.4M15.4 12V5.2M18.8 13.4V8.4M8 14.6L4.6 11.6M9 14H18V17Q17 20 13.4 20T9 17Z"/></g><g stroke="${CREAM}" stroke-width="3.3"><path d="M8 13V6.4M11.7 12V4.4M15.4 12V5.2M18.8 13.4V8.4M8 14.6L4.6 11.6"/><path d="M8.4 13H18.4V16.6Q17.6 20 13.4 20T8.4 16.6Z" fill="${CREAM}"/></g>`),
};

// ================ lettering. A letter is three small pictures that lie in three piles: ink shadow, cream edge, the letter with its own ink edge. So every letter can jump by itself and the whole word still has one clean edge
const FACE = 'HoopPop, HoopJP, "Hiragino Maru Gothic ProN", "Yu Gothic", sans-serif', TONES = { good: ['#fff4b8', '#ffd23f', '#ff7a1a'], bad: ['#eaf3ff', '#9cc4ff', '#4a7dff'], plain: ['#ffffff', '#ffffff', '#ffecc4'], ok: ['#efffe0', '#9df5a6', '#2fcb76'] };
// how the letters stand, one after the other: turned, higher or lower, bigger or smaller. Always the same row, so a word always looks the same
const HAND = [[-5, 0, 1.06], [4, .03, .95], [-3, -.02, 1.02], [5, .02, .97], [-4, -.03, 1.05], [3, .03, .96]];
const pen = document.createElement('canvas').getContext('2d'), tub = document.createElement('canvas');
const edges = fs => { const i = Math.max(fs * .125, 4), c = i + Math.max(fs * .105, 3.4), o = c + Math.max(fs * .06, 2.2); return { i, c, o, dx: fs * .035, dy: Math.max(fs * .095, 2.6), pad: o / 2 + fs * .05 + 1 }; };   // widths of the pens, shift of the shadow
const box = (ch, fs) => { pen.font = `${fs}px ${FACE}`; const m = pen.measureText(ch), l = m.actualBoundingBoxLeft || 0, r = m.actualBoundingBoxRight || m.width; return [l, l + r, m.actualBoundingBoxAscent ?? fs * .8, m.actualBoundingBoxDescent ?? fs * .1]; };
function letter(ch, fs, tone, turn, D) {
  const [l, w, up, down] = box(ch, fs), E = edges(fs), p = E.pad + Math.abs(turn) * .012 * fs, cw = Math.ceil(w + 2 * p + E.dx), h = Math.ceil(up + down + 2 * p + E.dy), T = TONES[tone] || TONES.plain, set = c => { c.width = Math.ceil(cw * D); c.height = Math.ceil(h * D); const g = c.getContext('2d'); g.scale(D, D); g.translate(p + w / 2, p + (up + down) / 2); g.rotate(turn * Math.PI / 180); g.translate(-w / 2 + l, (up - down) / 2); g.font = `${fs}px ${FACE}`; g.lineJoin = g.lineCap = 'round'; return g; };
  const pics = [0, 1, 2].map(k => { const c = el('canvas'); c.style.width = cw + 'px'; c.style.height = h + 'px'; const g = set(c); if (k === 0) { g.strokeStyle = INK; g.lineWidth = E.o; const a = -turn * Math.PI / 180, x = Math.cos(a) * E.dx - Math.sin(a) * E.dy, y = Math.sin(a) * E.dx + Math.cos(a) * E.dy; for (const f of [0, .5, 1]) g.strokeText(ch, x * f, y * f); } else if (k === 1) { g.strokeStyle = CREAM; g.lineWidth = E.c; g.strokeText(ch, 0, 0); } else {
    g.strokeStyle = INK; g.lineWidth = E.i; g.strokeText(ch, 0, 0); const t = set(tub); t.clearRect(-fs, -2 * fs, 3 * fs, 4 * fs); t.fillStyle = T[0]; t.fillText(ch, 0, 0); t.globalCompositeOperation = 'source-atop';   // light rim up left, then two flat tones
    const q = t.createLinearGradient(w * .5 - l, -fs * .38, w * .5 - l + fs * .035, -fs * .28); q.addColorStop(0, T[1]); q.addColorStop(.5, T[1]); q.addColorStop(.52, T[2]); q.addColorStop(1, T[2]); t.fillStyle = q; t.fillText(ch, fs * .022, fs * .032); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(tub, 0, 0); } return c; });
  return { pics, w, h, cw, p, up, down };
}
// a word (or two lines of it) in a box; middle = 0, 0. Gives the box, its size, and the pictures letter by letter
function lettering(lines, fs, tone, D = clamp(170 / fs, 1.5, clamp(devicePixelRatio || 1, 1.5, 3))) {                    // big letters need fewer dots per px: a word stays below 5 MB
  const e = el('div', 'h-let'), piles = [0, 1, 2].map(() => e.appendChild(el('div'))), L = []; let n = 0, x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  lines.forEach((t, k) => { let x = k * fs * .42; for (const ch of t) { const [turn, dy, s] = HAND[n++ % HAND.length], o = letter(ch, fs * s, tone, turn, D), top = (k * 1.02 + dy + (s - 1) * .38) * fs - o.up; L.push({ o, x, top }); x0 = Math.min(x0, x); x1 = Math.max(x1, x + o.w); y0 = Math.min(y0, top); y1 = Math.max(y1, top + o.up + o.down); x += o.w + fs * .075; } });
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2; for (const q of L) q.o.pics.forEach((c, k) => { c.style.left = two(q.x - cx - q.o.p) + 'px'; c.style.top = two(q.top - cy - q.o.p) + 'px'; piles[k].appendChild(c); });
  return { el: e, w: x1 - x0, h: y1 - y0, pics: L.map(q => q.o.pics) };
}
const wide = (t, fs = 100) => { let w = 0; for (const ch of t) w += box(ch, fs)[1] + fs * .075; return (w - fs * .075) / fs; };   // width of a line in letters
// the jagged shape behind the big words: a star round an oval, two flat colours, dots in the lower corner
function burst(w, h, tone, D = Math.min(2, devicePixelRatio || 1)) {
  const c = el('canvas', 'h-burst'), L = Math.min(w, h) * .30, rx = w * .53, ry = h * .60, P = L + 12, W = 2 * (rx + P), H = 2 * (ry + P), n = 17, g = c.getContext('2d'), K = [.9, .45, 1.1, .6, .85, .5, 1.15, .55, .95, .4, 1.05, .65, .8, .5, 1.1, .6, .75], C = tone === 'bad' ? ['#7a5cf0', '#cdb9ff', '#e6dbff'] : ['#ff5a36', '#ffcf3f', '#ffe68a'];
  c.width = Math.ceil(W * D); c.height = Math.ceil(H * D); c.style.cssText = `width:${two(W)}px;height:${two(H)}px;left:${two(-W / 2)}px;top:${two(-H / 2)}px`; g.scale(D, D); g.translate(W / 2, H / 2); g.lineJoin = 'round';
  const path = (k, o = 0) => { g.beginPath(); for (let i = 0; i < 2 * n; i++) { const a = (i + .3) * Math.PI / n, out = i % 2 ? 0 : K[(i / 2) % n | 0] * L, f = i % 2 ? .92 : 1; g.lineTo(Math.cos(a) * (rx * f + out) * k + o, Math.sin(a) * (ry * f + out) * k + o * 1.6); } g.closePath(); };
  g.fillStyle = g.strokeStyle = INK; g.lineWidth = 7; for (const o of [0, 1.5, 3]) { path(1, o); g.fill(); g.stroke(); } path(1); g.fillStyle = C[0]; g.fill(); g.save(); path(.83); g.fillStyle = C[1]; g.fill(); g.clip();
  g.fillStyle = C[2]; const s = 8; for (let y = -ry * 1.4, j = 0; y < ry * 1.4; y += s * .87, j++) for (let x = -rx * 1.5 + (j % 2) * s / 2; x < rx * 1.5; x += s) { const r = clamp((-x / rx - y / ry + .35) * 1.6, 0, 1) * s * .42; if (r > .5) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } } g.restore(); return c;
}
const SPLIT = { アンクルブレイク: 4, ナイスシュート: 3, マッチポイント: 3 };                                      // where a long word may go on in a second line

// ---- the buttons: with the ball, without it. The first one is the big one
const BTN = [[['shoot', 'シュート'], ['cross', '切り返す'], ['back', '下がる'], ['go', 'ダッシュ'], ['fake', 'フェイク']], [['block', 'ブロック'], ['stop', '止める'], ['steal', 'スティール']]];
const MATE = [['pass', 'パス'], ['swap', '切り替え']];                                                               // one more for two and three men a side
// middle of the big one from the lower right corner, then size, distance and direction (degrees, 0 = right, 90 = up) of the others round it, for a glass 390 px high
const CLUSTER = { x: 78, y: 66, d: 84, sets: [{ d: 62, r: 103, a: [189, 149, 109, 69] }, { d: 64, r: 103, a: [178, 122] }],
  mate: { d: 70, x: -173, y: 8 }, high: { x: -125, y: -118 } };   // パス and 切り替え share one place left of 切り返す and 止める, where the thumb gets with a short slide; high: on a narrow glass, where that place belongs to the other thumb
// ---- what the hints say: name, and what it is good for (touch: the button itself is pointed at; keys; pad)
const WALK = ['左の親指をすべらせる', 'W A S D キー、Shift で走る', '左スティック'], DRIB = ['動かすとドリブルを始める', 'W A S D でドリブルを始める', '左スティックで始める'];
const STEPS = {
  offence: [['stick', '動く・走る', DRIB], ['cross', '切り返す', ['相手をゆさぶる', 'K キーで相手をゆさぶる', '× で相手をゆさぶる']], ['shoot', 'シュート', ['押して、緑で離す', 'スペースを押して、緑で離す', '□ を押して、緑で離す']], ['go', 'ダッシュ', ['一気に前へ', 'I キーで一気に前へ', 'R1 で一気に前へ']], ['back', '下がる', ['相手との間を空ける', 'L キーで間を空ける', '○ で間を空ける']], ['fake', 'フェイク', ['打つふり。使うとドリブル終了', 'U キーで打つふり。使うとドリブル終了', '△ で打つふり。使うとドリブル終了']]],
  defence: [['stick', 'ついていく', WALK], ['stop', '止める', ['切り返しに合わせて押す', '切り返しに合わせて K キー', '切り返しに合わせて ×']], ['block', 'ブロック', ['シュートに合わせて押す', 'シュートに合わせてスペース', 'シュートに合わせて □']], ['steal', 'スティール', ['近づいてボールを奪う', '近づいて U キー', '近づいて △']]],
};
const MATE_STEP = { offence: ['pass', 'パス', ['スティックの方の味方に出す', '進む方の味方に O キーで出す', '左スティックの方の味方に L1 で出す']], defence: ['swap', '切り替え', ['守る選手をかえる', 'O キーで守る選手をかえる', 'L1 で守る選手をかえる']] }, stepsOf = (kind, n) => { const l = STEPS[kind]; return n < 2 || !l ? l : kind === 'offence' ? [l[0], MATE_STEP[kind], l[2], l[1], ...l.slice(3)] : [l[0], l[1], MATE_STEP[kind], ...l.slice(2)]; };
// pause: key, gamepad, with the ball, without it
const EDGE = { touch: '端まで倒すと走る', keys: 'Shift で走る', pad: '端まで倒すと走る' }, TABLE = [['WASD', 'stick', ['stick', '動く・走る', EDGE], ['stick', 'ついていく', EDGE]], ['スペース', 'square', ['shoot', 'シュート', '押して、緑で離す'], ['block', 'ブロック', 'シュートに合わせて跳ぶ']], ['K', 'cross', ['cross', '切り返す', '相手をゆさぶる'], ['stop', '止める', '行く方をふさぐ']], ['U', 'triangle', ['fake', 'フェイク', '使うとドリブル終了'], ['steal', 'スティール', 'ボールを奪う']], ['L', 'circle', ['back', '下がる', '間を空ける']], ['I', 'R1', ['go', 'ダッシュ', '一気に前へ']]];
const MATE_ROW = ['O', 'L1', ['pass', 'パス', { touch: 'スティックの方の味方に出す', keys: '進む方の味方に出す', pad: '左スティックの方の味方に' }], ['swap', '切り替え', '守る選手をかえる']];
// the first screen: how to play, in one line
const HOW = { touch: [['stick', '左の親指で動く'], ['big', '右のボタンで技'], ['bar', 'シュートは緑で離す']], keys: [['WASD', '動く'], ['スペース', '押して、緑で離すとシュート'], ['K', '切り返す']], pad: [['stick', '動く'], ['square', '押して、緑で離すとシュート'], ['cross', '切り返す']] };
const SHAPE = { square: 'M5.4 5.4H18.6V18.6H5.4Z', triangle: 'M12 4.6L20 18.4H4Z', circle: 'M12 4.4a7.6 7.6 0 1 0 .01 0z', cross: 'M5.8 5.8L18.2 18.2M18.2 5.8L5.8 18.2' }, SIGNS = { '□': 'square', '×': 'cross', '○': 'circle', '△': 'triangle' };
const sign = c => svg('0 0 24 24', stroke(SHAPE[c], 3.4), 'h-sg');
const PHONE = svg('0 0 90 70', `<path d="M61 8.3A32 32 0 0 0 16 22.5M24.7 17.5L16 22.5 14.3 12.7" stroke="#ff7415" stroke-width="5"/><g class="ph"><rect x="34" y="16" width="22" height="40" rx="5" fill="${CREAM}" stroke-width="4"/><path d="M42 22h6" stroke-width="2.6"/></g>`);

// ---- shot meter: a bow of 54 degrees round (-104, 84), 150 px radius, in a box of 64 x 168
const BOW = { r: 150, cx: -104, cy: 84, half: 27 }, LONG = 150 * 54 * Math.PI / 180, dash = (...v) => v.map(k => two(k * LONG)).join(' ') + ' 400', at = deg => { const a = deg * Math.PI / 180; return `${two(BOW.cx + BOW.r * Math.cos(a))} ${two(BOW.cy + BOW.r * Math.sin(a))}`; };
const bow = (cls, more = 0, r = BOW.r) => `<path class="${cls}" d="M${at(BOW.half + more)}A${r} ${r} 0 0 0 ${at(-BOW.half - more)}"/>`, TIP = '<g class="tip"><rect x="28.6" y="77.6" width="35" height="12.8" rx="6.4"/><rect class="in" x="31.8" y="80.8" width="28.6" height="6.4" rx="3.2"/></g>';
const bowSvg = win => `<svg viewBox="0 0 64 168">${bow('under')}${bow('case')}${bow('track')}${bow('fill')}${bow('edge').replace('/>', win ? ` style="stroke-dasharray:${dash(0, win[0] - .022, win[1] + .044)}"/>` : '/>')}${bow('win').replace('/>', win ? ` style="stroke-dasharray:${dash(0, ...win)}"/>` : '/>')}${TIP}</svg>`;

// ---- the two men: their names on the screen, and whether something was changed after the type was taken
// the picture of a man: the face of his card, or the drawn one of this game
const wears = [0, 0], spot = k => `background-position:${two((k - 1) % 12 / 11 * 100)}% ${two(Math.floor((k - 1) / 12) / 11 * 100)}%`, PIC = (() => { try { return window.parent !== window && window.parent.HOOP_ONE?.pic || null; } catch { return null; } })(), mug = (i, m, k = wears[i]) => k ? `<i class="h-mug" style="${PIC ? `background:url(${PIC(k)}) 50% 0/cover,var(--lilac)` : spot(k)}"></i>` : head(i, m);   // all faces lie in one picture, 12 by 12
const typeOf = p => TYPES.find(t => t.id === p.type) || TYPES[0], posOf = p => POS.find(q => q.id === p.pos) || POS[2], tall = p => p.cm === posOf(p).cm, pure = p => { const t = typeOf(p); return ABIL.every(([k]) => p.ab[k] === t.ab[k]); }, PLAIN = player({}), plain = p => !p.name && p.pos === PLAIN.pos && p.type === PLAIN.type && tall(p) && pure(p), NAMES = ['あなた', '相手'];
const WHY = { short: '8文字のコードは、ここでは読めません。機内モードにすると長いコードになります。', form: 'HLから始まる長いコードを貼り付けてください。', bad: 'コードが途中で切れています。もう一度、最初から最後までコピーしてください。', old: 'このブラウザでは読み込めません。iOSを新しくしてください。', none: '選手が見つかりませんでした。' };
const PM = d => svg('0 0 24 24', rope(d > 0 ? 'M12 5V19M5 12H19' : 'M5 12H19', CREAM, 3.8, 3.6));

export function createHud(root, opt = {}) {
  const input = opt.input || null, hud = el('div', 'hud'); hud.setAttribute('lang', 'ja');
  hud.innerHTML = `<div class="h-tags" aria-hidden="true"></div><div class="h-bug">${['a', 'b'].map((s, i) => `<div class="h-cell ${s}"><u></u></div><div class="h-face ${s}"><div>${mug(i)}</div></div><div class="h-dots ${s}"><i></i><i></i><i></i></div><div class="h-who ${s}">${i ? '相手' : 'あなた'}</div>`).join('')}<div class="h-mid"><span><b class="num">11</b>点<br>先取</span></div>${['a', 'b'].map(s => `<div class="h-n ${s}"><span class="num">0</span></div>`).join('')}<div class="h-clock"><b class="num"></b></div></div>
    <button class="h-pause" type="button" data-ui aria-label="一時停止"><i></i></button>
    <div class="h-meter" aria-hidden="true">${bow('ring').replace('<path', '<svg viewBox="0 0 64 168"><path') + '</svg>'}${bowSvg()}${'<s></s>'.repeat(6)}<div class="h-note"></div></div>
    <div class="h-btns off" aria-hidden="true">${BTN.map((l, s) => `<div class="h-set ${'ab'[s]}">${[...l, MATE[s]].map(([k, n], i) => `<div class="h-btn${i ? i < l.length ? '' : ' mate' : ' big'}" data-k="${k}"><i></i><div>${ICON[k](s ? '#5b8dff' : '#ff8a2b')}<span>${n}</span></div></div>`).join('')}</div>`).join('')}</div>
    <div class="h-words" aria-hidden="true"></div><div class="h-check" aria-hidden="true"></div>`;
  const $ = q => hud.querySelector(q), $$ = q => [...hud.querySelectorAll(q)], bug = $('.h-bug'), cells = ['a', 'b'].map(s => $('.h-cell.' + s)), nums = ['a', 'b'].map(s => $(`.h-n.${s} .num`)), faces = ['a', 'b'].map(s => $('.h-face.' + s)), dots = ['a', 'b'].map(s => $('.h-dots.' + s)), clock = $('.h-clock'), pauseBtn = $('.h-pause'), meterEl = $('.h-meter'), note = $('.h-note'), checkEl = $('.h-check'), wordsEl = $('.h-words'), btns = $('.h-btns'), tagsEl = $('.h-tags'), FULL = ['a', 'b'].map(s => $$(`.h-set.${s} .h-btn`).map(e => ({ k: e.dataset.k, el: e, x: 0, y: 0, r: 0 }))), SETS = FULL.map(l => l.slice(0, -1));   // SETS: the buttons there are in this mode
  const M = { win: $('.win'), edge: $('.edge'), fill: $('.fill'), ring: $('.ring'), tip: $('.tip'), svg: $$('.h-meter svg')[1], stars: $$('.h-meter s') }, probe = el('div'); probe.style.cssText = 'position:absolute;visibility:hidden;padding:var(--st) var(--sr) var(--sb) var(--sl)'; hud.appendChild(probe);
  let W = 0, H = 0, U = 1, S = { t: 0, r: 0, b: 0, l: 0 }, land = false, big = false, turn = false, side = 0, men = 1, rest = [0, 0], thumb = { size: 1, flip: false, ...keep.get('thumb', null) }, sz = 1, level = keep.get('level', 'normal'), dead = false, seen = true; const pts = [0, 0], stam = [3, 3], hush = [];
  if (!LEVELS.some(l => l[0] === level)) level = 'normal';

  // style sheet and fonts
  const sheet = [...document.styleSheets].some(s => /hud\.css/.test(s.href || '')) || [...document.querySelectorAll('link[rel=stylesheet]')].some(l => /hud\.css/.test(l.href)) || getComputedStyle(document.documentElement).getPropertyValue('--hoop-hud');
  const css = sheet ? Promise.resolve() : new Promise(ok => { const l = el('link'); l.rel = 'stylesheet'; l.href = new URL('./hud.css?v=ce9768d135', import.meta.url); l.onload = l.onerror = ok; document.head.appendChild(l); });
  root.appendChild(hud);
  const ready = css.then(() => Promise.all([['40px HoopPop', '完0'], ['800 14px HoopJP', '完0']].map(([f, c]) => document.fonts ? document.fonts.load(f, c).catch(() => 0) : 0))).then(() => { layout(); });

  function layout() {
    W = hud.clientWidth || innerWidth; H = hud.clientHeight || innerHeight; /* the page may be drawn turned: its own px, not those of the window */ land = W > H; big = Math.min(W, H) >= 600;
    U = clamp(Math.min(H <= 430 ? H / 390 : 1.1 + (H - 430) / 720, W / (land ? 700 : 540)), .8, 2.4); hud.style.setProperty('--u', two(U) + 'px');   // everything grows with the glass, on big ones more slowly
    hud.classList.toggle('land', land); hud.classList.toggle('low', land && H < 520); hud.classList.toggle('big', land && big); hud.classList.toggle('pad', !land && big);
    const c = getComputedStyle(probe), px = v => parseFloat(v) || 0; S = { t: px(c.paddingTop), r: px(c.paddingRight), b: px(c.paddingBottom), l: px(c.paddingLeft) }; turn = c.getPropertyValue('--turn').trim() === '1'; hud.classList.toggle('turned', turn); buttons(); if (hinting) place(); for (const s of [startEl, endEl, holdEl, loadEl]) fit(s); seat(plEl);
  }
  // ---- the buttons under the right thumb: placed here, pressed by input.js
  // thumb: what the player chose in the pause (kept as toon1.thumb): size 0 | 1 | 2 of the whole cluster, 1 = as ever; flip: buttons at the left, stick at the right. All is reckoned for a stick at the left and turned over at the end
  function buttons() {
    const k0 = land ? clamp(Math.min(H / 390, W / 760), .97, 1.3) : big ? 1.3 : 1, sr = thumb.flip ? S.l : S.r, sl = thumb.flip ? S.r : S.l; sz = [.85, 1, 1.18][thumb.size] || 1; if (sz > 1) sz = clamp((W - sr - sl - 150) / (215 * k0), 1, sz); const k = k0 * sz, m = big ? 22 : 0, X = W - sr - m - CLUSTER.x * k, Y = H - S.b - m - CLUSTER.y * k; rest = big ? [sl + 132, H - S.b - 124] : [sl + 88, H - S.b - 82];
    SETS.forEach((l, s) => { const C = CLUSTER.sets[s]; l.forEach((b, i) => { if (i > C.a.length) { const M = CLUSTER.mate, d = Math.round(M.d * k), q = X + M.x * k - d / 2 < rest[0] + 72 ? CLUSTER.high : M; b.x = Math.round(X + q.x * k); b.y = Math.round(Y + q.y * k); b.r = d / 2; b.el.style.cssText = `left:${b.x}px;top:${b.y}px;--d:${d}px`; return; } const a = C.a[i - 1] * Math.PI / 180, d = Math.round((i ? C.d : CLUSTER.d) * k); b.x = Math.round(i ? X + Math.cos(a) * C.r * k : X); b.y = Math.round(i ? Y - Math.sin(a) * C.r * k : Y); b.r = d / 2; b.el.style.cssText = `left:${b.x}px;top:${b.y}px;--d:${d}px`; }); if (thumb.flip) for (const b of l) { b.x = W - b.x; b.el.style.left = b.x + 'px'; } }); if (thumb.flip) rest[0] = W - rest[0]; sync();
  }
  let shownDev = ''; const aimed = () => { const h = hinting; return !!(h && h.box && h.g === 'stick' && !h.dev && !h.done); };   // the hint draws the stick itself: no second one under it
  function sync() { const dev = device(), on = seen && dev === 'touch' && !startEl && !endEl && (!holdEl || tuning) && !loadEl && !plEl; shownDev = dev; btns.classList.toggle('off', !on); btns.classList.toggle('b', side === 1); tagsEl.classList.toggle('b', side === 1); if (input && input.pads) input.pads({ on, rest: aimed() && !tuning ? null : rest, list: SETS[side], flip: thumb.flip, k: sz }); }
  function turnTo(s) { if (s === side) return; side = s; if (input && input.role) input.role(s); sync(); if (seen) deal(0); }
  function mode(n) { n = clamp(Math.round(n) || 1, 1, 3); if (n === men) return; men = n; hud.classList.toggle('team', n > 1); FULL.forEach((l, s) => { SETS[s] = n > 1 ? [...l] : l.slice(0, -1); }); if (input && input.team) input.team(n > 1); if (n < 2) tags(null); buttons(); }
  const deal = wait => { if (shownDev === 'touch') SETS[side].forEach((b, i) => { halt(b.el); pop(b.el, wait + i * 30, 240, 10); }); };   // the buttons are put on the table one after the other

  // ---- score, clock, stamina
  // every face that has been at the score stays there, hidden: its picture is decoded, so a change of control costs one class and shows nothing half loaded
  const shelf = faces.map(f => new Map([[0, f.firstChild]])), shelve = (i, k) => { let e = shelf[i].get(k); if (!e) { e = el('div', 'no', mug(i, 'calm', k)); shelf[i].set(k, e); faces[i].appendChild(e); if (shelf[i].size > 9) for (const [o, x] of shelf[i]) if (o && o !== k && o !== wears[i]) { shelf[i].delete(o); x.remove(); break; } } return e; };
  const mood = (i, m) => { if (!wears[i]) shelf[i].get(0).innerHTML = mug(i, m); }, looks = L => L.forEach((k, i) => { k = k || 0; if (wears[i] === k) return; const was = shelve(i, wears[i]), e = shelve(i, k); wears[i] = k; if (!k) mood(i, 'calm'); halt(was); was.className = 'no'; e.className = ''; if (men > 1 && seen) { halt(e); play(e, [{ transform: 'scale(.84)' }, { transform: 'scale(1.13)', offset: .45, easing: 'ease-in-out' }, { transform: 'none' }], 170, { once: true }); } });
  let calmer = 0;
  function score(a, b) {
    [a, b].forEach((v, i) => {
      if (v === undefined || v === pts[i]) return; const up = v > pts[i], c = cells[i], n = nums[i]; pts[i] = v; n.textContent = v; n.classList.toggle('two', v > 9); if (!up) return;
      const k = i ? -1 : 1; play(n, [{ transform: 'scale(.5)', easing: 'cubic-bezier(.2,.8,.3,1)' }, { transform: `translateY(-14%) scale(1.75) rotate(${-10 * k}deg)`, offset: .26, easing: 'ease-in-out' }, { transform: 'translateY(6%) scale(.86)', offset: .52, easing: 'ease-in-out' }, { transform: `scale(1.10) rotate(${3 * k}deg)`, offset: .74, easing: 'ease-in-out' }, { transform: 'none' }], 520, { easing: 'linear', once: true });
      play(c, [{ transform: 'none' }, { transform: `translateY(18%) rotate(${2.5 * k}deg)`, offset: .3 }, { transform: 'translateY(-5%)', offset: .6 }, { transform: 'none' }], 460, { easing: 'ease-out', once: true }); play(c.firstChild, [{ opacity: 1 }, { opacity: 1, offset: .35 }, { opacity: 0 }], 520, { easing: 'linear', once: true });
      mood(i, 'joy'); mood(1 - i, 'sad'); play(faces[i], [{ transform: 'none' }, { transform: `translateY(-16%) rotate(${-10 * k}deg) scale(1.14)`, offset: .25 }, { transform: 'translateY(4%) scale(.97,1)', offset: .5 }, { transform: `translateY(-9%) rotate(${7 * k}deg)`, offset: .72 }, { transform: 'none' }], 700, { easing: 'ease-in-out', once: true }); clearTimeout(calmer); calmer = setTimeout(() => { mood(0, 'calm'); mood(1, 'calm'); }, 1900);
    });
  }
  let tick = null; const digit = clock.firstChild;
  function setClock(s) {
    const n = s === null || s === undefined || s > 5 || s < 0 ? null : Math.ceil(s); if (n === tick) return; const was = tick; tick = n; halt(clock); halt(digit);
    if (n === null) { if (was !== null) play(clock, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(.3)' }], 140, { easing: IN }); return; }
    digit.textContent = n; clock.style.setProperty('--n', n); clock.classList.toggle('hot', n < 3); if (was === null) play(clock, [{ opacity: 1, transform: 'scale(.3) rotate(-30deg)' }, { opacity: 1, transform: 'scale(1.15) rotate(6deg)', offset: .55 }, { opacity: 1, transform: 'none' }], 300, { easing: 'ease-out' }); else { play(clock, [{ opacity: 1, transform: `scale(1.22) rotate(${n % 2 ? 8 : -8}deg)` }, { opacity: 1, transform: 'none' }], 300); play(digit, [{ transform: 'scale(1.5)' }, { transform: 'none' }], 260, { once: true }); }
  }
  function stamina(side, n) {
    const i = sideOf(side); n = Math.round(clamp(n, 0, 3) * 20) / 20; if (n === stam[i]) return; stam[i] = n; const d = dots[i].children; for (let k = 0; k < 3; k++) d[k].style.setProperty('--f', clamp(n - k, 0, 1)); dots[i].classList.toggle('low', n < 1);
  }
  function who(ms = 4200) { for (const e of $$('.h-who')) { halt(e); play(e, [{ opacity: 0, transform: 'translateY(-60%) scale(.6)' }, { opacity: 1, transform: 'none', offset: .05 }, { opacity: 1, transform: 'none', offset: .96 }, { opacity: 0, transform: 'translateY(-40%) scale(.8)' }], ms, { easing: 'linear', once: true }); } }

  // ---- the marks over the own men. One element for each man, kept; every frame only its transform changes, and nothing is measured
  const pool = new Map(); let beat = 0, marked = false;
  const TAG = `<div class="h-turn2"><svg viewBox="-20 -20 40 40" fill="none" stroke="${INK}" stroke-linejoin="round" aria-hidden="true"><path d="M9 -12.6L19 0 9 12.6Z" stroke-width="6"/><path class="f" d="M9 -12.6L19 0 9 12.6Z" stroke="none"/></svg></div><div class="h-in"><p></p>${svg('0 0 46 36', `<path d="M8 7H38L23 27Z" stroke="${CREAM}" stroke-width="13"/><path d="M8 7H38L23 27Z" stroke-width="8.4"/><path d="M8 7H38L23 27Z" fill="#ff7415" stroke="#ff7415" stroke-width="2.6"/><path d="M11 8.2H35" stroke="#ffc08a" stroke-width="2.6"/>`, 'ar')}<i>${svg('0 0 24 24', ORB(12, 12, 8.4), 'ba')}${svg('0 0 24 24', ICO_SWAP('#5b8dff'), 'sw')}</i></div>`;
  function tags(list) {
    if (!list || !seen || !list.length || startEl || endEl || plEl || loadEl) { if (marked) { marked = false; for (const q of pool.values()) if (q.on) { q.on = false; q.cls = ''; q.e.className = 'h-tag'; } } return; } marked = true; beat++; const flag = checkEl.classList.contains('on'), under = land ? 107 : 129; if (flag !== tags.flag) { tags.flag = flag; tagsEl.classList.toggle('flag', flag); }   // while 攻め or 守り hangs there the word is read: the marks stay below it and the name waits
    for (const t of list) {
      let q = pool.get(t.id); if (!q) { const e = el('div', 'h-tag', TAG); tagsEl.appendChild(e); pool.set(t.id, q = { e, box: e.lastChild, name: e.querySelector('p'), dir: e.firstChild, on: false, cls: '', txt: '', at: '', rot: '' }); }
      const kind = t.me ? 'me' : t.aim ? 'aim' : 'mate', cls = `h-tag on ${kind}${t.off ? ' off' : ''}`, txt = t.name || ''; q.n = beat; if (txt !== q.txt) { q.txt = txt; q.name.textContent = txt; q.name.hidden = !txt; }
      if (cls !== q.cls) { const was = q.kind; q.cls = cls; q.e.className = cls; if (kind !== was || !q.on) { q.kind = kind; halt(q.box); if (kind !== 'mate') play(q.box, [{ transform: kind === 'me' ? `translateY(${two(-16 * U)}px) scale(1.5)` : 'scale(.4)' }, { transform: 'scale(.92)', offset: .55, easing: 'ease-in-out' }, { transform: 'none' }], 190, { once: true }); } q.on = true; }
      let x = t.x, y = t.y; if (t.off) { const r = (t.me ? 25 : t.aim ? 22 : 16) * U + 3; x = clamp(x, S.l + r, W - S.r - r); y = clamp(y, S.t + r, H - S.b * .5 - r); if (y < S.t + 50 * U + r && Math.abs(x - W / 2) < 120 * U + r) y = S.t + 50 * U + r; if (y < S.t + 52 * U + r && x > W - S.r - 56 * U - r) y = S.t + 52 * U + r; if (shownDev === 'touch') for (const b of SETS[side]) if (Math.abs(x - b.x) < b.r + r && y > b.y - b.r - r && y < H) y = Math.min(y, b.y - b.r - r - 2); const a = (t.ang || 0).toFixed(2); if (a !== q.rot) { q.rot = a; q.dir.style.transform = `rotate(${a}rad)`; } }
      else y = Math.max(y, S.t + (flag && Math.abs(x - W / 2) < 92 * U ? under + (t.me ? 31 : 36) : (t.me ? 52 : 36) + (Math.abs(x - W / 2) < 124 * U ? 48 : 0)) * U);   // never behind the score
      const p = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`; if (p !== q.at) { q.at = p; q.e.style.transform = p; }
    }
    for (const q of pool.values()) if (q.on && q.n !== beat) { q.on = false; q.cls = ''; q.e.className = 'h-tag'; }
  }

  // ---- words. A word that has been drawn is kept for the next time (the last fourteen), and those that a possession is likely to bring are drawn while the men still stand: then saying one costs nothing in the moment of the play (drawing one takes some 10 ms)
  const drawn = new Map(), live = [];
  function build(word, tone, huge, room) {
    const n = SPLIT[word] || 0, f = l => 1 / Math.max(...l.map((t, i) => wide(t) + i * .42)), want = (tone === 'bad' ? 41 : tone === 'plain' ? 39 : 47) * U * (huge ? 1.6 : 1), side_ = (huge ? 40 : 16) * U, one = Math.min(want, (room - side_) * f([word])), pair = n ? [word.slice(0, n), word.slice(n)] : null, fs = pair && one < want * .84 ? Math.min(want * .94, (room - side_) * f(pair)) : one, lines = pair && one < want * .84 ? pair : [word];
    const key = [word, tone, huge ? 1 : 0, two(fs)].join('|'); let q = drawn.get(key); if (q && !q.t) { drawn.delete(key); drawn.set(key, q); return q; }
    const L = lettering(lines, fs, tone), e = el('div', 'h-word ' + tone), shake = e.appendChild(el('div')), tilt = el('div'), h = L.h + fs * .3; let b = null; if (huge) shake.appendChild(b = burst(L.w, L.h, tone)); tilt.style.transform = `rotate(${tone === 'bad' ? 4 : tone === 'plain' ? -2 : -6}deg)`; tilt.appendChild(L.el); shake.appendChild(tilt); wordsEl.appendChild(e);
    q = { key, e, shake, tilt, b, pics: L.pics, w: L.w + fs * .34, h, fs, t: null }; if (!drawn.has(key)) drawn.set(key, q); if (drawn.size > 14) for (const [k, o] of drawn) if (!o.t && o !== q) { drawn.delete(k); toss(o); break; } return q;
  }
  const toss = q => { q.e.remove(); for (const c of q.e.querySelectorAll('canvas')) c.width = c.height = 0; };          // gives the memory of the pictures back at once (Safari waits otherwise)
  const settle = q => { for (const e of [q.e, q.shake, q.tilt, q.b, ...q.pics.flat()]) if (e) halt(e); };
  const away = (q, fast) => { if (!q.t) return; q.t = null; const i = live.indexOf(q); if (i >= 0) live.splice(i, 1); const end = () => { q.e.classList.remove('on'); settle(q); if (drawn.get(q.key) !== q) toss(q); }; if (fast) play(q.e, [{ opacity: 1 }, { opacity: 0 }], 70, { easing: 'linear' }).onfinish = end; else end(); };
  const LIKELY = [[['アンクルブレイク', 0, 1], ['抜いた', 0], ['決めた', 0], ['止められた', 1], ['ダンク', 0, 1]], [['ブロック', 0, 1], ['止めた', 0], ['抜かれた', 1], ['決められた', 1], ['スティール', 0], ['アンクルブレイク', 1, 1], ['ダンク', 1, 1]]];
  const zone = s => { const m = (big ? 20 : 8) * U; return land ? s ? [W / 2 + 100 * U, W - S.r - m] : [S.l + m, W / 2 - 100 * U] : [S.l + 12, W - S.r - 12]; }; let warming = 0;   // the room for words beside the score: left for side 0, right for side 1
  function warm(i) { clearTimeout(warming); const todo = [...LIKELY[i]], step = () => { if (dead || !todo.length) return; if (seen && !live.length && !holdEl) { const [w, s, big] = todo.shift(), [a, b] = zone(s); build(w, s ? 'bad' : 'good', !!big, b - a); } warming = setTimeout(step, 90); }; warming = setTimeout(step, 320); }
  function say(word, o = {}) {
    if (!word) return; const bad = o.tone === 'bad', tone = /^完(璧|ぺき)$/.test(word) ? 'ok' : bad || o.tone === 'good' ? o.tone : 'plain', s = o.side === undefined || o.side === null ? 0 : sideOf(o.side), huge = !!o.big;
    // the place: beside the score and a little lower, on the side of the man it is about; the man with the ball in the middle stays free
    const [x0, x1] = zone(s), q = build(word, tone, huge, x1 - x0); settle(q); /* it may still be on its way out from the last time */ const hw = q.w / 2, hh = q.h / 2; let x = o.x, y = o.y;
    if (x === undefined || x === null) x = land ? s ? Math.max(x0 + hw, x0 + (x1 - x0) * .42) : Math.min(x1 - hw, x0 + (x1 - x0) * .58) : W / 2; if (y === undefined || y === null) { const top = S.t + (land ? (huge ? 16 : 30) : 74) * U; y = Math.max(top + hh, land && s && x + hw > W - S.r - 58 * U ? S.t + (huge ? 40 : 58) * U + hh : 0); }
    x = clamp(x, Math.min(W / 2, S.l + 6 + hw), Math.max(W / 2, W - S.r - 6 - hw)); y = clamp(y, S.t + 4 + hh, Math.max(H / 2, H - S.b - 60)); const ms = Math.max(600, o.ms || (huge ? 1300 : bad ? 850 : 1050));
    for (const p of [...live]) if (Math.abs(p.x - x) < hw + p.w / 2 && Math.abs(p.y - y) < hh + p.h / 2) away(p, true); if (!land) hideCheck();
    q.x = x; q.y = y; q.t = {}; live.push(q); q.e.style.transform = `translate3d(${Math.round(x)}px,${Math.round(y)}px,0)`; q.e.classList.add('on'); const n = q.pics.length, step = n > 1 ? Math.min(26, 90 / (n - 1)) : 0, me = q.t, fs = q.fs;
    // letters: one after the other, over the mark and back
    q.pics.forEach((l, i) => { const kf = [{ opacity: 0, transform: `translate(0,${two(fs * .30)}px) scale(.25) rotate(${bad ? 24 : -24}deg)` }, ON, { transform: `translate(0,${two(-fs * .16)}px) scale(1.34,1.42) rotate(${bad ? -5 : 5}deg)`, offset: .46, easing: 'ease-in-out' }, { opacity: 1, transform: 'translate(0,0) scale(1.08,.88)', offset: .74, easing: 'ease-in-out' }, { opacity: 1, transform: 'none' }]; for (const c of l) play(c, kf, 150, { delay: i * step, easing: 'cubic-bezier(.25,.7,.35,1)' }); });
    if (q.b) { play(q.b, [{ opacity: 1, transform: 'scale(.15) rotate(-30deg)' }, { transform: 'scale(1.16) rotate(4deg)', offset: .55, easing: 'ease-in-out' }, { transform: 'scale(.97) rotate(-1deg)', offset: .8, easing: 'ease-in-out' }, { opacity: 1, transform: 'none' }], 210, { easing: 'cubic-bezier(.2,.8,.3,1)' }); }
    const shakes = huge ? [[0, 0], [-7, 5], [6, -5], [-5, -3], [4, 3], [-2, 1], [0, 0]].map(([a, b]) => ({ transform: `translate(${two(a * U)}px,${two(b * U)}px)` })) : [{ transform: 'none' }, { transform: 'scale(1.03)' }, { transform: 'none' }]; play(q.shake, shakes, huge ? 300 : 160, { delay: n * step + 90, easing: 'linear' });
    // away, never half transparent: a crouch and out over the upper edge of the glass, or flat as a pancake and gone
    const R = q.tilt.style.transform, T = (d, sx, sy) => `${R} translateY(${two(d)}px) scale(${sx},${sy})`, out = play(q.tilt, bad ? [{ opacity: 1, transform: R }, { transform: T(fs * .2, 1.14, .5), offset: .5 }, { opacity: 1, offset: .97 }, { opacity: 0, transform: T(fs * .5, 1.4, .04) }] : [{ transform: R }, { transform: T(fs * .12, 1.1, .8), offset: .36, easing: 'cubic-bezier(.5,0,.9,.6)' }, { transform: T(-y - q.h, .86, 1.3) }], 210, { delay: ms - 210, easing: 'ease-in-out', fill: 'forwards' });
    if (q.b) play(q.b, [{ transform: 'none' }, { transform: 'scale(1.08) rotate(-4deg)', offset: .36 }, { transform: 'scale(.01) rotate(50deg)' }], 200, { delay: ms - 210, easing: 'ease-in', fill: 'forwards' });
    out.onfinish = () => { if (q.t === me) away(q); };
  }
  // whose ball: a flag that falls out under the score
  function hideCheck() { halt(checkEl); checkEl.classList.remove('on'); }
  function check(who, ms = 1150) {
    turnTo(sideOf(who)); warm(side); const i = side, y = S.t + (land ? 82 : 104) * U; hideCheck(); if (!land) for (const q of [...live]) away(q); if (checkEl.side !== i || checkEl.u !== U) { checkEl.side = i; checkEl.u = U; checkEl.innerHTML = `<div class="${'ab'[i]}">${i ? ICON.block() : svg('0 0 104 104', ball(47, 8, true))}</div>`; checkEl.firstChild.appendChild(lettering([i ? '守り' : '攻め'], 33 * U, 'plain').el); }
    // out from behind the score plate and back behind it; when the plate itself is only just coming in, a little later
    ms = Math.max(600, ms); const f = v => v / ms, P = `translate3d(${Math.round(W / 2)}px,${Math.round(y)}px,0) `, k = i ? 1 : -1, hid = P + `translateY(${two(S.t + 27 * U - y)}px) scale(.55,.5)`, R = P + `rotate(${k * 2}deg)`; checkEl.classList.add('on');
    play(checkEl, [{ opacity: 0, transform: hid, easing: 'cubic-bezier(.2,.7,.3,1)' }, ON, { transform: P + `translateY(8%) scale(1.14) rotate(${k * -7}deg)`, offset: f(130), easing: 'ease-in-out' }, { transform: P + `scale(.96) rotate(${k * 4}deg)`, offset: f(210), easing: 'ease-in-out' }, { transform: R, offset: f(290), easing: 'linear' }, { transform: R, offset: 1 - f(190), easing: 'ease-out' }, { transform: P + `translateY(5%) scale(1.07,.92) rotate(${k * 3}deg)`, offset: 1 - f(120), easing: 'cubic-bezier(.5,0,.9,.6)' }, { opacity: 1, transform: hid }], ms, { delay: performance.now() - came < 300 ? 170 : 0, easing: 'linear' }).onfinish = hideCheck;
  }

  // ---- shot meter
  let shown = false, frozen = null, hot = false; const Mk = () => clamp(U, .9, 2); M.stars.forEach((s, i) => { s.innerHTML = svg('-13 -13 26 26', shape(starPath(5, 10.5, 5), i % 2 ? CREAM : '#ffd23f', ' stroke-width="2.6"')); });
  function clear(x, y, top) {                                                                                 // the bar is never under a thumb: over the buttons it goes up, and where there is no room to the left
    if (shownDev !== 'touch') return [x, y]; const k = Mk(), l = SETS[side], L = thumb.flip, up = Math.min(...l.map(b => (L ? b.x + b.r > x - 30 * k : b.x - b.r < x + 30 * k) ? b.y - b.r - 80 * k : 1e4)); if (y <= up) return [x, y]; if (up >= top) return [x, up];
    return [L ? Math.max(x, ...l.map(b => b.y - b.r < y + 78 * k ? b.x + b.r + 34 * k : -1e4)) : Math.min(x, ...l.map(b => b.y - b.r < y + 78 * k ? b.x - b.r - 34 * k : 1e4)), y];
  }
  const still_ = () => { frozen = null; shown = false; hot = false; meterEl.className = 'h-meter'; meterEl.lefty = null; halt(meterEl); halt(note); halt(M.svg); halt(M.ring); for (const s of M.stars) halt(s); };
  function meter(m) {
    if (!m) m = { on: false }; if (frozen && (!m.on || m.result)) return;                                      // it stands still for .7 s, whatever the game says
    if (!m.on) { if (shown) { shown = false; halt(meterEl); play(meterEl, [{ opacity: 1 }, { opacity: 1, offset: .45 }, { opacity: 0 }], 460, { easing: 'linear', once: true }); } return; }   // the thumb is up, the ball still in the hand: the bar stands where it was until the result comes, or goes
    if (frozen) { halt(meterEl); still_(); }
    const K = Mk(), x0 = clamp(m.x, 34 * K + S.l, W - 34 * K - S.r), top = S.t + (Math.abs(x0 - W / 2) < 112 * U + 42 * K ? 54 * U + 84 * K : 96 * K), [x, y] = clear(x0, clamp(m.y, top, H - S.b - 96 * K), top), left = x < W / 2 - 1 && m.side !== 'r' || m.side === 'l', t = clamp(m.t, 0, 1), a = clamp(m.a, 0, 1), b = clamp(m.b, a, 1), none = b - a < .003 /* a man who cannot shoot has no green at all */, good = !none && t >= a && t <= b;
    if (hinting && hinting.bow) hinting.bow.style.visibility = 'hidden';                                       // the real bar takes the place of the one in the hint
    if (!shown) { shown = true; halt(meterEl); play(meterEl, [{ opacity: 0 }, { opacity: 1 }], 70, { easing: 'linear' }); }
    if (meterEl.lefty !== left) { meterEl.lefty = left; meterEl.classList.toggle('left', left); } if (good !== hot) { hot = good; meterEl.classList.toggle('hot', good); }
    meterEl.style.transform = `translate3d(${two(x - 32)}px,${two(y - 84)}px,0) scale(${two(K)})`; M.win.style.visibility = M.edge.style.visibility = none ? 'hidden' : ''; M.fill.style.strokeDasharray = dash(t); M.win.style.strokeDasharray = dash(0, a, b - a); M.edge.style.strokeDasharray = dash(0, Math.max(0, a - .022), b - a + .044); M.tip.setAttribute('transform', `rotate(${two(BOW.half - 2 * BOW.half * t)} ${BOW.cx} ${BOW.cy})`);
    if (!m.result) return;
    lastHint();
    frozen = m; const r = m.result, ok = r === 'perfect', late = r === 'late', off = m.ms === undefined ? (late ? t - b : a - t) * 400 : Math.abs(m.ms), txt = ok ? '完璧' : (off < 45 ? '少し' : '') + (late ? '遅い' : '早い'), deg = (BOW.half - 2 * BOW.half * t) * Math.PI / 180, out = left ? -1 : 1, bx = (BOW.cx + BOW.r * Math.cos(deg) - 32) * out + 32, ty = BOW.cy + BOW.r * Math.sin(deg);
    // the word: beside the mark, away from the rim; where there is no room on that side, on the other one
    const want = ok ? 35 : 28, len_ = wide(txt), room = (left ? x + (bx - 32) * K - S.l : W - S.r - x - (bx - 32) * K) / K - 30, fits = (room - 8) / len_, dir = fits >= 19 ? out : -out, fs = Math.min(want, dir === out ? fits : 99), L = lettering([txt], fs, ok ? 'ok' : 'bad', Math.min(3, (devicePixelRatio || 1) * K)), nx = bx + dir * (26 + L.w / 2), P = `translate(${two(nx)}px,${two(ty)}px) `;
    meterEl.classList.remove('hot'); meterEl.classList.add(ok ? 'perfect' : late ? 'late' : 'early'); note.replaceChildren(L.el); halt(note); halt(meterEl); const tilt = ok ? -5 : late ? 4 : -4;
    play(note, [{ opacity: 0, transform: P + `scale(.3) rotate(${tilt * 4}deg)` }, ON, { transform: P + `scale(1.28) rotate(${tilt}deg)`, offset: .5, easing: 'ease-in-out' }, { opacity: 1, transform: P + `scale(.94) rotate(${tilt}deg)`, offset: .78 }, { opacity: 1, transform: P + `rotate(${tilt}deg)` }], 230, { easing: 'cubic-bezier(.2,.7,.3,1)' });
    play(meterEl, [{ opacity: 1 }, { opacity: 1, offset: 700 / 860 }, { opacity: 0 }], 860, { easing: 'linear' }).onfinish = () => { if (frozen === m) still_(); };
    if (ok) {
      play(M.ring, [{ opacity: 1, strokeWidth: 26 }, { opacity: 0, strokeWidth: 74 }], 380, { easing: 'ease-out' }); play(M.svg, [{ transform: 'scale(1.16)' }, { transform: 'scale(.96)', offset: .4 }, { transform: 'none' }], 320, { easing: 'ease-out' });
      M.stars.forEach((s, i) => { const a = (-150 + i * 60 + (i % 2) * 14) * Math.PI / 180, R = 46 + (i % 3) * 12, q = f => `translate(${two(bx + Math.cos(a) * R * f)}px,${two(ty + Math.sin(a) * R * f + 10 * f * f)}px)`; play(s, [{ opacity: 1, transform: q(.2) + ' scale(.3)' }, { opacity: 1, transform: q(.8) + ` scale(${i % 2 ? .8 : 1.15}) rotate(${i % 2 ? 90 : -70}deg)`, offset: .45 }, { opacity: 1, transform: q(1) + ` scale(${i % 2 ? .7 : 1}) rotate(${i % 2 ? 130 : -110}deg)`, offset: .72 }, { opacity: 0, transform: q(1.12) + ` scale(0) rotate(${i % 2 ? 170 : -150}deg)` }], 620, { easing: 'cubic-bezier(.15,.7,.3,1)' }); });
    } else play(M.svg, [0, -6, 6, -5, 4, -2, 0].map(v => ({ transform: `translateX(${v}px)` })), 300, { easing: 'linear' });
  }

  // ---- replay: a small tag; the first three times also how to go on
  let reEl = null;
  function replay(on) {
    if (!on) { const r = reEl; reEl = null; if (r) play(r, [{ opacity: 1 }, { opacity: 0 }], 90, { easing: 'linear' }).onfinish = () => r.remove(); return; } if (reEl) return;
    const n = keep.get('replay', 0), more = n < 3; if (more && opt.store !== false) keep.set('replay', n + 1); reEl = el('div', 'h-re', `<div><span><i></i>リプレイ</span></div>${more ? `<p><span>${{ touch: 'タップで次へ', keys: 'スペースで次へ', pad: `${sign('square')} で次へ` }[device()]}</span></p>` : ''}`); hud.appendChild(reEl);
    pop(reEl.querySelector('span'), 0, 340); if (more) play(reEl.querySelector('p'), [{ opacity: 0 }, { opacity: 1 }], 200, { delay: 400, easing: 'linear' });
  }

  // ---- hints
  let hinting = null; const learned = new Set(keep.get('hint2', [])), shownTimes = {}, device = () => input ? input.device : matchMedia('(pointer: coarse)').matches ? 'touch' : 'keys';
  const know = id => { if (!learned.has(id)) { learned.add(id); if (opt.store !== false) keep.set('hint2', [...learned]); } };
  function lastHint() { if (hinting) { hinting.last = true; if (!hinting.box || (!hinting.done && hinting.g !== 'shoot')) clearHint(); } }   // the ball is on its way: no new hint in this possession
  function hint(kind, o = {}) {
    if (kind === 'last') { lastHint(); return !!hinting; }
    if (hinting) { clearHint(); } if (!kind) return false; const list = stepsOf(kind, men); if (!list) return false;
    const todo = list.filter(([g]) => o.all || !learned.has(kind[0] + g)).slice(0, o.all ? 99 : 3); if (!todo.length) return false;
    const h = hinting = { kind, todo, i: 0, all: !!o.all, stick: 0, box: null }, begin = () => { if (hinting === h && !h.box && !holdEl) stepHint(); }; halt(probe);
    if (checkEl.classList.contains('on')) play(probe, [{ opacity: 1 }, { opacity: 1 }], 750, { easing: 'linear' }).onfinish = begin; else begin();   // first 攻め or 守り is read, then the hint comes
    return true;
  }
  function clearHint() { const h = hinting; hinting = null; btns.classList.remove('aim'); sync(); if (h && h.box) { const b = h.box; halt(b); for (const e of b.querySelectorAll('*')) if (!e.closest('.h-cap')) halt(e); play(b, [{ opacity: 1 }, { opacity: 0 }], 120, { easing: 'linear' }).onfinish = () => b.remove(); } }
  function stepHint() {
    const h = hinting; if (!h) return; btns.classList.remove('aim'); h.bow = null; if (h.box) h.box.remove(); if (h.i >= h.todo.length) { if (h.all) h.i = 0; else { hinting = null; sync(); return; } }
    const [g, name, how] = h.todo[h.i], dev = { touch: 0, keys: 1, pad: 2 }[device()], box = h.box = el('div', 'h-hint ' + h.kind); h.g = g; h.dev = dev; h.stick = 0; h.done = false; h.busy = false;
    const cap = el('div', 'h-cap', `<div><em>${how[dev].replace(/[A-Z][A-Za-z0-9]*|[□×○△]/g, c => SIGNS[c] ? sign(SIGNS[c]) : `<b class="num">${c}</b>`)}</em><strong>${name}</strong></div>`), pad = el('div', 'h-pad'); box.append(pad, cap); if (!seen) box.style.display = 'none'; hud.appendChild(box); h.cap = cap; h.pad = pad;
    pad.innerHTML = dev === 1 ? keyboard(g) : dev === 2 ? gamepad(g) : g === 'stick' ? STICK : '<div class="h-ring"></div><div class="h-ring"></div>'; if (g === 'shoot') box.appendChild(h.bow = el('div', 'h-bow h-meter', bowSvg([.745, .15]))); if (!dev && g !== 'stick') { btns.classList.add('aim'); for (const b of SETS[side]) b.el.classList.toggle('it', b.k === g); } sync(); place(); act(g, dev, pad);
    pop(cap, 0, 340, g === 'stick' ? -7 : 7);
  }
  const key = (k, x, y, on, w = 44, cls = '') => `<div class="h-key${/^[A-Z][0-9]?$/.test(k) ? '' : ' jp'}${cls}"${on ? ' data-press' : ''} style="left:${x - w / 2}px;top:${y - 22}px;width:${w}px"><i>${SHAPE[k] ? sign(k) : k}</i></div>`, STICK = '<div class="h-base"></div><div class="h-run"></div><div class="h-knob"></div>';
  const LETTER = { cross: 'K', stop: 'K', go: 'I', back: 'L', fake: 'U', steal: 'U', pass: 'O', swap: 'O' }, BUTTON = { shoot: 'square', block: 'square', cross: 'cross', stop: 'cross', back: 'circle', fake: 'triangle', steal: 'triangle' };
  const keyboard = g => g === 'stick' ? key('W', 0, -50, 1) + key('A', -50, 0) + key('S', 0, 0) + key('D', 50, 0, 1) : LETTER[g] ? [['U', -66, -50], ['I', -16, -50], ...(men > 1 ? [['O', 34, -50]] : []), ['J', -50, 0], ['K', 0, 0], ['L', 50, 0]].map(([k, x, y]) => key(k, x, y, k === LETTER[g])).join('') : key('スペース', -40, 0, 1, 190);
  const gamepad = g => g === 'stick' ? STICK : g === 'go' || g === 'pass' || g === 'swap' ? key(g === 'go' ? 'R1' : 'L1', 0, 0, 1, 64) : [['square', -42, 0], ['triangle', 0, -42], ['circle', 42, 0], ['cross', 0, 42]].map(([k, x, y]) => key(k, x, y, k === BUTTON[g], 44, ' o')).join('');
  function place() {
    const h = hinting; if (!h || !h.box) return; const L = h.g === 'stick', keys = h.dev === 1, k = big ? 1.25 : 1, c = h.cap.style, w = h.cap.offsetWidth; h.L = L; c.left = c.right = c.top = c.bottom = 'auto'; let bx = 0, by = 0;
    if (!h.dev) {                                                                                             // touch: the real button (or the resting place of the stick) wears the ring, the plate stands above the thumb, where there is only the fence
      const l = SETS[side], q = L ? { x: rest[0], y: rest[1], r: 52 } : l.find(b => b.k === h.g) || l[0], up = L ? rest[1] - 82 : Math.min(...l.map(b => b.y - b.r)) - 16, right = Math.max(...l.map(b => b.x + b.r)), lft = Math.min(...l.map(b => b.x - b.r)), F = thumb.flip; h.pad.style.left = q.x + 'px'; h.pad.style.top = q.y + 'px';
      for (const e of h.pad.querySelectorAll('.h-ring')) e.style.cssText = `left:${-q.r}px;top:${-q.r}px;width:${2 * q.r}px;height:${2 * q.r}px`; if (L) F ? c.right = W - q.x - 52 + 'px' : c.left = q.x - 52 + 'px'; else F ? c.left = lft + 'px' : c.right = W - right + 'px'; c.bottom = H - up + 'px'; bx = F ? lft + w + 46 : right - w - 46; by = up - h.cap.offsetHeight / 2;
    } else {                                                                                                  // keys, gamepad: a drawing of them in the corner, the plate beside it
      const x = keys ? (L ? S.l + 96 : W - S.r - 112) : L ? S.l + (big ? 128 : 100) : W - S.r - (big ? 128 : 104), y = H - Math.max(S.b, 16) - (keys ? 54 : land ? 112 : 142) * k, wide_ = /shoot|block/.test(h.g); h.pad.style.left = x + 'px'; h.pad.style.top = y + 'px'; h.pad.style.transform = `scale(${k})`;
      if (keys && !land) { if (L) c.left = S.l + 18 + 'px'; else c.right = S.r + 18 + 'px'; c.top = y - 160 * k + 'px'; }
      else { const gap = keys ? (L ? 92 : wide_ ? 152 : 108) * k : (L ? 76 : 84) * k, b = clamp(L ? x + gap : x - gap - w, S.l + 8, Math.max(S.l + 8, W - S.r - 8 - w)); if (L) c.left = b + 'px'; else c.right = W - b - w + 'px'; c.top = y - 34 + 'px'; } bx = x; by = y - 120 * k;
    }
    if (h.bow) { h.bow.style.left = Math.round(bx - 32) + 'px'; h.bow.style.top = Math.round(by - 84) + 'px'; h.bow.style.transform = `scale(${h.dev ? k : .72 * k})`; }
  }
  // the movement itself, over and over: the stick goes round, a button is pressed, the shot is let go of in the green
  function act(g, dev, pad) {
    const q = s => [...pad.querySelectorAll(s)], loop = (e, kf, ms, o) => play(e, kf, ms, { iterations: Infinity, easing: 'linear', ...o });
    if (g === 'stick' && dev !== 1) {
      const ms = 3000, P = [[0, 0], [0, 0], [6, -52], [6, -52], [50, -14], [50, -14], [-34, -4], [0, 0], [0, 0]], O = [0, .1, .22, .42, .54, .68, .82, .92, 1], R = a => `rotate(${a}deg)`; h_loop(ms); loop(q('.h-knob')[0], P.map(([x, y], i) => ({ transform: `translate(${x}px,${y}px)`, offset: O[i], easing: 'cubic-bezier(.45,0,.3,1)' })), ms);
      loop(q('.h-run')[0], [{ opacity: 0, transform: R(7) }, { opacity: 0, transform: R(7), offset: .19 }, { opacity: 1, transform: R(7), offset: .22 }, { opacity: 1, transform: R(7), offset: .42 }, { opacity: 1, transform: R(74), offset: .54 }, { opacity: 1, transform: R(74), offset: .68 }, { opacity: 0, transform: R(74), offset: .71 }, { opacity: 0, transform: R(7) }], ms); return;
    }
    if (dev) {
      const ms = g === 'stick' || g === 'shoot' ? 2200 : 1500, ks = q('[data-press]'); h_loop(ms);
      ks.forEach((e, i) => { const n = ks.length, a = n > 1 ? .08 + i * .5 : .12, len = g === 'shoot' ? .44 : g === 'stick' ? .36 : .1; loop(e.firstChild, [{ transform: 'none' }, { transform: 'none', offset: a }, { transform: 'translateY(5px)', offset: a + .001 }, { transform: 'translateY(5px)', offset: a + len }, { transform: 'none', offset: a + len + .001 }, { transform: 'none' }], ms); const f = e.firstChild.appendChild(el('u')); loop(f, [{ opacity: 0 }, { opacity: 0, offset: a }, { opacity: 1, offset: a + .001 }, { opacity: 1, offset: a + len }, { opacity: 0, offset: a + len + .001 }, { opacity: 0 }], ms); });
      if (g === 'shoot') bar(hinting.bow, ms, .12, .56); return;
    }
    const [r0, r1] = q('.h-ring'), X = s => `scale(${s})`;
    if (g === 'shoot') {                                                                                      // held, and up in the green
      const ms = 2300, d = .16, u = .6; h_loop(ms); bar(hinting.bow, ms, d, u);
      loop(r0, [{ opacity: 0, transform: X(1.35) }, { opacity: 0, transform: X(1.35), offset: d - .07 }, { opacity: 1, transform: X(1.1), offset: d }, { opacity: 1, transform: X(1.1), offset: u }, { opacity: 0, transform: X(1.1), offset: u + .01 }, { opacity: 0, transform: X(1.35) }], ms);
      r1.classList.add('ok'); loop(r1, [{ opacity: 0, transform: X(1.1) }, { opacity: 0, transform: X(1.1), offset: u }, { opacity: 1, transform: X(1.1), offset: u + .005, easing: 'ease-out' }, { opacity: 0, transform: X(1.55), offset: u + .22 }, { opacity: 0, transform: X(1.1) }], ms); return;
    }
    const ms = 1500; h_loop(ms); loop(r0, [{ opacity: 1, transform: X(1.06) }, { opacity: 1, transform: X(1.13), offset: .2 }, { opacity: 1, transform: X(1.06), offset: .5 }, { opacity: 1, transform: X(1.06) }], ms); loop(r1, [{ opacity: 0, transform: X(1.06) }, { opacity: 1, transform: X(1.06), offset: .1, easing: 'ease-out' }, { opacity: 0, transform: X(1.5), offset: .62 }, { opacity: 0, transform: X(1.06) }], ms);
  }
  function bar(box, ms, d, u) {                                                                               // the meter of the game, let go of in the green
    const o = { iterations: Infinity, easing: 'linear' }, k = .82, z = two(LONG * (1 - k)), all = two(LONG), turn = v => `rotate(${BOW.half - 2 * BOW.half * v}deg)`, f = box.querySelector('.fill'), t = box.querySelector('.tip'), A = '#ff9b2f', B = '#35d07f'; f.style.strokeDasharray = `${all} ${all}`;
    play(f, [{ strokeDashoffset: all, stroke: A }, { strokeDashoffset: all, offset: d }, { strokeDashoffset: z, stroke: A, offset: u }, { strokeDashoffset: z, stroke: B, offset: u + .005 }, { strokeDashoffset: z, stroke: B, offset: .93 }, { strokeDashoffset: all, stroke: B, offset: .935 }, { strokeDashoffset: all, stroke: A }], ms, o);
    play(t, [{ transform: turn(0) }, { transform: turn(0), offset: d }, { transform: turn(k), offset: u }, { transform: turn(k), offset: .93 }, { transform: turn(0), offset: .935 }, { transform: turn(0) }], ms, o);
  }
  function h_loop(ms) {                                                                                      // a clock made of an empty animation: two rounds, then the next thing
    const h = hinting, b = h.box, c = play(b, [{ opacity: 1 }, { opacity: 1 }], ms * 2, { easing: 'linear' }); c.onfinish = () => { if (hinting !== h || h.box !== b || h.done) return; const id = h.kind[0] + h.g; shownTimes[id] = (shownTimes[id] || 0) + 1; if (!input || shownTimes[id] >= 3) know(id); h.i++; if (h.last) clearHint(); else stepHint(); };
  }
  function did(g) {
    const h = hinting; if (h && !h.done && h.g === g) {
      h.done = true; know(h.kind[0] + h.g); h.cap.classList.add('done'); h.pad.classList.add('done'); btns.classList.remove('aim'); sync(); if (h.bow) h.bow.style.visibility = 'hidden'; halt(h.cap); play(h.cap, [{ transform: 'scale(1.14) rotate(-3deg)' }, { transform: 'scale(.97)', offset: .5 }, { transform: 'none' }], 280, { once: true }); h.cap.insertAdjacentHTML('beforeend', svg('0 0 24 24', `<circle cx="12" cy="12" r="10.4" fill="#35d07f" stroke-width="2.4"/>${stroke('M7 12.6L10.6 16.2 17.2 8.4', 3.4, ` stroke="${CREAM}"`)}`, 'h-yes'));
      play(h.cap.firstChild, [{ opacity: 1 }, { opacity: 1 }], 620).onfinish = () => { if (hinting === h) { if (h.last) clearHint(); else { h.i++; stepHint(); } } };
    }
  }
  if (input && input.watch) hush.push(input.watch((list, move) => {
    if (device() !== shownDev) sync(); if (!hinting || !hinting.box || holdEl) return; const busy = !!(hinting.L && input.stick); if (busy !== hinting.busy) { hinting.busy = busy; hinting.pad.classList.toggle('busy', busy); }   // the player's own thumb is there: the one that shows it steps back
    for (const e of list) if (e.type === 'btn' && (e.k === 'shoot' ? !e.on && !e.cancelled : e.on)) did(e.k);
    const h = hinting, t = performance.now(); if (!h) return; if (h.g === 'stick' && Math.hypot(move.x, move.y) > .5) { h.stick += Math.min(50, t - (h.seen || t)); if (h.stick > 400) did('stick'); } h.seen = t;   // .4 s of walking, whatever the picture rate
  }));

  // ---- start, result, pause
  const FACES = ['sleepy', 'calm', 'fierce'];
  const pick = small => LEVELS.map(([k, n], i) => `<button type="button" class="h-lv l${i}" ${small ? `role="radio" aria-checked="${k === level}"` : `aria-current="${k === level}"`} data-l="${k}"><i></i><div>${head(1, FACES[i])}<b>${n}</b>${small ? '' : `<span>${[0, 1, 2].map(j => svg('0 0 104 104', j <= i ? ball(48, 9) : `<circle cx="52" cy="52" r="44" stroke-width="9" fill="rgba(43,26,74,.16)"/>`)).join('')}</span>`}</div></button>`).join('');
  function screen(cls, html) { const s = el('div', 'h-scr ' + cls, html); s.setAttribute('data-ui', ''); hud.appendChild(s); s.addEventListener('touchmove', e => { if (e.cancelable) e.preventDefault(); }, { passive: false }); s.addEventListener('click', e => { const b = e.target.closest('[data-l]'); if (b) { level = b.dataset.l; keep.set('level', level); for (const o of s.querySelectorAll('[data-l]')) o.setAttribute(o.hasAttribute('role') ? 'aria-checked' : 'aria-current', o === b); if (b.hasAttribute('role')) play(b.lastChild, [{ transform: 'scale(1.1) rotate(-2deg)' }, { transform: 'scale(.97)', offset: .5 }, { transform: 'none' }], 260, { once: true }); } }); return s; }
  function fit(s) { if (s) for (const e of s.querySelectorAll('[data-fit]')) { const k = Math.min(1, (W - S.l - S.r - 16) / e.offsetWidth, (H - S.t - S.b - 10) / e.offsetHeight); e.style.setProperty('--fit', two(k)); } }   // odd window shapes: smaller rather than cut off
  // a screen goes in pieces, each over its own edge after a short crouch, while the game already runs behind them. Only the full-size sheets fade
  const WAY = { 'h-duel': [['.h-id.a', -1, 0], ['.h-id.b', 1, 0], ['.h-mid2', 0, 1]], 'h-start': [['.h-logo', 0, -1], ['.h-rib', -1, 0], ['.h-team', -1, 0], ['.h-pick', 1, 0], ['.h-how', 0, 1]], 'h-over': [['.h-end', -1, 0], ['.h-foot', 1, 0]], 'h-stop': [['.h-hold', 0, 1]], 'h-pl': [['.h-vs', 0, -1], ['.h-tabs', 0, 1], ['.h-man.a', -1, 0], ['.h-man.b', 1, 0], ['.h-reset', 0, 1], ['.h-done', 0, 1]] };
  function leave(s) {
    if (!s || s.gone) return; s.gone = true; s.classList.add('gone'); const kind = s.classList[1], way = WAY[kind]; if (!way) { play(s, [{ opacity: 1 }, { opacity: 0 }], 180, { easing: 'linear' }).onfinish = () => s.remove(); return; }
    let last; for (const [q, dx, dy] of way) {
      const e = s.querySelector(q); if (!e || !e.offsetWidth) continue; const c = getComputedStyle(e).transform, T = c === 'none' ? '' : c, w = e.offsetWidth, h = e.offsetHeight, x = dx < 0 ? -(e.offsetLeft + w * 1.2) : dx && W - e.offsetLeft + w * .6, y = dy < 0 ? -(e.offsetTop + h * 1.2) : dy && H - e.offsetTop + h * .6, P = k => `translate(${two(x * k)}px,${two(y * k)}px) ${T}`;
      last = play(e, [{ transform: P(0) }, { transform: P(-.03), offset: .3, easing: 'cubic-bezier(.5,0,.9,.6)' }, { transform: P(1) }], 250, { easing: 'ease-out' });
    }
    if (kind === 'h-stop') play(s, [{ backgroundColor: 'rgba(255,241,214,.74)' }, { backgroundColor: 'rgba(255,241,214,0)' }], 180, { easing: 'linear' }); last.onfinish = () => s.remove();
  }
  let tuning = false, rated = null, startEl = null, endEl = null, holdEl = null, loadEl = null, plEl = null, shows = 0, came = -1e4; const veil = () => { bug.style.visibility = pauseBtn.style.visibility = startEl || endEl || loadEl || plEl ? 'hidden' : ''; sync(); };
  const all = (s, q) => [...s.querySelectorAll(q)];
  function loading(p) {
    if (p === null || p === undefined || p === false) { leave(loadEl); loadEl = null; veil(); return; }
    if (!loadEl) { if (startEl) return; loadEl = screen('h-load', `<div class="h-rays"></div>${logo()}<div class="h-bar"><span>読み込み中</span><u><i></i></u>${svg('0 0 104 104', ball(48, 7))}</div>`); veil(); }
    p = clamp(p, 0, 1); loadEl.style.setProperty('--p', two(p));
  }
  // the title falls together: the ones from the sides, the ball from above
  function assemble(s) { for (const e of all(s, '.h-logo > i')) { const i = +e.dataset.p, from = ['translate(-60%,0) rotate(-24deg) scale(.6)', 'translateY(60%) scale(.3)', 'translate(60%,0) rotate(24deg) scale(.6)', 'translateY(-120%) rotate(-200deg)'][i], w = [0, 130, 60, 210][i]; play(e, i === 3 ? [{ opacity: 0, transform: from, easing: 'cubic-bezier(.5,0,.9,.6)' }, ON, { transform: 'translateY(6%) scale(1.10,.88)', offset: .42, easing: 'ease-out' }, { transform: 'translateY(-15%) rotate(10deg)', offset: .62, easing: 'ease-in' }, { transform: 'translateY(2%) scale(1.04,.96)', offset: .84 }, { opacity: 1, transform: 'none' }] : [{ opacity: 0, transform: from, easing: 'cubic-bezier(.2,.7,.3,1)' }, ON, { transform: 'scale(1.09)', offset: .5, easing: 'ease-in-out' }, { transform: 'scale(.97)', offset: .76, easing: 'ease-in-out' }, { opacity: 1, transform: 'none' }], i === 3 ? 620 : 400, { delay: w, easing: 'linear', once: true }); } }
  const team = (w, host) => `<button type="button" class="h-go quiet h-team"><i></i><div>${[w?.you, w?.rival].map((p, i) => { p = player(p); return `<span class="${'ab'[i]}">${mug(i)}<em><b></b><strong class="num">${p.pos} ${p.cm}<small>cm</small></strong></em></span>`; }).join('')}</div><u>${host ? 'もどって選手をかえる' : '選手をえらぶ'}</u></button>`;
  function start(o) {
    leave(startEl); startEl = null; if (!o) { veil(); return; } leave(endEl); endEl = null; leave(plEl); plEl = null; const dev = device(), touch = dev === 'touch', was = loadEl && loadEl.querySelector('.h-logo'), had = was && [was.offsetLeft, was.offsetTop, was.offsetWidth]; loading(null); hint(null); calm();
    const how = HOW[dev].map(([k, t]) => `<span>${k === 'stick' ? ICON.stick('#ff7415') : k === 'big' ? '<i class="h-dotb"></i>' : k === 'bar' ? '<i class="h-mini"></i>' : SHAPE[k] ? sign(k) : `<kbd>${k}</kbd>`}${t}</span>`).join('');
    const s = startEl = screen('h-start', `<button type="button" class="h-all" aria-label="始める"></button>${logo()}<div class="h-rib"><span>${digits('11点で勝ち、10対10からは2点差')}</span></div>${o.onPlayers ? team(o.who, o.host) : ''}<div class="h-pick" data-fit><h3>相手の強さ</h3>${pick(false)}</div><div class="h-how">${how}</div>${touch ? `<div class="h-sign"><div>${PHONE}<p>スマホを横に<br>持ってください</p></div></div>` : ''}`); veil(); fit(s);
    const go = l => { if (startEl !== s) return; if (typeof l === 'string') { level = l; keep.set('level', l); } startEl = null; leave(s); veil(); who(); o.onStart && o.onStart(level); }; s.querySelector('.h-all').addEventListener('click', go); for (const b of all(s, '[data-l]')) b.addEventListener('click', () => go(b.dataset.l)); s.go = go;   // a level starts the game with one tap; a tap anywhere else starts with the one played last
    const duo = s.querySelector('.h-team'); if (duo) { all(duo, 'b').forEach((e, i) => { const p = player(i ? o.who?.rival : o.who?.you); e.textContent = p.name || typeOf(p).name; }); duo.addEventListener('click', () => { if (startEl === s) o.onPlayers(); }); pop(duo, 500, 360, -5); }
    if (had) { const L = s.querySelector('.h-logo'); play(L, [{ transform: `translate(${had[0] - L.offsetLeft}px,${had[1] - L.offsetTop}px) scale(${two(had[2] / L.offsetWidth)})` }, { transform: 'none' }], 560, { easing: 'cubic-bezier(.6,0,.2,1.12)', once: true }); } else assemble(s); pop(s.querySelector('.h-rib span'), 420, 360, 10); pop(s.querySelector('h3'), 120, 320, 6); all(s, '.h-lv').forEach((e, i) => play(e, [{ transform: 'translateX(135%) rotate(6deg)' }, { transform: 'translateX(-4%) rotate(-1deg)', offset: .6, easing: 'ease-in-out' }, { transform: 'none' }], 420, { delay: 160 + i * 70, once: true })); play(s.querySelector('.h-how'), [{ transform: 'translateY(260%)' }, { transform: 'translateY(-8%)', offset: .6, easing: 'ease-in-out' }, { transform: 'none' }], 360, { delay: 420, once: true });
    const ph = s.querySelector('.ph'); if (ph) play(ph, [{ transform: 'none' }, { transform: 'none', offset: .25, easing: 'cubic-bezier(.5,0,.25,1)' }, { transform: 'rotate(-90deg)', offset: .5 }, { transform: 'rotate(-90deg)', offset: .9 }, { transform: 'none' }], 2600, { iterations: Infinity, easing: 'linear' });
  }
  // before the match: the two men stand at the sides (drawn by the game, at spots()), between them the eight abilities side by side, what to go for and what to watch, and the level, which starts the match
  const GO = { sht: '外から打つと入りやすい', fin: 'ゴール下で決めやすい', hdl: '切り返しで抜きやすい', ath: '走り勝てる。ダッシュで抜く', def: '前に立てば止めやすい', reb: 'こぼれ球を取りやすい', iq: 'ブロックを合わせやすい', pas: 'フェイクにかけやすい', cm: '上から打てる。ブロックも届く' };
  const HEED = { sht: '離れると外から決められる', fin: 'ゴール下に入れると決められる', hdl: '切り返しで抜かれやすい', ath: '走り負ける。早めに下がる', def: '正面からは抜きにくい', reb: 'こぼれ球を取られやすい', iq: 'シュートを止められやすい', pas: 'フェイクにかかりやすい', cm: '上から打たれる。ブロックに注意' };
  // the greatest lead of a over b: abilities by how many parts in a hundred of the pair's strength, height by 1 cm for one part
  const total = p => p.ovr || mean(p);   // the number on his card in HOOP LIFE
  const lead = (a, b) => { const base = Math.max(30, (mean(a) + mean(b)) / 2), L = ABIL.map(([k, n]) => ({ k, n, d: a.ab[k] - b.ab[k], v: (a.ab[k] - b.ab[k]) / base * 100 })); L.push({ k: 'cm', n: '身長', d: a.cm - b.cm, v: (a.cm - b.cm) * 1.1, u: 'cm' }); L.sort((x, y) => y.v - x.v); return L[0].v >= 3 ? L[0] : null; };
  // the body, where it tells more than the abilities (v: on the scale of lead; a trait both men have cancels out). One word more when a heavy man meets a light one
  const TGO = { strong: 'ゴールへ押しこめる', light: '出足で前に出られる', wing: '離れていても手が届く', hand: 'リバウンドへ行く', leg: '高く跳んで上から決める' }, THEED = { strong: '正面からぶつからない', light: '出足が速い。少し下がって守る', wing: '離れていても手が届く', hand: 'ボールを奪いにくい', leg: '高く跳ぶ。早めに打つ' };
  const bodyOfMan = p => traitsOf(p.look || 0).slice(0, 2), chips = p => { const L = bodyOfMan(p); return L.length ? `<em class="h-bod" role="img" aria-label="${L.map(t => t.name).join('、')}">${L.map(t => bodyIcon(t.id)).join('')}</em>` : ''; };
  const edge = (a, b, l) => { const B = bodyOfMan(b).map(t => t.id), t = bodyOfMan(a).filter(t => !B.includes(t.id)).map(t => ({ t, v: t.id === 'strong' && B.includes('light') || t.id === 'light' && B.includes('strong') ? 12 : 8 })).sort((x, y) => y.v - x.v)[0]; return t && (!l || t.v > l.v) ? t : l; };
  function versus(o) {
    rated = o.rank || null; if (o.team) return clash(o); mode(1);
    leave(startEl); leave(endEl); endEl = null; leave(plEl); plEl = null; loading(null); hint(null); calm(); const P = [player(o.you), player(o.rival)], M = P.map(total), top = Math.max(1, ...P.flatMap(p => ABIL.map(([k]) => p.ab[k]))), win = d => d > 0 ? ' aw' : d < 0 ? ' bw' : '';
    const tip = (i, l) => `<p class="${'ab'[i]}"><em>${i ? '注意' : '狙い目'}</em>${l?.t ? `<b class="t">${bodyIcon(l.t.id)}${l.t.name}</b><span>${(i ? THEED : TGO)[l.t.id]}</span>` : l ? `<b>${l.n}<i class="num">+${l.d}${l.u || ''}</i></b><span>${(i ? HEED : GO)[l.k]}</span>` : `<span>${i ? '相手が大きく上回る能力はない' : '大きく勝る能力はない。フェイクで崩す'}</span>`}</p>`, up = edge(P[0], P[1], lead(P[0], P[1])), down = edge(P[1], P[0], lead(P[1], P[0]));
    const s = startEl = screen('h-duel', `${[0, 1].map(i => `<div class="h-id ${'ab'[i]}"><b></b><span class="num">${P[i].pos}<i>${P[i].cm}<small>cm</small></i>${chips(P[i])}</span></div>`).join('')}<div class="h-mid2${o.rank ? ' rk' : ''}"><div class="h-cmp"><div class="h-tot${win(M[0] - M[1])}"><b class="num">${M[0]}</b><strong><i>VS</i><small>総合</small></strong><b class="num">${M[1]}</b></div>${ABIL.map(([k, n]) => { const [a, b] = P.map(p => p.ab[k]); return `<div class="h-duo${win(a - b)}"><b class="num">${a}</b><u><s style="--v:${two(a / top)}"></s></u><span>${n}</span><u><s style="--v:${two(b / top)}"></s></u><b class="num">${b}</b></div>`; }).join('')}</div>
<div class="h-tips">${!up && !down ? '<p class="e"><em>互角</em><span>大きな差はない。腕の勝負</span></p>' : tip(0, up) + tip(1, down)}</div>${o.rank ? stake(o.rank) : `<div class="h-take${o.run ? ' run' : ''}"><h3>${o.run ? '' : '相手の強さを選ぶと試合開始'}</h3><button type="button" class="h-go quiet h-back"><i></i><div>もどる</div></button>${o.run ? '<button type="button" class="h-go h-off"><i></i><div>試合開始</div></button>' : pick(true).replace(/role="radio" aria-checked/g, 'aria-current')}</div>`}</div>`); veil(); if (o.run) s.querySelector('.h-take h3').textContent = o.run.king ? `${o.run.at}　${o.run.boss}` : o.run.boss ? `${o.run.at}　ボス　${o.run.boss}` : o.run.at;
    all(s, '.h-id b').forEach((e, i) => { e.textContent = P[i].name || (i ? '相手' : 'あなた'); }); if (o.rank) { const l = s.querySelector('.h-rk b'); if (l) l.textContent = o.rank.place ? `ランク決定戦 ${o.rank.place}/5` : o.rank.tier?.label || ''; if (o.rank.name) { const e = el('em', 'h-fr'); e.textContent = o.rank.name; s.querySelector('.h-id.b').appendChild(e); } } if (o.run?.king) { const c = s.querySelector('.h-id.b'), n = el('em', 'h-fr'); c.classList.add('kg'); n.textContent = c.querySelector('b').textContent; c.querySelector('b').textContent = '1v1 KING'; c.appendChild(n); } enter_(s, o);
  }
  // a rated match: the own rank and rate, both rates, and the one button with what it is about
  const stake = r => `<div class="h-rk"><i>${r.place ? badge('', 0) : badge(r.tier?.id, r.tier?.div)}</i><b></b>${r.place ? '' : `<span class="num">${Math.round(r.rate)}</span>`}${r.opp ? `<u>相手<span class="num">${Math.round(r.opp)}</span></u>` : ''}</div><div class="h-take run rk"><button type="button" class="h-go quiet h-back"><i></i><div>もどる</div></button><button type="button" class="h-go h-off"><i></i><div><strong>試合開始</strong><small>${`勝てば<b class="num">+${Math.abs(Math.round(r.up || 0))}</b>`}<s></s>${r.dn ? `負ければ<b class="num">-${Math.abs(Math.round(r.dn))}</b>` : '負けても減らない'}</small></div></button></div>`;
  // what both screens do before a match: the taps, and the way in
  function enter_(s, o) {
    const t0 = performance.now();
    const go = l => { if (startEl !== s || performance.now() - t0 < 350) return; if (typeof l === 'string') { level = l; keep.set('level', l); } startEl = null; leave(s); veil(); who(); o.onStart && o.onStart(level); }; for (const b of all(s, '[data-l]')) b.addEventListener('click', () => go(b.dataset.l)); s.querySelector('.h-off')?.addEventListener('click', () => go()); s.go = go; s.querySelector('.h-back').addEventListener('click', () => { if (startEl === s) o.onBack && o.onBack(); });
    const from = (e, x, y, w, ms = 360) => play(e, [{ transform: `translate(${x}%,${y}%)` }, { transform: `translate(${-x * .03}%,${-y * .03}%)`, offset: .6, easing: 'ease-in-out' }, { transform: 'none' }], ms, { delay: w, once: true }); all(s, '.h-id').forEach((e, i) => from(e, i ? 130 : -130, 0, 80)); from(s.querySelector('.h-cmp'), 0, -125, 0); from(s.querySelector('.h-take'), 0, 190, 420);
    pop(s.querySelector('.h-tot strong i'), 380, 420, -14); all(s, '.h-duo').forEach((e, i) => { for (const b of all(e, 's')) play(b, [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], 460, { delay: 320 + i * 45, easing: 'cubic-bezier(.2,.8,.2,1)', once: true }); const w = e.classList.contains('aw') ? 0 : e.classList.contains('bw') ? 1 : -1; if (w >= 0) pop(all(e, 'b')[w], 520 + i * 45, 300, 0); }); all(s, '.h-tips p').forEach((e, i) => pop(e, 860 + i * 110, 340, 3));
  }
  // the same for teams of two and three: the men stand in groups at the sides; between them the strength of the teams, who plays, and the eight abilities as means of all men
  function clash(o) {
    leave(startEl); leave(endEl); endEl = null; leave(plEl); plEl = null; loading(null); hint(null); calm(); const n = o.team.n, T = [o.team.you, o.team.rival].map(l => l.slice(0, n).map(player)), av = f => T.map(l => Math.round(l.reduce((v, p) => v + f(p), 0) / Math.max(1, l.length))), M = av(total), A = ABIL.map(([k, t]) => [t, ...av(p => p.ab[k])]), top = Math.max(1, ...A.flatMap(r => r.slice(1))), win = d => d > 0 ? ' aw' : d < 0 ? ' bw' : ''; mode(n);
    T.forEach((l, i) => l.forEach(p => { if (p.look) shelve(i, p.look); }));                                      // the faces of the score are fetched now
    const s = startEl = screen('h-duel', `${[0, 1].map(i => `<div class="h-id t ${'ab'[i]}"><b></b></div>`).join('')}<div class="h-mid2 t"><div class="h-cmp"><div class="h-tot${win(M[0] - M[1])}"><b class="num">${M[0]}</b><strong><i>${n}対${n}</i><small>総合</small></strong><b class="num">${M[1]}</b></div><div class="h-five">${T.map((l, i) => `<div class="${'ab'[i]}">${l.map(p => `<p><i class="num">${p.pos}</i><span></span>${chips(p)}<b class="num">${total(p)}</b></p>`).join('')}</div>`).join('')}</div>${A.map(([t, a, b]) => `<div class="h-duo${win(a - b)}"><b class="num">${a}</b><u><s style="--v:${two(a / top)}"></s></u><span>${t}</span><u><s style="--v:${two(b / top)}"></s></u><b class="num">${b}</b></div>`).join('')}</div>
<div class="h-take${o.run ? ' run' : ''}"><h3>${o.run ? '' : '相手の強さを選ぶと試合開始'}</h3><button type="button" class="h-go quiet h-back"><i></i><div>もどる</div></button>${o.run ? '<button type="button" class="h-go h-off"><i></i><div>試合開始</div></button>' : pick(true).replace(/role="radio" aria-checked/g, 'aria-current')}</div></div>`); veil(); if (o.run) s.querySelector('.h-take h3').textContent = o.run.king ? `${o.run.at}　${o.run.boss}` : o.run.boss ? `${o.run.at}　ボス　${o.run.boss}` : o.run.at;
    all(s, '.h-id b').forEach((e, i) => { e.textContent = o.team.names?.[i] || (i ? '相手' : 'あなた'); }); all(s, '.h-five > div').forEach((d, i) => all(d, 'span').forEach((e, j) => { e.textContent = T[i][j].name || (i ? '相手' : j ? '味方' : 'あなた'); })); all(s, '.h-five > div').forEach((d, i) => all(d, 'p').forEach((e, j) => play(e, [{ transform: `translateX(${i ? 108 : -108}%)` }, { transform: `translateX(${i ? -2 : 2}%)`, offset: .7, easing: 'ease-in-out' }, { transform: 'none' }], 300, { delay: 230 + j * 60, once: true }))); enter_(s, o);
  }
  // where the two may stand, in px of the page: the middle of each man, the line for the feet, how much room there is
  function spots() { const s = startEl?.querySelector('.h-mid2'), u = U; if (!s) return null; const top = land ? S.t + 74 * u : s.offsetTop + s.offsetHeight + 12 * u, x0 = s.offsetLeft, x1 = x0 + s.offsetWidth, y = H - S.b - 20 * u, w = land ? x0 - S.l : (W - S.l - S.r) / 2; return { a: Math.round(S.l + w * .5), b: Math.round(land ? x1 + (W - S.r - x1) * .5 : W - S.r - w * .5), y: Math.round(y), h: Math.round(y - top), w: Math.round(w) }; }
  function result(o) {
    leave(endEl); endEl = null; if (!o) { veil(); return; } leave(plEl); plEl = null; hint(null); calm(); const won = o.a > o.b, fs = (land ? 92 : 80) * U, res = o.rank && o.res || null;
    const s = endEl = screen('h-over', `<div class="h-end"><div class="h-big"></div><div class="h-fin"><div class="a">${mug(0, won ? 'joy' : 'sad')}<b class="num">${o.a}</b></div><div class="b"><b class="num">${o.b}</b>${mug(1, won ? 'sad' : 'joy')}</div></div>${o.run ? `<p>${digits(won ? o.run.king ? '1v1 KING を倒した' : o.run.day ? `${o.run.at} 勝ち` : o.run.end ? '勝ち抜き戦 制覇' : `${o.run.at} 突破` : `${o.run.at} ${Math.abs(o.a - o.b)}点差で負け`)}</p>` : o.fest ? `<p>お祭りルール（記録なし）</p>` : o.rec ? `<p>${o.team || o.mode ? `<em>${o.mode || `${o.team.n || men}対${o.team.n || men}`}</em>` : ''}${digits(`通算 ${o.rec[0]}勝 ${o.rec[1]}敗`)}</p>` : ''}${o.onPlayers && !(o.run && won) && !o.rank ? `<button type="button" class="h-chg">${o.run?.day ? 'もどる' : o.host ? 'もどって選手をかえる' : '選手をえらぶ'}</button>` : ''}</div><div class="h-foot" data-fit>${table(o.stat, o.run ? 8 : 7)}${o.rank ? res ? '<div class="h-rc"></div>' : '' : o.run ? '' : `<h3>相手の強さ</h3><div class="h-lev" role="radiogroup" aria-label="相手の強さ">${pick(true)}</div>`}<button type="button" class="h-go"><i></i><div>${o.rank ? '次の相手へ' : o.run && won ? o.run.king ? '報酬を受け取る' : o.run.end ? 'もどる' : '次へ進む' : 'もう一回'}</div></button></div>`), t0 = performance.now(); veil(); fit(s);
    const go = () => { if (endEl !== s || performance.now() - t0 < 500) return; if (o.rank || o.run && won) return o.onPlayers(); endEl = null; leave(s); show(false); veil(); who(); const n = shows; o.onAgain && o.onAgain(level); setTimeout(() => { if (shows === n && !dead) show(true); }, 500); }; s.querySelector('.h-foot .h-go').addEventListener('click', go); s.go = () => { if (!s.next || performance.now() - t0 < 500 || !s.next()) go(); }; s.querySelector('.h-chg')?.addEventListener('click', e => { e.stopPropagation(); if (endEl === s && performance.now() - t0 > 500) o.onPlayers(); });   // the old score does not come up again: the game shows the plate when the new match stands
    const L = lettering([won ? '勝ち' : '負け'], fs, won ? 'good' : 'bad'), b = s.querySelector('.h-big'), bu = burst(L.w * 1.16, L.h * 1.22, won ? 'good' : 'bad'); L.el.style.transform = `rotate(${won ? -5 : 3}deg)`; b.append(bu, L.el);
    play(bu, [{ opacity: 0, transform: 'scale(.2) rotate(-24deg)' }, ON, { transform: 'scale(1.12) rotate(3deg)', offset: .5, easing: 'ease-in-out' }, { opacity: 1, transform: 'none' }], 380, { delay: 60, once: true }); L.pics.forEach((l, i) => { for (const c of l) play(c, [{ opacity: 0, transform: `translateY(${won ? -60 : -90}%) scale(1.6) rotate(${won ? -18 : 14}deg)`, easing: 'cubic-bezier(.5,0,.9,.6)' }, ON, { transform: 'scale(1.12,.86)', offset: .45, easing: 'ease-out' }, { opacity: 1, transform: 'scale(.96,1.07)', offset: .7, easing: 'ease-in-out' }, { opacity: 1, transform: 'none' }], 420, { delay: 140 + i * 110, easing: 'linear', once: true }); });
    pop(s.querySelector('.h-fin'), 420, 380, -6); if (o.rec || o.run) pop(s.querySelector('.h-end p'), 560, 320, 6); if (!o.run && !o.rank) pop(s.querySelector('.h-foot > h3'), 500, 300, 5); if (o.stat && s.querySelector('.h-st')) pop(s.querySelector('.h-st'), 460, 320, 3); if (res) { pop(s.querySelector('.h-rc'), 540, 340, -3); climb(s, res, o.cue || (() => { })); } all(s, '.h-lv').forEach((e, i) => pop(e, 540 + i * 50, 320, 6)); pop(s.querySelector('.h-go'), 640, 420, -5);
  }
  // the numbers of the match, side by side: only rows in which something happened, the more telling ones first when there is little room
  const ROWS = [['シュート', t => t.fg[1] ? t.fg.join('/') : '0', 1, t => t.fg[0] / (t.fg[1] || 1)], ['2点', t => t.two.join('/'), 3, t => t.two[0], t => t.two[1]], ['緑', t => t.green, 2], ['ダンク', t => t.dunk, 6], ['リバウンド', t => t.reb, 7], ['ブロック', t => t.blk, 5], ['スティール', t => t.stl, 4], ['アンクルブレイク', t => t.ank, 0]];
  function table(q, most) {
    if (!q || !q.you || !q.foe) return ''; const T = [q.you, q.foe]; let L = ROWS.filter(r => r[2] === 1 || T.some(t => (r[4] || r[1])(t))); while (L.length > most) L.splice(L.indexOf(L.reduce((a, b) => b[2] > a[2] ? b : a)), 1);
    return `<div class="h-st">${L.map(([n, f, , v = f]) => { const d = v(T[0]) - v(T[1]); return `<div class="${d > 0 ? 'aw' : d < 0 ? 'bw' : ''}"><b class="num">${f(T[0])}</b><span>${digits(n)}</span><b class="num">${f(T[1])}</b></div>`; }).join('')}</div>`;
  }
  // after a rated match: the rate counts, the bar of the rank fills or falls. A new rank: the badge flies in with its word; a lower one is only changed, quietly. A tap jumps to the next stop, the button always works
  function climb(s, r, cue) {
    const c = s.querySelector('.h-rc'), A = r.a || {}, B = r.b || {}, set = r.place > 0, moved = !set && (A.id !== B.id || A.div !== B.div), up = moved && r.d > 0, share = (t, v) => typeof t.next === 'number' && isFinite(t.next) && t.next > t.lo ? clamp((v - t.lo) / (t.next - t.lo), 0, 1) : typeof t.p === 'number' && t.next ? clamp(t.p, 0, 1) : 1, sign_ = v => (v < 0 ? '-' : '+') + Math.abs(Math.round(v));
    c.innerHTML = `<div class="h-stk">${r.row >= 3 ? `<em>${digits(r.row + '連勝')}</em>` : ''}${r.best ? '<em class="be">自己最高</em>' : ''}</div><div class="h-bd"></div><div class="h-tx"><b></b><p><span class="num">${Math.round(r.from)}</span><em class="num ${r.d < 0 ? 'dn' : 'up'}">${sign_(r.d)}</em></p></div>${set ? `<div class="h-five5">${[1, 2, 3, 4, 5].map(i => `<i class="${i < r.place ? 'on' : ''}">${svg('0 0 104 104', ball(48, 9))}</i>`).join('')}</div>` : '<u><s></s></u>'}<small></small>`;
    const q = n => c.querySelector(n), bd = q('.h-bd'), name = q('.h-tx b'), num = q('.h-tx span'), diff = q('.h-tx em'), small = q('small'); let timers = [], raf = 0, stage_ = 0, cer = null; const after = (ms, f) => timers.push(setTimeout(() => { if (endEl === s && !dead) f(); }, ms));
    const wear = (t, v) => { bd.innerHTML = badge(t.id, t.div); name.textContent = t.label || t.name || ''; bar_(share(t, v)); }, bar_ = (v, was, ms) => { const e = q('u s'); if (!e) return; halt(e); e.style.transform = `scaleX(${two(v)})`; if (was !== undefined) play(e, [{ transform: `scaleX(${two(was)})` }, { transform: `scaleX(${two(v)})` }], ms, { easing: 'ease-in-out', once: true }); };
    const left_ = () => { const n = typeof B.next === 'number' && isFinite(B.next) ? Math.max(1, Math.ceil(B.next - r.to)) : 0; small.innerHTML = up ? '昇格しました' : moved ? '' : n ? digits(`次の昇格まであと${n}`) : '一番上のランク'; if (moved && !up) small.textContent = `${B.label || ''}になりました`; }, stop = () => { for (const t of timers) clearTimeout(t); timers = []; cancelAnimationFrame(raf); };
    // the three stops: 0 counting, 1 everything stands and the new rank is shown, 2 done
    const stand = () => { stop(); if (stage_) return; stage_ = 1; num.textContent = Math.round(r.to); if (set) { for (const e of all(c, '.h-five5 i')) e.classList.add('on'); all(c, '.h-five5 i').forEach((e, i) => e.classList.toggle('on', i < r.place)); if (!r.placed) { small.innerHTML = digits(`ランク決定まであと${5 - r.place}試合`); stage_ = 2; return; } return feast('placed'); } wear(B, r.to); left_(); if (up) return feast('up'); if (moved) { cue('down'); play(bd, [{ opacity: 0, transform: 'translateY(-10%)' }, { opacity: 1, transform: 'none' }], 420, { once: true }); } stage_ = 2; };
    const done = () => { if (stage_ > 1) return; stage_ = 2; stop(); const e = cer; cer = null; if (r.placed) { q('.h-five5')?.replaceWith(Object.assign(el('u'), { innerHTML: '<s></s>' })); wear(B, r.to); left_(); small.innerHTML = 'ランクが決まりました'; pop(bd, 0, 340, 8); } if (e) { e.style.pointerEvents = 'none'; play(e, [{ opacity: 1 }, { opacity: 0 }], 140, { easing: 'linear' }).onfinish = () => e.remove(); } };
    function feast(kind) {
      cer = el('div', 'h-cer ' + kind, `<div><div class="wd"></div><div class="bd">${badge(B.id, B.div)}</div><p></p></div>`); cer.querySelector('p').textContent = B.label || ''; s.appendChild(cer); cue(kind); const box_ = cer.querySelector('.wd'), word = kind === 'up' ? '昇格' : 'ランク決定', f = Math.min((kind === 'up' ? 84 : 54) * U, W * .8 / wide(word)), l = lettering([word], f, 'good'), b = burst(l.w * 1.1, l.h * 1.25, 'good'), bg = cer.querySelector('.bd'); l.el.style.transform = 'rotate(-4deg)'; box_.append(b, l.el);
      play(cer, [{ opacity: 0 }, { opacity: 1 }], 120, { easing: 'linear', once: true }); play(b, [{ opacity: 0, transform: 'scale(.2) rotate(-24deg)' }, ON, { transform: 'scale(1.12) rotate(3deg)', offset: .5, easing: 'ease-in-out' }, { opacity: 1, transform: 'none' }], 380, { delay: 420, once: true });
      l.pics.forEach((L, i) => { for (const e of L) play(e, [{ opacity: 0, transform: 'translateY(-60%) scale(1.6) rotate(-18deg)', easing: 'cubic-bezier(.5,0,.9,.6)' }, ON, { transform: 'scale(1.12,.86)', offset: .45, easing: 'ease-out' }, { opacity: 1, transform: 'scale(.96,1.07)', offset: .7, easing: 'ease-in-out' }, { opacity: 1, transform: 'none' }], 420, { delay: 500 + i * (kind === 'up' ? 110 : 60), easing: 'linear', once: true }); });
      play(bg, kind === 'up' ? [{ opacity: 0, transform: 'translateY(-160%) scale(2) rotate(-40deg)', easing: 'cubic-bezier(.5,0,.9,.6)' }, ON, { transform: 'translateY(4%) scale(1.14,.86)', offset: .5, easing: 'ease-out' }, { transform: 'translateY(-7%) scale(.95,1.08)', offset: .72, easing: 'ease-in-out' }, { opacity: 1, transform: 'none' }] : [{ opacity: 0, transform: 'scale(0) rotate(-200deg)' }, ON, { transform: 'scale(1.16) rotate(8deg)', offset: .7, easing: 'ease-in-out' }, { opacity: 1, transform: 'none' }], 520, { delay: 100, easing: 'linear', once: true }); pop(cer.querySelector('p'), 760, 320, 4); after(3600, done);
    }
    if (set) { bd.innerHTML = badge('', 0); name.textContent = 'ランク決定戦'; small.innerHTML = digits(`${r.place}/5 試合`); } else { wear(A, r.from); small.innerHTML = '&nbsp;'; }
    after(1050, () => {
      const ms = 800, t0 = performance.now(), a = share(A, r.from), b = moved ? up ? 1 : 0 : share(B, r.to); cue('count'); if (!set) bar_(b, a, ms); else { const e = all(c, '.h-five5 i')[r.place - 1]; if (e) { e.classList.add('on'); pop(e, 0, 360, 20); } } pop(diff, 0, 320, 6); diff.classList.add('on');
      const run = () => { const k = clamp((performance.now() - t0) / ms, 0, 1); num.textContent = Math.round(r.from + (r.to - r.from) * (1 - (1 - k) * (1 - k))); if (k < 1) raf = requestAnimationFrame(run); }; run(); after(ms + (moved || r.placed ? 160 : 30), stand);
    });
    s.addEventListener('click', e => { if (stage_ > 1 || e.target.closest('.h-foot .h-go')) return; if (cer) done(); else { diff.classList.add('on'); stand(); } }); s.next = () => { if (stage_ > 1) return false; if (cer) done(); else { diff.classList.add('on'); stand(); } return true; };
  }
  // ---- the two men: you at the left, the other one at the right (upright: one at a time, two tabs), the middle stays free for the picture behind
  function room() {                                                                                           // where everything stands, in px
    if (land) { const m = big ? 22 * U : 4 * U, l = Math.max(S.l, 6) + m, r = Math.max(S.r, 6) + m, w = Math.max(188 * U, Math.min(250 * U, W * .33 - Math.max(l, r))), b = clamp(S.b, 6, 10) + 2 * U /* the bar of the iPhone lies in the middle of the lower edge, the buttons in the corners */, all_ = H - S.t - 6 * U - b, h = Math.min(all_, 396 * U), t = S.t + 6 * U + (all_ - h) / 2, y = S.t + 74 * U; return { u: U, l, r, w, t, h, free: { x: l + w + 6 * U, y, w: W - l - r - 2 * w - 12 * U, h: H - Math.max(S.b, 6) - 2 * U - y } }; }
    const u = clamp(Math.min(W / 345, H / 800), .9, 2.2), w = Math.min(345 * u, W - 20 - S.l - S.r), h = 420 * u, t = H - Math.max(S.b, 10) - h, y = S.t + 76 * u, x = S.l + 8; return { u, l: S.l + (W - S.l - S.r - w) / 2, r: 0, w, t, h, free: { x, y, w: W - S.r - 8 - x, h: Math.max(40, t - 10 * u - y) } };
  }
  const stage = () => { const q = room(), f = q.free; return { x: Math.round(f.x), y: Math.round(f.y), w: Math.round(f.w), h: Math.round(f.h - 46 * q.u) }; };   // the last 46 are for the two buttons 見た目
  function seat(s) { if (!s) return; const q = room(); s.style.setProperty('--u', two(q.u) + 'px'); for (const [k, v] of [['--l', q.l], ['--r', q.r], ['--pw', q.w], ['--pt', q.t], ['--ph', q.h]]) s.style.setProperty(k, two(v) + 'px'); for (const [k, v] of [['--fx', q.free.x], ['--fw', q.free.w], ['--fy', q.free.y + q.free.h - 42 * q.u]]) s.style.setProperty(k, two(v) + 'px'); s.style.setProperty('--vs', two(Math.min(1, q.free.w / (238 * q.u)))); }
  function players(o) {
    leave(plEl); plEl = null; if (!o) { veil(); return; } leave(startEl); startEl = null; leave(endEl); endEl = null; loading(null); hint(null); calm();
    const P = [player(o.you), player(o.rival)], raw = P.map(p => ({ ...p.ab })), sel = [ABIL[0][0], ABIL[0][0]];   // raw: the abilities without their limits, so that 10 up and 10 down again gives back the same man
    const small = (cls, html, more = '') => `<button type="button" class="${cls}"${more}><i></i><div>${html}</div></button>`, row = (k, label) => `<div class="h-step ${k}">${small('h-go', PM(-1), ` data-k="${k}" data-d="-1" aria-label="${label || '能力'}を下げる"`)}<div><em>${label}</em><b class="num"></b>${k === 'cm' ? '<small>cm</small><i class="h-dunk"></i>' : ''}</div>${small('h-go', PM(1), ` data-k="${k}" data-d="1" aria-label="${label || '能力'}を上げる"`)}</div>`;
    const card = i => `<div class="h-man ${'ab'[i]}"><h3><b>${NAMES[i]}</b><strong class="num"></strong><span></span><em>変更あり</em></h3><div class="h-easy"><div class="h-row">${small('h-go h-life', 'HOOP LIFEの選手')}${small('h-go quiet h-turn', '細かく')}</div><div class="h-pos" role="radiogroup" aria-label="ポジション">${POS.map(p => small('h-lv', `<b class="num">${p.id}</b>`, ` role="radio" data-p="${p.id}"`)).join('')}</div><p></p><div class="h-types" role="radiogroup" aria-label="得意なこと">${TYPES.map(t => small('h-lv', `<b>${t.name}</b>`, ` role="radio" data-t="${t.id}"`)).join('')}</div>${row('all', '総合')}${row('cm', '身長')}</div>`
      + `<div class="h-deep" hidden><div class="h-abs">${ABIL.map(([k, n]) => small('h-lv', `<em>${n}</em><b class="num"></b><u><s></s></u>`, ` data-a="${k}"`)).join('')}</div>${row('one', '')}<p></p>${small('h-go quiet h-turn', '戻る')}</div></div>`;
    const s = plEl = screen('h-pl', `<div class="h-vs">${['a', 'b'].map((c, i) => `<div class="h-cell ${c}"></div><div class="h-face ${c}">${mug(i, 'calm', P[i].look)}</div>`).join('')}<div class="h-mid"><span>総合</span></div>${['a', 'b'].map(c => `<div class="h-n ${c}"><span class="num"></span></div>`).join('')}<div class="h-gap"></div></div><div class="h-tabs">${NAMES.map((n, i) => `<button type="button" class="${'ab'[i]}">${n}</button>`).join('')}</div>${card(0)}${card(1)}<div class="h-dress">${['a', 'b'].map(c => small('h-go ' + c, '見た目')).join('')}</div>${small('h-go quiet h-reset', 'ふたりとも元に戻す')}${small('h-go h-done', '決定')}`);
    const cards = all(s, '.h-man'), q = (i, c) => cards[i].querySelector(c), moods = ['calm', 'calm'], jump = e => { halt(e); play(e, [{ transform: 'scale(1.28)' }, { transform: 'scale(.95)', offset: .55 }, { transform: 'none' }], 200, { once: true }); }, tell = () => o.onChange && o.onChange(player(P[0]), player(P[1])), tap = () => o.onTap && o.onTap(), put = (e, v) => { v = String(v); if (e.textContent !== v) { const was = e.textContent; e.textContent = v; if (was) jump(e); } };
    let top = 300, sliding = 0; const share = v => two(Math.min(100, v / top * 100));                        // the end of the bars: the best ability of the two, in hundreds; it does not move under a sliding finger
    function paint() {
      if (!sliding) top = Math.max(300, Math.ceil(Math.max(...P.flatMap(p => ABIL.map(([k]) => p.ab[k]))) / 100) * 100); s.style.setProperty('--mark', share(BASE) + '%');
      const M = P.map(mean), d = M[0] - M[1], gap = s.querySelector('.h-gap');
      P.forEach((p, i) => {
        const c = cards[i], ab = ABIL.map(([k]) => p.ab[k]), k = sel[i], A = ABIL.find(a => a[0] === k), org = p.name ? from[i] : null, made = p.name ? !org || ABIL.every(([k]) => p.ab[k] === org.ab[k]) : pure(p), usual = p.name ? !org || p.cm === org.cm && p.pos === org.pos : tall(p); q(i, 'h3').classList.toggle('nm', !!p.name); q(i, 'h3 strong').innerHTML = `${p.pos} ${p.cm}<small>cm</small>`; q(i, 'h3 span').textContent = p.name || typeOf(p).name; q(i, 'h3 em').hidden = made && usual; q(i, '.h-easy p').textContent = posOf(p).say;
        for (const b of all(c, '[data-t]')) { const it = !p.name && b.dataset.t === p.type; b.setAttribute('aria-checked', it); b.classList.toggle('ch', it && !made); } for (const b of all(c, '[data-p]')) { b.setAttribute('aria-checked', b.dataset.p === p.pos); b.classList.toggle('ch', b.dataset.p === p.pos && !usual); }
        put(q(i, '.all .num'), M[i]); put(q(i, '.cm .num'), p.cm); const one = q(i, '.one'); if (one.k !== k) { one.k = k; one.querySelector('.num').textContent = ''; } const can = canDunk(p), word = can ? 'ダンクできる' : 'ダンクできない', name = one.querySelector('em'), leap = k === 'ath'; for (const e of [q(i, '.cm .h-dunk'), name]) { const tag = e !== name || leap; e.textContent = tag ? word : A[1]; e.classList.toggle('h-dunk', tag); e.classList.toggle('can', tag && can); }   /* with 身体能力 the tag takes the place of the name, which stands on the yellow plate */ put(one.querySelector('.num'), p.ab[k]); q(i, '.h-deep p').textContent = A[2];
        all(c, '[data-a]').forEach((b, j) => { b.setAttribute('aria-current', b.dataset.a === k); b.querySelector('.num').textContent = ab[j]; b.querySelector('s').style.transform = `scaleX(${share(ab[j]) / 100})`; });
        const end = { all: [ab.every(v => v <= AB[0]), ab.every(v => v >= AB[1])], cm: [p.cm <= CM[0], p.cm >= CM[1]], one: [p.ab[k] <= AB[0], p.ab[k] >= AB[1]] }; for (const b of all(c, '[data-d]')) b.setAttribute('aria-disabled', end[b.dataset.k][b.dataset.d > 0 ? 1 : 0]);
        const n = s.querySelector(`.h-vs .h-n.${'ab'[i]} span`); put(n, M[i]); n.classList.toggle('three', M[i] > 99); const lead = i ? -d : d, m = lead >= 40 ? 'fierce' : lead <= -40 ? 'sad' : 'calm'; if (m !== moods[i]) { moods[i] = m; s.querySelector(`.h-vs .h-face.${'ab'[i]}`).innerHTML = mug(i, m, P[i].look); }
      });
      gap.className = 'h-gap' + (d > 0 ? ' a' : d < 0 ? ' b' : ''); gap.textContent = d ? '+' + Math.abs(d) : '同じ強さ'; s.querySelector('.h-reset').setAttribute('aria-disabled', P.every(plain));
    }
    const take = (i, p) => { P[i] = player(p); raw[i] = { ...P[i].ab }; }, set = (i, k, v) => { v = clamp(v, ...AB); if (v === P[i].ab[k]) return false; raw[i][k] = P[i].ab[k] = v; paint(); tell(); return true; };
    function step(i, k, d) {                                                                                  // one step up or down; false at the end of the range
      const p = P[i]; if (plEl !== s) return false; if (k === 'one') return set(i, sel[i], p.ab[sel[i]] + 5 * d);
      if (k === 'cm') { const v = clamp(p.cm + 5 * d, ...CM); if (v === p.cm) return false; p.cm = v; } else { if (ABIL.every(([a]) => p.ab[a] === AB[d > 0 ? 1 : 0])) return false; for (const [a] of ABIL) p.ab[a] = clamp(raw[i][a] += 10 * d, ...AB); } paint(); tell(); return true;
    }
    const at_ = e => turn ? e.clientY : e.clientX, hold = (e, el_) => { try { el_.setPointerCapture(e.pointerId); } catch { } };   // turned page: to the right is downwards on the glass
    cards.forEach((c, i) => {
      for (const b of all(c, '[data-p],[data-t]')) b.addEventListener('click', () => { if (plEl !== s) return; if (b.dataset.p) P[i] = player({ ...P[i], pos: b.dataset.p, cm: undefined }); else take(i, { ...P[i], type: b.dataset.t, ab: undefined, name: undefined }); paint(); tell(); play(b.lastChild, [{ transform: 'scale(1.08) rotate(-2deg)' }, { transform: 'scale(.97)', offset: .5 }, { transform: 'none' }], 240, { once: true }); });
      for (const b of all(c, '[data-d]')) {                                                                   // at once under the finger, and again and again while it stays
        const k = b.dataset.k, d = +b.dataset.d; let id = null, t = 0, n = 0, mine = false; const off = e => { if (e.pointerId === id) { id = null; clearTimeout(t); } }, again = () => { t = id !== null && s.isConnected && !document.hidden && step(i, k, d) ? setTimeout(again, ++n > 6 && k !== 'cm' ? 45 : 120) : 0; };
        b.addEventListener('pointerdown', e => { if (id !== null || e.button) return; id = e.pointerId; mine = true; n = 0; hold(e, b); if (step(i, k, d)) t = setTimeout(again, 400); }); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(n, off);
        b.addEventListener('click', e => { if (!mine || e.detail === 0) step(i, k, d); mine = false; });       // keys and screen readers
      }
      for (const b of all(c, '[data-a]')) {                                                                   // a touch takes the ability, sliding along the plate moves its bar
        const k = b.dataset.a, pickIt = () => { if (sel[i] !== k) { sel[i] = k; paint(); tap(); } }; let id = null, x0 = 0, v0 = 0, far = false; const off = e => { if (e.pointerId !== id) return; id = null; if (far) { sliding--; far = false; paint(); } };
        b.addEventListener('pointerdown', e => { if (id !== null || e.button || plEl !== s) return; id = e.pointerId; x0 = at_(e); v0 = P[i].ab[k]; far = false; hold(e, b); pickIt(); }); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(n, off);
        b.addEventListener('pointermove', e => { if (e.pointerId !== id || plEl !== s) return; const dx = at_(e) - x0; if (!far && Math.abs(dx) < 6) return; if (!far) { far = true; sliding++; } set(i, k, Math.min(Math.max(top, v0), v0 + Math.round(dx / b.querySelector('u').offsetWidth * top / 5) * 5)); });
        b.addEventListener('click', pickIt); b.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); pickIt(); step(i, 'one', d); } });
      }
      for (const b of all(c, '.h-turn')) b.addEventListener('click', () => { const deep = q(i, '.h-deep'), easy = q(i, '.h-easy'), on = deep.hidden; deep.hidden = !on; easy.hidden = on; tap(); play(on ? deep : easy, [{ transform: `translateX(${on ? 14 : -14}%)` }, { transform: `translateX(${on ? -2 : 2}%)`, offset: .6, easing: 'ease-in-out' }, { transform: 'none' }], 200, { once: true }); });
    });
    // ---- the players of HOOP LIFE: a list to take one from, or, before there is one, how to bring them here. Everything from outside is put in as text
    let roster = o.roster && o.roster.list && o.roster.list.length ? o.roster : null, sheet = null; const same = (p, r) => p.name === r.name && p.pos === r.pos && p.cm === r.cm && ABIL.every(([k]) => p.ab[k] === r.ab[k]), origin = p => { if (!p.name || !roster) return null; const l = roster.list.filter(r => r.name === p.name); return l.find(r => same(p, r)) || l.find(r => r.pos === p.pos) || l[0] || null; }, from = P.map(origin);
    const face = i => { s.querySelector(`.h-vs .h-face.${'ab'[i]}`).innerHTML = mug(i, moods[i], P[i].look); };
    const shut = () => { const e = sheet; sheet = null; if (!e) return; const t = e.querySelector('textarea'); if (t) t.blur(); e.style.pointerEvents = 'none'; play(e.firstChild, [{ transform: 'none' }, { transform: 'translateY(115%)' }], 190, { easing: IN }).onfinish = () => e.remove(); };
    function openSheet(i) {
      if (sheet) return; const e = sheet = el('div', 'h-sheet ' + 'ab'[i], `<div class="h-box"><div class="h-top"><b>HOOP LIFEの選手</b><span></span>${small('h-go quiet h-again', '')}${small('h-go quiet h-shut', '閉じる')}</div><div class="h-body"></div></div>`), again = e.querySelector('.h-again'), body = e.querySelector('.h-body'); s.appendChild(e); let what = '', filter = '';
      for (const n of ['touchmove', 'contextmenu', 'keydown', 'keyup', 'keypress', 'paste', 'pointerdown', 'pointerup']) e.addEventListener(n, v => { v.stopPropagation(); if (v.key === 'Escape' && n === 'keydown') shut(); else if (n === 'touchmove' && v.cancelable && !v.target.closest('.h-list,textarea') || n === 'contextmenu' && !v.target.closest('textarea')) v.preventDefault(); }, { passive: false });   // nothing of it reaches the game; only the list and the code may scroll
      e.addEventListener('click', v => { if (v.target === e) { shut(); tap(); } }); e.querySelector('.h-shut').addEventListener('click', () => { shut(); tap(); }); again.addEventListener('click', () => { what === 'list' ? ask() : list(); tap(); });
      const label = t => { again.hidden = !t; again.lastChild.textContent = t; };
      function list() {
        what = 'list'; label('読み込み直す'); e.querySelector('.h-top span').textContent = roster.team || ''; body.innerHTML = `<div class="h-pos" role="radiogroup" aria-label="ポジション">${['', ...POS.map(p => p.id)].map(k => small('h-lv', k ? `<b class="num">${k}</b>` : '<b>全部</b>', ` role="radio" data-f="${k}"`)).join('')}</div><div class="h-list"></div>`;
        const L = body.lastChild, moved = drag(L), fill = () => {
          for (const b of all(body, '[data-f]')) b.setAttribute('aria-checked', b.dataset.f === filter); const F = document.createDocumentFragment(); for (const r of roster.list) if (!filter || r.pos === filter) {
            const b = el('button', 'h-one'), put_ = (tag, cls, t) => { const x = el(tag, cls); x.textContent = t; b.appendChild(x); }; b.type = 'button'; put_('b', 'num', r.pos); put_('span', '', r.name); if (r.on) put_('em', '', 'スタメン'); put_('small', '', r.cm + 'cm'); put_('strong', 'num', r.ovr ?? mean(player(r))); if (same(P[i], r)) b.setAttribute('aria-current', 'true');
            b.addEventListener('click', () => { if (sheet !== e || plEl !== s || moved()) return; take(i, { ...r, look: r.look ?? (MEN.includes(r.face) ? r.face : P[i].look) }); from[i] = r; face(i); paint(); tell(); shut(); }); F.appendChild(b);
          }
          if (!F.childNodes.length) F.appendChild(el('p', '', 'このポジションの選手はいません')); moved.stop(); L.replaceChildren(F); L.scrollTop = 0;
        };
        for (const b of all(body, '[data-f]')) b.addEventListener('click', () => { filter = b.dataset.f; fill(); tap(); }); fill();
      }
      function ask() {
        what = 'ask'; label(roster ? '一覧に戻る' : ''); body.innerHTML = `<div class="h-ask"><div><ol><li><span>HOOP LIFEを開いたまま、</span><span>機内モードにする</span></li><li><span>設定の「データの引き継ぎ」で</span><span>「引き継ぎコードを発行」を押す</span></li><li><span>「コピー」を押し、機内モードを戻して、</span><span>ここに貼り付ける</span></li></ol><p>読み取るのは名前、ポジション、身長、能力、顔の番号、装備だけです。HOOP LIFEのデータは変わりません。</p></div><div><textarea rows="3" spellcheck="false" autocomplete="off" autocapitalize="off" autocorrect="off" aria-label="引き継ぎコード" placeholder="ここに貼り付ける"></textarea><p class="h-msg" role="status"></p><div class="h-row">${small('h-go quiet h-paste', '貼り付け')}${small('h-go h-read', '読み込む')}</div></div></div>`;
        const T = body.querySelector('textarea'), msg = (t, bad) => { const m = body.querySelector('.h-msg'); m.textContent = t; m.classList.toggle('bad', !!bad); }; let busy = false;
        const read = async () => {
          if (busy) return; busy = true; T.blur(); msg('読み込み中'); let r = null, why = ''; try { r = await o.onCode(T.value); if (!r || !r.list || !r.list.length) why = 'none'; } catch (x) { why = x && x.why || 'bad'; } busy = false; if (sheet !== e || what !== 'ask' || plEl !== s) return;
          if (why) { msg(WHY[why] || WHY.bad, true); return; } roster = r; P.forEach((p, j) => { from[j] = origin(p); }); paint(); filter = ''; list();
        };
        body.querySelector('.h-read').addEventListener('click', () => { tap(); read(); });
        body.querySelector('.h-paste').addEventListener('click', async () => { let t = ''; try { t = await navigator.clipboard.readText(); } catch { } if (sheet !== e || what !== 'ask') return; if (!t) { msg('長押しして貼り付けてください', true); return; } T.value = t; msg('貼り付けました'); });
      }
      roster ? list() : ask(); play(e.firstChild, [{ transform: 'translateY(110%)' }, { transform: 'translateY(-2%)', offset: .65, easing: 'ease-in-out' }, { transform: 'none' }], 300, { once: true });
    }
    // ---- how he looks: the face, what he wears, and the place, which is the same for both. Each touch shows at once
    function dress(i) {
      if (sheet) return; const e = sheet = el('div', 'h-sheet h-wear ' + 'ab'[i], `<div class="h-box"><div class="h-top"><b>見た目</b><span>${NAMES[i]}</span><div class="h-tabs3" role="tablist">${[['look', '顔'], ['gear', '装備'], ['hall', '会場']].map(([k, n]) => small('h-lv', `<b>${n}</b>`, ` role="tab" data-tab="${k}"`)).join('')}</div>${small('h-go quiet h-shut', '決定')}</div><div class="h-list"></div></div>`), L = e.querySelector('.h-list'), moved = drag(L); s.appendChild(e);
      for (const n of ['touchmove', 'contextmenu', 'keydown', 'keyup', 'keypress', 'pointerdown', 'pointerup']) e.addEventListener(n, v => { v.stopPropagation(); if (v.key === 'Escape' && n === 'keydown') shut(); else if (n === 'touchmove' && v.cancelable && !v.target.closest('.h-list') || n === 'contextmenu') v.preventDefault(); }, { passive: false });
      e.addEventListener('click', v => { if (v.target === e) { shut(); tap(); } }); e.querySelector('.h-shut').addEventListener('click', () => { shut(); tap(); });
      const pic = (n, on, src, t, x) => `<button type="button" class="h-pic ${x || ''}" data-n="${n}" aria-pressed="${on}" aria-label="${t}">${src ? `<img src="assets/ui/${src}.webp" alt="" draggable="false">` : `<span>${x === 'drawn' ? head(i) : t}</span>`}</button>`; let tab = 'look';
      const fill = () => {
        const p = P[i], old = !p.look; for (const b of all(e, '[data-tab]')) b.setAttribute('aria-current', b.dataset.tab === tab);
        L.innerHTML = tab === 'look' ? `<div class="h-pics" data-g="look">${MEN.map(k => `<button type="button" class="h-pic round" data-n="${k}" aria-pressed="${p.look === k}" aria-label="顔 ${k}" style="${spot(k)}"></button>`).join('')}${pic(0, old, '', '元の選手', 'drawn')}</div>`
          : tab === 'gear' ? GEARS.map(([k, n]) => `<h4>${n}${old ? '<small>元の選手には付けられません</small>' : ''}</h4><div class="h-pics${old ? ' none' : ''}" data-g="${k}">${[0, 1, 2, 3, 4].map(v => pic(v, !old && p.gear[k] === v, v ? k + v : '', v ? n + v : 'なし')).join('')}</div>`).join('')
            : `<h4>会場<small>ふたり共通</small></h4><div class="h-pics h-halls" data-g="hall">${HALLS.map(([k, n]) => `<button type="button" class="h-pic" data-n="${k}" aria-pressed="${hall === k}"><img src="assets/ui/hall_${k}.webp" alt="" draggable="false"><b>${n}</b></button>`).join('')}</div>`;
      };
      const mark = g => { for (const b of all(L, `[data-g=${g}] .h-pic`)) b.setAttribute('aria-pressed', b.dataset.n === String(g === 'hall' ? hall : g === 'look' ? P[i].look : P[i].gear[g])); };
      for (const b of all(e, '[data-tab]')) b.addEventListener('click', () => { tab = b.dataset.tab; moved.stop(); fill(); L.scrollTop = 0; tap(); });
      L.addEventListener('click', v => { const b = v.target.closest('.h-pic'); if (!b || sheet !== e || plEl !== s || moved()) return; const g = b.parentNode.dataset.g, n = b.dataset.n; if (g === 'hall') { if (hall !== n) { hall = n; o.onHall && o.onHall(n); } tap(); } else if (g === 'look') { P[i].look = +n; face(i); tell(); } else { if (!P[i].look) return; P[i].gear = { ...P[i].gear, [g]: +n }; tell(); } mark(g); });
      fill(); L.querySelector('[aria-pressed=true]')?.scrollIntoView({ block: 'center' }); play(e.firstChild, [{ transform: 'translateY(110%)' }, { transform: 'translateY(-2%)', offset: .65, easing: 'ease-in-out' }, { transform: 'none' }], 300, { once: true });
    }
    let hall = o.hall; all(s, '.h-dress button').forEach((b, i) => b.addEventListener('click', () => { if (plEl === s) { dress(i); tap(); } }));
    // drawn turned, the browsers do not agree on which way a finger scrolls: then the list is moved here, with a little run after the finger is up. Gives a function: was the last touch a pull?
    function drag(p) {
      let id = null, x = 0, x0 = 0, v = 0, t = 0, run = 0, far = false, own = false; const stop = () => { cancelAnimationFrame(run); run = 0; }; p.classList.toggle('own', turn);
      p.addEventListener('pointerdown', e => { if (id !== null) return; far = !!run; stop(); if (!turn) return; id = e.pointerId; x = x0 = e.clientX; t = e.timeStamp; v = 0; own = false; });
      p.addEventListener('pointermove', e => { if (e.pointerId !== id) return; if (!own && Math.abs(e.clientX - x0) < 8) return; if (!own) { own = true; far = true; hold(e, p); x = e.clientX; } const d = e.clientX - x, w = Math.max(1, e.timeStamp - t); p.scrollTop += d; v = v * .6 + d / w * .4; x = e.clientX; t = e.timeStamp; });   // up in the page = to the right on the glass
      const end = e => { if (e.pointerId !== id) return; id = null; if (!own || e.timeStamp - t > 60) return; let last = performance.now(); const go = n => { const w = Math.min(40, n - last); last = n; p.scrollTop += v * w; v *= Math.pow(.997, w); run = Math.abs(v) > .02 && p.isConnected ? requestAnimationFrame(go) : 0; }; run = requestAnimationFrame(go); }; p.addEventListener('pointerup', end); p.addEventListener('pointercancel', end); return Object.assign(() => far, { stop });
    }
    cards.forEach((c, i) => c.querySelector('.h-life').addEventListener('click', () => { if (plEl === s) { openSheet(i); tap(); } }));
    const tabs = all(s, '.h-tabs button'), turnUp = i => { tabs.forEach((b, j) => b.setAttribute('aria-pressed', i === j)); cards.forEach((c, j) => c.classList.toggle('on', i === j)); }; tabs.forEach((b, i) => b.addEventListener('click', () => { turnUp(i); tap(); })); turnUp(0);
    s.querySelector('.h-reset').addEventListener('click', () => { if (plEl !== s || P.every(plain)) return; take(0, { look: P[0].look, gear: P[0].gear }); take(1, { look: P[1].look, gear: P[1].gear }); paint(); tell(); });
    s.go = () => { if (plEl === s && !sheet && o.onClose) o.onClose(); }; s.querySelector('.h-done').addEventListener('click', s.go); s.addEventListener('contextmenu', e => e.preventDefault());   // a long press on − or + is no question for a menu
    veil(); seat(s); paint();
    const slide = (e, x, y, w) => play(e, [{ transform: `translate(${x}%,${y}%)` }, { transform: `translate(${-x * .03}%,${-y * .03}%)`, offset: .6, easing: 'ease-in-out' }, { transform: 'none' }], 380, { delay: w, once: true }); slide(s.querySelector('.h-vs'), 0, -150, 60); cards.forEach((c, i) => slide(c, land ? i ? 125 : -125 : 0, land ? 0 : 140, i * 40)); if (!land) slide(s.querySelector('.h-tabs'), 0, 900, 0); pop(s.querySelector('.h-reset'), 260, 320, 4); pop(s.querySelector('.h-done'), 320, 380, -4);
  }
  let asleep = []; const still = on => { for (const a of asleep) a.play(); asleep = []; if (!hinting) return; if (!hinting.box) { if (!on) stepHint(); return; } hinting.box.style.visibility = on ? 'hidden' : ''; if (on) for (const a of hinting.box.getAnimations({ subtree: true })) if (a.playState === 'running') { a.pause(); asleep.push(a); } };   // the hint waits too
  function calm() {                                                                                           // nothing of the running play is left when a screen comes
    halt(meterEl); still_(); tags(null); hideCheck(); for (const q of [...live]) away(q); setClock(null);
  }
  function pause(on) {
    if (!on) { tuning = false; if (holdEl) { holdEl.classList.remove('tune', 'ask'); all(holdEl, '.h-tn, .h-sure').forEach(e => e.remove()); } leave(holdEl); holdEl = null; still(false); sync(); return; } if (holdEl) return; still(true); const dev = device();
    const cap = (k, p) => dev === 'pad' ? p === 'stick' ? ICON.stick(CREAM) : `<kbd class="o">${SHAPE[p] ? sign(p) : p}</kbd>` : `<kbd${/^[A-Z]$/.test(k) ? '' : ' class="jp"'}>${k}</kbd>`, card = i => `<div class="h-card ${'ab'[i]}"><h3>${i ? ICON.block() : svg('0 0 104 104', ball(48, 8, true))}${i ? '守り' : '攻め'}</h3>${(men > 1 ? [...TABLE.slice(0, 2), MATE_ROW, ...TABLE.slice(2)] : TABLE).filter(r => r[2 + i]).map(r => { const c = r[2 + i]; return `<div><i class="h-chip ${c[0]}">${dev === 'touch' ? ICON[c[0]](i ? '#5b8dff' : '#ff8a2b') : cap(r[0], r[1])}</i><b>${c[1]}</b><span>${c[2][dev] || c[2]}</span></div>`; }).join('')}</div>`;
    const s = holdEl = screen('h-stop', `<div class="h-hold ${dev}" data-fit><h2><span>一時停止</span></h2>${card(0)}<div class="h-col">${card(1)}<div class="h-row"><button type="button" class="h-go"><i></i><div>続ける</div></button>${dev === 'touch' ? '<button type="button" class="h-go quiet h-tb"><i></i><div>ボタンの<br>設定</div></button>' : ''}<button type="button" class="h-go quiet h-quit"><i></i><div>やめる</div></button></div></div></div>`); sync(); fit(s);
    s.querySelector('.h-go').addEventListener('click', () => { pause(false); hud_.onPause && hud_.onPause(false); }); const quit = () => { pause(false); hud_.onQuit && hud_.onQuit(); }; s.querySelector('.h-quit').addEventListener('click', () => rated ? sure(s, quit) : quit()); s.querySelector('.h-tb')?.addEventListener('click', () => tune(s)); s.go = () => s.querySelector('.h-go').click();
    play(s, [{ opacity: 0 }, { opacity: 1 }], 90, { easing: 'linear', once: true }); pop(s.querySelector('h2 span'), 60, 340, 8); all(s, '.h-card, .h-go').forEach((e, i) => play(e, [{ transform: `translateY(24px) scale(.94)` }, { transform: 'translateY(-4px) scale(1.01)', offset: .6 }, { transform: 'none' }], 260, { delay: i * 25, once: true }));
  }
  // a rated match is lost by leaving it: said once more, with the way back as the big button
  function sure(s, quit) {
    s.classList.add('ask'); const t0 = performance.now(), e = el('div', 'h-sure', `<h3>やめると負けになります</h3><p>${rated.dn ? digits(`レートが${Math.abs(Math.round(rated.dn))}下がります`) : ''}${rated.place ? 'この試合も5試合に数えます' : ''}</p><div class="h-row"><button type="button" class="h-go"><i></i><div>試合に戻る</div></button><button type="button" class="h-go quiet"><i></i><div>負けにして<br>やめる</div></button></div>`), [a, b] = all(e, 'button'); s.appendChild(e); a.addEventListener('click', () => s.go()); b.addEventListener('click', () => { if (performance.now() - t0 > 400) quit(); }); if (!e.querySelector('p').textContent) e.querySelector('p').remove(); pop(e, 0, 280, 2);
  }
  // size and side of the buttons. They stand where they will be, and can be tried: the game waits meanwhile
  function tune(s) {
    s.classList.add('tune'); tuning = true; const set = () => { if (opt.store !== false) keep.set('thumb', thumb); buttons(); mark(); }, e = el('div', 'h-tn', `<div><h3>ボタンの大きさ</h3><div role="radiogroup" aria-label="ボタンの大きさ">${['小', 'ふつう', '大'].map((n, i) => `<button type="button" class="h-lv" role="radio" data-z="${i}"><i></i><div><b>${n}</b></div></button>`).join('')}</div></div><div><button type="button" class="h-lv h-fl"><i></i><div>${svg('0 0 24 24', rope('M6.5 8H19M15 4L19 8 15 12M17.5 16.5H5M9 12.5L5 16.5 9 20.5', CREAM, 2.6, 2.8))}<b>左右を入れかえる</b></div></button><button type="button" class="h-go"><i></i><div>決定</div></button></div>`), mark = () => { for (const b of all(e, '[data-z]')) b.setAttribute('aria-checked', +b.dataset.z === thumb.size); e.querySelector('.h-fl').setAttribute('aria-current', thumb.flip); };
    s.appendChild(e); for (const b of all(e, '[data-z]')) b.addEventListener('click', () => { thumb.size = +b.dataset.z; set(); }); e.querySelector('.h-fl').addEventListener('click', () => { thumb.flip = !thumb.flip; input?.drop?.(); set(); }); e.querySelector('.h-go').addEventListener('click', () => { tuning = false; input?.drop?.(); e.remove(); s.classList.remove('tune'); sync(); }); mark(); sync(); pop(e, 0, 280, 2);
  }
  pauseBtn.addEventListener('click', () => { pauseBtn.blur(); pause(true); hud_.onPause && hud_.onPause(true); });
  const enter = e => {                                                                                       // before the game hears it: the space bar that goes on must not shoot
    if (e.repeat || (e.code !== 'Enter' && e.code !== 'Space')) return; const s = holdEl || endEl || plEl || startEl; if (!s || (document.activeElement && document.activeElement.closest('.h-lv,.quiet,.h-pl button,textarea'))) return;
    const r = s.getBoundingClientRect(), top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); if (top && !s.contains(top)) return;   // another page (credits) lies over it
    e.preventDefault(); s.go();
  };
  const show = on => {
    const was = seen; seen = !!on; shows++; if (!seen && was) calm(); for (const e of [bug, pauseBtn, meterEl, wordsEl, checkEl, tagsEl]) e.style.display = on ? '' : 'none'; if (hinting && hinting.box) hinting.box.style.display = on ? '' : 'none'; sync();
    if (seen && !was) { came = performance.now(); halt(bug); play(bug, [{ transform: 'translateY(-150%)', easing: 'cubic-bezier(.3,.6,.5,1)' }, { transform: 'translateY(10%)', offset: .6, easing: 'ease-in-out' }, { transform: 'none' }], 320, { easing: 'linear', once: true }); halt(pauseBtn); pop(pauseBtn, 60, 240, 10); deal(60); }
  };
  const size = () => layout(); addEventListener('resize', size); addEventListener('orientationchange', size); addEventListener('keydown', enter, true);

  // the moves of 1v1 KING on the button フェイク: it lights up and says which one would come now
  const fakeBtn = $('.h-btn[data-k=fake]'), fakeTxt = fakeBtn.querySelector('span'), ART = { nut: '股抜き', glass: 'アリウープ' };
  function art(k) { const was = fakeBtn.classList.contains('art'); fakeBtn.classList.toggle('art', !!k); fakeTxt.textContent = ART[k] || 'フェイク'; if (k && !was) play(fakeBtn, [{ transform: 'scale(1)' }, { transform: 'scale(1.22)', offset: .4 }, { transform: 'scale(1)' }], 220, { once: true }); }
  // the side with match point, the side on a run, a button that calls for the thumb
  const edgeOf = (c, i) => ['a', 'b'].forEach((s, k) => { cells[k].classList.toggle(c, i === k); faces[k].classList.toggle(c, i === k); }), edge_ = i => edgeOf('mp', i), flame = i => edgeOf('hot', i);
  let glowT = 0; function glow(k, ms) { const e = $(`.h-set.b .h-btn[data-k=${k}]`); if (!e) return; clearTimeout(glowT); e.classList.add('art'); glowT = setTimeout(() => e.classList.remove('art'), ms); }
  const hud_ = { el: hud, ready, art, edge: edge_, flame, glow, score, clock: setClock, stamina, meter, say, check, who, hint, replay, start, versus, spots, players, looks, mode, tags, stage, result, loading, pause, show, layout, at: k => { if (k === 'stick') return [...rest, 52]; const b = SETS[0].concat(SETS[1]).find(q => q.k === k); return b && [b.x, b.y, b.r]; }, onPause: null, onQuit: null, get level() { return level; }, get paused() { return !!holdEl; }, get hinting() { return !!hinting; },
    destroy() { if (dead) return; dead = true; clearTimeout(calmer); clearTimeout(warming); for (const f of hush) f(); removeEventListener('resize', size); removeEventListener('orientationchange', size); removeEventListener('keydown', enter, true); for (const c of $$('canvas')) c.width = c.height = 0; hud.remove(); } };
  layout(); return hud_;
}
