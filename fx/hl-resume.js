/* HOOP LIFE ▸ 育成の続き: a life goes on after the phone has thrown the page away. The copy of the life is written between two years, and again when
   the balls of a year begin to fall and at every ball let go. What chance decides in a year comes from one number (K) kept with the copy, so a year
   taken up again brings the same offers, the same board, the balls already let go where they fell, the same tournament: a reload never gives a second try.
   The copy is only good while TEAM.lives is the same, so a life whose player is already on the team can not be played again. */
(function (root) {
  "use strict";
  const KEY = "hooplife_life_v1", F = 1, SUM = ["rb", "gd", "up", "clean"], TOP = ["year", "combo", "gear", "gears"], PH = ["youth", "college", "nba"];
  let H = null, wait = null, on = false, again = false, K = 0, rr = 0, d = 0, log = [], p = null, sJ = "", c = null, g = null, real = Math.random, mine = null;
  const store = { get() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }, put(v) { try { localStorage.setItem(KEY, v); } catch (e) { this.del(); } }, del() { try { localStorage.removeItem(KEY); } catch (e) { } } };
  const obj = v => !!v && typeof v === "object" && !Array.isArray(v), int = (v, a, b) => Number.isInteger(v) && v >= a && v <= b, num = v => typeof v === "number" && isFinite(v);
  /* only what JSON gives back unchanged: numbers, texts, yes and no, lists and simple objects */
  function plain(v, n) {
    if (v === null || v === undefined || typeof v === "string" || typeof v === "boolean") return true; if (typeof v === "number") return isFinite(v);
    if (typeof v !== "object" || (n || 0) > 8) return false; if (Array.isArray(v)) return v.every(x => plain(x, (n || 0) + 1));
    const q = Object.getPrototypeOf(v); return (q === Object.prototype || q === null) && Object.keys(v).every(k => plain(v[k], (n || 0) + 1));
  }
  function good(S) {
    if (!obj(S) || !plain(S) || !H) return false; const list = k => Array.isArray(S[k]), txt = a => a.every(x => typeof x === "string");
    return PH.includes(S.phase) && !S.over && !S.quit && typeof S.name === "string" && S.name !== "" && S.name.length < 60 && H.pos.includes(S.pos) && H.types.includes(S.type) && obj(S.st) && H.ab.every(k => num(S.st[k]) && S.st[k] >= 0 && S.st[k] < 1e4)
      && int(S.face, 1, 999) && int(S.talent, 1, 6) && num(S.adult) && num(S.h) && int(S.grade, 0, 12) && int(S.cy, 0, 4) && (!S.ny || int(S.ny, 0, 2)) && (S.phase !== "youth" || S.grade < 12 && !S.cy) && (S.phase !== "college" || S.grade === 12 && S.cy < 4) && (S.phase !== "nba" || S.cy === 4)
      && ["tr", "path", "tour", "hist", "chist", "gr", "rkh", "oh"].every(list) && txt(S.tr) && txt(S.path) && S.gr.every(k => root.HoopGear.own(k)) && S.tour.every(x => obj(x) && typeof x.r === "string") && (S.rival === null || obj(S.rival) && typeof S.rival.name === "string" && int(S.rival.f, 1, 999))
      && (S.plan === null || obj(S.plan) && int(S.plan.rush, 0, 9)) && ["fv", "gx", "gl", "gq", "rush"].every(k => int(S[k], 0, 1e6)) && (S.env === null || S.env === "elite" || S.env === "local");
  }
  function read() {
    const raw = store.get(); if (!raw) return null; let o = null; try { o = JSON.parse(raw); } catch (e) { }
    if (!obj(o) || o.f !== F || o.lives !== H.team().lives || !int(o.k, 1, 2147483647) || !int(o.rr, 0, 9999) || !Array.isArray(o.log) || o.log.length > 400 || !o.log.every(q => Array.isArray(q) && num(q[0]) && num(q[1])) || !(o.c === null || obj(o.c) && ["stars", "combo", "best"].every(k => int(o.c[k], 0, 1e6))) || !obj(o.g) || !good(o.s) || o.d && !o.s.plan) { store.del(); return null; }
    o.raw = raw; return o;
  }
  /* the life as it stands. In a year (d) it is written as the moment before the year, with the plan of the year in it: the turn then runs straight to the balls */
  function snap() {
    const S = H.s; if (!plain(S) || d && !plain(p)) { sJ = ""; store.del(); return; }
    let s = S; if (d) { s = Object.assign({}, S, { plan: p }); if (S.ny) s.ny = S.ny - 1; else if (S.cy) s.cy = S.cy - 1; else s.grade = S.grade - 1; }
    sJ = JSON.stringify(s); const b = H.board(), n = H.team().gl.n; c = b ? b.carry : null; g = {}; SUM.concat(TOP).forEach(k => { g[k] = n[k] || 0; }); g.gr = H.team().gl.gr.slice(); save();
  }
  function save() { if (on && sJ) store.put(`{"f":${F},"lives":${H.team().lives},"k":${K},"rr":${rr},"d":${d},"c":${JSON.stringify(c)},"g":${JSON.stringify(g)},"log":${JSON.stringify(log)},"s":${sJ}}`); }
  const LAB = S => { if (S.phase === "nba") return "UBA " + ((S.ny || 0) + 1) + "年目"; if (S.phase === "college") return "大学 " + (S.cy + 1) + "年"; const y = S.grade + 1; return y <= 5 ? "小学 " + y + "年" : y <= 8 ? "中学 " + (y - 5) + "年" : "高校 " + (y - 8) + "年"; };
  const api = {
    /* host: what the game lends: s (the life), team(), board(), pos, types, ab, esc, tick(), home(), go(): the life that was put back runs on */
    init(host) { H = host; wait = read(); },
    get wait() { return !!wait; }, get carry() { return again ? c : null; }, get rr() { return on ? rr : 0; }, get seed() { return on ? K : 0; }, get log() { return on ? log : null; },
    /* between two years */
    turn() { const S = H && H.s; if (!S || !PH.includes(S.phase)) return; wait = null; if (again) { again = false; return; } on = true; K = 1 + Math.floor(Math.random() * 2147483646); rr = 0; d = 0; log = []; p = null; snap(); },
    /* the year begins, or a gear was picked before it */
    year(plan) { if (!on) return; if (plan) p = plan; if (!d) log = []; d = 1; snap(); },
    re(v) { rr = v; save(); }, ball() { save(); },
    /* until the next await everything drawn with Math.random comes from K and the tag */
    dice(tag) {
      if (!on || !K) return Math.random; const f = root.HoopDaily.rng(root.HoopDaily.hash(K + "|" + tag)); if (Math.random !== mine) real = Math.random; mine = f; Math.random = f;
      queueMicrotask(() => { if (Math.random === f) Math.random = real; }); return f;
    },
    /* the life is over, however it ended. A life that was put back and did not get as far as its first year (no board) stays */
    end() { on = false; sJ = ""; if (again) { again = false; wait = read(); return; } store.del(); },
    /* the home screen, right after it is drawn */
    home() {
      const hub = document.querySelector("#ovi>.hub"), n = hub && hub.querySelector(".nmr"), go = document.querySelector("#tgo"); if (!wait || !n) return; hub.classList.add("rsm-on"); if (go) go.disabled = true;
      const e = document.createElement("div"), S = wait.s; e.className = "gorow rsm-row"; n.before(e);
      const ask = q => {
        e.innerHTML = q ? `<div class="rsm-card rsm-ask" role="group" aria-label="育成を終わりにする確認"><p><b>終わりにしますか</b><span>この人生は終わり、選手は残らない</span></p><div class="rsm-btn"><button type="button" id="rsmN">やめておく</button><button type="button" id="rsmY">終わりにする</button></div></div>`
          : `<div class="rsm-card" role="group" aria-label="育成の続き"><p><small>育成の続き</small><span>${H.esc(S.pos)}・${LAB(S)}</span><b>${H.esc(S.name)}</b></p><div class="rsm-btn"><button type="button" id="rsmE">終わりにする</button><button type="button" class="go2" id="rsmG">続きから</button></div></div>`;
        const w = (id, f) => { const b = e.querySelector(id); if (b) b.onclick = f; };
        w("#rsmE", () => { H.tick(); ask(1); }); w("#rsmN", () => { H.tick(); ask(0); }); w("#rsmY", () => { H.tick(); wait = null; store.del(); H.home(); }); w("#rsmG", api.go);
      }; ask(0);
    },
    go() {
      if (!wait || on) return; const o = read(); if (!o || o.raw !== wait.raw) { wait = o; H.home(); return; } // another page went on with it
      const G = H.team().gl; SUM.forEach(k => { if (int(o.g[k], 0, 1e9) && (o.g[k] || G.n[k])) G.n[k] = o.g[k]; }); TOP.forEach(k => { if (int(o.g[k], 1, 1e9)) G.n[k] = Math.max(G.n[k] || 0, o.g[k]); }); if (Array.isArray(o.g.gr)) o.g.gr.forEach(k => { if (root.HoopGear.own(k) && !G.gr.includes(k)) G.gr.push(k); });
      K = o.k; rr = o.rr; d = o.d ? 1 : 0; log = o.log; c = o.c; p = null; sJ = ""; on = again = true; H.s = o.s; H.go();
    }
  };
  root.HoopResume = api;
})(window);
