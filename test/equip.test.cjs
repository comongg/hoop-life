// node --test test/equip.test.cjs
const test = require('node:test'), assert = require('node:assert'), E = require('../fx/hl-equip.js');
test('each kind has a legend at its last level, and every item a name, a value and a picture', () => {
  for (const q of E.kinds) { const K = E.KIND[q]; assert.equal(K.keys.length, K.val.length); assert.ok(E.LEGEND.includes(K.keys.at(-1))); K.keys.forEach((k, i) => { assert.equal(E.kindOf(k), q); assert.equal(E.levelOf(k), i + 1); assert.equal(E.keyOf(q, i + 1), k); if (E.ITEM[k]) { assert.equal(E.ITEM[k][2], K.val[i]); assert.ok(E.PIC[k]); } }); }
  assert.equal(E.kindOf('t'), ''); assert.equal(E.keyOf('b', 0), ''); assert.equal(E.val('h', 0), 0);
});
test('the roll gives what the table says, and wristbands raise shoes and wristbands only', () => {
  for (const [tier, luck] of [['dn', 0], ['eq', 0], ['up', 0], ['up', 50], ['dn', 13]]) {
    const N = 400000, c = {}; for (let i = 0; i < N; i++) { const k = E.roll(tier, luck, Math.random); c[k || '-'] = (c[k || '-'] || 0) + 1; }
    const T = E.ROLL[tier], pc = k => 100 * (c[k] || 0) / N, near = (a, b, m) => assert.ok(Math.abs(a - b) < 4 * Math.sqrt(b * (100 - b) / N) + .01, m + ' ' + a + ' for ' + b);
    for (const k of ['d', 'h4', 'w4']) near(pc(k), T.l, tier + ' ' + k);
    const p = E.chance(tier, luck); for (const q of ['h', 'w']) for (let i = 0; i < 3; i++) near(pc(E.KIND[q].keys[i]), p / 2 * T.lv[i] / 100, tier + q + (i + 1));
    for (const k of ['b', 's', 'g', 'r', ...E.KIND.j.keys]) assert.equal(c[k] || 0, 0, k);
  }
  assert.equal(E.roll('', 0, Math.random), '');
});
test('what a friend is told reads back, and nothing odd does', () => { for (const L of [[0, 0, 0, 0], [5, 4, 4, 4], [3, 0, 2, 1]]) assert.deepEqual(E.decode(E.code(L), String(L[3])), L); assert.deepEqual(E.decode('544'), [5, 4, 4, 0]); assert.deepEqual(E.decode('544', '9'), [5, 4, 4, 0]); for (const s of ['', '6', '600', '050', '00', '0000', 'abc', undefined]) assert.equal(E.decode(s), null); assert.equal(E.ovr([5, 4, 4, 0], 80), 18); assert.equal(E.ovr([0, 0, 4, 0], 80), 0); assert.equal(E.ovr([5, 4, 4, 4], 80), 34); assert.equal(E.ovr([0, 0, 0, 1], 41), 2); });
test('a uniform only comes from a finished player, and nothing else does', () => {
  assert.deepEqual([['HIGH SCHOOL PLAYER'], ['YOUTH PLAYER'], ['SEMI-PRO', false, true], ['PRO PLAYER', false, true], ['UBA PLAYER', true, true], ['UBA STARTER', true], ['ALL-STAR', true], ['GOAT', true, true]].map(a => E.lifeTier(...a)), ['hs', 'hs', 'col', 'col', 'uba', 'uba', 'star', 'star']);
  let last = null; for (const tier of ['hs', 'col', 'uba', 'star']) { const T = E.LIFE[tier], N = 400000, c = {}; for (let i = 0; i < N; i++) { const k = E.lifeRoll(tier, Math.random); c[k || '-'] = (c[k || '-'] || 0) + 1; }
    const want = { j1: T.p * T.lv[0] / 100, j2: T.p * T.lv[1] / 100, j3: T.p * T.lv[2] / 100, j4: T.l }; assert.equal(T.lv.reduce((a, b) => a + b), 100);
    for (const [k, w] of Object.entries(want)) assert.ok(Math.abs(100 * (c[k] || 0) / N - w) <= 4 * Math.sqrt(w * (100 - w) / N) + .001, tier + k); assert.ok(Object.keys(c).every(k => k === '-' || k[0] === 'j'));
    if (last) assert.ok(T.p > last.p && T.l > last.l); last = T; }
  assert.equal(E.lifeRoll('', Math.random), '');
});
test('the own OVR comes back from what is shown, for every OVR and every set', () => { for (let b = 0; b < 6; b++) for (let h = 0; h < 5; h++) for (let j = 0; j < 5; j++) for (let o = 1; o <= 999; o++) { const L = [b, h, 0, j]; if (E.bare(L, o + E.ovr(L, o)) !== o) assert.fail(L + ' ' + o); } assert.equal(E.bare([5, 0, 0, 0], 8), 0); });
