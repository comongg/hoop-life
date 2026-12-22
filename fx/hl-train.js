/* HOOP LIFE ▸ 特訓とボール落としの1年 (v1.7.0): at the start of each of the five stages of a life the player picks one of three training
   cards, and what was picked changes the board of ボール落とし. Pure rules only (no screen, no save), so the game, the tests and the balance
   simulation read the same numbers. T is the list of the cards picked so far, one a stage.
   plan() says what a year is played with: whose balls fall (sk, skills 0..7), the board (gold, gr, gates, map: fx/drop/physics.js), what the
   six hoops pay (V), what the last ball is worth (money) and how many hits on the star lift the hoops (need). */
(function (root) {
  "use strict";
  const STAGES = ["es", "ms", "hs", "col", "nba"], AB = ["fin", "sht", "hdl", "pas", "def", "reb", "ath", "iq"];
  const V = { es: [0, 1, 2, 3, 6, 15], ms: [0, 1, 2, 3, 6, 15], hs: [0, 1, 2, 3, 6, 15], col: [0, 1, 2, 3, 6, 15], nba: [0, 1, 2, 3, 6, 15] };
  /* the four schools (ln): two skills get the balls of others; picking the same one again adds balls (LV, by how many times) */
  const LV = [0, 0, 1, 1, 2];
  /* the defence gets harder with the stage (v2.0.0): so many of the white, then the blue hoops become empty ones, on average; the gears of the life make up for it */
  const Z = { es: .3, ms: 1.7, hs: 3.6, col: 6, nba: 7 };
  const CARDS = {
    sht: { nm: "シュート漬け", ln: 1, up: ["sht", "fin"], d: "シュートと決定力の球が増える", c: "ほかの球が減る" },
    hdl: { nm: "ハンドリング地獄", ln: 1, up: ["hdl", "pas"], d: "ドリブルとパスの球が増える", c: "ほかの球が減る" },
    def: { nm: "守備職人", ln: 1, up: ["def", "reb"], d: "守備とリバウンドの球が増える", c: "ほかの球が減る" },
    bod: { nm: "走り込みと座学", ln: 1, up: ["ath", "iq"], d: "身体能力と IQ の球が増える", c: "ほかの球が減る" },
    base: { nm: "基礎の反復", d: "0 のリングが全部白に上がる", c: "金は赤に、青は白に下がる" },
    bet: { nm: "一発勝負", d: "青のリングが金に変わる", c: "白のリングが全部 0 になる" },
    gate: { nm: "二人組", d: "×2の輪が2つになる", c: "球が1つ減る" },
    star: { nm: "星をつかめ", d: "星2回でリングが昇格する", c: "" },
    mny: { nm: "勝負強さ", d: "最後の金の球が4倍になる", c: "球が1つ減る" },
    early: { nm: "前倒し", d: "この時期は球が2つ増える", c: "次の時期は2つ減る" },
    late: { nm: "下積み", d: "次の時期に球が3つ増える", c: "この時期は2つ減る" },
    foe: { nm: "宿敵を探す", d: "大会にライバルが必ず現れる（素質+1）", c: "この時期は球が1つ減る" }
  };
  const cur = T => T && T.length ? T[T.length - 1] : "", prev = T => T && T.length > 1 ? T[T.length - 2] : "";
  const level = (T, id) => T.filter(x => x === id).length, own = k => Object.prototype.hasOwnProperty.call(CARDS, k);
  /* o: { T, stage, talent, F (a year of RUSH or フィーバー: every ball twice), form (+1 a starter of a strong team, -1 on its bench), apt (what the position is good at) } */
  function plan(o, R) {
    const T = o.T || [], id = cur(T), pv = prev(T), c = own(id) ? CARDS[id] : {}, any = n => Math.floor(R() * n); let sk = [0, 1, 2, 3, 4, 5, 6, 7];
    /* the position: a skill it is good at takes the ball of another now and then */
    AB.forEach((k, i) => { const a = (o.apt && o.apt[k] || 1) - 1; if (a > 0 && R() < a * 1.2) { const j = any(sk.length); if (sk[j] !== i) sk[j] = i; } });
    const cut = n => { while (n-- > 0) sk.splice(any(sk.length), 1); }, plus = n => { while (n-- > 0) sk.push(any(8)); };
    if (c.ln) { const up = c.up.map(k => AB.indexOf(k)); for (let n = 0; n < 2; n++) { const L = sk.map((s, i) => up.includes(s) ? -1 : i).filter(i => i >= 0); if (L.length) sk.splice(L[any(L.length)], 1); } sk.push(...up); for (let i = 0; i < LV[Math.min(LV.length, level(T, id)) - 1]; i++) sk.push(up[any(2)]); }
    if (id === "gate" || id === "mny" || id === "foe") cut(1); if (id === "early") plus(2); if (id === "late") cut(2); if (pv === "early") cut(2); if (pv === "late") plus(3);
    if (o.form && R() < .5) o.form > 0 ? plus(1) : cut(1);
    if (o.F) sk = sk.concat(sk); for (let i = sk.length - 1; i > 0; i--) { const j = any(i + 1); [sk[i], sk[j]] = [sk[j], sk[i]]; }
    const t = Math.max(1, Math.min(6, o.talent || 3));
    return { sk, V: V[o.stage] || V.es, money: id === "mny" ? 4 : 2, need: id === "star" ? 2 : 3, board: { hard: Math.floor((Z[o.stage] || 0) + R()), gold: (t - 3) * 1.1, gr: 6 - (t - 3) * .5, gates: id === "gate" ? 2 : 1, map: id === "base" ? [1, 1, 1, 3, 3, 5] : id === "bet" ? [0, 0, 4, 3, 4, 5] : null } };
  }
  /* three cards to choose from: two schools (the last one picked is always among them) and one that changes the board */
  function offer(T, stage, o, R) {
    const lines = Object.keys(CARDS).filter(k => CARDS[k].ln), last = [...T].reverse().find(k => own(k) && CARDS[k].ln), pick = L => L[Math.floor(R() * L.length)];
    const a = last || pick(lines), b = pick(lines.filter(k => k !== a));
    const S = ["base", "bet", "gate", "star", "mny"]; if (stage !== "nba") S.push("early", "late"); if (stage !== "nba" && !(o && o.rival)) S.push("foe");
    return [a, b, pick(S.filter(k => k !== cur(T)))];
  }
  const norm = T => Array.isArray(T) ? T.filter(own).slice(0, 5) : [];
  const api = { STAGES, CARDS, LV, V, Z, cur, level, plan, offer, norm };
  if (typeof module === "object" && module.exports) module.exports = api; else root.HoopTrain = api;
})(typeof window === "undefined" ? globalThis : window);
