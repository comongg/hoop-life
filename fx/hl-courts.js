/* HOOP LIFE ▸ コート (v1.8.0): where a life is played. A court changes how the balls behave, not how strong a player gets: every one is set so that
   a good aim reaches the UBA about as often (qa sim checks it). Pure data, shared by the game, the board, the goals and the simulation.
   env: g gravity, e bounce, wind sideways, mv/mw the swinging ×2 ring; set: its own rows of hoops; zero: width of the empty hoops; gates: rings; hard: hoops closed on top of the stage's;
   look: the board's colour, the frame's, the light behind; rate: how fast time runs on the board */
(function (root) {
  "use strict";
  const COURTS = {
    gym: { nm: "体育館", d: "基本のコート", look: { frame: 0xc81e08 } },
    beach: { nm: "砂浜", d: "球が跳ねない。狙った所に落ちやすい", env: { e: -.26 }, zero: 1.08, look: { board: 0xb06a1c, frame: 0x0a7f9e, back: 0xffb060 } },
    roof: { nm: "屋上", d: "毎年、横風が変わる。風を読んで狙う", env: { wind: 1500 }, zero: 1.24, look: { board: 0x35507e, frame: 0x2b2f3a, back: 0x7fa6ff } },
    neon: { nm: "ネオン街", d: "×2の輪が左右に動く。通すと大きい", env: { mv: 118, mw: 2.1 }, zero: 1.02, look: { board: 0x3a0f78, frame: 0xff1f8f, back: 0xc040ff } },
    moon: { nm: "月面", d: "重力が弱い。ふわふわ跳ねて、×2の輪は2つ", env: { g: .42, e: .10 }, gates: 2, gw: 40, zero: 1.5, hard: 3, rate: 1.38, look: { board: 0x4a4f63, frame: 0xd8dce8, back: 0x8090c0 } },
    legend: { nm: "伝説のコート", d: "虹が2つある。残りはほとんど0", set: [[0, 5, 0, 4, 0, 1, 0, 5, 0], [0, 5, 0, 1, 0, 5, 0, 4, 0], [0, 4, 0, 5, 0, 1, 0, 5, 0]], look: { board: 0x5a0a12, frame: 0xd99a12, back: 0xffc040 } }
  };
  const ids = Object.keys(COURTS), has = k => Object.prototype.hasOwnProperty.call(COURTS, k);
  /* what the court adds to the board of a year (HoopTrain.plan) */
  function on(id, board) { const c = COURTS[has(id) ? id : "gym"], b = Object.assign({}, board); if (c.env) b.env = c.env; if (c.set) b.set = c.set; if (c.zero) b.zero = c.zero; if (c.gw) b.gw = c.gw; if (c.hard) b.hard = (b.hard || 0) + c.hard; if (c.gates) b.gates = Math.max(c.gates, b.gates || 1); return b; }
  const api = { COURTS, ids, has, on }; if (typeof module === "object" && module.exports) module.exports = api; else root.HoopCourts = api;
})(typeof window === "undefined" ? globalThis : window);
