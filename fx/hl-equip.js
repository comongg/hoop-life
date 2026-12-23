/* HOOP LIFE ▸ 装備 (v2.5.0, owner: more than badges, and in each kind one that is really rare). A starter wears one of each kind: a badge and shoes add
   OVR, a wristband raises the chance that a win gives equipment. Pure data and rules, no screen. The table of items a win gives (DROP in index.html, agreed
   with the owner) is not touched: equipment comes from a second roll of its own.
   Levels count from 1. The last level of each kind is the legend: it only comes from a win, it is never bought, merged or sold */
(function (root) {
  "use strict";
  const KIND = {
    b: { nm: "バッジ", keys: ["b", "s", "g", "r", "d"], val: [1, 2, 3, 5, 10] },
    h: { nm: "シューズ", keys: ["h1", "h2", "h3", "h4"], val: [1, 2, 4, 8] },
    w: { nm: "リストバンド", keys: ["w1", "w2", "w3", "w4"], val: [1, 2, 3, 10] }
  };
  const kinds = Object.keys(KIND), LEGEND = ["d", "h4", "w4"];
  const ITEM = {
    d: ["ダイヤモンドバッジ", "+10", 10],
    h1: ["練習用シューズ", "+1", 1], h2: ["試合用シューズ", "+2", 2], h3: ["シグネチャーシューズ", "+4", 4], h4: ["天翔ける伝説の一足", "+8", 8],
    w1: ["コットンバンド", "+1%", 1], w2: ["勝負のバンド", "+2%", 2], w3: ["王者のバンド", "+3%", 3], w4: ["勝利の女神のバンド", "+10%", 10]
  };
  const PIC = { d: "badge5", h1: "shoe1", h2: "shoe2", h3: "shoe3", h4: "shoe4", w1: "band1", w2: "band2", w3: "band3", w4: "band4" };
  /* percent for one win: p shoes or a wristband (the wristbands worn add to it), l each of the three legends */
  const ROLL = { dn: { p: 10, l: .1, lv: [80, 18, 2] }, eq: { p: 18, l: .15, lv: [60, 32, 8] }, up: { p: 28, l: .3, lv: [40, 40, 20] } };
  const kindOf = k => kinds.find(q => KIND[q].keys.includes(k)) || "", levelOf = k => { const q = kindOf(k); return q ? KIND[q].keys.indexOf(k) + 1 : 0; };
  const keyOf = (q, L) => KIND[q].keys[L - 1] || "", val = (q, L) => KIND[q].val[L - 1] || 0;
  const chance = (tier, luck) => Math.min(90, ROLL[tier].p + (luck || 0));
  function roll(tier, luck, R) {
    const T = ROLL[tier]; if (!T) return ""; let x = R() * 100;
    for (const k of LEGEND) { if (x < T.l) return k; x -= T.l; }
    if (x >= chance(tier, luck)) return "";
    const q = R() < .5 ? "h" : "w"; let y = R() * 100; for (let i = 0; i < 3; i++) { if (y < T.lv[i]) return KIND[q].keys[i]; y -= T.lv[i]; } return KIND[q].keys[0];
  }
  /* what a friend's device is told: three digits for a starter (badge, shoes, wristband) */
  const code = L => L.map(x => x || 0).join(""), decode = s => /^[0-5][0-4][0-4]$/.test(s) ? [...s].map(Number) : null;
  const ovr = L => val("b", L[0]) + val("h", L[1]);
  const api = { KIND, kinds, LEGEND, ITEM, PIC, ROLL, kindOf, levelOf, keyOf, val, chance, roll, code, decode, ovr }; if (typeof module === "object" && module.exports) module.exports = api; else root.HoopEquip = api;
})(typeof window === "undefined" ? globalThis : window);
