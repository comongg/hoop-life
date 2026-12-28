/* HOOP LIFE – three bench players, one new card. No UI dependencies or game-state writes in previews. */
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
  const lean = cards => { const d = cards.map(c => +c.h > 100 && positions.includes(c.pos) ? Math.max(-14, Math.min(14, +c.h - heights[positions.indexOf(c.pos)])) : 0); return Math.round(d.reduce((a, b) => a + b, 0) / Math.max(1, d.length)); };
  const id = c => String(c.id || (c.name + "|" + c.pos + "|" + c.ovr));
  const clamp = (v, min, max) => Math.max(min, Math.min(max, Math.round(v)));
  const skill = (c, k) => clamp(Number.isFinite(+c.st?.[k]) ? +c.st[k] : +c.ovr, 0, TOP);
  const sum = st => skills.reduce((s, k) => s + st[k], 0);
  const generation = c => c.title === "FUSION" ? clamp(+c.fusion?.generation || 1, 1, 999) : 0;
  const fail = code => { throw Object.assign(Error(code), {code}); };

  function bench(team) {
    const cards = team.coll;
    const counts = new Map();
    const locked = new Set(Object.values(team.slots || {}).filter(Boolean).map(id));
    for (const c of cards) if (c) counts.set(id(c), (counts.get(id(c)) || 0) + 1);
    return cards.filter(c => c && !c.demo && typeof c.name === "string" && c.name.trim() &&
      positions.includes(c.pos) && Number.isFinite(+c.ovr) && counts.get(id(c)) === 1 &&
      !locked.has(id(c)) && ![team.eq, team.eh, team.ew, team.ej].some(m => Object.hasOwn(m || {}, id(c))));
  }
  // v1.6.36 (owner's request): three bench players make one. The strongest is the base; the other two raise it.
  // v1.6.37 (owner: "adjust it", the first numbers let any card reach 98 in about 100 lives): a donor adds
  //   A x ((99 - base) / 30)^2 x (1 - (base - donor) / M)^2   (the last factor 0 when the donor is M or more below),
  // so a donor far below the base adds nothing and a high base grows slowly; one fusion adds at most MAX_STEP,
  // and never past CEIL above the two donors' average OVR (owner: weak players stacked forever must not make a 99).
  // Caps: no UBA player among the three -> at most 70; one UBA player and a base of 80 or less -> at most 80;
  // after that no cap. A fused card made with a UBA player counts as one (fusion.pro).
  // v1.6.41 (owner: "a little easier to rise when they cover what is missing"): a donor covers the base when the skill it
  //   passes on is above the base's own value of that skill: cover = (donor's value - base's value) / COVER, 0 to 1.
  //   Its rise is x (1 + COVER_UP x cover), and one fusion may add up to MAX_STEP + the two donors' average cover (3 to 4).
  //   The caps and the ceiling stay as they are.
  // v1.7.0 (owner: no ceiling at 99, for fusion too): from about OVR 88 on the first factor stays at TAIL^2 instead of falling to 0 at 99,
  //   so strong players can be stacked past 99 slowly; donors far below still add almost nothing, and CEIL still holds weak ones.
  const TOP = 999, TAIL = .35;
  const A = 3, M = 45, MAX_STEP = 3, CEIL = 25, CAP_NONE = 70, CAP_ONE = 80, COVER = 20, COVER_UP = .3;
  const PRO = ["UBA PLAYER", "UBA STARTER", "ALL-STAR", "SUPERSTAR", "MVP", "LEGEND", "MYTHIC", "GOAT"];
  const power = c => clamp(+c.ovr, 0, TOP);
  const pro = c => PRO.includes(c.title) || (c.title === "FUSION" && !!c.fusion?.pro);
  function trio(team, ids) {
    if (!Array.isArray(ids) || ids.length !== 3 || new Set(ids).size !== 3) fail("pair");
    const all = bench(team);
    return ids.slice().sort().map(key => all.find(c => id(c) === key) || fail("pair"));
  }
  // the skill each card passes on: the strongest card first, each its best skill not taken yet (three different skills)
  function keeps(order) {
    const kept = [];
    return order.map(d => {
      const k = skills.filter(x => !kept.includes(x)).reduce((p, x) => skill(d, x) > skill(d, p) ? x : p, skills.find(x => !kept.includes(x)));
      kept.push(k);
      return k;
    });
  }
  // what three cards can reach: the base, the uncapped value, the cap that applies, and how the two donors cover the base
  function reach(cards) {
    const order = cards.slice().sort((a, b) => power(b) - power(a) || (id(a) < id(b) ? -1 : 1));
    const base = power(order[0]), pros = cards.filter(pro).length, kept = keeps(order);
    const covers = order.slice(1).map((d, i) => {
      const k = kept[i + 1], gap = skill(d, k) - skill(order[0], k);
      return {key: id(d).slice(0, 80), skill: k, gap, cover: Math.max(0, Math.min(1, gap / COVER))};
    });
    let raw = base;
    order.slice(1).forEach((d, i) => {
      const near = Math.max(0, Math.min(1, 1 - (base - power(d)) / M));
      raw += A * Math.pow(Math.max(TAIL, (99 - base) / 30), 2) * near * near * (1 + COVER_UP * covers[i].cover);
    });
    const cover = (covers[0].cover + covers[1].cover) / 2;
    const cap = !pros ? Math.max(base, CAP_NONE) : pros < 2 && base <= CAP_ONE ? CAP_ONE : TOP;
    const ceil = Math.max(base, Math.floor((power(order[1]) + power(order[2])) / 2) + CEIL);
    return {order, base, raw: Math.min(raw, base + MAX_STEP + cover, ceil, TOP), cap, ceil, pros, kept, covers, cover};
  }
  // v1.6.41 (owner: show the chance of the rise when fusing): the OVR after fusion is one of two values, the whole part of the
  // computed value or one more, with the chance of its fraction (plan() draws it the same way); both are held by the cap and
  // the ceiling and never fall below the base. Returns the base and each possible OVR with its chance (0 to 1).
  function odds(cards) {
    const R = reach(cards), whole = Math.floor(R.raw), frac = R.raw - whole;
    const at = v => clamp(Math.min(R.cap, R.ceil, v), R.base, TOP);
    const list = [];
    for (const [ovr, p] of [[at(whole), 1 - frac], [at(whole + 1), frac]]) {
      if (p <= 0) continue;
      const same = list.find(x => x.ovr === ovr);
      if (same) same.p += p; else list.push({ovr, p});
    }
    return {base: R.base, list};
  }
  // v4.3.0 因子 (owner: "合成の因子も導入して"; the rules and numbers are Claude's): every player carries factors, a fusion mixes those of the three.
  //   A player from a life has his best skill (one star) and what his body has (one star each, by the picture of his face); a fused one has the up to
  //   three he was given (fusion.fac; cards fused before have the skills of the two strongest, one star each).
  //   Mixing: the stars of the best holder, one more when two or three hold the same factor (3 at most); those with the most stars stay, two skills and one body at most.
  //   A skill factor moves STAR_UP x OVR per star into that skill and takes it from skills without a factor, so the OVR stays; SHARP and BLUNT bound a skill
  //   (two men of OVR 200, the computer playing both: three skills at 1.25 x won 81 % against flat ones, so two and 1.2; hoop-1v1/toon/dev/factors.mjs).
  //   A body factor is the chance (BODY_P) that the new face is one with that body. Only a fusion uses all this: matches, the 1v1 and the versus see plain skills and a plain face.
  const STAR_MAX = 3, SKILL_MAX = 2, STAR_UP = .04, SHARP = 1.2, BLUNT = .8, BODY_P = [0, .4, .7, 1];
  const isBody = k => k.startsWith("b:");
  const factors = (c, traits) => {
    if (c.title === "FUSION") {
      const own = Array.isArray(c.fusion?.fac) ? c.fusion.fac : (c.fusion?.parents || []).slice(0, 2).map(x => ({k: x.skill, s: 1})), seen = new Set();
      return own.filter(f => f && typeof f.k === "string" && (isBody(f.k) || skills.includes(f.k)) && !seen.has(f.k) && seen.add(f.k)).slice(0, SKILL_MAX + 1).map(f => ({k: f.k, s: clamp(+f.s || 1, 1, STAR_MAX)}));
    }
    return [{k: skills.reduce((p, x) => skill(c, x) > skill(c, p) ? x : p), s: 1}, ...(traits ? traits(+c.face || 1, c) : []).slice(0, 2).map(t => ({k: "b:" + t, s: 1}))];
  };
  function blend(order, traits) {
    const all = [];
    for (const c of order) for (const f of factors(c, traits)) {
      const x = all.find(y => y.k === f.k);
      if (x) { x.s = Math.max(x.s, f.s); x.n++; } else all.push({k: f.k, s: f.s, n: 1});
    }
    for (const x of all) { x.up = x.n > 1 && x.s < STAR_MAX; if (x.up) x.s++; }
    let body = 0, able = 0;
    return all.sort((a, b) => b.s - a.s || b.n - a.n).filter(x => isBody(x.k) ? !body++ : able++ < SKILL_MAX);
  }
  function sharpen(st, fac, kept, target) {
    const own = fac.filter(f => !isBody(f.k)).map(f => f.k), pool = skills.filter(k => !own.includes(k) && !kept.includes(k)), low = Math.ceil(target * BLUNT);
    for (const f of fac) {
      if (isBody(f.k)) continue;
      for (let n = Math.min(Math.round(target * STAR_UP * f.s), Math.floor(target * SHARP) - st[f.k]); n > 0 && st[f.k] < TOP; n--) {
        const from = pool.reduce((p, x) => p && st[p] >= st[x] ? p : x, "");
        if (!from || st[from] <= low) return;
        st[from]--; st[f.k]++;
      }
    }
  }
  // v1.6.42 (owner: fused cards looked plain; titles only fusion gives): the ids match the 合成 rows of NICK in index.html,
  // rarest first, so the first one is the title the card shows. All are 普通 or 珍しい (no OVR bonus).
  const TITLES = [
    ["x08", f => f.gen >= 10],                                   // 十代目の継承者
    ["x07", f => f.up >= 4],                                     // 化学反応
    ["x06", f => f.cover >= .75],                                // 完全補完
    ["x05", f => f.pros === 3],                                  // UBAの血統
    ["x04", f => f.gen >= 3],                                    // 三代目
    ["x02", f => new Set(f.cards.map(c => c.pos)).size === 3],   // 三位一体
    ["x03", f => f.cards.every(c => power(c) < 50)],             // 雑草の結束
    ["x01", () => true]];                                        // 三人分の魂
  const titles = f => TITLES.filter(([, test]) => test(f)).map(([key]) => key);
  function hash(str, seed) {
    let n = seed;
    for (let i = 0; i < str.length; i++) n = Math.imul(n ^ str.charCodeAt(i), 16777619);
    n = Math.imul(n ^ n >>> 16, 2246822507);
    return (n ^ n >>> 13) >>> 0;
  }
  // the two strongest cards pass on a given name and a surname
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
  function plan(team, ids, {faces, traits}) {
    const cards = trio(team, ids);
    const seed = JSON.stringify(cards.map(id));
    let state = hash(seed, 2166136261);
    const key = "f3-" + state.toString(36) + "-" + hash(seed, 1576213973).toString(36);
    if (team.coll.concat(Object.values(team.slots || {})).some(c => c && id(c) === key)) fail("pair");
    const random = n => {
      state = (Math.imul(1664525, state) + 1013904223) >>> 0;
      return Math.floor(state / 4294967296 * n);
    };
    const R = reach(cards), [a, b, c] = R.order;
    // a fraction of an OVR point is kept as a chance of one more point, so small gains still add up
    const whole = Math.floor(R.raw), frac = R.raw - whole;
    const target = clamp(Math.min(R.cap, R.ceil, whole + (random(1000) < frac * 1000 ? 1 : 0)), R.base, TOP);
    // stats: the base's own stats, each card's best skill kept (three different skills), the rest moved to the target
    const st = Object.fromEntries(skills.map(k => [k, skill(a, k)]));
    const kept = [];
    const parents = [];
    for (const [i, d] of R.order.entries()) {
      const k = R.kept[i];
      kept.push(k);
      st[k] = Math.max(st[k], skill(d, k));
      parents.push({key:id(d).slice(0, 80), name:d.name.slice(0, 32), pos:d.pos, ovr:d.ovr, skill:k, value:skill(d, k), pro:pro(d)});
    }
    // up: all eight skills rise evenly, so the kept skills stay strong points; down: only the other five fall,
    // and a kept skill never drops below the value its card gave
    let difference = target * 8 - sum(st);
    const free = skills.filter(x => !kept.includes(x));
    const offset = random(skills.length);
    for (const pool of difference > 0 ? [skills] : [free, kept]) {
      for (let i = 0; difference && i < 1600; i++) {
        const x = pool[(offset + i) % pool.length], d = Math.sign(difference);
        if (st[x] + d < 0 || st[x] + d > TOP || (d < 0 && kept.includes(x) && st[x] + d < parents[kept.indexOf(x)].value)) continue;
        st[x] += d;
        difference -= d;
      }
    }
    const fac = blend(R.order, traits);
    sharpen(st, fac, kept, target);
    const ovr = Math.round(sum(st) / 8);
    if (ovr > TOP || ovr > Math.max(R.cap, R.base)) fail("invalid");
    const pick = (pool, blocked) => {
      const n = random(pool.length);
      for (let i = 0; i < pool.length; i++) {
        const v = pool[(i + n) % pool.length];
        if (!blocked.includes(v)) return v;
      }
      fail("pool");
    };
    // the body factor: a face with that body by its chance, otherwise one without it
    const every = Array.from({length:faces}, (_, i) => i + 1), body = fac.find(f => isBody(f.k));
    const has = n => traits(n).includes(body.k.slice(2)), given = body && traits ? random(1000) < BODY_P[body.s] * 1000 : false;
    const face = pick(body && traits ? every.filter(n => has(n) === given) : every, cards.map(x => +x.face));
    const name = inheritedName(a, b);
    // position: random (owner's request); height follows the new position
    const index = random(positions.length);
    // v3.0.0: tall parents have tall children: the three hand on how far they stand above or below the usual height of their positions
    const h = clamp(heights[index] + lean(cards) + random(7) - 3, 155, 234);
    const talent = x => clamp(+x.talent || 3, 1, 6);
    const gen = Math.max(...cards.map(generation)) + 1;
    const path = parents.map(x => x.name + " から " + labels[skills.indexOf(x.skill)] + " " + x.value + " を継承");
    const nks = titles({gen, up:ovr - R.base, cover:R.cover, pros:R.pros, cards});
    return {id:key, name, face, h, pos:positions[index], st, ovr, ...(a.aby ? {aby:1} : {}), title:"FUSION", nk:nks[0], nks,
      talent:Math.round(cards.reduce((s, x) => s + talent(x), 0) / 3), type:"合成", path, awards:[], tour:[],
      note:"合成選手・第" + gen + "世代", fusion:{parents, generation:gen, natural:ovr, pro:R.pros > 0, fac:fac.map(f => ({k:f.k, s:f.s}))}};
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
    // the fusion titles count in the title book in the same single write
    const nkc = {...(before.nkc && typeof before.nkc === "object" && !Array.isArray(before.nkc) ? before.nkc : {})};
    for (const k of card.nks) nkc[k] = Math.max(0, Math.floor(+nkc[k] || 0)) + 1;
    const raw = JSON.stringify({...before, nkc, coll:[card, ...before.coll.filter((_, i) => keep(latest.coll[i]))]});
    if (storage.getItem(key) !== expected) fail("stale");
    storage.setItem(key, raw);
    return {card, coll, raw, nkc};
  }
  return Object.freeze({lean, heights:Object.fromEntries(positions.map((k, i) => [k, heights[i]])), bench, id, plan, commit, reach, odds, trio, pro, factors, blend, BODY_P, STAR_UP, CAP_NONE, CAP_ONE, MAX_STEP, CEIL, COVER, COVER_UP, TITLE_IDS:TITLES.map(x => x[0])});
});
