/* HOOP LIFE ▸ 装備 (v2.5.0, owner: more than badges, and in each kind one that is really rare). A starter wears one of each kind: a badge and shoes add
   OVR, a wristband raises the chance that a win gives equipment. Pure data and rules, no screen. The table of items a win gives (DROP in index.html, agreed
   with the owner) is not touched: equipment comes from a second roll of its own.
   Levels count from 1. The last level of each kind is the legend: it only comes from a roll, it is never bought, merged or sold.
   v2.5.1 (owner: something that only making players gives): the uniform. A finished player rolls for it, a win never does, and it raises the OVR of the
   one who wears it by a percentage of his own OVR (rounded up), so it is worth more on a stronger player */
(function (root) {
  "use strict";
  const KIND = {
    b: { nm: "バッジ", keys: ["b", "s", "g", "r", "d"], val: [1, 2, 3, 5, 10] },
    h: { nm: "シューズ", keys: ["h1", "h2", "h3", "h4"], val: [1, 2, 4, 8] },
    w: { nm: "リストバンド", keys: ["w1", "w2", "w3", "w4"], val: [1, 2, 3, 10] },
    j: { nm: "ユニフォーム", keys: ["j1", "j2", "j3", "j4"], val: [3, 5, 8, 20] }
  };
  const kinds = Object.keys(KIND), LEGEND = ["d", "h4", "w4", "j4"], WINL = LEGEND.slice(0, 3);
  const ITEM = {
    d: ["ダイヤモンドバッジ", "+10", 10],
    h1: ["練習用シューズ", "+1", 1], h2: ["試合用シューズ", "+2", 2], h3: ["シグネチャーシューズ", "+4", 4], h4: ["天翔ける伝説の一足", "+8", 8],
    w1: ["コットンバンド", "+1%", 1], w2: ["勝負のバンド", "+2%", 2], w3: ["王者のバンド", "+3%", 3], w4: ["勝利の女神のバンド", "+10%", 10],
    j1: ["練習用ユニフォーム", "+3%", 3], j2: ["試合用ユニフォーム", "+5%", 5], j3: ["エースのユニフォーム", "+8%", 8], j4: ["永久欠番のユニフォーム", "+20%", 20]
  };
  const PIC = { d: "badge5", h1: "shoe1", h2: "shoe2", h3: "shoe3", h4: "shoe4", w1: "band1", w2: "band2", w3: "band3", w4: "band4", j1: "uni1", j2: "uni2", j3: "uni3", j4: "uni4" };
  /* percent for one win: p shoes or a wristband (the wristbands worn add to it), l each of the three legends a win can give */
  const ROLL = { dn: { p: 10, l: .1, lv: [80, 18, 2] }, eq: { p: 18, l: .15, lv: [60, 32, 8] }, up: { p: 28, l: .3, lv: [40, 40, 20] } };
  /* percent for one finished player, by how far the life went: hs up to 高校 (one who gave up as well), col 大学, uba, star UBA with ALL-STAR or higher.
     p a uniform of level 1 to 3, l the legend. Wristbands do not count here. v2.5.2 (owner): rarer and stronger than in v2.5.1 */
  const LIFE = { hs: { p: 5, l: .1, lv: [90, 10, 0] }, col: { p: 10, l: .3, lv: [75, 22, 3] }, uba: { p: 20, l: 1, lv: [50, 38, 12] }, star: { p: 35, l: 2.5, lv: [30, 45, 25] } };
  const STAR = ["ALL-STAR", "SUPERSTAR", "MVP", "LEGEND", "MYTHIC", "GOAT"], lifeTier = (title, uba, col) => uba ? (STAR.includes(title) ? "star" : "uba") : col ? "col" : "hs";
  const level = (T, y) => { for (let i = 0; i < 3; i++) { if (y < T.lv[i]) return i; y -= T.lv[i]; } return 0; };
  function lifeRoll(tier, R) { const T = LIFE[tier]; if (!T) return ""; const x = R() * 100; return x < T.l ? "j4" : x < T.l + T.p ? KIND.j.keys[level(T, R() * 100)] : ""; }
  const kindOf = k => kinds.find(q => KIND[q].keys.includes(k)) || "", levelOf = k => { const q = kindOf(k); return q ? KIND[q].keys.indexOf(k) + 1 : 0; };
  const keyOf = (q, L) => KIND[q].keys[L - 1] || "", val = (q, L) => KIND[q].val[L - 1] || 0;
  const chance = (tier, luck) => Math.min(90, ROLL[tier].p + (luck || 0));
  function roll(tier, luck, R) {
    const T = ROLL[tier]; if (!T) return ""; let x = R() * 100;
    for (const k of WINL) { if (x < T.l) return k; x -= T.l; }
    if (x >= chance(tier, luck)) return "";
    const q = R() < .5 ? "h" : "w"; return KIND[q].keys[level(T, R() * 100)];
  }
  /* what a friend's device is told: three digits for a starter (badge, shoes, wristband) and, on its own so that a game that is still open in v2.5.0
     reads the three as before, one for the uniform */
  const code = L => L.slice(0, 3).map(x => x || 0).join(""), decode = (s, u) => /^[0-5][0-4][0-4]$/.test(s) ? [...s, /^[0-4]$/.test(u) ? u : 0].map(Number) : null;
  const pct = (L, o) => Math.ceil(o * val("j", L[3]) / 100), ovr = (L, o) => val("b", L[0]) + val("h", L[1]) + pct(L, o || 0);
  /* the player's own OVR when he shows t with L on; 0 when no OVR gives t */
  const bare = (L, t) => { let o = t - val("b", L[0]) - val("h", L[1]); while (o > 0 && o + ovr(L, o) > t) o--; return o > 0 && o + ovr(L, o) === t ? o : 0; };
  const api = { KIND, kinds, LEGEND, ITEM, PIC, ROLL, LIFE, kindOf, levelOf, keyOf, val, chance, roll, lifeTier, lifeRoll, code, decode, pct, ovr, bare }; if (typeof module === "object" && module.exports) module.exports = api; else root.HoopEquip = api;
})(typeof window === "undefined" ? globalThis : window);
