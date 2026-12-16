/* HOOP LIFE ▸ 対人戦 (v1.6.32).
   Each player can register the starting five in Cloud Firestore; anyone in the group then plays against a
   registered team whenever they like. The match is the ordinary simMatch on the challenger's device, so the
   other player does not need to be online. The server keeps only the teams (collection "teams", one document
   per anonymous sign-in). Firebase is loaded from gstatic only when this screen opens.
   window.HOOP_PVP_CONFIG (fx/hl-pvp-config.js) turns the feature on; window.HOOP_PVP_MOCK replaces the server
   in tests with an object that has the same four methods (uid, list, put, del). */
(function () {
  "use strict";
  const VER = "13.5.1", CDN = "https://www.gstatic.com/firebasejs/" + VER + "/", COL = "teams";
  const LK = "hoop_pvp_last"; // the last team written, so an unchanged team is not written twice
  const cfg = () => window.HOOP_PVP_CONFIG || null;
  let fb = null, booting = null, cache = null, cacheAt = 0, timer = 0;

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
        del: () => F.deleteDoc(F.doc(db, COL, uid))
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
  async function register(doc) { const b = await boot(); await b.put(doc); lastSet(doc); cache = null; }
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

  window.HoopPvp = { ready, list, register, unregister, changed, why, registeredHere: () => !!lastGet() };

  /* ---------- the screen ---------- */
  function open(ctx) {
    const { esc, show, back, me, opOf, winP, faceRow, view, start, SFX, ac } = ctx;
    let state = "load", msg = "", teams = [], busy = false;
    const tier = p => p < .4 ? "up" : p <= .6 ? "eq" : "dn";
    const tg = { up: "格上", eq: "互角", dn: "格下" };
    const when = t => { if (!t) return ""; const d = new Date(t); return (d.getMonth() + 1) + "/" + d.getDate() + "更新"; };

    function card(o, i) {
      const p = winP(me().sc, o.sc), t = tier(p);
      return `<div class="op ${t}" data-i="${i}"><div><div class="tg">${tg[t]}${o.at ? "・" + when(o.at) : ""}</div><div class="nm">${esc(o.name)}</div><div class="mt2">チーム力<b>${o.sc}</b>・対人${o.rec.w}勝${o.rec.l}敗</div></div><div class="wp"><small>予想勝率</small><b>${Math.round(p * 100)}%</b></div><button type="button" class="fc5" data-i="${i}" aria-label="${esc(o.name)}の選手を見る">${faceRow(o.P)}<b class="vw" aria-hidden="true">›</b></button><button type="button" class="go3" data-i="${i}"${me().full ? "" : " disabled"}>対戦する</button></div>`;
    }

    function render() {
      const M = me(), on = M.on;
      let body = "";
      if (state === "load") body = `<div class="pres pvw">サーバーにつないでいる…</div>`;
      else if (state === "err") body = `<div class="bnr">${esc(msg)}</div><div class="btns one"><button type="button" id="pvR">もう一度</button></div>`;
      else {
        body = `<div class="pvme"><div><small>${on ? "登録中の自分のチーム" : "自分のチーム（まだ登録していない）"}</small><b>${esc(M.name)}</b><span>チーム力 ${M.sc}・対人 ${M.w}勝${M.l}敗${M.bst > 1 ? `・最高${M.bst}連勝` : ""}</span></div>${on ? "" : `<button type="button" class="y" id="pvJ"${M.full ? "" : " disabled"}>${M.full ? "登録する" : "スタメン5人で登録"}</button>`}</div>`;
        if (!on) body += `<p class="nt">登録すると、ほかのプレイヤーの対人戦の一覧に自分のチームが出る。選手を入れ替えると、登録も自動で新しくなる。登録しなくても、登録している人とは戦える。</p>`;
        body += teams.length ? `<div class="opl">${teams.map(card).join("")}</div>` : `<div class="pres pvw">まだほかに登録している人がいない</div>`;
        body += `<div class="btns pvf"><button type="button" id="pvR">一覧を新しくする</button>${on ? `<button type="button" id="pvX">登録をやめる</button>` : ""}</div>`;
      }
      show(`<div class="pg pvp"><div class="pgh"><h2>対人戦</h2><small>対人 ${M.w}勝${M.l}敗</small></div>
${body}
<p class="nt">登録しているプレイヤーのチームと、好きなときに何度でも戦える。相手がゲームを開いていなくてもよい。試合の計算はふだんの対戦と同じ。対人戦では対戦できる回数を使わず、アイテムももらえない。勝ち負けは自分の対人戦績に残る。</p>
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
        state = "ok";
      } catch (e) { state = "err"; msg = why(e); }
      render();
    }

    load(false);
  }

  window.HoopPvpUI = { open };
})();
