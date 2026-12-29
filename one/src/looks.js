import { MEN, HAIR, KIT } from './faces.js?v=b023d04197'; import { bodyOf } from './body.js?v=b023d04197';
// how the players of HOOP LIFE look as men of four heads: one entry for each face picture (its number in img/face), 1 … 141. Data only; src/figureC.js builds the man from it. The six of the trial are written out here, the others are lines in faces.js; a new player is one more line there
// hair: a shape (assets/figC/hair_<shape>.bin), hairCol / rootCol: colours (hairL: the lighter strands), skin: index in SKIN, beard, band (headband), glasses, ring (ear): extras, mood: how he looks when nothing happens (stern | cool | grin | smirk | smile: with closed lips), moods: { focus: 'smirk' }: his own face for a mood, body: see body.js,
// kit: the jersey of his picture: main, trim, line; pipe: the three stripes round neck and arms from the skin on (edge, wide one, thin one), num2: outline of the number, mark: a drawing on the chest
// face: only what differs from FACE0. eye: x, y: place, w: half length, h: height of the opening, tilt: outer corner higher, iris; brow: y: height, tilt: inner end lower, w: length, th: thickness, kink; nose, lips: 0 … 1, mouth: [height, half width]; jaw, chin, wide: the shape of the head, 1 = as modelled. Centimetres
// gear (not part of the look): { h, w, j } = levels 0 … 4 of shoes, wristband and uniform he wears, 0 = the plain ones that go with his kit
export const SKIN = ['#fcb87e', '#dd9862', '#cb8052', '#b3683c', '#a46644'], SKIN_SHADE = ['#cb7f4e', '#a5663f', '#8f5235', '#784127', '#6d3f2a'];   // in the light, in the shade: from the pictures
export const FACE0 = { eye: { x: 7.6, y: 2.5, w: 4.3, h: 3.1, tilt: .10, open: 1, iris: '#4a2c22' }, brow: { y: 6.1, tilt: .32, w: 5.0, th: 1.15, kink: .6, gap: 0 }, nose: 1, lips: 0, mouth: [-10.6, 4.6], frown: 0, jaw: 1, chin: 1, wide: 1 };
export const LOOKS = {
  3: { hair: 'messy', hairCol: '#2b2936', hairL: '#3f3d50', skin: 0, mood: 'stern', kit: { main: '#b82c2c', trim: '#ffffff', line: '#1c1c26', num: 3, pipe: ['#ffffff', '#1c1c26', '#ffffff'] }, face: { eye: { w: 4.35, h: 2.65, tilt: .15, iris: '#5a3024' }, brow: { y: 5.4, tilt: .42, th: 1.02, w: 5.2 }, nose: .85, mouth: [-10.9, 4.4], frown: 1, jaw: .89, chin: 1, wide: .97 } },
  4: { hair: 'dreads', hairCol: '#4a3026', hairL: '#6d4a37', hairD: '#2a1a18', skin: 3, mood: 'stern', band: '#f1f0f2', beard: 'goatee', kit: { main: '#573180', trim: '#f4b52a', line: '#ffffff', num: 4, pipe: ['#ffffff', '#f7b62c', '#2c1a4c'], num2: '#ffffff' }, face: { eye: { h: 2.55, w: 4.3, tilt: .10, iris: '#3a2420' }, brow: { y: 5.5, tilt: .32, th: 1.30 }, nose: 1.22, lips: .8, mouth: [-10.7, 4.7], frown: 1, jaw: 1.0, chin: 1 } },
  12: { hair: 'fadecurl', hairCol: '#f4d38a', hairL: '#ffefb4', hairD: '#c08a3c', rootCol: '#4a3626', shave: '#6a4a38', browCol: '#3a2822', skin: 1, mood: 'grin', moods: { focus: 'smirk' }, ring: '#ffffff', kit: { main: '#573387', trim: '#ffffff', line: '#2a2a7c', num: 12, pipe: ['#2a2668', '#f4f1f8', '#2a2668'], num2: '#2a2668' }, face: { eye: { h: 2.6, w: 4.4, tilt: .12, iris: '#3c2620' }, brow: { y: 6.0, tilt: .20, th: 1.15, kink: 1.0 }, nose: .95, lips: .35, mouth: [-10.0, 6.4], jaw: .97 } },
  29: { hair: 'afro2', hairCol: '#38292a', hairL: '#59443f', hairD: '#1e1518', shave: '#4c2f26', skin: 2, mood: 'cool', beard: 'goatee', kit: { main: '#fcc23c', trim: '#ffffff', line: '#2a2a3c', num: 29, pipe: ['#1e1c26', '#ffffff', '#1e1c26'], num2: '#1e1c26' }, face: { eye: { h: 2.6, w: 4.4, tilt: .10, iris: '#33211e' }, brow: { y: 6.1, tilt: .24, th: 1.32, w: 5.2, kink: .9 }, nose: 1.08, lips: .7, mouth: [-10.5, 4.6], jaw: .97 } },
  41: { hair: 'wavy', hairCol: '#352f39', hairL: '#4d434f', skin: 0, mood: 'cool', glasses: ['#39435c', '#c6d2e0'], kit: { main: '#f1eef6', trim: '#4d2b86', line: '#4d2b86', num: 41, pipe: ['#4d2b86', '#4d2b86', '#f1eef6'], num2: '#cfc4e6', mark: 'swoosh', dark: '#cbc6da' }, face: { eye: { h: 2.65, w: 4.35, tilt: .11, iris: '#3c2c2c' }, brow: { y: 6.7, tilt: .20, th: .92 }, nose: .85, mouth: [-10.8, 3.9], jaw: .89, wide: .97 } },
  79: { hair: 'shortcurl', hairCol: '#31272a', hairL: '#4c3c3e', hairD: '#1a1416', shave: '#46302a', skin: 4, mood: 'stern', kit: { main: '#2b3a68', trim: '#f8c02c', line: '#f4b52a', num: 79, pipe: ['#1a2448', '#fbc42e', '#1a2448'], num2: '#1a2448' }, face: { eye: { h: 2.45, w: 4.2, x: 7.9, tilt: .06, iris: '#2e1e1c' }, brow: { y: 5.3, tilt: .36, th: 1.50, w: 5.3 }, nose: 1.55, lips: 1, mouth: [-10.6, 5.9], frown: 1, jaw: 1.30, wide: 1.09 } },
};
// a line of faces.js -> an entry like those above. Only what the man has is written into it
const FACE = ['nose', 'lips', 'mouth', 'down', 'jaw', 'chin', 'wide', 'frown', 'askew'], mixed = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
function entry(n, [hair, h, skinCol, kit, eye, brow, { iris, mark, side, ...o }]) {
  const [m, t, p] = kit.split('/'), main = KIT[m], trim = KIT[t], white = main === KIT.W, dark = mixed(main, '#140a28', .45), face = { askew: -1, calm: 1, eye: { h: eye[0], w: eye[1], tilt: eye[2], iris: iris || FACE0.eye.iris }, brow: { y: brow[0], tilt: brow[1], th: brow[2], w: brow[3], kink: brow[4] } }, look = {}; for (const k in o) (FACE.includes(k) ? face : look)[k] = k === 'down' ? o[k] * .4 : o[k];
  const K = { main, trim, line: white ? trim : dark, num: n % 100, pipe: p ? p.split(' ').map(k => KIT[k]) : white ? [trim, trim, main] : [dark, trim, dark], num2: white ? mixed(trim, '#ffffff', .72) : dark }; if (white) K.dark = '#cbc6da'; if (mark) K.mark = mark; if (side) K.side = side; const [a, b, c] = Array.isArray(h) ? h : HAIR[h];
  return { hair, hairCol: a, hairL: b, ...(c && { hairD: c }), skinCol, mood: 'stern', ...(look.mood === 'grin' && { moods: { focus: 'smile' } }), ...look, kit: K, face };
}
for (const n in MEN) LOOKS[n] ||= entry(+n, MEN[n]);
for (const n in LOOKS) LOOKS[n].body = bodyOf(+n);   // thickness, shoulders, length of arms and legs, hands: body.js, the only place where they stand
export const GEAR = { h: 4, w: 4, j: 4 };
// thickness of the parts of the body: trunk [side, depth] at waist and chest, neck, collar and trap: how far the collar goes out and the shoulders rise to the neck (metres), upper arm, forearm, leg, hand, shoe
export const BUILDS = {
  slim: { waist: [.88, .91], chest: [.93, .92], neck: 1.0, collar: 0, trap: .002, arm: .79, fore: .82, leg: .84, hand: .95, foot: .96 },
  mid: { waist: [.98, 1], chest: [1.05, 1.04], neck: 1.45, collar: .008, trap: .014, arm: 1.08, fore: 1.04, leg: 1.02, hand: 1, foot: 1 },
  big: { waist: [1.25, 1.32], chest: [1.27, 1.27], neck: 2.25, collar: .034, trap: .036, arm: 1.46, fore: 1.34, leg: 1.27, hand: 1.09, foot: 1.06 },
};
// ---- the items of HOOP LIFE. A colour is '#rrggbb', '*#rrggbb' = gold (it glints), or a run of colours { ax: axis, a, b: from … to in metres, c: [...], fx: 1 = shimmers }. Level 0 is made from the kit of the man
const G = '*#ffbe2e', GD = '#c9790f', RAIN = ['#ff6f7d', '#ffb13d', '#ffe84a', '#4be08c', '#35c8ff', '#8a6bff', '#f06bf0'];
export const SHOES = [null,
  { shoe: '#f3f3f6', toe: '#ffffff', heel: '#e2e3ea', sole: '#ffffff', soleD: '#7f8492', soleB: '#8b90a0', collar: '#7f8492', tongue: '#8b90a0', lace: '#ffffff', side: 'slash', sideCol: '#7f8492' },
  { shoe: '#2f7df0', toe: '#ffffff', heel: '#f4f6fb', sole: '#ffffff', soleD: '#2f7df0', soleB: '#2f7df0', collar: '#eef1f8', tongue: '#ffffff', lace: '#ffffff', side: 'slash', sideCol: '#ffffff' },
  { shoe: '#2b2c36', toe: '#33343f', heel: G, sole: G, soleD: '#23242c', soleB: '#2b2c36', collar: G, tongue: G, lace: '*#ffd257', side: 'bolt', sideCol: '#ffc531', gloss: 1 },
  { shoe: { ax: 'z', a: -.09, b: .17, c: ['#1f9be8', '#48d6f2', '#5cb8ff', '#b07bff', '#ff62c8'], fx: 1 }, toe: { ax: 'z', a: .10, b: .22, c: ['#ff62c8', '#9fd8ff', '#ffffff'], fx: 1 }, heel: '#29b4ee', sole: '#ffffff', soleD: G, soleB: { ax: 'z', a: -.09, b: .22, c: RAIN, fx: 1 }, collar: '#f6f8ff', tongue: '#28b2f0', lace: '#ffffff', side: 'bolt', sideCol: '#ffc531', wing: G, gloss: 1 }];
