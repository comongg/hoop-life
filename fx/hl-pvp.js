/* HOOP LIFE ▸ 対人戦 (v1.6.32).
   Each player can register the starting five in Cloud Firestore; anyone in the group then plays against a
   registered team whenever they like. The match is the ordinary simMatch on the challenger's device, so the
   other player does not need to be online. The server keeps only the teams (collection "teams", one document
   per anonymous sign-in). Firebase is loaded from gstatic only when this screen opens.
   window.HOOP_PVP_CONFIG (fx/hl-pvp-config.js) turns the feature on; window.HOOP_PVP_MOCK replaces the server
   in tests with an object that has the same methods (uid, list, put, del, and from v1.6.43 add, defs).
   v1.6.43 (owner: a ranking among friends, rewards, the defense record): the team document also carries the starters'
   skills (for the make-up) and the month's rating; every match is written to "matches" with the id
   "<defender uid>_<time>_<random>", so the defender reads only the matches against them, by id, without an index.
   Until the new Firestore rules (docs/firestore.rules) are published the server refuses those fields: the team is then
   written in the v1 shape and the ranking and the defense record wait (legacy). */
(function () {
  "use strict";
  const VER = "13.5.1", CDN = "https://www.gstatic.com/firebasejs/" + VER + "/", COL = "teams", MCOL = "matches", XCOL = "xfer", DCOL = "daily";
  const LK = "hoop_pvp_last"; // the last team written, so an unchanged team is not written twice
  const cfg = () => window.HOOP_PVP_CONFIG || null;
  let fb = null, booting = null, cache = null, cacheAt = 0, timer = 0, legacy = false;
  const denied = e => /permission-denied|insufficient/.test(String(e && (e.code || e.message) || ""));
  const cap99 = d => { const m = v => Math.min(99, v), P = Object.fromEntries(Object.entries(d.P).map(([k, p]) => [k, Object.assign({}, p, { ovr: m(p.ovr) }, p.st ? { st: Object.fromEntries(Object.entries(p.st).map(([a, v]) => [a, m(v)])) } : {})]));
    return Object.assign({}, d, { P, sc: Object.values(P).reduce((a, p) => a + p.ovr + p.e, 0) }); };
  /* the v1 shape the old rules accept */
  const v1 = d => ({ v: 1, name: d.name, sc: d.sc, P: Object.fromEntries(Object.entries(d.P).map(([k, p]) => [k, { name: p.name, ovr: p.ovr, face: p.face, title: p.title, e: p.e }])), rec: d.rec, at: d.at });

  function ready() { return !!(window.HOOP_PVP_MOCK || cfg()); }

  async function boot() {
    if (window.HOOP_PVP_MOCK) return window.HOOP_PVP_MOCK;
    if (fb) return fb;
    if (!booting) booting = (async () => {
      const c = cfg();
      if (!c || !c.firebase) throw Object.assign(new Error("noconfig"), { code: "noconfig" });
      const [A, U, F] = await Promise.all([
        import(CDN + "firebase-app.js"), import(CDN + "firebase-auth.js"), import(CDN + "firebase-firestore-lite.js")]);
      const app = A.initializeApp(c.firebase), auth = U.getAuth(app);
      await auth.authStateReady();
      if (!auth.currentUser) await U.signInAnonymously(auth);
      const db = c.databaseId && c.databaseId !== "(default)" ? F.getFirestore(app, c.databaseId) : F.getFirestore(app);
      const uid = auth.currentUser.uid;
      fb = {
        uid: () => uid,
        list: async () => (await F.getDocs(F.collection(db, COL))).docs.map(d => Object.assign({}, d.data(), { id: d.id })),
        put: doc => F.setDoc(F.doc(db, COL, uid), doc),
        del: () => F.deleteDoc(F.doc(db, COL, uid)),
        add: (id, doc) => F.setDoc(F.doc(db, MCOL, id), doc),
        /* the matches against this player after the id "after" (ids sort by time), at most 50 */
        /* v1.6.44 引き継ぎ: a save left under a short code; read by the code (never listed), removed once taken */
        xput: (id, doc) => F.setDoc(F.doc(db, XCOL, id), doc),
        xget: async id => { const d = await F.getDoc(F.doc(db, XCOL, id)); return d.exists() ? d.data() : null; },
        xdel: id => F.deleteDoc(F.doc(db, XCOL, id)),
        /* v1.9.0 今日の挑戦: one score a player a day; written once, read by the day */
        dput: (id, doc) => F.setDoc(F.doc(db, DCOL, id), doc),
        dlist: async d => (await F.getDocs(F.query(F.collection(db, DCOL), F.where("d", "==", d), F.limit(100)))).docs.map(x => x.data()),
        defs: async after => (await F.getDocs(F.query(F.collection(db, MCOL), F.where(F.documentId(), ">", after || uid + "_"), F.where(F.documentId(), "<", uid + "_~"), F.limit(50)))).docs.map(d => Object.assign({}, d.data(), { id: d.id }))
      };
      return fb;
    })().catch(e => { booting = null; throw e; });
    return booting;
  }

  const same = (a, b) => !!a && !!b && JSON.stringify(Object.assign({}, a, { at: 0 })) === JSON.stringify(Object.assign({}, b, { at: 0 }));
  const lastGet = () => { try { return JSON.parse(localStorage.getItem(LK) || "null"); } catch (e) { return null; } };
  const lastSet = d => { try { d ? localStorage.setItem(LK, JSON.stringify(d)) : localStorage.removeItem(LK); } catch (e) {} };

  async function list(force) {
    const b = await boot();
    if (force || !cache || Date.now() - cacheAt > 30000) { cache = await b.list(); cacheAt = Date.now(); }
    return { me: b.uid(), teams: cache };
  }
  async function register(doc) {
    const b = await boot();
    try { await b.put(doc); legacy = false; }
    catch (e) {
      if (!denied(e) || doc.v !== 2) throw e;
      /* v1.7.0: rules from before the ceiling of 99 was lifted refuse anything above it, so it is sent as 99 until they are updated */
      const c = cap99(doc); let ok = false;
      if (JSON.stringify(c) !== JSON.stringify(doc)) { try { await b.put(c); ok = true; legacy = false; } catch (e2) { if (!denied(e2)) throw e2; } }
      if (!ok) { await b.put(v1(c)); legacy = true; }
    }
    lastSet(doc); cache = null;
  }
  /* a match the challenger played: written once; refused by the old rules (legacy) */
  async function report(m) {
    const b = await boot(), at = Date.now(), id = m.df + "_" + at.toString(36).padStart(9, "0") + "_" + Math.random().toString(36).slice(2, 8);
    try { await b.add(id, Object.assign({}, m, { a: b.uid(), at })); return id; } catch (e) { if (denied(e)) legacy = true; return ""; }
  }
  async function defenses(after) {
    const b = await boot();
    try { return (await b.defs(after)).filter(d => d.df === b.uid() && d.a !== b.uid()).sort((x, y) => x.id < y.id ? -1 : 1); } catch (e) { if (denied(e)) { legacy = true; return []; } throw e; }
  }
  async function unregister() { const b = await boot(); await b.del(); lastSet(null); cache = null; }
  /* called after every save of a registered team: an unchanged team writes nothing, a changed one is written
     a few seconds later (several saves in a row become one write) */
  function changed(doc) {
    if (!ready() || !doc || same(doc, lastGet())) return;
    clearTimeout(timer);
    timer = setTimeout(() => { register(doc).catch(() => {}); }, 4000);
  }

  function why(e) {
    const c = String(e && (e.code || e.message) || "");
    if (/noconfig/.test(c)) return "対人戦のサーバーの設定がまだ入っていない";
    if (/operation-not-allowed|admin-restricted/.test(c)) return "Firebase の匿名ログインが有効になっていない（Authentication のログイン方法で「匿名」を有効にする）";
    if (/permission-denied|insufficient/.test(c)) return "サーバーの決まり（Firestore のルール）がまだ入っていないか、登録できない形のチーム";
    if (/resource-exhausted|quota/.test(c)) return "今日の無料の利用枠を使い切った。日本時間の夕方に戻る";
    if (/network|unavailable|Failed to fetch|offline|import/i.test(c) || !navigator.onLine) return "サーバーにつながらない。電波のよいところで、もう一度";
    return "サーバーとのやりとりに失敗した（" + c.slice(0, 60) + "）";
  }

  /* ---------- v1.6.44 引き継ぎ through the server: 8 letters instead of a code of tens of thousands of letters ---------- */
  const XA = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789", XK = "hoop_xfer_last", XDAY = 24 * 3600 * 1000;
  const xcode = () => { const r = new Uint8Array(8); crypto.getRandomValues(r); return Array.from(r, x => XA[x & 31]).join(""); };
  const xnorm = c => String(c || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  /* leaves the save (a string) under a new code and gives the code; this device's earlier code is removed first */
  async function xferPut(d, z) {
    const b = await boot(), old = (() => { try { return localStorage.getItem(XK); } catch (e) { return null; } })();
    if (old) { try { await b.xdel(old); } catch (e) {} }
    const id = xcode();
    await b.xput(id, { v: 1, a: b.uid(), at: Date.now(), z: z || "", d });
    try { localStorage.setItem(XK, id); } catch (e) {}
    return id;
  }
  /* the save left under a code: { d, z } or an error code (none / old) */
  async function xferGet(c) {
    const id = xnorm(c); if (id.length !== 8) throw Object.assign(new Error("form"), { code: "form" });
    const b = await boot(), x = await b.xget(id);
    if (!x || typeof x.d !== "string") throw Object.assign(new Error("none"), { code: "none" });
    if (!(Date.now() - (+x.at || 0) < XDAY)) { try { await b.xdel(id); } catch (e) {} throw Object.assign(new Error("old"), { code: "old" }); }
    return { d: x.d, z: x.z || "", id };
  }
  async function xferDone(id) { try { await (await boot()).xdel(xnorm(id)); } catch (e) {} }
  /* today's score: sent once (the rules refuse a second one); the list of the day, best first. "" when the rules do not know it yet */
  async function dayPut(r) { try { const b = await boot(), u = b.uid(); await b.dput(r.d + "_" + u, { d: r.d, u, n: String(r.n).slice(0, 24), s: r.s | 0, m: r.m | 0, at: Date.now() }); return true; } catch (e) { return denied(e) ? "" : false; } }
  async function dayList(d) { try { const b = await boot(), u = b.uid(); return (await b.dlist(d)).filter(x => x && typeof x.n === "string" && Number.isFinite(x.s)).map(x => ({ n: x.n.slice(0, 24), s: x.s | 0, m: x.m | 0, me: x.u === u })).sort((a, c) => c.s - a.s); } catch (e) { return denied(e) ? "" : null; } }
  window.HoopPvp = { dayPut, dayList, ready, list, register, unregister, changed, why, report, defenses, xferPut, xferGet, xferDone, xnorm, denied, legacy: () => legacy, uid: async () => (await boot()).uid(), registeredHere: () => !!lastGet() };

  /* ---------- the screen ---------- */
  function open(ctx) {
    const { esc, show, back, me, opOf, winP, faceRow, view, start, SFX, ac } = ctx;
    let state = "load", msg = "", teams = [], busy = false, news = "", board = [];
    const tier = p => p < .4 ? "up" : p <= .6 ? "eq" : "dn";
    const tg = { up: "格上", eq: "互角", dn: "格下" };
    const when = t => { if (!t) return ""; const d = new Date(t); return (d.getMonth() + 1) + "/" + d.getDate() + "更新"; };

    function card(o, i) {
      const e = ctx.edge ? ctx.edge(o) : 0, p = winP(me().sc + e, o.sc), t = tier(p), r = ctx.rd ? ctx.rd(o) : null;
      /* v1.6.47: the place in this month's ranking, and what a win or a loss would do to the rating */
      return `<div class="op ${t}" data-i="${i}"><div><div class="tg">${o.rk ? `<em class="rk">${o.rk}位</em>` : ""}${tg[t]}${o.at ? "・" + when(o.at) : ""}</div><div class="nm">${esc(o.name)}</div><div class="mt2">チーム力<b>${o.sc}</b>・レート<b>${o.rt || 1000}</b>${o.rg ? `（${o.rg}試合）` : ""}</div>${r ? `<div class="rd">勝てば <b class="u">+${r.up}</b>・負ければ <b class="d">−${r.dn}</b>${r.n ? `<small>今日${r.n}勝した相手</small>` : ""}</div>` : ""}</div><div class="wp"><small>予想勝率</small><b>${Math.round(p * 100)}%</b>${ctx.edge ? `<small class="cm">組み方 ${(e > 0 ? "+" : e < 0 ? "−" : "±") + Math.abs(e)}</small>` : ""}</div><button type="button" class="fc5" data-i="${i}" aria-label="${esc(o.name)}の選手を見る">${faceRow(o.P)}<b class="vw" aria-hidden="true">›</b></button><button type="button" class="go3" data-i="${i}"${me().full ? "" : " disabled"}>対戦する</button></div>`;
    }

    function render() {
      const M = me(), on = M.on;
      let body = "";
      if (state === "load") body = `<div class="pres pvw">サーバーにつないでいる…</div>`;
      else if (state === "err") body = `<div class="bnr">${esc(msg)}</div><div class="btns one"><button type="button" id="pvR">もう一度</button></div>`;
      else {
        body = `<div class="pvme"><div><small>${on ? "登録中の自分のチーム" : "自分のチーム（まだ登録していない）"}</small><b>${esc(M.name)}</b><span>チーム力 ${M.sc}・対人 ${M.w}勝${M.l}敗${M.bst > 1 ? `・最高${M.bst}連勝` : ""}</span></div>${on ? "" : `<button type="button" class="y" id="pvJ"${M.full ? "" : " disabled"}>${M.full ? "登録する" : "スタメン5人で登録"}</button>`}</div>`;
        if (!on) body += `<p class="nt">登録すると、ほかのプレイヤーの対人戦の一覧に自分のチームが出る。選手を入れ替えると、登録も自動で新しくなる。登録しなくても、登録している人とは戦える。</p>`;
        if (news) body += news;
        /* v1.6.47: the ranking sits on top and is always shown, every registered team in rating order */
        body += legacy ? `<div class="pres pvw">今月のランキングと防衛の記録は準備中（サーバーの決まりの更新待ち）</div>` : board.length ? `<div class="pvrk"><h3>今月のランキング（レート順）</h3>${board.map((r, i) => `<div class="${r.me ? "me" : ""}${r.g ? "" : " z"}"><em>${i + 1}</em><span>${esc(r.name)}${r.me ? "（自分）" : ""}</span><b>${r.rt}</b><small>${r.g}試合</small></div>`).join("")}<p>レートは毎月1000から始まり、勝つと上がり、負けると下がる。予想勝率の高い相手に勝っても少ししか上がらず、格上に負けても少ししか下がらない。同じ相手に同じ日に勝つたびに、その相手に次に勝ったときの上がり方は半分になる。月の終わりに、その月に1試合以上したチームの中の1位にはレインボーバッジとチケット、2位にゴールドバッジ2個、3位にゴールドバッジ1個。</p></div>` : "";
        body += teams.length ? `<h3 class="pvh">挑戦する（ランキング順）</h3>` : "";
        body += teams.length ? `<div class="opl">${teams.map(card).join("")}</div>` : `<div class="pres pvw">まだほかに登録している人がいない</div>`;
        body += `<div class="btns pvf"><button type="button" id="pvR">一覧を新しくする</button>${on ? `<button type="button" id="pvX">登録をやめる</button>` : ""}</div>`;
      }
      show(`<div class="pg pvp"><div class="pgh"><h2>対人戦</h2><small>対人 ${M.w}勝${M.l}敗</small></div>
${body}
<p class="nt">登録しているプレイヤーのチームと、好きなときに何度でも戦える。相手がゲームを開いていなくてもよい。試合の計算はふだんの対戦と同じで、組み方も効く。対人戦では対戦できる回数を使わない。1日の最初の3勝は、ふだんの対戦と同じ表でアイテムをもらえる。自分のチームが挑まれて守り切ると、ブロンズバッジを1日3個までもらえる。勝ち負けは自分の対人戦績に残る。</p>
<div class="btns one"><button type="button" id="pvB">対戦の画面へ戻る</button></div></div>`);
      wire();
    }

    function wire() {
      const $ = s => document.querySelector(s), on = (s, f) => { const e = $(s); if (e) e.onclick = f; };
      on("#pvB", () => { ac(); SFX.tick(); back(); });
      on("#pvR", () => { ac(); SFX.tick(); load(true); });
      on("#pvJ", () => act(async () => { const d = ctx.doc(); if (!d) throw new Error("スタメンが5人そろっていない"); await register(d); ctx.setOn(true); SFX.gold(); }));
      on("#pvX", () => act(async () => { await unregister(); ctx.setOn(false); SFX.tick(); }));
      document.querySelectorAll(".pvp .go3").forEach(b => b.onclick = e => { e.stopPropagation(); if (b.disabled) return; start(teams[+b.dataset.i]); });
      document.querySelectorAll(".pvp .op").forEach(c => c.onclick = () => { ac(); SFX.tick(); view(teams[+c.dataset.i]); });
    }

    async function act(f) {
      if (busy) return; busy = true; ac();
      try { await f(); await load(true); } catch (e) { state = "err"; msg = why(e); render(); } finally { busy = false; }
    }

    async function load(force) {
      state = "load"; render();
      try {
        const r = await list(force), mine = r.me;
        teams = r.teams.filter(d => d.id !== mine).map(opOf).filter(Boolean).sort((a, b) => b.sc - a.sc);
        /* this device's own document tells whether the team is registered (a save copied to a new phone is not) */
        ctx.setOn(r.teams.some(d => d.id === mine));
        /* the matches against this player since the last look, then last month's places (each is given once) */
        news = "";
        if (ctx.defend && me().on) { try { news += ctx.defend(await defenses(ctx.lastDef())); } catch (e) {} }
        if (ctx.monthly) news += ctx.monthly(r.teams, mine);
        board = ctx.board ? ctx.board(r.teams, mine) : [];
        /* the list follows the ranking (with the old server rules there is no ranking: strongest first, as before) */
        const rk = new Map(board.map((b, i) => [b.id, i + 1]));
        teams.forEach(o => { o.rk = rk.get(o.pvp) || 0; });
        if (board.length) teams.sort((a, b) => (a.rk || 999) - (b.rk || 999) || b.sc - a.sc);
        state = "ok";
      } catch (e) { state = "err"; msg = why(e); }
      render();
    }

    load(false);
  }

  window.HoopPvpUI = { open };
})();
