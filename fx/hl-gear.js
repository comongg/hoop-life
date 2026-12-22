/* HOOP LIFE ▸ ギア (v2.0.0): what the hoops pay also fills a gauge; every time it is full the player picks one of three gears, which stays for the
   whole life. Gears change the board (a magnet, a hoop that throws balls back, balls that split, ...) and add up, so every life grows into another
   board. Pure rules only, shared by the game, 今日の挑戦 and the balance simulation. */
(function (root) {
  "use strict";
  /* w: how often it is offered; max: how many times it can be taken; no: where it makes no sense */
  const GEARS = {
    ball: { nm: "予備のボール", d: "毎年、球が1つ増える", w: 10, max: 3 },
    blu: { nm: "青リング強化", d: "+2 のリングが +3 になる", w: 9 },
    red: { nm: "赤リング強化", d: "+3 のリングが +5 になる", w: 9 },
    gld: { nm: "金リング強化", d: "+6 のリングが +10 になる", w: 8 },
    rbw: { nm: "虹リング強化", d: "+15 のリングが +30 になる", w: 6 },
    mag: { nm: "磁石", d: "球が金と虹に引き寄せられる", w: 8 },
    rub: { nm: "ゴムのリング", d: "0 に入った球が、ときどき跳ね返る", w: 7 },
    spl: { nm: "分身", d: "ときどき球が2つに分かれて落ちる", w: 8 },
    prc: { nm: "すり抜け", d: "上から2段のピンをすり抜ける", w: 7 },
    gat: { nm: "大きな輪", d: "×2の輪が1.6倍広くなる", w: 8 },
    str: { nm: "星のしるし", d: "星があと1回少なくて昇格する", w: 8 },
    mny: { nm: "二本目の金", d: "毎年、最後の2球が金の球になる", w: 8 },
    fev: { nm: "祭り好き", d: "虹のフィーバーが1年長く続く", w: 6 },
    tal: { nm: "覚醒", d: "素質が1つ上がる", w: 7, max: 2 },
    cmb: { nm: "連続の力", d: "20コンボに届くと、次の年は球が2つ増える", w: 7 },
    /* legends (rar): seldom offered, each breaks a rule of the board */
    tri: { nm: "×3の輪", d: "輪を通った球が3つに分かれる", w: 0, rar: 1 },
    brk: { nm: "守備崩し", d: "相手の守備で閉じたリングが、全部開く", w: 0, rar: 1 },
    rbx: { nm: "鉄壁のゴム", d: "0 に入った球が必ず1回跳ね返る", w: 0, rar: 1 },
    rain: { nm: "黄金の雨", d: "毎年、最後の4球が金の球になる", w: 0, rar: 1 },
    omr: { nm: "お守り", d: "挫折しない。節目の年は球が3つ増える", w: 7, no: "day nba" }
  };
  const LEGEND = .03; // for each of the three places
  const ids = Object.keys(GEARS), own = k => Object.prototype.hasOwnProperty.call(GEARS, k), has = (G, k) => (G || []).includes(k), count = (G, k) => (G || []).filter(x => x === k).length;
  /* points to fill the gauge the n-th time (from 0) */
  const T = { first: 32, step: 1.5 };
  const need = n => Math.round(T.first * Math.pow(T.step, n));
  /* adds a year's points to g { gx, gl, gq }: points in the gauge, times filled, gears waiting to be picked */
  function fill(g, points) { g.gx = (g.gx || 0) + points; g.gl = g.gl || 0; g.gq = g.gq || 0; while (g.gx >= need(g.gl)) { g.gx -= need(g.gl); g.gl++; g.gq++; } return g; }
  /* where: "day" for 今日の挑戦, otherwise the stage of the life */
  function offer(G, where, R, talent) {
    const rare = ids.filter(k => GEARS[k].rar && !has(G, k)), pool = ids.filter(k => !GEARS[k].rar && count(G, k) < (GEARS[k].max || 1) && !String(GEARS[k].no || "").split(" ").includes(where) && !(k === "tal" && talent > 5)), out = [];
    while (out.length < 3 && pool.length) { if (rare.length && R() < LEGEND) { out.push(rare.splice(Math.floor(R() * rare.length), 1)[0]); continue; } let r = R() * pool.reduce((a, k) => a + GEARS[k].w, 0), i = 0; for (; i < pool.length - 1; i++) if ((r -= GEARS[pool[i]].w) < 0) break; out.push(pool.splice(i, 1)[0]); }
    return out;
  }
  /* changes the plan of a year (HoopTrain.plan with the court on it). o: { last: the last year of a stage, cmb: the year before reached 20 combo } */
  function apply(G, P, o, R) {
    if (!G || !G.length) return P; const n = count(G, "ball") + (has(G, "cmb") && o && o.cmb ? 2 : 0) + (has(G, "omr") && o && o.last ? 3 : 0);
    for (let i = 0; i < n * (P.F2 ? 2 : 1); i++) P.sk.splice(Math.floor(R() * P.sk.length), 0, Math.floor(R() * 8));
    P.V = P.V.slice(); if (has(G, "blu")) P.V[2] = 3; if (has(G, "red")) P.V[3] = 5; if (has(G, "gld")) P.V[4] = 10; if (has(G, "rbw")) P.V[5] = 30;
    if (has(G, "str")) P.need = Math.max(1, P.need - 1); if (has(G, "mny")) P.mn = 2; if (has(G, "rain")) P.mn = 4; if (has(G, "spl")) P.spl = .15;
    const b = P.board = Object.assign({}, P.board); if (has(G, "gat")) b.gw = 90; if (has(G, "brk")) b.hard = 0; if (has(G, "tri")) b.tri = 1; if (has(G, "mag") || has(G, "rub") || has(G, "rbx") || has(G, "prc")) b.gear = { mag: has(G, "mag") ? 1900 : 0, rub: has(G, "rbx") ? 1 : has(G, "rub") ? .35 : 0, prc: has(G, "prc") ? 2 : 0 };
    return P;
  }
  const norm = G => Array.isArray(G) ? G.filter(own).slice(0, 24) : [];
  const api = { T, GEARS, ids, own, has, count, need, fill, offer, apply, norm }; if (typeof module === "object" && module.exports) module.exports = api; else root.HoopGear = api;
})(typeof window === "undefined" ? globalThis : window);
