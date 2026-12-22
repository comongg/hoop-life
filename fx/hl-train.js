/* HOOP LIFE ▸ 特訓 (v1.6.50): at the start of each of the five stages of a life the player picks one of three training cards.
   Pure rules only (no screen, no save), so the game, the tests and the balance simulation read the same numbers.
   T is the list of the cards picked so far, one a stage. A year's growth of a skill is drawn with the weight m (planYear);
   add() is what the training adds to m, and year() changes the drawn year of the cards that bet on it. */
(function (root) {
  "use strict";
  const STAGES = ["es", "ms", "hs", "col", "nba"];
  /* the four schools (ln): two skills up, the other six a little down. Picking the same one again makes it stronger (LV) */
  const LV = [.32, .44, .56, .64, .70], DN = .12;
  const CARDS = {
    sht: { nm: "シュート漬け", ln: 1, up: ["sht", "fin"], d: "シュートと決定力が大きく伸びる", c: "ほかの6つは少し伸びにくい" },
    hdl: { nm: "ハンドリング地獄", ln: 1, up: ["hdl", "pas"], d: "ドリブルとパスが大きく伸びる", c: "ほかの6つは少し伸びにくい" },
    def: { nm: "守備職人", ln: 1, up: ["def", "reb"], d: "守備とリバウンドが大きく伸びる", c: "ほかの6つは少し伸びにくい" },
    bod: { nm: "走り込みと座学", ln: 1, up: ["ath", "iq"], d: "身体能力と IQ が大きく伸びる", c: "ほかの6つは少し伸びにくい" },
    base: { nm: "基礎の反復", d: "+0 が出ない", c: "赤以上が出にくい" },
    bet: { nm: "一発勝負", d: "2年に1度、大当たりの年が来る", c: "外れの年は +1 までしか伸びない" },
    early: { nm: "前倒し", d: "この時期はよく伸びる", c: "次の時期は伸びにくい" },
    late: { nm: "下積み", d: "次の時期に大きく伸びる", c: "この時期は伸びにくい" },
    foe: { nm: "宿敵を探す", d: "大会でライバルに必ず会う（素質+1）", c: "この時期は少し伸びにくい" }
  };
  const N = { base: .03, hit: .50, early: .24, earlyBack: -.36, late: -.26, lateBack: .32, foe: -.07 };
  const cur = T => T && T.length ? T[T.length - 1] : "", prev = T => T && T.length > 1 ? T[T.length - 2] : "";
  const level = (T, id) => T.filter(x => x === id).length;
  function add(T, k, hit) {
    const id = cur(T); if (!id) return 0; const c = CARDS[id], p = prev(T); let a = 0;
    if (c.ln) a += c.up.includes(k) ? LV[Math.min(LV.length, level(T, id)) - 1] : -DN;
    else if (id === "bet") a += hit ? N.hit : 0; else a += N[id] || 0;
    if (p === "early") a += N.earlyBack; if (p === "late") a += N.lateBack;
    return a;
  }
  /* before the draw: whether this is a good year of a bet */
  const roll = (T, R) => cur(T) === "bet" ? R() < .5 : null;
  /* after the draw: res is [{r,g}] by skill, gainOf draws the gain of a rarity */
  function year(T, hit, res, gainOf) {
    const id = cur(T), set = (x, r) => { x.r = r; x.g = gainOf(r); };
    if (id === "bet" && hit === false) res.forEach(x => { if (x.r > 1) set(x, 1); });
    if (id === "base") res.forEach(x => { if (x.r === 0) set(x, 1); });
    return res;
  }
  /* three cards to choose from: two schools (the last one picked is always among them) and one bet or plan that means something now */
  function offer(T, stage, o, R) {
    const lines = Object.keys(CARDS).filter(k => CARDS[k].ln), last = [...T].reverse().find(k => CARDS[k] && CARDS[k].ln), pick = L => L[Math.floor(R() * L.length)];
    const a = last || pick(lines), b = pick(lines.filter(k => k !== a));
    const S = ["base", "bet"]; if (stage !== "nba") S.push("early", "late"); if (stage !== "nba" && !(o && o.rival)) S.push("foe");
    const c = pick(S.filter(k => k !== cur(T)));
    return [a, b, c];
  }
  const norm = T => Array.isArray(T) ? T.filter(k => Object.prototype.hasOwnProperty.call(CARDS, k)).slice(0, 5) : [];
  const api = { STAGES, CARDS, LV, DN, N, cur, level, add, roll, year, offer, norm };
  if (typeof module === "object" && module.exports) module.exports = api; else root.HoopTrain = api;
})(typeof window === "undefined" ? globalThis : window);
