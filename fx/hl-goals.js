/* HOOP LIFE ▸ 目標 (v1.8.0): things to aim at over many lives. A goal reads one counter; reaching it gives practice points or opens a court
   (a new way to play, not more strength). Pure data and rules, no screen. The save keeps { n: counters, d: goals already taken }. */
(function (root) {
  "use strict";
  /* [id, text, counter, needed, reward: { court } or { pp }] */
  const L = [
    ["l3", "人生を3回終える", "lives", 3, { court: "beach" }], ["b1", "虹のリングに通算3回入れる", "rb", 3, { court: "roof" }], ["c40", "40コンボ", "combo", 40, { court: "neon" }],
    ["h5", "選手を5人、大学に進学させる", "col", 5, { court: "moon" }], ["u3", "選手を3人、UBA に入れる", "uba", 3, { court: "legend" }],
    ["u1", "選手を UBA に入れる", "uba", 1, { pp: 8 }], ["u10", "選手を10人、UBA に入れる", "uba", 10, { pp: 20 }], ["u30", "選手を30人、UBA に入れる", "uba", 30, { pp: 40 }],
    ["l10", "人生を10回終える", "lives", 10, { pp: 5 }], ["l30", "人生を30回終える", "lives", 30, { pp: 10 }], ["l100", "人生を100回終える", "lives", 100, { pp: 25 }], ["l300", "人生を300回終える", "lives", 300, { pp: 50 }],
    ["b10", "虹のリングに通算10回入れる", "rb", 10, { pp: 8 }], ["b30", "虹のリングに通算30回入れる", "rb", 30, { pp: 15 }], ["b100", "虹のリングに通算100回入れる", "rb", 100, { pp: 40 }],
    ["g50", "金のリングに通算50回入れる", "gd", 50, { pp: 5 }], ["g200", "金のリングに通算200回入れる", "gd", 200, { pp: 10 }], ["g1000", "金のリングに通算1000回入れる", "gd", 1000, { pp: 30 }],
    ["c70", "70コンボ", "combo", 70, { pp: 10 }], ["c120", "120コンボ", "combo", 120, { pp: 25 }],
    ["y40", "1年で能力を合計40伸ばす", "year", 40, { pp: 4 }], ["y70", "1年で能力を合計70伸ばす", "year", 70, { pp: 10 }], ["y110", "1年で能力を合計110伸ばす", "year", 110, { pp: 25 }],
    ["n5", "1球も外さない年を通算5回", "clean", 5, { pp: 6 }], ["n30", "1球も外さない年を通算30回", "clean", 30, { pp: 15 }],
    ["s10", "リングを通算10回昇格させる", "up", 10, { pp: 5 }], ["s60", "リングを通算60回昇格させる", "up", 60, { pp: 15 }],
    ["o60", "OVR 60 の選手を育てる", "ovr", 60, { pp: 4 }], ["o80", "OVR 80 の選手を育てる", "ovr", 80, { pp: 10 }], ["o100", "OVR 100 の選手を育てる", "ovr", 100, { pp: 25 }], ["o120", "OVR 120 の選手を育てる", "ovr", 120, { pp: 50 }],
    ["t12", "12種類の特訓を全部選ぶ", "trn", 12, { pp: 8 }], ["e7", "1回の人生でギアを7個集める", "gears", 7, { pp: 12 }], ["e8", "8種類のギアを使う", "gear", 8, { pp: 6 }], ["e16", "16種類のギアを使う", "gear", 16, { pp: 20 }], ["e20", "伝説も入れて20種類のギアを全部使う", "gear", 20, { pp: 40 }],
    ["k3", "3つのコートで UBA に行く", "crt", 3, { pp: 15 }], ["k6", "全部のコートで UBA に行く", "crt", 6, { pp: 50 }],
    ["p1", "素質1の選手を UBA に入れる", "low", 1, { pp: 25 }], ["q10", "挫折を10回見届ける", "quit", 10, { pp: 8 }],
    ["w10", "対戦で10勝", "win", 10, { pp: 5 }], ["w50", "対戦で50勝", "win", 50, { pp: 15 }], ["w200", "対戦で200勝", "win", 200, { pp: 40 }],
    ["m6", "6体のボスを全部倒す", "boss", 6, { pp: 20 }], ["m11", "防衛戦 Lv5 に勝つ", "boss", 11, { pp: 15 }], ["m26", "防衛戦 Lv20 に勝つ", "boss", 26, { pp: 40 }],
    ["d3", "今日の挑戦に3日出る", "day", 3, { pp: 8 }], ["d15", "今日の挑戦に15日出る", "day", 15, { pp: 25 }], ["dg", "今日の挑戦で金メダル", "dgold", 1, { pp: 15 }], ["dg7", "今日の挑戦で金メダルを7回", "dgold", 7, { pp: 40 }]
  ];
  const GOALS = L.map(([id, t, k, need, rw]) => ({ id, t, k, need, rw })), BY = Object.fromEntries(GOALS.map(g => [g.id, g])), MAX = new Set(["combo", "year", "ovr", "boss", "trn", "crt", "gear", "gears"]);
  const int = v => Math.max(0, Math.min(1e7, Math.floor(+v || 0)));
  function norm(g) { const n = {}, s = g && typeof g === "object" && !Array.isArray(g) ? g : {}, c = s.n && typeof s.n === "object" ? s.n : {}; for (const G of GOALS) if (int(c[G.k])) n[G.k] = int(c[G.k]); const list = (v, ok) => Array.isArray(v) ? [...new Set(v.filter(ok))] : []; return { n, d: list(s.d, x => Object.prototype.hasOwnProperty.call(BY, x)), tr: list(s.tr, x => typeof x === "string" && x.length < 8).slice(0, 20), cu: list(s.cu, x => typeof x === "string" && x.length < 10).slice(0, 12), gr: list(s.gr, x => typeof x === "string" && x.length < 8).slice(0, 40), v: s.v ? 1 : 0 }; }
  /* counters that only grow are added to, the others keep their highest */
  function add(g, k, v) { v = int(v); if (!v) return; g.n[k] = MAX.has(k) ? Math.max(g.n[k] || 0, v) : (g.n[k] || 0) + v; }
  const val = (g, G) => Math.min(G.need, g.n[G.k] || 0), reached = (g, G) => (g.n[G.k] || 0) >= G.need;
  /* reached and not taken yet */
  const ready = g => GOALS.filter(G => !g.d.includes(G.id) && reached(g, G));
  /* the next ones to show: only the lowest open step of each counter, courts first, then the nearest */
  function next(g, m) { const seen = new Set(), o = []; for (const G of [...GOALS].sort((a, b) => a.need - b.need)) { if (g.d.includes(G.id) || reached(g, G) || seen.has(G.k) && !G.rw.court) continue; if (!G.rw.court) seen.add(G.k); o.push(G); } return o.sort((a, b) => (val(g, b) / b.need + (b.rw.court ? .3 : 0)) - (val(g, a) / a.need + (a.rw.court ? .3 : 0))).slice(0, m || 99); }
  const api = { GOALS, BY, norm, add, val, reached, ready, next }; if (typeof module === "object" && module.exports) module.exports = api; else root.HoopGoals = api;
})(typeof window === "undefined" ? globalThis : window);
