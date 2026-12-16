/* HOOP LIFE – two bench players, one new card. No UI dependencies or game-state writes in previews. */
(function (root, factory) {
  "use strict";
  const fusion = factory();
  if (typeof module === "object" && module.exports) module.exports = fusion;
  else root.HoopFusion = fusion;
})(globalThis, function () {
  "use strict";
  const skills = ["fin", "sht", "hdl", "pas", "def", "reb", "ath", "iq"];
  const labels = ["決定力", "シュート", "ドリブル", "パス", "守備", "リバウンド", "身体能力", "IQ"];
  const positions = ["PG", "SG", "SF", "PF", "C"];
  const heights = [186, 193, 200, 205, 211];
  const id = c => String(c.id || (c.name + "|" + c.pos + "|" + c.ovr));
  const clamp = (v, min, max) => Math.max(min, Math.min(max, Math.round(v)));
  const skill = (c, k) => clamp(Number.isFinite(+c.st?.[k]) ? +c.st[k] : +c.ovr, 0, 99);
  const sum = st => skills.reduce((s, k) => s + st[k], 0);
  const grade = c => clamp(+c.ovr - (+c.nb || 0), 0, 99);
  const generation = c => c.title === "FUSION" ? clamp(+c.fusion?.generation || 1, 1, 999) : 0;
  const natural = c => generation(c) && Number.isFinite(c.fusion?.natural) ? clamp(c.fusion.natural, 0, 99) : grade(c);
  const fail = code => { throw Object.assign(Error(code), {code}); };

  function bench(team) {
    const cards = team.coll;
    const counts = new Map();
    const locked = new Set(Object.values(team.slots || {}).filter(Boolean).map(id));
    for (const c of cards) if (c) counts.set(id(c), (counts.get(id(c)) || 0) + 1);
    return cards.filter(c => c && !c.demo && typeof c.name === "string" && c.name.trim() &&
      positions.includes(c.pos) && Number.isFinite(+c.ovr) && counts.get(id(c)) === 1 &&
      !locked.has(id(c)) && !Object.hasOwn(team.eq || {}, id(c)));
  }
  function pair(team, ids) {
    if (!Array.isArray(ids) || ids.length !== 2 || ids[0] === ids[1]) fail("pair");
    const all = bench(team);
    return ids.slice().sort().map(key => all.find(c => id(c) === key) || fail("pair"));
  }
  // When both players specialize in one stat, maximize the two distinct contributions together.
  function traits(a, b) {
    let best = -Infinity, result;
    for (const k of skills) for (const l of skills) {
      if (k === l) continue;
      const score = 4 * (skill(a, k) + skill(b, l)) - skill(b, k) - skill(a, l);
      if (score > best) { best = score; result = [k, l]; }
    }
    return result;
  }
  function hash(str, seed) {
    let n = seed;
    for (let i = 0; i < str.length; i++) n = Math.imul(n ^ str.charCodeAt(i), 16777619);
    n = Math.imul(n ^ n >>> 16, 2246822507);
    return (n ^ n >>> 13) >>> 0;
  }
  // pair() has already put the two cards in a stable order, independent of tap order.
  function inheritedName(a, b) {
    const parts = name => name.trim().split(/[\s・･·]+/u).filter(Boolean);
    const left = parts(a.name), right = parts(b.name);
    const blocked = [left.join("・"), right.join("・"), a.name.trim(), b.name.trim()];
    const short = (s, n) => [...s].slice(0, n).join("");
    const first = left[0], last = right.at(-1);
    // Shared first or last names can make both ordinary swaps identical to a donor.
    for (const [x, y] of [[first, last], [right[0], left.at(-1)], [first, right[0]], [left.at(-1), last]]) {
      if (!x || !y || x === y) continue;
      const prefix = short(x, Math.max(8, 15 - [...y].length));
      const name = prefix + "・" + short(y, 15 - [...prefix].length);
      if (!blocked.includes(name)) return name;
    }
    // A full namesake gets a generational suffix, never an unrelated random name.
    const base = left.join("・") || right.join("・") || "ルーキー";
    for (const suffix of [" Jr.", " II", " III"]) {
      const name = short(base, 16 - suffix.length) + suffix;
      if (!blocked.includes(name)) return name;
    }
  }
  function plan(team, ids, {faces}) {
    const [a, b] = pair(team, ids);
    const seed = JSON.stringify([id(a), id(b)]);
    let state = hash(seed, 2166136261);
    const key = "f1-" + state.toString(36) + "-" + hash(seed, 1576213973).toString(36);
    if (team.coll.concat(Object.values(team.slots || {})).some(c => c && id(c) === key)) fail("pair");
    const random = n => {
      state = (Math.imul(1664525, state) + 1013904223) >>> 0;
      return Math.floor(state / 4294967296 * n);
    };
    const gen = Math.max(generation(a), generation(b)) + 1;
    const base = Math.max(natural(a), natural(b));
    const [k, l] = traits(a, b);
    const st = {[k]: skill(a, k), [l]: skill(b, l)};
    const mixed = skills.filter(x => x !== k && x !== l);
    const donor = (c, sk) => ({name:c.name.slice(0, 32), pos:c.pos, ovr:c.ovr, skill:sk, value:skill(c, sk)});
    const parents = [donor(a,k), donor(b,l)];
    // Other six traits are a blend, not the maxima. Shift their combined budget evenly
    // so a long chain of merges cannot indefinitely stack extra OVR or nickname bonuses.
    const avg = Math.round((grade(a) + grade(b)) / 2);
    const upper = Math.min(99, base + 4, avg + (gen === 1 ? 4 : gen === 2 ? 2 : 1));
    const contrast = st[k] - skill(b, k) + st[l] - skill(a, l);
    const bonus = 1 + (contrast >= 15 ? 1 : 0) + (contrast >= 35 ? 1 : 0) + random(2);
    const target = Math.min(upper, avg + bonus);
    for (const x of mixed) {
      const weight = (36 + random(29)) / 100;
      st[x] = clamp(skill(a, x) * weight + skill(b, x) * (1 - weight) + random(5) - 2, 0, 99);
    }
    let difference = target * 8 - sum(st);
    const offset = random(mixed.length);
    for (let i = 0; difference && i < 600; i++) {
      const x = mixed[(offset + i) % mixed.length], d = Math.sign(difference);
      if (st[x] + d < 0 || st[x] + d > 99) continue;
      st[x] += d;
      difference -= d;
    }
    const ovr = Math.round(sum(st) / 8);
    if (ovr > upper) fail("invalid");
    const pick = (pool, blocked) => {
      const n = random(pool.length);
      for (let i = 0; i < pool.length; i++) {
        const v = pool[(i + n) % pool.length];
        if (!blocked.includes(v)) return v;
      }
      fail("pool");
    };
    const face = pick(Array.from({length:faces}, (_, i) => i + 1), [+a.face, +b.face]);
    random(1); // Preserve the old name draw so position and height stay unchanged.
    const name = inheritedName(a, b);
    const center = (positions.indexOf(a.pos) + positions.indexOf(b.pos)) / 2;
    const index = Math.floor(center) + (center % 1 ? random(2) : 0);
    const height = c => clamp(+c.h || heights[positions.indexOf(c.pos)], 150, 240);
    const h = clamp((height(a) + height(b) + heights[index]) / 3 + random(5) - 2, 155, 234);
    const talent = c => clamp(+c.talent || 3, 1, 6);
    const path = parents.map(c => c.name + " から " + labels[skills.indexOf(c.skill)] + " " + c.value + " を継承");
    return {id:key, name, face, h, pos:positions[index], st, ovr, title:"FUSION",
      talent:Math.round((talent(a) + talent(b)) / 2), type:"合成", path, awards:[], tour:[],
      note:"合成選手・第" + gen + "世代", fusion:{parents, generation:gen, natural:base}};
  }
  // Validate both the page snapshot and the actual persisted roster. One setItem, no
  // in-place splice or backup writes: an exception leaves the live team untouched.
  function commit(storage, key, expected, team, ids, options, normalize = t => t) {
    if (!expected || storage.getItem(key) !== expected) fail("stale");
    const before = JSON.parse(expected);
    if (!Array.isArray(before.coll)) fail("invalid");
    const latest = normalize(JSON.parse(expected));
    if (latest.coll.length !== before.coll.length) fail("invalid");
    const card = plan(team, ids, options);
    if (JSON.stringify(card) !== JSON.stringify(plan(latest, ids, options))) fail("stale");
    const keep = c => !ids.includes(id(c));
    const coll = [card, ...team.coll.filter(keep)];
    const raw = JSON.stringify({...before, coll:[card, ...before.coll.filter((_, i) => keep(latest.coll[i]))]});
    if (storage.getItem(key) !== expected) fail("stale");
    storage.setItem(key, raw);
    return {card, coll, raw};
  }
  return Object.freeze({bench, id, plan, commit});
});
