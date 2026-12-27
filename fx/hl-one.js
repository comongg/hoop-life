/* HOOP LIFE ▸ 1v1 (v3.5.0). The owner's cartoon game (folder one/) with the players of this one: choose your man, choose the other one, choose the place, play it with your own thumbs.
   No reward, no match is used up, nothing of the save is touched (owner: "no reward for now, the present matches stay").
   HoopOne.page(hooks) draws the pages, HoopOne.play(...) lays the game over the screen in a frame of its own; window.HOOP_ONE is what the frame reads and calls. */
(function () {
  "use strict";
  const KEY = "hooplife_1v1_v1", HALLS = [["final", "大アリーナ"], ["street", "路上コート"], ["sunset", "夕方の路上"], ["mid", "中学の体育館"], ["high", "高校の体育館"], ["col", "大学の体育館"], ["day", "海辺の公園"]];
  const mem = (() => { try { const m = JSON.parse(localStorage.getItem(KEY)); return m && typeof m === "object" ? m : {}; } catch (e) { return {}; } })(), save = () => { try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch (e) { } };
  const num = x => Math.max(0, Math.floor(+x || 0)), rec = () => [num(mem.w), num(mem.l)], $ = s => document.querySelector(s);
  if (!HALLS.some(h => h[0] === mem.hall)) mem.hall = "final";
  let H = null, me = null, foe = null, tab = "even", even = null, evenFor = "", pals = null, frame = null;

  /* one man for both pages and for the game: the numbers of the card with the equipment on top, as everywhere in HOOP LIFE */
  const lv = (g, k, i) => Math.min(4, num(g && (Array.isArray(g) ? g[i] : g[k])));
  function man(c, e, g, own) { const st = c.st || {}, up = num(e), ab = Object.fromEntries(H.AB.map(([k]) => [k, (Number.isFinite(+st[k]) && st[k] !== null && st[k] !== undefined ? Math.round(+st[k]) : c.ovr) + up])); return { c, own, id: own ? H.idOf(c) : "", name: String(c.name || "選手"), pos: c.pos, cm: num(c.h) || H.tall(c.pos), face: num(c.face) || 1, ovr: c.ovr + up, ab, gear: { h: lv(g, "h", 1), w: lv(g, "w", 2), j: lv(g, "j", 3) } }; }
  const mine = () => H.cards().map(c => man(c, H.plus(c), H.gear(c), true)), PG = ["PG", "SG", "SF", "PF", "C"];
  const of = op => PG.map(k => { const c = op && op.P && op.P[k] && H.cardOf(op, k); return c && man(Object.assign({}, c, { pos: k }), op.P[k].e, op.P[k].g); }).filter(Boolean);
  /* somebody of the same level: the first one meets you eye to eye, the others are up to a tenth better or worse */
  function level() { const o = me ? me.ovr : 60, L = []; for (let i = 0; i < 8; i++) L.push(man(H.make(i ? PG[(i - 1) % 5] : me ? me.pos : "SF", Math.max(20, Math.round(o * (i ? 1 + [.02, -.03, .06, -.06, .1, -.1, 0][i - 1] : 1)))), 0, null)); return L; }
  const evens = fresh => { const k = me ? me.id + me.ovr : ""; if (fresh || !even || evenFor !== k) { even = level(); evenFor = k; } return even; };
  function ready() { const L = mine(); if (!L.length) { me = foe = null; return; } const k = me ? me.id : mem.me; me = L.find(m => m.id === k) || L[0]; if (foe && foe.own) foe = L.find(m => m.id === foe.id) || null; if (!foe) foe = evens()[0]; }

  // ---------------------------------------------- the page: the two men, the button, the place, the abilities side by side
  const card = m => { const l = H.look(m.c); return `<span class="slot ${l.tc}"><span class="mc"${l.frame}><i style="${H.cut(m.face)}"></i><u class="crn t${l.tc.slice(1)}">${m.ovr}</u><img src="img/ui/pos_${m.pos}.webp" alt="${m.pos}"></span></span>`; };
  const who = (m, s) => `<div class="o1w ${s}"><small>${s === "a" ? "自分" : "相手"}</small><button type="button" class="o1c" data-s="${s}" aria-label="${s === "a" ? "自分の選手" : "相手"}をかえる。いまは ${H.esc(m.name)}、OVR ${m.ovr}">${card(m)}<b>${H.esc(m.name).replace(/・/g, "・<wbr>")}</b><span>${m.cm}cm</span><em>${s === "a" ? "選手をかえる" : "相手をかえる"}</em></button></div>`;
  const RULE = "自分で選手を動かす、11点先取の1対1。10対10からは2点差がつくまで続く。左の親指で動き、右のボタンでシュートや切り返しを出す。スマホは横に持つ。能力は、装備の分も足した数で試合に出る。シュートが高いと緑の幅が広がり、低いと緑が小さくなる。身体能力は足の速さとダンク、ドリブルは切り返しの速さ、決定力はゴール下、守備は守りの足とブロック、リバウンドはこぼれ球、IQ は早く跳びすぎたブロックの助け、パスはフェイクのかかりやすさに効く。身長が高いとシュートやブロックで有利になり、そのぶん動きは重くなる。ポジションでも動きが変わる。勝っても負けても、アイテムやポイント、対戦の回数、通算の成績は変わらない。能力が条件に届くと、ダンクやレイアップ、シュートの特別な技が出るようになる。条件は「使える技」で見られる。技は状況に合わせて自動で選ばれ、切り返した直後のシュートで難しい技が出やすくなる。相手も同じ条件で技を使う。試合の前に、ふたりの能力を見比べる画面が出る。相手の強さは、そこで3段階から選ぶ。";
  function main() {
    ready(); const [w, l] = rec(), head = `<div class="pgh">${H.BK("o1B", "対戦")}<h2>1v1</h2>${w + l ? `<small>${w}勝${l}敗</small>` : ""}</div>`;
    if (!me) { H.show(`<div class="pg o1">${head}<div class="pres">まだ選手がいない。1人育てると遊べる</div><button type="button" class="go2 egg" id="bkH">選手を育てる</button>${H.tabs()}</div>`); $("#o1B").onclick = () => { H.ac(); H.SFX.tick(); H.back(); }; H.wire(); return; }
    H.show(`<div class="pg o1">${head}
<div class="o1v">${who(me, "a")}<i aria-hidden="true">VS</i>${who(foe, "b")}</div>
<button type="button" class="go2 o1g" id="o1G">試合開始<small>報酬なし・回数は使わない</small></button>
<div class="o1h" role="radiogroup" aria-label="会場">${HALLS.map(([k, n]) => `<button type="button" role="radio" aria-checked="${mem.hall === k}" data-h="${k}"><img src="img/one/${k}.webp" alt="" draggable="false"><b>${n}</b></button>`).join("")}</div>
<div class="o1a">${H.AB.map(([k, n]) => { const a = me.ab[k], b = foe.ab[k], t = Math.max(a, b, 1); return `<div class="${a > b ? "aw" : a < b ? "bw" : ""}"><b>${a}</b><s><u style="width:${Math.round(a / t * 100)}%"></u></s><span>${n}</span><s><u style="width:${Math.round(b / t * 100)}%"></u></s><b>${b}</b></div>`; }).join("")}</div>
<button type="button" class="o1m" id="o1M"><b>使える技</b><span>${have(me)}<small>/${MV.SKILLS.length}</small></span><em>相手 ${have(foe)}</em><i aria-hidden="true">›</i></button>
${H.RULE(RULE)}${H.tabs()}</div>`); $("#o1M").onclick = () => { H.ac(); H.SFX.tick(); moves(me); };
    const tick = f => () => { H.ac(); H.SFX.tick(); f(); }; $("#o1B").onclick = tick(H.back); document.querySelectorAll(".o1c").forEach(b => b.onclick = tick(() => b.dataset.s === "a" ? choose() : rivals()));
    const row = $(".o1h"), on = row.querySelector('[aria-checked="true"]'); if (on) row.scrollLeft = on.offsetLeft - row.offsetLeft - (row.clientWidth - on.offsetWidth) / 2;
    row.querySelectorAll("button").forEach(b => b.onclick = tick(() => { mem.hall = b.dataset.h; save(); row.querySelectorAll("button").forEach(x => x.setAttribute("aria-checked", x === b)); }));
    $("#o1G").onclick = () => { H.ac(); H.SFX.hit(); play(); }; H.wire();
  }

  // ---------------------------------------------- the moves that ask for an ability (the list comes from the game itself: fx/hl-one-moves.js)
  const MV = window.HOOP_ONE_MOVES || { KINDS: [], SKILLS: [] }, lack = (m, s) => Object.entries(s.need).map(([k, v]) => [k, v, Math.max(0, v - m.ab[k])]), can = (m, s) => lack(m, s).every(x => !x[2]), have = m => MV.SKILLS.filter(s => can(m, s)).length;
  function moves(m) {
    const N = Object.fromEntries(H.AB), low = MV.SKILLS.map(s => [lack(m, s).reduce((a, x) => a + x[2], 0), s]).filter(x => x[0]).sort((a, b) => a[0] - b[0])[0];
    H.show(`<div class="pg o1 o1l"><div class="pgh">${H.BK("o1B", "1v1")}<h2>使える技</h2><small>${have(m)}/${MV.SKILLS.length}</small></div><div class="o1t two" role="group" aria-label="だれの技か">${[me, foe].map((x, i) => `<button type="button" data-i="${i}" aria-pressed="${x === m}">${i ? "相手" : "自分"}　${H.esc(H.short(x.name))}</button>`).join("")}</div>
${low ? `<p class="o1x">次に近い技 <b>${low[1].name}</b> ${lack(m, low[1]).filter(x => x[2]).map(x => `${N[x[0]]} あと${x[2]}`).join("、")}</p>` : `<p class="o1x">全部の技が使える</p>`}
${MV.KINDS.map(([k, n]) => `<section><h3>${n}</h3><div class="o1q">${MV.SKILLS.filter(s => s.kind === k).map(s => `<div class="${can(m, s) ? "ok" : "no"}"><b>${s.name}</b><span>${lack(m, s).map(x => `<i class="${x[2] ? "ng" : ""}">${N[x[0]]}<u>${x[1]}</u></i>`).join("")}</span><small>${s.how}</small></div>`).join("")}</div></section>`).join("")}</div>`);
    $("#o1B").onclick = () => { H.ac(); H.SFX.tick(); main(); }; document.querySelectorAll(".o1t button").forEach(b => b.onclick = () => { H.ac(); H.SFX.tick(); moves(+b.dataset.i ? foe : me); });
  }

  // ---------------------------------------------- whom to take
  const cell = (m, i, on) => `<button type="button" class="o1p${on ? " on" : ""}" data-i="${i}" aria-label="${H.esc(m.name)}、${m.pos}、OVR ${m.ovr}">${card(m)}<b>${H.esc(H.short(m.name))}</b></button>`;
  function choose() {
    const L = mine(); H.show(`<div class="pg o1 o1l"><div class="pgh">${H.BK("o1B", "1v1")}<h2>自分の選手</h2><small>${L.length}人</small></div><div class="o1r">${L.map((m, i) => cell(m, i, m.id === me.id)).join("")}</div></div>`);
    $("#o1B").onclick = () => { H.ac(); H.SFX.tick(); main(); }; document.querySelectorAll(".o1p").forEach(b => b.onclick = () => { H.ac(); H.SFX.hit(); const m = L[+b.dataset.i], auto = foe && even && even.includes(foe); me = m; mem.me = m.id; save(); if (auto) foe = null; main(); });
  }
  const TABS = [["even", "同じくらい"], ["team", "対戦相手"], ["pal", "仲間"], ["own", "自分のカード"]];
  function rivals() {
    const T = TABS.filter(t => t[0] !== "pal" || H.friends), G = []; if (!T.some(t => t[0] === tab)) tab = "even"; let body = "", wait = false;
    const block = (n, s, L) => { const at = G.length; G.push(...L); return `<section>${n ? `<h3>${H.esc(n)}<small>${s}</small></h3>` : ""}<div class="o1r${n ? " five" : ""}">${L.map((m, i) => cell(m, at + i, false)).join("")}</div></section>`; };
    if (tab === "even") body = block("", "", evens()) + `<button type="button" class="o1n" id="o1N">別の8人にする</button>`;
    else if (tab === "own") body = block("", "", mine());
    else if (tab === "team") body = H.teams().map(o => block(o.name, "チーム力 " + o.sc, of(o))).join("");
    else if (!pals) { wait = true; body = `<div class="pres" id="o1P">仲間のチームを読み込み中</div>`; } else body = pals.length ? pals.map(o => block(o.name, "チーム力 " + o.sc, of(o))).join("") : `<div class="pres">まだ登録したチームがない</div>`;
    H.show(`<div class="pg o1 o1l"><div class="pgh">${H.BK("o1B", "1v1")}<h2>相手をえらぶ</h2></div><div class="o1t" role="group" aria-label="相手の種類">${T.map(([k, n]) => `<button type="button" data-k="${k}" aria-pressed="${tab === k}">${n}</button>`).join("")}</div>${body}</div>`);
    $("#o1B").onclick = () => { H.ac(); H.SFX.tick(); main(); }; document.querySelectorAll(".o1t button").forEach(b => b.onclick = () => { H.ac(); H.SFX.tick(); tab = b.dataset.k; rivals(); }); if ($("#o1N")) $("#o1N").onclick = () => { H.ac(); H.SFX.tick(); evens(true); rivals(); };
    document.querySelectorAll(".o1p").forEach(b => b.onclick = () => { H.ac(); H.SFX.hit(); foe = G[+b.dataset.i]; main(); });
    if (wait) H.friends().then(L => { pals = L; }, () => { if ($("#o1P")) $("#o1P").textContent = "読み込めなかった。通信を確かめて、もう一度開く"; }).then(() => { if (pals && $("#o1P")) rivals(); });
  }

  // ---------------------------------------------- the game in its frame
  function close() { if (!frame) return; const f = frame; frame = null; window.HOOP_ONE = null; document.body.classList.remove("o1on"); const i = f.querySelector("iframe"); if (i) i.src = "about:blank"; f.remove(); main(); }
  function play() {
    if (frame) return; const T = m => ({ name: m.name, pos: m.pos, cm: m.cm, ab: m.ab, look: m.face, gear: m.gear }), S = H.sound(), f = frame = document.createElement("div"); f.id = "o1F";
    f.innerHTML = `<div class="o1load"><div class="o1v">${[me, foe].map((m, i) => `<div class="o1w ${"ab"[i]}">${card(m)}<b>${H.esc(H.short(m.name))}</b></div>`).join("<i>VS</i>")}</div><p>スマホを横に持つと、大きく遊べる</p><div class="o1bar"><u></u></div><button type="button">やめる</button></div>`; const load = f.firstChild, bar = f.querySelector(".o1bar u"); load.querySelector("button").onclick = () => { H.SFX.tick(); close(); };
    window.HOOP_ONE = {
      you: T(me), rival: T(foe), hall: mem.hall, vol: S[0], mus: S[1], pic: n => new URL(`img/cut/s/${n}.webp`, document.baseURI).href,
      load: p => { bar.style.width = Math.round(20 + p * 80) + "%"; }, ready: () => { if (frame !== f) return; bar.style.width = "100%"; load.classList.add("bye"); setTimeout(() => load.remove(), 320); try { i.contentWindow.focus(); } catch (e) { } },
      fail: () => { if (frame !== f) return; load.querySelector("p").textContent = "読み込めなかった。通信を確かめて、もう一度試す"; load.querySelector("button").textContent = "もどる"; },
      over: won => { mem[won ? "w" : "l"] = num(mem[won ? "w" : "l"]) + 1; save(); return rec(); }, exit: () => { if (frame === f) close(); } };
    const i = document.createElement("iframe"); i.title = "1v1"; i.allow = "autoplay; gamepad"; i.src = "one/index.html"; i.onerror = () => window.HOOP_ONE && window.HOOP_ONE.fail(); f.prepend(i); document.body.appendChild(f); document.body.classList.add("o1on"); requestAnimationFrame(() => { bar.style.width = "20%"; });
  }

  const api = { get on() { return !!frame; }, page(h, op) { H = h; if (op) { const L = of(op); if (L.length) { ready(); foe = me && L.find(m => m.pos === me.pos) || L[0]; } } main(); }, close, qa: { moves: () => moves(me), get me() { return me; }, get foe() { return foe; }, play, choose, rivals: k => { if (k) tab = k; rivals(); }, set foe(m) { foe = m; } } };
  window.HoopOne = api;
})();