export const WRISTS = [null,
  { a: '#f4f4f7', b: '#e23a34', part: 'badge', badge: '#ffffff', sign: 'star', signCol: '#e23a34' }, { a: '#2a72ee', b: '#dfe4ee', part: 'badge', badge: '#2a72ee', sign: 'bolt', signCol: '#ffffff' },
  { a: G, b: '#2b2c38', part: 'crown', gem: '#e5383b' }, { a: G, b: { ax: 'r', c: [...RAIN, RAIN[0]], fx: 1 }, part: 'star', gem: '#ffffff' }];
export const UNIFORMS = [null,
  { main: '#f3f3f7', dark: '#c9cbd6', side: '#8a8f9d', pipe: ['#7d8291', '#8a8f9d', '#8a8f9d'], hem: '#8a8f9d', num: '#6f7483', num2: '#ffffff' }, { main: '#f5f7fc', dark: '#c6d0e8', side: '#2f7df0', pipe: ['#2f7df0', '#2f7df0', '#2f7df0'], hem: '#2f7df0', num: '#2f7df0', num2: '#ffffff' },
  { main: '#2c2d37', dark: '#17171f', side: G, pipe: [G, G, GD], hem: G, num: 'gold', num2: '#0f0f16', sign: 'stars' },
  { main: { ax: 'y', a: 1.30, b: .52, c: ['#f07be6', '#a45cf0', '#6a55ee', '#4f6cf6', '#4f8cff'], fx: 1 }, dark: '#4a2fc0', side: { ax: 'y', a: 1.18, b: .50, c: ['#ff7ad0', '#5fe0ff', '#4be08c', '#ffe84a', '#ffb13d', '#ff6f7d'], fx: 1 }, pipe: [G, G, '#ffffff'], hem: G, num: '#ffffff', num2: 'gold', sign: 'crown' },
  { main: { ax: 'y', a: 1.32, b: .50, c: ['#3a0b12', '#15121b', '#0c0b12'] }, dark: '#08070c', side: { ax: 'y', a: 1.18, b: .50, c: ['#ffd76a', '#e5383b', '#7d0f1c'], fx: 1 }, pipe: [G, G, '#e5383b'], hem: G, num: 'gold', num2: '#e5383b', sign: 'crown' }];   // 5: only 1v1 KING wears it (king.js)

