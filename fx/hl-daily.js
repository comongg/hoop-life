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
    gym: { mny: [250, 310, 430], twin: [250, 290, 450], star: [240, 270, 400], more: [350, 410, 630], zero: [310, 350, 480], fever: [200, 250, 420], gold: [210, 260, 390] },
    roof: { mny: [260, 310, 460], twin: [260, 290, 450], star: [230, 290, 440], more: [350, 430, 660], zero: [310, 360, 470], fever: [210, 270, 460], gold: [220, 270, 410] },
    beach: { mny: [260, 340, 490], twin: [280, 340, 500], star: [260, 300, 450], more: [390, 460, 660], zero: [340, 370, 510], fever: [230, 250, 470], gold: [250, 290, 440] },
    legend: { mny: [250, 310, 480], twin: [290, 300, 480], star: [240, 300, 440], more: [400, 480, 690], zero: [390, 470, 640], fever: [240, 290, 440], gold: [200, 230, 390] },
    neon: { mny: [230, 300, 460], twin: [220, 270, 410], star: [230, 270, 390], more: [340, 400, 590], zero: [280, 340, 440], fever: [180, 240, 410], gold: [200, 240, 360] },
    moon: { mny: [240, 300, 470], twin: [200, 230, 350], star: [240, 260, 420], more: [370, 410, 640], zero: [380, 400, 570], fever: [210, 230, 400], gold: [210, 230, 350] }
  };
  const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const hash = k => { let n = 2166136261; for (const c of String(k)) n = Math.imul(n ^ c.charCodeAt(0), 16777619); n = Math.imul(n ^ n >>> 16, 2246822507); return (n ^ n >>> 13) >>> 0; };
  /* key: "2026-12-23". Courts and rules take turns, so the same pair comes back after 42 days */
  function of(key) {
    const [y, m, d] = key.split("-").map(Number), n = Math.floor(Date.UTC(y, m - 1, d) / 864e5), seed = hash("hoop" + key) >>> 1, R = rng(seed);
    return { key, seed, court: COURTS[n % 6], mod: MK[(n * 3 + 2) % 7], talent: 3 + Math.floor(R() * 3), st: Array.from({ length: 8 }, () => 6 + Math.floor(R() * 10)), th: (TH[COURTS[n % 6]] || {})[MK[(n * 3 + 2) % 7]] || [230, 300, 370] };
  }
  const talent = (D, G) => Math.min(6, D.talent + (G || []).filter(k => k === "tal").length);
  const stage = y => y <= 5 ? "es" : y <= 8 ? "ms" : "hs", asks = y => y === 1 || y === 6 || y === 9;
  const offer = (D, y, T, Train) => Train.offer(T, stage(y), { rival: true }, rng(D.seed + y * 977));
  /* the year's plan with the rule of the day; fever: carried over from a rainbow */
  function plan(D, y, T, fever, Train, Courts, Gear, g) {
    const P = Train.plan({ T, stage: stage(y), talent: talent(D, g && g.G), F: false, form: 0, apt: null }, rng(D.seed + y * 7919)), R = rng(D.seed + y * 104729); let sk = P.sk;
    if (D.mod === "more") { const n = Math.round(sk.length * .5); for (let i = 0; i < n; i++) sk.push(Math.floor(R() * 8)); }
    if (fever) sk = sk.concat(sk); for (let i = sk.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [sk[i], sk[j]] = [sk[j], sk[i]]; }
    const b = P.board, m = b.map || [0, 1, 2, 3, 4, 5]; if (D.mod === "twin") b.gates = 2; if (D.mod === "zero") b.map = m.map(l => l === 0 ? 1 : l); if (D.mod === "gold") b.map = m.map(l => l === 3 ? 4 : l);
    Object.assign(P, { sk, F: !!fever, F2: !!fever, board: Courts.on(D.court, b), money: D.mod === "mny" ? 4 : P.money, need: D.mod === "star" ? 1 : P.need, seed: D.seed + y * 50021 });
    return Gear && g ? Gear.apply(g.G, P, { cmb: g.c20 }, rng(D.seed + y * 60013)) : P;
  }
  const fever = D => D.mod === "fever" ? 4 : 2, medal = (D, s) => s >= D.th[2] ? 3 : s >= D.th[1] ? 2 : s >= D.th[0] ? 1 : 0, MEDAL = ["", "銅", "銀", "金"], PP = [3, 4, 6, 10];
  /* the save: { d: day, y: years done, s: score, st, T, fv, done, h: [[day, score, medal], …] } */
  function norm(v) {
    const o = v && typeof v === "object" && !Array.isArray(v) ? v : {}, int = (x, a, b) => Math.max(a, Math.min(b, Math.floor(+x || 0))), day = x => typeof x === "string" && /^\d{4}-\d\d-\d\d$/.test(x) ? x : "";
    const r = { d: day(o.d), y: int(o.y, 0, YEARS), s: int(o.s, 0, 99999), fv: int(o.fv, 0, 4), done: o.done ? 1 : 0, T: Array.isArray(o.T) ? o.T.filter(k => typeof k === "string" && k.length < 8).slice(0, 3) : [], G: Array.isArray(o.G) ? o.G.filter(k => typeof k === "string" && k.length < 8).slice(0, 24) : [], gx: int(o.gx, 0, 9999), gl: int(o.gl, 0, 99), gq: int(o.gq, 0, 9), c20: o.c20 ? 1 : 0, st: Array.isArray(o.st) && o.st.length === 8 ? o.st.map(x => int(x, 0, 9999)) : null, sr: int(o.sr, 0, 3), h: (Array.isArray(o.h) ? o.h : []).filter(x => Array.isArray(x) && day(x[0])).map(x => [x[0], int(x[1], 0, 99999), int(x[2], 0, 3)]).slice(-60) };
    if (!r.st) { r.y = 0; r.T = []; r.G = []; r.gx = r.gl = r.gq = 0; r.fv = 0; if (!r.done) r.s = 0; } return r;
  }
  const api = { talent, YEARS, COURTS, MODS, of, stage, asks, offer, plan, fever, medal, MEDAL, PP, norm, rng, hash }; if (typeof module === "object" && module.exports) module.exports = api; else root.HoopDaily = api;
})(typeof window === "undefined" ? globalThis : window);
