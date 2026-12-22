/* HOOP LIFE ▸ 今日の挑戦 (v1.9.0): one school life (12 years) a day that is the same for everyone: the court, the rule of the day, the talent, the
   boards and the training cards on offer all come from the date, and a ball let go at the same place falls the same way. Only the aim and the
   picks differ. The score is the sum of what the skills gained. Pure rules only, shared by the game and the simulation that set the medals. */
(function (root) {
  "use strict";
  const COURTS = ["gym", "roof", "beach", "legend", "neon", "moon"], YEARS = 12;
  const MODS = {
    mny: { nm: "勝負の1球", d: "各年の最後の金の球が4倍" }, twin: { nm: "二つの輪", d: "×2の輪がいつも2つ" }, star: { nm: "星降る日", d: "星に1回当てるだけでリングが昇格" }, more: { nm: "大入り", d: "球が1.5倍" },
    zero: { nm: "外れなし", d: "0のリングが全部 +1" }, fever: { nm: "長い祭り", d: "虹に入るとフィーバーが4年続く" }, gold: { nm: "黄金の日", d: "赤のリングが全部金になる" } }, MK = Object.keys(MODS);
  /* bronze, silver and gold for each court and rule: set from simulated days (qa/lib/daily.mjs prints this table) */
  const TH = {
    gym: { mny: [270, 320, 410], twin: [280, 300, 420], star: [260, 300, 390], more: [370, 420, 570], zero: [280, 320, 420], fever: [220, 260, 390], gold: [230, 280, 370] },
    roof: { mny: [260, 300, 420], twin: [260, 310, 420], star: [250, 290, 380], more: [370, 420, 580], zero: [280, 300, 410], fever: [210, 270, 380], gold: [230, 260, 350] },
    beach: { mny: [290, 310, 440], twin: [270, 310, 430], star: [260, 300, 390], more: [390, 420, 580], zero: [290, 310, 410], fever: [240, 280, 420], gold: [250, 290, 380] },
    legend: { mny: [230, 280, 430], twin: [250, 270, 390], star: [230, 270, 390], more: [350, 410, 570], zero: [350, 410, 540], fever: [220, 270, 400], gold: [210, 240, 350] },
    neon: { mny: [250, 300, 410], twin: [240, 290, 380], star: [240, 280, 370], more: [360, 420, 550], zero: [260, 290, 390], fever: [220, 250, 390], gold: [220, 250, 350] },
    moon: { mny: [290, 320, 450], twin: [230, 270, 360], star: [270, 300, 400], more: [390, 450, 590], zero: [310, 340, 460], fever: [240, 270, 410], gold: [240, 270, 390] }
  };
  const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const hash = k => { let n = 2166136261; for (const c of String(k)) n = Math.imul(n ^ c.charCodeAt(0), 16777619); n = Math.imul(n ^ n >>> 16, 2246822507); return (n ^ n >>> 13) >>> 0; };
  /* key: "2026-12-23". Courts and rules take turns, so the same pair comes back after 42 days */
  function of(key) {
    const [y, m, d] = key.split("-").map(Number), n = Math.floor(Date.UTC(y, m - 1, d) / 864e5), seed = hash("hoop" + key) >>> 1, R = rng(seed);
    return { key, seed, court: COURTS[n % 6], mod: MK[(n * 3 + 2) % 7], talent: 3 + Math.floor(R() * 3), st: Array.from({ length: 8 }, () => 6 + Math.floor(R() * 10)), th: (TH[COURTS[n % 6]] || {})[MK[(n * 3 + 2) % 7]] || [230, 300, 370] };
  }
  const stage = y => y <= 5 ? "es" : y <= 8 ? "ms" : "hs", asks = y => y === 1 || y === 6 || y === 9;
  const offer = (D, y, T, Train) => Train.offer(T, stage(y), { rival: true }, rng(D.seed + y * 977));
  /* the year's plan with the rule of the day; fever: carried over from a rainbow */
  function plan(D, y, T, fever, Train, Courts) {
    const P = Train.plan({ T, stage: stage(y), talent: D.talent, F: false, form: 0, apt: null }, rng(D.seed + y * 7919)), R = rng(D.seed + y * 104729); let sk = P.sk;
    if (D.mod === "more") { const n = Math.round(sk.length * .5); for (let i = 0; i < n; i++) sk.push(Math.floor(R() * 8)); }
    if (fever) sk = sk.concat(sk); for (let i = sk.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [sk[i], sk[j]] = [sk[j], sk[i]]; }
    const b = P.board, m = b.map || [0, 1, 2, 3, 4, 5]; if (D.mod === "twin") b.gates = 2; if (D.mod === "zero") b.map = m.map(l => l === 0 ? 1 : l); if (D.mod === "gold") b.map = m.map(l => l === 3 ? 4 : l);
    return Object.assign(P, { sk, F: !!fever, board: Courts.on(D.court, b), money: D.mod === "mny" ? 4 : P.money, need: D.mod === "star" ? 1 : P.need, seed: D.seed + y * 50021 });
  }
  const fever = D => D.mod === "fever" ? 4 : 2, medal = (D, s) => s >= D.th[2] ? 3 : s >= D.th[1] ? 2 : s >= D.th[0] ? 1 : 0, MEDAL = ["", "銅", "銀", "金"], PP = [3, 4, 6, 10];
  /* the save: { d: day, y: years done, s: score, st, T, fv, done, h: [[day, score, medal], …] } */
  function norm(v) {
    const o = v && typeof v === "object" && !Array.isArray(v) ? v : {}, int = (x, a, b) => Math.max(a, Math.min(b, Math.floor(+x || 0))), day = x => typeof x === "string" && /^\d{4}-\d\d-\d\d$/.test(x) ? x : "";
    const r = { d: day(o.d), y: int(o.y, 0, YEARS), s: int(o.s, 0, 99999), fv: int(o.fv, 0, 4), done: o.done ? 1 : 0, T: Array.isArray(o.T) ? o.T.filter(k => typeof k === "string" && k.length < 8).slice(0, 3) : [], st: Array.isArray(o.st) && o.st.length === 8 ? o.st.map(x => int(x, 0, 9999)) : null, sr: int(o.sr, 0, 3), h: (Array.isArray(o.h) ? o.h : []).filter(x => Array.isArray(x) && day(x[0])).map(x => [x[0], int(x[1], 0, 99999), int(x[2], 0, 3)]).slice(-60) };
    if (!r.st) { r.y = 0; r.T = []; r.fv = 0; if (!r.done) r.s = 0; } return r;
  }
  const api = { YEARS, COURTS, MODS, of, stage, asks, offer, plan, fever, medal, MEDAL, PP, norm, rng, hash }; if (typeof module === "object" && module.exports) module.exports = api; else root.HoopDaily = api;
})(typeof window === "undefined" ? globalThis : window);