// ---- 1 against 1: both wear the colour of their own picture, and two in red cannot be told apart. The other one then takes his second set: white with his colour, or his colour (navy if that does not help) against a man in white
const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), lab = c => { const [r, g, l] = hex(c).map(v => (v /= 255) > .04045 ? ((v + .055) / 1.055) ** 2.4 : v / 12.92), f = v => v > .008856 ? Math.cbrt(v) : 7.787 * v + 16 / 116, x = f((.4124 * r + .3576 * g + .1805 * l) / .9505), y = f(.2126 * r + .7152 * g + .0722 * l), z = f((.0193 * r + .1192 * g + .9505 * l) / 1.089); return [116 * y - 16, 500 * (x - y), 200 * (y - z)]; }, gap = (a, b) => { const A = lab(a), B = lab(b); return Math.hypot(A[0] - B[0], A[1] - B[1], A[2] - B[2]); }, SAME = 30;
const shown = p => { const m = UNIFORMS[p.gear?.j]?.main ?? LOOKS[p.look].kit.main; return typeof m === 'string' ? m.replace('*', '') : null; };
export function lookOf(who, i) { const L = kitOf(who, i), p = who[i]; return L && p.bt ? { ...L, body: bodyOf(p.look, p.bt) } : L; }
function kitOf(who, i) {
  const p = who[i], L = LOOKS[p.look], o = who[1 - i]; if (i !== 1 || !L || !LOOKS[o?.look] || p.gear?.j) return L; const you = shown(o), K = L.kit; if (!you || gap(you, K.main) >= SAME) return L;
  const own = K.trim, light = hex(you).reduce((a, b) => a + b) > 560, main = !light ? '#f4f1f7' : gap(you, own) > 45 ? own : '#2b3a68', ink = light ? '#ffffff' : hex(K.main).reduce((a, b) => a + b) > 560 ? '#2b3a68' : K.main;
  return { ...L, kit: { main, trim: ink, line: ink, num: K.num, pipe: [ink, ink, main], num2: light ? '#140a28' : '#ffffff', ...(!light && { dark: '#cbc6da' }) } };
}
