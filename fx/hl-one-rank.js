/* HOOP LIFE ▸ 1v1 ランク戦 (v4.1.0): the way in on the 1v1 page, the page of the rated matches, the ランキング among friends, 挑まれた記録 and 自分の記録.
   The numbers are in fx/hl-one-rate.js, the state is TEAM.ork (H.rk.s(), saved by H.rk.save(), which also tells the server when the team is registered).
   K: what fx/hl-one.js lends: H, me, mem, save, card, of, man, main, ready, choose, play. No reward, and a friend whose man was challenged loses nothing. */
(function () {
  "use strict";
  const R = window.HoopOneRate, PS = ["PG", "SG", "SF", "PF", "C"], $ = s => document.querySelector(s), LV = { easy: "やさしい", normal: "ふつう", hard: "強い" }, fmt = n => Number(n).toLocaleString("en-US");
  /* the badge of a rank (fx/hl-one-badge.js); a plain shield when that file is missing. "none" stands for a man whose five matches are not played */
  const HUE = { bronze: "#c98a55", silver: "#b9c6da", gold: "#f4bf2e", platinum: "#62d8cf", diamond: "#6fa8ff", master: "#b57bff", king: "#ff5a3c", none: "#8f80b8" };
  const badge = (t, size) => { if (window.HoopOneBadge) return window.HoopOneBadge(t.id, t.div, size); return `<svg viewBox="0 0 64 64" width="${size}" height="${size}" aria-hidden="true"><path d="M32 4l24 9v20c0 14-11 23-24 27C19 56 8 47 8 33V13z" fill="${HUE[t.id]}" stroke="#0a0f1e" stroke-width="3"/><text x="32" y="41" text-anchor="middle" font-family="Anton,sans-serif" font-size="24" fill="#0a0f1e">${["", "I", "II", "III"][t.div] || ""}</text></svg>`; };
  const mark = (s, size) => badge(s.g < R.PLACE ? { id: "none", div: 0 } : R.tier(s.r), size), pips = s => `<div class="or-pip" aria-hidden="true">${Array.from({ length: R.PLACE }, (_, i) => `<i class="${i < s.g ? "on" : ""}"></i>`).join("")}</div>`;
  const label = s => s.g < R.PLACE ? "ランク決定戦" : R.tier(s.r).label;
  const near = s => { if (s.g < R.PLACE) return s.g ? `あと${R.PLACE - s.g}試合で決まる` : `${R.PLACE}試合でランクが決まる`; const t = R.tier(s.r); return t.next ? `あと${t.next - s.r}で ${R.tier(t.next).label}` : "いちばん上のランク"; };
  const ago = t => { const m = Math.max(0, Math.floor((Date.now() - t) / 6e4)); return m < 60 ? (m < 2 ? "さっき" : m + "分前") : m < 1440 ? Math.floor(m / 60) + "時間前" : Math.floor(m / 1440) + "日前"; };
  /* the row on the ranking tab of HOOP LIFE, drawn without the hooks */
  const entry = s => `<button type="button" class="or-tab" id="orT">${mark(s, 40)}<span><b>1対1のランキング</b><small>${s.g ? `${label(s)}　レート ${fmt(s.r)}` : "仲間とレートをくらべる"}</small></span><i aria-hidden="true">›</i></button>`;

  /* what stands on the banner of 対戦 once a rated match was played */
  const now = s => `${label(s)}${s.g < R.PLACE ? ` ${s.g}/${R.PLACE}` : ""}・レート ${fmt(s.r)}`;
  /* the challenges against the own man that 挑まれた記録 has not shown yet, the newest first: { name, won (the friend won), a (his points), b (the own), at }. s: the state, N: { me, L } as H.rk.list gives it */
  const news = (s, N) => N && Array.isArray(N.L) ? R.against(N.L.map(o => ({ id: o.pvp, name: o.name, o1: o.o1 })), N.me).filter(c => c.at > s.v) : [];
  /* the row on the home page that says so, and the count on the banner of 対戦 */
  const line = (C, esc) => { const c = C[0]; return `<button type="button" class="or-nw"><span><b>${esc(c.name)}</b><i>が1v1で挑戦してきた</i></span><em class="${c.won ? "" : "w"}">${Math.max(c.a, c.b)}対${Math.min(c.a, c.b)}で${c.won ? "負け" : "勝ち"}${C.length > 1 ? `<small>ほか${C.length - 1}件</small>` : ""}</em></button>`; };
  const count = n => `<q class="or-n or-nb" aria-label="新しく挑まれた試合 ${n}">${n}</q>`;

  /* a match that had begun and was never ended (the app was closed) is a loss. What is said about it waits in the memory of this device until a page has shown it */
  const KEY = "hooplife_1v1_left"; let said = "";
  function settle(s, keep) { if (!s || !s.p) return; const n = s.p[2], e = R.end(s, false, [0, 11], true); try { localStorage.setItem(KEY, JSON.stringify([n, e.d])); } catch (x) { } keep(); }
  const left = esc => { try { const x = JSON.parse(localStorage.getItem(KEY)); if (x) { localStorage.removeItem(KEY); said = `${esc(String(x[0] || "相手").slice(0, 30))}との試合は途中で終わったので、負けになった（レート ${Math.round(+x[1]) || 0}）`.replace("（レート -", "（レート −"); } } catch (e) { } return said ? `<p class="or-say" role="status">${said}</p>` : ""; };

  window.HoopOneRank = K => {
    const S = () => K.H.rk.s(), esc = t => K.H.esc(t), br = t => esc(t).replace(/・/g, "・<wbr>"), last = n => { const p = String(n).split("・"); return n.length > 5 && p.length > 1 ? p[p.length - 1] : K.H.short(n); }, tick = f => () => { K.H.ac(); K.H.SFX.tick(); f(); };
    let net = null, wait = null, bad = "", pick = 1, seen = 0, fromTab = false, all = false;   /* all: every friend is listed, not only the nearest six. net: { me, L, at }; wait: the reading that is on its way; pick: which of the three; seen: up to when 挑まれた記録 was read before this visit */
    /* v4.8.0: a body given to a card travels behind the four digits of the equipment, a letter for each trait (n: none); older pages do not read it */
    const BC = { strong: "s", light: "l", wing: "w", hand: "h", leg: "g" }, BT = Object.fromEntries(Object.entries(BC).map(([k, v]) => [v, k]));
    const from = m => { const d = String(m[6] || "").padEnd(4, "0"), ab = Object.fromEntries(K.H.AB.map(([k], i) => [k, m[5][i]])); return { c: { name: m[0], pos: m[1], ovr: m[2], face: m[3], h: m[4], st: ab, title: m[7] }, own: false, id: "", name: m[0], pos: m[1], cm: m[4], face: m[3], bt: window.HoopBody && d[4] ? HoopBody.fix([...d.slice(4)].map(k => BT[k])) : undefined, ovr: m[2], ab, gear: { h: +d[1] || 0, w: +d[2] || 0, j: +d[3] || 0 } }; };
    const pack = m => R.pack(R.unpack([m.name, m.pos, m.ovr, m.face, m.cm, K.H.AB.map(([k]) => m.ab[k]), "0" + m.gear.h + m.gear.w + m.gear.j + (m.bt ? m.bt.map(k => BC[k]).join("") || "n" : ""), K.H.rk.title(m.c)]));

    /* the three opponents. They stay the same until a match is over, also when the page is left, the man is changed and changed back, or the game is opened again */
    function three() {
      const s = S(), me = K.me, k = me.id + "|" + me.ovr, F = R.offers(s, me.ovr); let o = K.mem.rk; if (!o || typeof o !== "object" || !o.M || o.g !== s.g || s.g && o.r !== s.r) o = K.mem.rk = { g: s.g, r: s.r, M: {} };
      let L = Array.isArray(o.M[k]) ? o.M[k].map(x => R.pack(R.unpack(x))) : []; if (L.length !== 3 || L.some((x, i) => !x || x[2] !== F[i].ovr)) {
        const P = PS.slice().sort(() => Math.random() - .5), used = new Set([me.face]); L = F.map((f, i) => { let m; for (let t = 0; t < 12; t++) { m = K.man(K.H.make(P[i], f.ovr), 0, null); if (!used.has(m.face) && !used.has(last(m.name))) break; } used.add(m.face).add(last(m.name)); return pack(m); }); o.M[k] = L; K.save(); }
      return F.map((f, i) => ({ m: from(L[i]), lv: f.lv, r: f.r, up: f.up, dn: f.dn, id: "", name: "" }));
    }
    const best = o => K.of(o).sort((a, b) => b.ovr - a.ovr)[0] || null;
    /* the man of a friend: the one in the ranking, or the best of the five */
    const rival = o => { const x = o.o1, m = x && x.m ? from(x.m) : best(o); if (!m) return null; if (x && x.kw > 0) m.style = { arts: x.kw >= 3 ? ["nut", "glass"] : ["nut"] }; /* v4.7.0: he has beaten 1v1 KING, so his man knows the moves (ARTS in hl-one.js) */ const lv = R.friendLv(x ? x.r : 0, x ? x.g : 0, m.ovr), r = R.of(m.ovr, lv), q = R.gain(S(), r); return { m, lv, r, up: q.up, dn: q.dn, id: o.pvp, name: o.name, o1: x }; };
    const word = d => d < -260 ? "格下" : d < -60 ? "少し下" : d <= 60 ? "互角" : d <= 260 ? "少し上" : "格上", pm = x => `<u class="or-pm"><i>+${x.up}</i><s>−${x.dn}</s></u>`;

    /* the result screen tells a new rank by id and div: the steps of キング travel in div, which the picture of キング does not look at */
    const step = t => t.id === "king" ? Object.assign({}, t, { div: t.step }) : t;
    /* one rated match, for the frame: hl-one.js puts info, begin and over into window.HOOP_ONE and calls quit when the frame goes */
    function match(x) {
      let open = false; const fields = () => { const s = S(), q = R.gain(s, x.r); return { rate: s.r, tier: R.tier(s.r), up: q.up, dn: q.dn, lv: x.lv, opp: x.r, place: s.g < R.PLACE ? s.g + 1 : 0, name: x.id ? x.name + "の選手" : "" }; }, info = fields();
      const begin = () => { if (open) return; open = true; delete info.res; Object.assign(info, fields()); R.begin(S(), x.r, x.id ? x.name + "の選手" : x.m.name, x.id); K.H.rk.save(); };
      return { info, begin, quit() { if (!open) return; open = false; settle(S(), K.H.rk.save); },
        over(won, score) { if (!open) begin(); open = false; const s = S(), e = R.end(s, !!won, score); if (e) { info.res = { from: e.from, to: e.to, d: e.d, a: step(e.a), b: step(e.b), place: e.place, placed: e.placed, row: e.row, best: e.best }; s.m = pack(K.me); } K.H.rk.save(); return [s.w, s.l]; } };
    }
    const start = x => { said = ""; K.H.ac(); K.H.SFX.hit(); K.play({ foe: x.m, match: match(x) }); };

    /* everybody who is registered; read again after half a minute, or at once when asked */
    function load(force) { if (!K.H.rk.list) { bad = "この場所では、仲間の選手を読み込めない"; return Promise.resolve(); } if (net && !force && Date.now() - net.at < 3e4) return Promise.resolve(); if (wait) return wait;
      return wait = K.H.rk.list(force).then(r => { net = { me: r.me, L: r.L, at: Date.now() }; bad = ""; }, e => { bad = K.H.rk.why(e); }).then(() => { wait = null; }); }
    const calls = () => news({ v: 0 }, net), fresh = () => news(S(), net).length;

    // ------------------------------ the way in on the 1v1 page
    const door = () => { const s = S(), n = fresh(); return `${left(esc)}<button type="button" class="or-door" id="orD">${mark(s, 58)}<span><b>ランク戦</b><small>${s.g ? `<strong>${label(s)}</strong>` : ""}<span>${near(s)}</span></small></span>${s.g ? `<em><small>レート</small>${fmt(s.r)}</em>` : `<em class="or-go">›</em>`}<q class="or-n"${n ? "" : " hidden"}>${n}</q></button>`; };
    function wireDoor() { $("#orD").onclick = () => { K.H.ac(); K.H.SFX.hit(); page(); }; if (K.H.rk.on() && S().m) load().then(() => { const e = $("#orD .or-n"), n = fresh(); if (e && n) { e.textContent = n; e.hidden = false; e.setAttribute("aria-label", `新しく挑まれた試合 ${n}`); } }); }

    // ------------------------------ ランク戦
    /* the last ratings as a small line, with the last matches as won and lost under it */
    function graph(s) { const L = s.h.slice(-12); if (L.length < 2) return ""; const a = Math.min(...L), b = Math.max(...L), w = 104, h = 32, x = i => 4 + i * (w - 8) / (L.length - 1), y = v => h - 4 - (b > a ? (v - a) / (b - a) : .5) * (h - 8);
      return `<svg class="or-gr" viewBox="0 0 ${w} ${h}" role="img" aria-label="最近のレート ${L.join("、")}"><path d="M${L.map((v, i) => x(i).toFixed(1) + " " + y(v).toFixed(1)).join("L")}" fill="none" stroke="#ff9a6b" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${x(L.length - 1).toFixed(1)}" cy="${y(L[L.length - 1]).toFixed(1)}" r="3.8" fill="#fff"/></svg>`; }
    const hero = s => { const t = R.tier(s.r), pl = s.g < R.PLACE; return `<div class="or-me" style="--or-c:${pl ? "#ff7443" : HUE[t.id]}">${mark(s, 92)}<div><h3>${label(s)}${pl ? `<small>${s.g}/${R.PLACE}</small>` : ""}</h3><p class="or-r"><small>レート</small><b>${fmt(s.r)}</b></p>${pl ? pips(s) : `<div class="or-bar"><u style="width:${Math.round(Math.max(.02, Math.min(1, t.p)) * 100)}%"></u></div>`}<p class="or-nx">${near(s)}</p></div><div class="or-side">${s.s > 1 ? `<em>${s.s}連勝中</em>` : ""}${graph(s)}${s.g ? `<small>${s.w}勝${s.l}敗</small>` : ""}${!pl && s.k > s.r ? `<small>最高 ${fmt(s.k)}</small>` : ""}</div></div>`; };
    const RULE = `自分の選手で相手に勝つとレートが上がり、負けると下がる。自分より強い相手に勝つほど大きく上がり、弱い相手に負けるほど大きく下がる。はじめのレートは、選んだ選手の OVR で決まる。最初の${R.PLACE}試合はランク決定戦で、レートが大きく動き、終わるとランクが決まる。ランクはブロンズからキングまで7つ。キングになったあとは、レートが200上がるごとに ★1、★2 と進む。試合の途中でやめたり、アプリを閉じたりすると負けになる。3人の相手は、1試合終わると入れかわる。仲間の選手はコンピューターが動かすので、相手がゲームを開いていなくてもよい。挑まれた仲間のレートは下がらない。1v1 KING に勝って覚えた技は、ランク戦でも使える。覚えた人の選手は、挑まれた時に自分からその技を出す。相手の強さは決まっていて、選べない。どの選手で戦ってもよく、最後に使った選手がランキングに出る。レートは月が変わっても戻らない。報酬はない。対人戦のレートとは別に数える。`;
    function page() {
      K.ready(); const me = K.me; if (!me) return K.main(); fromTab = all = false; const s = R.seed(S(), me.ovr), L = three(), H = K.H; seen = s.v; const x = () => L[pick];
      const small = () => `勝つと +${x().up}・負けると −${x().dn}<br>相手の動き ${LV[x().lv]}`;
      H.show(`<div class="pg o1 or-pg"><div class="pgh">${H.BK("o1B", "1v1")}<h2>ランク戦</h2><button type="button" class="or-top" id="orB"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 20v-7M12 20V5M19 20v-10"/></svg>ランキング</button></div>
${left(esc)}${hero(s)}
<div class="or-vs"><button type="button" class="or-own" aria-label="自分の選手をかえる。いまは ${esc(me.name)}、OVR ${me.ovr}">${K.card(me)}<b>${esc(last(me.name))}</b><em>選手をかえる</em></button><i aria-hidden="true">VS</i><div class="or-3" role="radiogroup" aria-label="相手">${L.map((o, i) => `<button type="button" role="radio" aria-checked="${i === pick}" data-i="${i}" aria-label="${esc(o.m.name)}、OVR ${o.m.ovr}、${word(o.r - s.r)}、勝つと +${o.up}、負けると −${o.dn}">${K.card(o.m)}<b>${esc(last(o.m.name))}</b><small>${word(o.r - s.r)}</small>${pm(o)}</button>`).join("")}</div></div>
<button type="button" class="go2 o1g" id="o1G">試合開始<small>${small()}</small></button>
<section class="or-sec" id="orA" hidden></section><section class="or-sec" id="orF"></section>${records()}
${H.RULE(RULE)}${H.tabs()}</div>`);
      H.wire(); $("#o1B").onclick = tick(K.main); $("#orB").onclick = tick(() => board(false)); $(".or-own").onclick = tick(K.choose); $("#o1G").onclick = () => start(x());
      document.querySelectorAll(".or-3 button").forEach(b => b.onclick = tick(() => { pick = +b.dataset.i; document.querySelectorAll(".or-3 button").forEach(e => e.setAttribute("aria-checked", e === b)); $("#o1G small").innerHTML = small(); }));
      friends(); load().then(friends);
    }
    /* the men of the friends, and who has played against the own man: filled in when the server has answered */
    function friends() {
      const F = $("#orF"), A = $("#orA"); if (!F) return; const H = K.H, s = S();
      const L = net ? net.L.map(rival).filter(Boolean).sort((a, b) => Math.abs(a.r - s.r) - Math.abs(b.r - s.r)) : [];
      F.innerHTML = `<h3>仲間の選手${net && L.length ? `<small>${L.length}人</small>` : ""}</h3>${net ? L.length ? `<div class="or-fr">${L.slice(0, all ? 60 : 6).map((o, i) => `<div>${K.card(o.m)}<p><b>${br(o.name)}</b><span>${esc(H.short(o.m.name))}</span><small>${o.o1 && o.o1.g >= R.PLACE ? `レート ${fmt(o.o1.r)}・` : ""}${word(o.r - s.r)}</small></p>${pm(o)}<button type="button" class="or-b" data-i="${i}" aria-label="${esc(o.name)}の${esc(o.m.name)}と戦う">戦う</button></div>`).join("")}</div>${!all && L.length > 6 ? `<button type="button" class="or-more" id="orM6">ほかの${L.length - 6}人も見る</button>` : ""}` : `<p class="or-no">まだほかに登録している人がいない</p>` : bad ? `<p class="or-no">${esc(bad)}</p>${H.rk.list ? `<button type="button" class="or-more" id="orR">もう一度読み込む</button>` : ""}` : `<p class="or-no">仲間の選手を読み込み中</p>`}`;
      F.querySelectorAll(".or-b").forEach(b => b.onclick = () => start(L[+b.dataset.i])); if ($("#orM6")) $("#orM6").onclick = tick(() => { all = true; friends(); }); if ($("#orR")) $("#orR").onclick = tick(() => { bad = ""; const p = load(true); friends(); p.then(friends); });
      if (!net || !H.rk.on()) return; const C = calls(), n = C.filter(c => c.at > seen).length; A.hidden = !C.length && !s.m; const w = C.filter(c => !c.won).length;
      A.innerHTML = `<h3>挑まれた記録${n ? `<q>新しい試合 ${n}</q>` : ""}${C.length ? `<small>${w}勝${C.length - w}敗</small>` : ""}</h3>${C.length ? `<ul class="or-ca">${C.slice(0, 5).map(c => `<li class="${c.won ? "l" : "w"}${c.at > seen ? " new" : ""}"><em>${c.won ? "負け" : "勝ち"}</em><b>${br(c.name)}</b><span>${c.b}対${c.a}</span><small>${ago(c.at)}</small></li>`).join("")}</ul>` : `<p class="or-no">まだだれも挑んでいない</p>`}`;
      if (C.length && C[0].at > s.v) { s.v = C[0].at; H.rk.save(); }
    }

    // ------------------------------ 自分の記録: sums of every match one against one, kept on this device
    const num = x => Math.max(0, Math.floor(+x || 0)), two = x => Array.isArray(x) ? [num(x[0]), num(x[1])] : [0, 0];
    const sums = () => { const t = K.mem.st && typeof K.mem.st === "object" ? K.mem.st : {}; return { n: num(t.n), w: num(t.w), s: num(t.s), b: num(t.b), fg: two(t.fg), two: two(t.two), green: num(t.green), dunk: num(t.dunk), reb: num(t.reb), blk: num(t.blk), stl: num(t.stl), ank: num(t.ank) }; };
    function tally(won, stat) { const t = sums(), y = stat && stat.you; t.n++; if (won) { t.w++; t.s++; t.b = Math.max(t.b, t.s); } else t.s = 0; if (y) { const a = two(y.fg), b = two(y.two); t.fg = [t.fg[0] + a[0], t.fg[1] + a[1]]; t.two = [t.two[0] + b[0], t.two[1] + b[1]]; for (const k of ["green", "dunk", "reb", "blk", "stl", "ank"]) t[k] += num(y[k]); } K.mem.st = t; K.save(); }
    function records() { const t = sums(), pc = (a, b) => b ? Math.min(100, Math.round(a / b * 100)) + "<small>%</small>" : "0<small>%</small>"; if (!t.n) return "";
      return `<section class="or-sec"><h3>自分の記録<small>1対1の${t.n}試合</small></h3><dl class="or-rec">${[["勝率", pc(t.w, t.n)], ["最多連勝", t.b], ["シュート成功率", pc(...t.fg)], ["緑の割合", pc(t.green, t.fg[1])], ["2点シュート", t.two[0]], ["ダンク", t.dunk], ["ブロック", t.blk], ["スティール", t.stl], ["アンクルブレイク", t.ank]].map(([n, v]) => `<div><dt>${n}</dt><dd>${v}</dd></div>`).join("")}</dl></section>`; }

    // ------------------------------ ランキング of the 1v1
    function board(tab) {
      K.ready(); if (K.me) R.seed(S(), K.me.ovr); fromTab = !!tab; draw(); load().then(() => { if ($(".or-bd")) draw(); });
    }
    function draw() {
      const H = K.H, s = S(), me = K.me, on = H.rk.on(), rows = (net ? net.L.filter(o => o.o1 && o.o1.g).map(o => ({ o, s: o.o1, name: o.name, x: rival(o) })) : []).concat(s.g ? [{ own: true, s, name: H.name(), x: s.m || me ? { m: s.m ? from(s.m) : me } : null }] : []).filter(r => r.x);
      const by = (a, b) => b.s.r - a.s.r || b.s.g - a.s.g, top = rows.filter(r => r.s.g >= R.PLACE).sort(by), low = rows.filter(r => r.s.g < R.PLACE).sort((a, b) => b.s.g - a.s.g || by(a, b)), all = top.concat(low), lack = H.rk.lack();
      const row = (r, i) => `<div class="or-row${r.own ? " own" : ""}"><em class="${i < 3 ? "n" + (i + 1) : ""}">${i >= 0 ? i + 1 : "－"}</em>${K.card(r.x.m)}<div class="or-w"><b>${br(r.name)}</b><span>${esc(H.short(r.x.m.name))}</span><small>${r.s.g < R.PLACE ? `決定戦 ${r.s.g}/${R.PLACE}` : `${r.s.w}勝${r.s.l}敗`}</small></div><div class="or-q">${mark(r.s, 40)}<span>${r.s.g < R.PLACE ? "" : R.tier(r.s.r).label}</span></div><div class="or-e"><b>${fmt(r.s.r)}</b>${r.own ? `<i>${on ? "自分" : "未登録"}</i>` : me ? `<button type="button" class="or-b" data-i="${all.indexOf(r)}" aria-label="${esc(r.name)}の${esc(r.x.m.name)}と戦う">戦う</button>` : ""}</div></div>`;
      const at = top.findIndex(r => r.own), head = on && net && at >= 0 ? `${top.length}人中 ${at + 1}位` : "";
      const join = on || !H.rk.list ? on && !s.g ? `<p class="or-no">ランク戦を${R.PLACE}試合すると順位がつく</p>` : "" : `<div class="or-join"><p>${lack ? `スタメンが5人そろうと登録できる。あと${lack}人` : "登録すると、自分のチームとレートが仲間に見えるようになり、選手が挑まれる。対人戦にも同じチームが出る"}</p>${lack ? "" : `<button type="button" class="go2" id="orJ">登録する</button>`}<small id="orM" role="status"></small></div>`;
      H.show(`<div class="pg o1 or-pg or-bd"><div class="pgh">${H.BK("o1B", fromTab ? "ランキング" : "ランク戦")}<h2>1対1ランキング</h2>${head ? `<small>${head}</small>` : ""}</div>
${net || !bad ? "" : `<div class="or-err"><p>${esc(bad)}</p>${H.rk.list ? `<button type="button" class="or-more" id="orR">もう一度読み込む</button>` : ""}</div>`}${net || bad ? join : ""}
${!net && !bad ? `<p class="or-no or-ld">ランキングを読み込み中</p>` : top.length ? `<div class="or-list">${top.map((r, i) => row(r, net ? i : -1)).join("")}</div>` : net ? `<p class="or-no">まだ順位のついた人がいない</p>` : ""}
${low.length && (net || bad) ? `<section class="or-sec"><h3>ランク決定戦の途中</h3><div class="or-list">${low.map(r => row(r, -1)).join("")}</div></section>` : ""}
${fromTab && me ? `<button type="button" class="or-more" id="orP">ランク戦へ</button>` : ""}
${H.RULE(`ランク戦を${R.PLACE}試合以上した人が、レートの高い順にならぶ。レートは月が変わっても戻らない。出ている選手は、その人が最後にランク戦で使った選手。「戦う」を押すと、自分の選手でその選手とランク戦をする。勝っても負けても、相手のレートは動かない。`)}${H.tabs()}</div>`);
      H.wire(); $("#o1B").onclick = tick(fromTab ? H.top : page); if ($("#orP")) $("#orP").onclick = tick(page); if ($("#orR")) $("#orR").onclick = tick(() => { bad = ""; const p = load(true); draw(); p.then(() => { if ($(".or-bd")) draw(); }); });
      document.querySelectorAll(".or-bd .or-b").forEach(b => b.onclick = () => start(all[+b.dataset.i].x));
      const j = $("#orJ"); if (j) j.onclick = () => { if (j.disabled) return; H.ac(); H.SFX.tick(); j.disabled = true; $("#orM").textContent = "登録しています"; H.rk.join().then(() => { H.SFX.gold && H.SFX.gold(); return load(true); }).then(() => { if ($(".or-bd")) draw(); }, e => { j.disabled = false; if ($("#orM")) $("#orM").textContent = H.rk.why(e); }); };
    }
    window.HoopOneRank.open = page;   /* the way in from the home page, after HoopOne.page has lent everything */
    return { door, wireDoor, page, board, load, mark, tally, settle, entry, get three() { return three(); }, get net() { return net; } };
  };
  /* these two are asked for before a page is open */
  window.HoopOneRank.entry = entry; window.HoopOneRank.settle = settle; Object.assign(window.HoopOneRank, { news, line, count, now });
})();
