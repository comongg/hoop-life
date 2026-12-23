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
    for (const k of E.LEGEND) near(pc(k), T.l, tier + ' ' + k);
    const p = E.chance(tier, luck); for (const q of ['h', 'w']) for (let i = 0; i < 3; i++) near(pc(E.KIND[q].keys[i]), p / 2 * T.lv[i] / 100, tier + q + (i + 1));
    for (const k of ['b', 's', 'g', 'r']) assert.equal(c[k] || 0, 0);
  }
  assert.equal(E.roll('', 0, Math.random), '');
});
test('what a friend is told reads back, and nothing odd does', () => { for (const L of [[0, 0, 0], [5, 4, 4], [3, 0, 2]]) assert.deepEqual(E.decode(E.code(L)), L); for (const s of ['', '6', '600', '050', '00', '0000', 'abc', undefined]) assert.equal(E.decode(s), null); assert.equal(E.ovr([5, 4, 4]), 18); assert.equal(E.ovr([0, 0, 4]), 0); });
