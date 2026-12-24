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
   written in the v1 shape and the ranking and the defense record wait (legacy).
   v2.0.4: the rules look at no more than 1,000 expressions a write, and checking five players' eight skills one by one went past it,
   so every team with skills was refused and fell back to the v1 shape without a rating. The skills now travel in rec.s ({PG:[8 numbers in
   the order of AB],...}), which the published rules let through, together with rec.dl (the last defense already counted). The screen adds the
   matches a team has not counted yet, so a rating is right even while its owner is away. */
(function () {
  "use strict";
  const VER = "13.5.1", CDN = "https://www.gstatic.com/firebasejs/" + VER + "/", COL = "teams", MCOL = "matches", XCOL = "xfer", DCOL = "daily";
  const LK = "hoop_pvp_last"; // the last team written, so an unchanged team is not written twice
  const cfg = () => window.HOOP_PVP_CONFIG || null;
  let fb = null, booting = null, cache = null, cacheAt = 0, timer = 0, legacy = false, tried = null, left = false, writing = null;
  const denied = e => /permission-denied|insufficient/.test(String(e && (e.code || e.message) || ""));
  const cap99 = d => { const m = v => Math.min(99, v), P = Object.fromEntries(Object.entries(d.P).map(([k, p]) => [k, Object.assign({}, p, { ovr: m(p.ovr) }, p.st ? { st: Object.fromEntries(Object.entries(p.st).map(([a, v]) => [a, m(v)])) } : {})]));
    return Object.assign({}, d, { P, sc: Object.values(P).reduce((a, p) => a + p.ovr + p.e, 0) }); };
  /* the v1 shape the old rules accept */
  const v1 = d => ({ v: 1, name: d.name, sc: d.sc, P: Object.fromEntries(Object.entries(d.P).map(([k, p]) => [k, { name: p.name, ovr: p.ovr, face: p.face, title: p.title, e: p.e }])), rec: { w: d.rec.w, l: d.rec.l }, at: d.at });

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
        /* v2.0.4 every match of the group after a moment, oldest first */
        recent: async at => (await F.getDocs(F.query(F.collection(db, MCOL), F.where("at", ">", at), F.orderBy("at"), F.limit(500)))).docs.map(d => Object.assign({}, d.data(), { id: d.id })),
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
    const me = b.uid(), own = window.HoopPvp.twins ? window.HoopPvp.twins(cache, me) : [];
    return { me, teams: single(cache, me, own) };
  }
  /* v3.2.3 one player, one team. At another address or on another phone a player gets a new sign-in, and the team of the old one may stay on the server, where only the old
     sign-in could delete it. It is left out of every list when the new team names it (rec.gh: "<id>|<when it was last written>", void as soon as the old one is written
     again), and when the name and all five players are the same: then the one written last stays */
  const five = d => d && d.P && typeof d.P === "object" ? [d.name, ...["PG", "SG", "SF", "PF", "C"].map(k => { const p = d.P[k] || {}; return [p.name, p.face, (+p.ovr || 0) + (+p.e || 0)].join("/"); })].join("|") : "";
  function single(L, me, own) {
    const out = new Set(), by = new Map(), at = d => +d.at || 0, all = L.filter(d => d && d.id), find = new Map(all.map(d => [d.id, d]));
    const claim = (g, by_) => { const m = /^([\w-]{6,128})\|(\d{10,16})$/.exec(String(g)), o = m && find.get(m[1]); if (o && o.id !== by_ && o.id !== me && at(o) <= +m[2]) out.add(o.id); };
    for (const d of all) if (d.rec && Array.isArray(d.rec.gh)) d.rec.gh.slice(0, 4).forEach(g => claim(g, d.id)); (own || []).forEach(g => claim(g, me));
    for (const d of all) { if (out.has(d.id)) continue; const k = five(d), o = by.get(k); if (!k) continue; if (!o) { by.set(k, d); continue; } const keep = o.id === me || d.id !== me && at(o) >= at(d) ? o : d; out.add(keep === o ? d.id : o.id); by.set(k, keep); }
    return all.filter(d => !out.has(d.id));
  }
  function register(doc) { if (left) return Promise.resolve(); return writing = write(doc).finally(() => { writing = null; }); }
  async function write(doc) {
    const b = await boot(); let full = true;
    if (left) return;
    try { await b.put(doc); legacy = false; }
    catch (e) {
      if (!denied(e) || doc.v !== 2) throw e;
      /* v1.7.0: rules from before the ceiling of 99 was lifted refuse anything above it, so it is sent as 99 until they are updated */
      const c = cap99(doc); let ok = false;
      if (JSON.stringify(c) !== JSON.stringify(doc)) { try { await b.put(c); ok = true; legacy = false; } catch (e2) { if (!denied(e2)) throw e2; } }
      if (!ok) { await b.put(v1(c)); legacy = true; full = false; }
    }
    /* a team that only went through in the v1 shape is tried again at the next opening, not at every save */
    tried = doc; lastSet(full ? doc : v1(doc)); cache = null;
  }
  /* this month's matches of the whole group. Only the new ones are read from the server; the rest are kept on the device */
  const MK = "hoop_pvp_month";
  async function month(m) {
    let k = null; try { k = JSON.parse(localStorage.getItem(MK) || "null"); } catch (e) {}
    if (!k || k.m !== m || !Array.isArray(k.L)) k = { m, t: new Date(+m.slice(0, 4), +m.slice(5) - 1, 1).getTime(), L: [] };
    const b = await boot(); if (!b.recent) return k.L;
    try {
      const seen = new Set(k.L.map(x => x[0]));
      for (const x of await b.recent(k.t - 600000)) { if (Number.isFinite(x.at)) k.t = Math.max(k.t, Math.min(x.at, Date.now())); if (x.m === m && !seen.has(x.id)) k.L.push([x.id, x.a, x.df, Math.max(-40, Math.min(40, Math.round(+x.d || 0))), +x.at || 0]); }
      try { localStorage.setItem(MK, JSON.stringify(k)); } catch (e) {}
    } catch (e) {}
    return k.L;
  }
  /* a team as it stands now: its own rating and the defenses it has not counted yet, or for a team sent without a rating every match of the month */
  function settle(d, L, m, R) {
    /* R: a restart of the ratings {id, m, at}. In its month only teams that already took part in it bring their own rating, and older matches do not count */
    const cut = R && R.m === m ? R : null, own = d.rm === m && (!cut || !!d.rec && d.rec.sr === cut.id), dl = own && d.rec && typeof d.rec.dl === "string" ? d.rec.dl : null; let rt = own ? +d.rt || 1000 : 1000, rg = own ? +d.rg || 0 : 0;
    for (const [id, a, df, v, at] of L) { if (cut && at < cut.at) continue; if (df === d.id && (!own || (dl !== null ? id > dl : at > d.at))) { rt -= v; rg++; } else if (a === d.id && !own) { rt += v; rg++; } }
    return rg || cut && !own ? Object.assign({}, d, own || !d.rm || d.rm === m ? {} : { pm: d.rm, pr: d.rt, pg: d.rg }, { rm: m, rt: Math.max(0, Math.min(5000, rt)), rg }) : d;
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
  async function unregister() { clearTimeout(timer); const b = await boot(); await b.del(); lastSet(null); cache = null; }
  /* the player has moved away from this address: from now on nothing is written here, a write already on its way is waited for, and then the team is taken off the server
     (v3.2.2 and before: a write planned a moment earlier brought the team back after it had been deleted) */
  function hold() { left = true; clearTimeout(timer); }
  async function leave() { hold(); const b = await boot(), w = writing; if (w) await w.catch(() => {}); await b.del(); lastSet(null); cache = null; }
  /* called after every save of a registered team: an unchanged team writes nothing, a changed one is written
     a few seconds later (several saves in a row become one write) */
  function changed(doc) {
    if (left || !ready() || !doc || same(doc, lastGet()) || same(doc, tried)) return;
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
  window.HoopPvp = { dayPut, dayList, ready, list, register, unregister, hold, leave, twins: null, changed, why, report, defenses, month, settle, xferPut, xferGet, xferDone, xnorm, denied, legacy: () => legacy, uid: async () => (await boot()).uid(), registeredHere: () => !!lastGet() };

  /* ---------- the screen ---------- */
  function open(ctx) {
    const { esc, show, back, me, opOf, winP, faceRow, view, start, SFX, ac } = ctx;
    let state = "load", msg = "", teams = [], busy = false, news = "", board = [];
    const tier = p => p < .4 ? "up" : p <= .6 ? "eq" : "dn", away = t => { const n = Math.floor((Date.now() - t) / 864e5); return t && n > 1 ? `<i class="aw">${n}日前から更新なし</i>` : ""; };

    /* v2.0.4 (owner: hard to read, buttons of another make, some players' results missing): one list in rating order with this player in it, in
       place of a table and then the same teams again; the long rules are folded away and the menu stays below */
    const aj = n => n ? `<i class="aj">奈落突破${n > 1 ? " ×" + n : ""}</i>` : ""; // v2.7.0: who has broken through the three bowls of 奈落スカウト
    function row(r, i) {
      const no = `<em class="no n${i + 1}">${i + 1}</em>`, rate = `<span class="pvr">レート <b>${r.rt}</b><small>${r.g ? r.g + "試合" : "今月はまだ試合なし"}</small></span>`;
      if (r.me) return `<div class="op pvt me">${no}<div class="pvn"><div class="nm">${esc(r.name)}<i>自分</i>${aj(me().aj)}</div>${rate}<span class="pvs">チーム力 ${r.sc}</span></div></div>`;
      const k = teams.findIndex(o => o.pvp === r.id), o = teams[k]; if (!o) return "";
      const e = ctx.edge ? ctx.edge(o) : 0, p = winP(me().sc + e, o.sc), d = ctx.rd ? ctx.rd(o) : null;
      return `<div class="op pvt ${tier(p)}" data-i="${k}">${no}<div class="pvn"><div class="nm">${esc(o.name)}${aj(o.aj)}</div>${rate}<span class="pvs">チーム力 ${o.sc}${away(o.at)}</span></div><div class="wp"><small>予想勝率</small><b>${Math.round(p * 100)}%</b></div>
<div class="pvg"><button type="button" class="fc5" data-i="${k}" aria-label="${esc(o.name)}の選手を見る">${faceRow(o.P)}<b class="vw" aria-hidden="true">›</b></button>${d && d.left === 0 ? `<span class="rd">今日は3回済み<br>次は練習試合</span>` : d ? `<span class="rd">勝てば <b class="u">+${d.up}</b>${ctx.pay && ctx.left() ? `<small class="pt">＋${ctx.pay.win[ctx.tier(o)]}pt</small>` : ""}<br>負ければ <b class="d">${d.dn ? "−" + d.dn : "±0"}</b></span>` : ""}<button type="button" class="go3" data-i="${k}"${me().full ? "" : " disabled"}>対戦する</button></div></div>`;
    }

    function render() {
      const M = me(), on = M.on, ic = ctx.icon || (() => ""), at = board.findIndex(r => r.me);
      let body = "";
      if (state === "load") body = `<div class="pres pvw">サーバーにつないでいる…</div>`;
      else if (state === "err") body = `<div class="bnr">${esc(msg)}</div><button type="button" class="pvb" id="pvR">もう一度</button>`;
      else {
        body = `<div class="pvme"><div><small>${at >= 0 ? "今月の順位" : "自分のチーム"}</small><b>${at >= 0 ? `${at + 1}<i>位 / ${board.length}チーム</i>` : esc(M.name)}</b></div><div class="r"><span>対人 ${M.w}勝${M.l}敗</span>${M.bst > 1 ? `<span>最高${M.bst}連勝</span>` : ""}</div></div>`;
        if (!on) body += `<button type="button" class="pvb y" id="pvJ"${M.full ? "" : " disabled"}>${M.full ? "自分のチームを登録する" : "スタメンが5人そろうと登録できる"}</button><p class="nt">登録すると順位に入り、ほかのプレイヤーから挑まれるようになる。登録しなくても、下のチームとは戦える。</p>`;
        if (news) body += news;
        if (legacy) body += `<div class="pres pvw">自分のレートはサーバーに送れていない。ランキングは準備中（サーバーの決まりの更新待ち）</div>`;
        const Z = ctx.pay, end = new Date(), left = new Date(end.getFullYear(), end.getMonth() + 1, 0).getDate() - end.getDate();
        if (Z) body += `<div class="pvz"><h3>今月の報酬<small>${Z.n}試合以上が対象・${left ? `あと${left}日` : "今日まで"}</small></h3>${Z.top.map((q, i) => `<div class="z z${i + 1}"><em>${i + 1}<i>位</i></em><b><i>${q}</i>pt<u>奈落スカウト${q >= 450 ? "10連" : Math.floor(q / 50) + "回"}ぶん</u></b></div>`).join("")}<p><span>4位から下は</span><b>${Z.all}</b><span>pt</span></p><p class="dw"><span>勝つたびに</span><i>格下<b>${Z.win.dn}</b>pt</i><i>互角<b>${Z.win.eq}</b>pt</i><i>格上<b>${Z.win.up}</b>pt</i><span>1日3勝まで・今日はあと${ctx.left()}勝</span></p></div>`;
        body += teams.length ? `<div class="opl pvrk">${board.map(row).join("")}</div>` : `<div class="pres pvw">まだほかに登録している人がいない</div>`;
        body += `<details class="pvd rule"><summary>ルールと報酬</summary><ul><li>対戦できる回数は使わない。相手がゲームを開いていなくてもよい。同じ相手とレートが動くのは1日3回まで。そのあとは何度でも練習試合ができる。</li><li>試合の前に作戦を選ぶ。速攻は3P狙いに、3P狙いはゴール下に、ゴール下は速攻に強い。相手の作戦は試合のあとに分かる。自分が挑まれたときの守りは、チームの画面のコートの右下で、3試合ぶんの順番を決めておける。</li><li>報酬は練習ポイント（pt）。1日の最初の3勝は、格下に勝つと${Z ? Z.win.dn : 3}、互角で${Z ? Z.win.eq : 6}、格上で${Z ? Z.win.up : 10}もらえる。</li><li>自分のチームが挑まれて守り切ると${Z ? Z.def : 3}もらえる（1日3回まで）。</li><li>レートは毎月1000から始まる。勝つと上がり、負けると下がる。</li><li>楽に勝てる相手に勝つと上がり方は半分、格上に負けたときは少ししか下がらない。同じ相手への同じ日の2勝目は4分の3、3勝目は半分になる。レートが動く試合に勝てば、必ず1は上がる。</li><li>月の報酬は、次の月に対人戦を開いたときに届く。順位は、その月に${Z ? Z.n : 5}試合以上したチームで決まる。挑まれた試合も数える。</li></ul></details>
<div class="pvf"><button type="button" class="pvb" id="pvR">一覧を新しくする</button>${on ? `<button type="button" class="pvb q" id="pvX">登録をやめる</button>` : ""}</div>`;
      }
      document.querySelectorAll(".pvtoast").forEach(e => e.remove());
      show(`<div class="pg pvp"><div class="pgh"><button type="button" class="bk" id="pvB" aria-label="対戦の画面へ戻る"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4l-8 8 8 8"/></svg></button><h2>対人戦</h2></div>
${body}
${ctx.tabs ? ctx.tabs() : ""}</div>`);
      wire();
    }

    function wire() {
      const $ = s => document.querySelector(s), on = (s, f) => { const e = $(s); if (e) e.onclick = f; };
      if (ctx.tabWire) ctx.tabWire();
      on("#pvB", () => { ac(); SFX.tick(); back(); }); on(".pvp #tab_bat", () => { ac(); SFX.tick(); back(); });
      on("#pvR", () => { ac(); SFX.tick(); load(true); });
      on("#pvJ", () => act(async () => { const d = ctx.doc(); if (!d) throw new Error("スタメンが5人そろっていない"); await register(d); ctx.setOn(true); SFX.gold(); }));
      on("#pvX", () => { const b = $("#pvX"); if (!b.dataset.ok) { ac(); SFX.tick(); b.dataset.ok = 1; b.textContent = "もう一度押すとやめる"; return; } act(async () => { await unregister(); ctx.setOn(false); SFX.tick(); }); });
      document.querySelectorAll(".pvp .go3").forEach(b => b.onclick = e => { e.stopPropagation(); if (b.disabled) return; start(teams[+b.dataset.i]); });
      document.querySelectorAll(".pvp .op[data-i]").forEach(c => c.onclick = () => { ac(); SFX.tick(); view(teams[+c.dataset.i]); });
    }

    async function act(f) {
      if (busy) return; busy = true; ac();
      try { await f(); await load(true); } catch (e) { state = "err"; msg = why(e); render(); } finally { busy = false; }
    }

    async function load(force) {
      state = "load"; render();
      try {
        const r = await list(force), mine = r.me, ym = ctx.ym ? ctx.ym() : "";
        if (ym) { const L = await month(ym); r.teams = r.teams.map(d => d && d.id !== mine ? settle(d, L, ym, ctx.reset) : d); }
        teams = r.teams.filter(d => d.id !== mine).map(opOf).filter(Boolean).sort((a, b) => b.sc - a.sc);
        /* this device's own document tells whether the team is registered (a save copied to a new phone is not) */
        ctx.setOn(r.teams.some(d => d.id === mine));
        /* the matches against this player since the last look, then last month's places (each is given once) */
        news = "";
        if (ctx.defend && me().on) { try { news += ctx.defend(await defenses(ctx.lastDef())); } catch (e) {} }
        if (ctx.monthly) news += ctx.monthly(r.teams, mine);
        board = ctx.board ? ctx.board(r.teams, mine) : [];
        state = "ok";
      } catch (e) { state = "err"; msg = why(e); }
      render();
    }

    load(false);
  }

  window.HoopPvpUI = { open };
})();
