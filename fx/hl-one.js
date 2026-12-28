/* HOOP LIFE ▸ 1v1 (v3.5.0), 2対2 and 3対3 (v4.0.0). The owner's cartoon game (folder one/) with the players of this one: choose your man, choose the other one, choose the place, play it with your own thumbs.
   No reward, no match is used up, nothing of the save is touched (owner: "no reward for now, the present matches stay").
   HoopOne.page(hooks) draws the pages, HoopOne.play(...) lays the game over the screen in a frame of its own; window.HOOP_ONE is what the frame reads and calls. */
(function () {
  "use strict";
  const KEY = "hooplife_1v1_v1", HALLS = [["final", "大アリーナ"], ["street", "路上コート"], ["sunset", "夕方の路上"], ["mid", "中学の体育館"], ["high", "高校の体育館"], ["col", "大学の体育館"], ["day", "海辺の公園"]];
  const mem = (() => { try { const m = JSON.parse(localStorage.getItem(KEY)); return m && typeof m === "object" ? m : {}; } catch (e) { return {}; } })(), save = () => { try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch (e) { } };
  const num = x => Math.max(0, Math.floor(+x || 0)), rec = n => n > 1 ? [num(mem["w" + n]), num(mem["l" + n])] : [num(mem.w), num(mem.l)], $ = s => document.querySelector(s);
  if (!HALLS.some(h => h[0] === mem.hall)) mem.hall = "final";
  let H = null, me = null, foe = null, tab = "even", even = null, evenFor = "", pals = null, frame = null, run = null;   /* run: the page of the 勝ち抜き戦 is where every way leads back to; { i: which of the 21 */
  let SZ = 1, crew = [], foes = null, sets = null, setsFor = "", nudge = 0;   /* v4.0.0. SZ: men on each side of the page that is open; crew: the own men in the order of their places; foes: { name, L, auto (one of ours, made for this crew), op (the team it was taken from) } */

  /* one man for both pages and for the game: the numbers of the card with the equipment on top, as everywhere in HOOP LIFE */
  const lv = (g, k, i) => Math.min(4, num(g && (Array.isArray(g) ? g[i] : g[k])));
  function man(c, e, g, own) { const st = c.st || {}, up = num(e), ab = Object.fromEntries(H.AB.map(([k]) => [k, (Number.isFinite(+st[k]) && st[k] !== null && st[k] !== undefined ? Math.round(+st[k]) : c.ovr) + up])); return { c, own, id: own ? H.idOf(c) : "", name: String(c.name || "選手"), pos: c.pos, cm: num(c.h) || H.tall(c.pos), face: num(c.face) || 1, bt: window.HoopBody ? HoopBody.fix(c.bt) : undefined, ovr: c.ovr + up, ab, gear: { h: lv(g, "h", 1), w: lv(g, "w", 2), j: lv(g, "j", 3) } }; }
  const mine = () => H.cards().map(c => man(c, H.plus(c), H.gear(c), true)), PG = ["PG", "SG", "SF", "PF", "C"];
  const of = op => PG.map(k => { const c = op && op.P && op.P[k] && H.cardOf(op, k); return c && man(Object.assign({}, c, { pos: k }), op.P[k].e, op.P[k].g); }).filter(Boolean);
  /* somebody of the same level: the first one meets you eye to eye, the others are up to a tenth better or worse */
  function level() { const o = me ? me.ovr : 60, L = []; for (let i = 0; i < 8; i++) L.push(man(H.make(i ? PG[(i - 1) % 5] : me ? me.pos : "SF", Math.max(20, Math.round(o * (i ? 1 + [.02, -.03, .06, -.06, .1, -.1, 0][i - 1] : 1)))), 0, null)); return L; }
  const evens = fresh => { const k = me ? me.id + me.ovr : ""; if (fresh || !even || evenFor !== k) { even = level(); evenFor = k; } return even; };
  let where = "main";   /* v4.1.0: "rank" while the pages of the ランク戦 are open: choosing a man leads back there */
  function ready() { const L = mine(); SZ = Math.min(L.length || 1, Math.max(1, Math.min(3, num(mem.mode)))); if (!L.length) { me = foe = null; return; } if (SZ > 1) readyTeam(L); const k = me ? me.id : mem.me; me = L.find(m => m.id === k) || L[0]; if (foe && foe.own) foe = L.find(m => m.id === foe.id) || null; if (!foe) foe = evens()[0]; }

  /* v4.0.0: the men of a team. Nobody is made up for the own side: with fewer cards the mode stays closed */
  const TITLE = ["", "1v1", "2対2", "3対3"], NTH = [1, 2, 3], avg = L => L.reduce((a, m) => a + m.ovr, 0) / (L.length || 1), line = L => L.slice().sort((a, b) => PG.indexOf(a.pos) - PG.indexOf(b.pos) || b.ab.hdl - a.ab.hdl);   /* the one who brings the ball up stands first */
  /* the strongest n, a second man of the same position counts 15 % less; `has` are the men who are in already */
  function best(L, n, has) { const T = (has || []).slice(), left = L.filter(m => !T.includes(m)); while (T.length < n && left.length) { const v = m => m.ovr * (T.some(x => x.pos === m.pos) ? .85 : 1), m = left.reduce((a, b) => v(b) > v(a) ? b : a); left.splice(left.indexOf(m), 1); T.push(m); } return T; }
  function readyTeam(L) {
    const ids = mem.team && Array.isArray(mem.team[SZ]) ? mem.team[SZ].slice(0, SZ) : [], in0 = ids.map((d, i) => ids.indexOf(d) === i && L.find(m => m.id === d) || null), held = in0.filter(Boolean);
    if (!held.length) crew = line(best(L, SZ)); else { const add = best(L, SZ, held).slice(held.length); crew = NTH.slice(0, SZ).map((_, i) => in0[i] || add.shift()); }
    if (foes && foes.op) foes = from(foes.op); if (foes && (foes.L.length !== SZ || foes.auto && !levels().includes(foes))) foes = null; if (!foes) foes = levels()[0];
  }
  const from = op => { const L = line(best(of(op), SZ)); return L.length === SZ ? { op, name: op.name, sc: op.sc, L } : null; };
  /* four teams of the own strength: the first one eye to eye, one a little weaker, two stronger; the men lie as far apart as the own ones do, by half */
  function levels(fresh) {
    const k = crew.map(m => m.id + m.ovr).join(); if (!fresh && sets && setsFor === k) return sets; setsFor = k;
    const o = avg(crew), gap = crew.map(m => (m.ovr - o) / 2).sort((a, b) => b - a), P = SZ > 2 ? [["PG", "SF", "C"], ["PG", "SG", "PF"], ["SG", "SF", "C"], ["PG", "PF", "C"]] : [["PG", "C"], ["SG", "PF"], ["PG", "SF"], ["SG", "C"]], F = [0, -.055, .035, .075];
    return sets = P.map((ps, i) => { const seen = new Set(), turn = Math.floor(Math.random() * SZ); return { auto: true, name: "同じくらいの相手", L: ps.map((p, j) => { let m; for (let q = 0; q < 6; q++) { m = man(H.make(p, Math.max(20, Math.round(o * (1 + F[i]) + gap[(j + turn) % SZ]))), 0, null); if (!seen.has(m.face) && !seen.has(H.short(m.name))) break; } seen.add(m.face).add(H.short(m.name)); return m; }) }; });
  }

  // ---------------------------------------------- the page: the two men, the button, the place, the abilities side by side
  const card = m => { const l = H.look(m.c); return `<span class="slot ${l.tc}"><span class="mc"${l.frame}><i style="${H.cut(m.face)}"></i>${window.HoopBody ? HoopBody.chips(m) : ""}<u class="crn t${l.tc.slice(1)}">${m.ovr}</u><img src="img/ui/pos_${m.pos}.webp" alt="${m.pos}"></span></span>`; };
  const who = (m, s) => `<div class="o1w ${s}"><small>${s === "a" ? "自分" : "相手"}</small><button type="button" class="o1c" data-s="${s}" aria-label="${s === "a" ? "自分の選手" : "相手"}をかえる。いまは ${H.esc(m.name)}、OVR ${m.ovr}">${card(m)}<b>${H.esc(m.name).replace(/・/g, "・<wbr>")}</b><span>${m.cm}cm</span><em>${s === "a" ? "選手をかえる" : "相手をかえる"}</em></button></div>`;
  const RULE = "自分で選手を動かす、11点先取の1対1。10対10からは2点差がつくまで続く。左の親指で動き、右のボタンでシュートや切り返しを出す。スマホは横に持つ。能力は、装備の分も足した数で試合に出る。シュートが高いと緑の幅が広がり、低いと緑が小さくなる。身体能力は足の速さとダンク、ドリブルは切り返しの速さ、決定力はゴール下、守備は守りの足とブロック、リバウンドはこぼれ球、IQ は早く跳びすぎたブロックの助け、パスはフェイクのかかりやすさに効く。身長が高いとシュートやブロックで有利になり、そのぶん動きは重くなる。ポジションでも動きが変わる。1v1 KING に勝つと報酬がもらえる。ほかの相手では、アイテムやポイント、対戦の回数、通算の成績は変わらない。能力が条件に届くと、ダンクやレイアップ、シュートの特別な技が出るようになる。条件は「使える技」で見られる。技は状況に合わせて自動で選ばれ、切り返した直後のシュートで難しい技が出やすくなる。相手も同じ条件で技を使う。試合の前に、ふたりの能力を見比べる画面が出る。相手の強さは、そこで3段階から選ぶ。";
  const RULET = n => `自分の選手${n}人で、${n}人のチームと戦う。コートは半分だけを使う。11点先取で、10対10からは2点差がつくまで続く。線の外からのシュートは2点、内側は1点。点が入るか、守る側がリバウンドを取ると、反対のチームの番になる。動かすのは、いつも1人。攻めるときはボールを持った選手、守るときはその相手についた選手を動かす。ほかの選手はコンピューターが動かす。左の親指で動き、右のボタンでシュートや切り返しを出す。スマホは横に持つ。ボールを持つと「パス」のボタンが出る。左の親指を向けたほうの味方に渡る。親指を離していれば、いちばん良い場所にいる味方に渡る。受け取る味方には印がつき、渡ったあとはその選手を動かす。守るときは「切り替え」のボタンが出る。押すと、良い場所にいる味方がボールの相手につき、その選手を動かせる。能力のパスが高いと、パスが速くなり、取られにくくなる。パス180でノールックパス、パス230とドリブル150で背面パスも出る。身体能力150の選手は、アリウープを決められる。ほかの能力の効き方は1対1と同じ。勝っても負けても、アイテムやポイント、対戦の回数、通算の成績は変わらない。`;
  const HALL = () => `<div class="o1h" role="radiogroup" aria-label="会場">${HALLS.map(([k, n]) => `<button type="button" role="radio" aria-checked="${mem.hall === k}" data-h="${k}"><img src="img/one/${k}.webp" alt="" draggable="false"><b>${n}</b></button>`).join("")}</div>`;
  /* v4.5.0 お祭りルール: only for the free match (hoop-1v1/toon/src/fest.js), both sides alike, and its result is not counted */
  const FEST = [["all", "全部の技", "能力が足りない技もダンクも、全員が出せる"], ["breath", "疲れない", "スタミナが減らない"], ["dunk", "ダンク2点", "ダンクが外からのシュートと同じ2点になる"], ["fast", "早回し", "全部が1.3倍の速さで動く"]],
    fest = () => { const f = mem.fest && typeof mem.fest === "object" ? mem.fest : {}, on = FEST.filter(x => f[x[0]]); const g = f.goal === 5 || f.goal === 21 ? f.goal : 0; return on.length || g ? Object.assign(Object.fromEntries(on.map(x => [x[0], 1])), g ? { goal: g } : null) : null; },
    FESTS = () => { const f = fest() || {}; return `<div class="fs-r${fest() ? " on" : ""}" id="fsR"><h3>お祭りルール<small>${fest() ? FEST.filter(x => f[x[0]]).map(x => x[2]).concat(f.goal ? [`${f.goal}点を先に取ったほうが勝ち`] : []).join("。") + "。記録には残らない" : "選ぶと、両方に同じように効く"}</small></h3><div>${FEST.map(([k, n]) => `<button type="button" role="switch" aria-checked="${!!f[k]}" data-f="${k}">${n}</button>`).join("")}</div><div class="fs-g" role="radiogroup" aria-label="何点先取か">${[5, 11, 21].map(g => `<button type="button" role="radio" aria-checked="${(f.goal || 11) === g}" data-g="${g}">${g}点先取</button>`).join("")}</div></div>`; },
    wireFest = () => { const e = $("#fsR"); if (!e) return; e.querySelectorAll("button").forEach(b => b.onclick = () => { H.ac(); H.SFX.tick(); mem.fest = Object.assign({}, fest() || {}); if (b.dataset.g) { if (b.dataset.g === "11") delete mem.fest.goal; else mem.fest.goal = +b.dataset.g; } else if (mem.fest[b.dataset.f]) delete mem.fest[b.dataset.f]; else mem.fest[b.dataset.f] = 1; save(); e.outerHTML = FESTS(); wireFest(); }); };
  /* the switch 1対1 / 2対2 / 3対3. What is still closed says how many men are missing: the next one by itself, the other one when it is touched */
  const SWITCH = () => { const have = H.cards().length, k = nudge > have ? nudge : have + 1, tip = have < 3; return `<div class="ot-top"><div class="ot-sw" role="radiogroup" aria-label="人数">${NTH.map(n => `<button type="button" role="radio" aria-checked="${n === SZ}"${n > have ? ' aria-disabled="true"' : ""} data-n="${n}">${n}対${n}</button>`).join("")}</div>${tip ? `<p class="ot-tip${nudge ? " hey" : ""}">あと${k - have}人育てると${k}対${k}ができる</p>` : ""}</div>`; };
  function wireTop() { wireFest();
    const tick = f => () => { H.ac(); H.SFX.tick(); f(); }; $("#o1B").onclick = tick(H.back); nudge = 0;
    document.querySelectorAll(".ot-sw button").forEach(b => b.onclick = tick(() => { const n = +b.dataset.n; if (n > H.cards().length) nudge = n; else if (n === SZ) return; else { mem.mode = n; save(); } main(); }));
    const row = $(".o1h"), on = row.querySelector('[aria-checked="true"]'); if (on) row.scrollLeft = on.offsetLeft - row.offsetLeft - (row.clientWidth - on.offsetWidth) / 2;
    row.querySelectorAll("button").forEach(b => b.onclick = tick(() => { mem.hall = b.dataset.h; save(); row.querySelectorAll("button").forEach(x => x.setAttribute("aria-checked", x === b)); }));
    $("#o1G").onclick = () => { H.ac(); H.SFX.hit(); play(); }; H.wire();
  }
  const TURN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h14l-4-4M20 15H6l4 4"/></svg>';
  const tag = m => { const s = H.short(m.name); return `<b${[...s].length > 6 ? ' class="ot-s"' : ""}>${H.esc(s)}</b>`; };   /* a long name is set smaller, it is not cut off */
  const one = (m, i, own) => { const t = `${card(m)}${tag(m)}<small>${m.cm}cm</small>`; return own ? `<button type="button" class="ot-m" data-i="${i}" aria-label="${i + 1}人目の選手をかえる。いまは ${H.esc(m.name)}、${m.pos}、OVR ${m.ovr}">${t}<em>${TURN}</em></button>` : `<div class="ot-m">${t}</div>`; };
  const lane = (s, L, own) => `<div class="ot-l ${s}"><div class="ot-n"><b>${s === "a" ? "自分" : "相手"}</b><small>平均</small><u>${Math.round(avg(L))}</u></div><div class="ot-c">${L.map((m, i) => one(m, i, own)).join("")}</div></div>`;
  const mean = (L, k) => Math.round(L.reduce((a, m) => a + m.ab[k], 0) / L.length), any = L => MV.SKILLS.filter(s => L.some(m => can(m, s))).length;
  function teamMain(head) {
    const L = foes.L; H.show(`<div class="pg o1 ot-pg ot-${SZ}">${head}${SWITCH()}
<div class="ot-vs">${lane("a", crew, true)}<div class="ot-mid"><span>${H.esc(foes.name)}</span><i aria-hidden="true">VS</i><button type="button" id="otR">相手をかえる</button></div>${lane("b", L)}</div>
<button type="button" class="go2 o1g" id="o1G">試合開始<small>報酬なし・回数は使わない</small></button>
${HALL()}
${FESTS()}
<div class="o1a"><p class="ot-cap"><span>自分</span>チームの平均<span>相手</span></p>${H.AB.map(([k, n]) => bar(mean(crew, k), mean(L, k), n)).join("")}</div>
<button type="button" class="o1m" id="o1M"><b>使える技</b><span>${any(crew)}<small>/${MV.SKILLS.length}</small></span><em>相手 ${any(L)}</em><i aria-hidden="true">›</i></button>
${H.RULE(RULET(SZ))}${H.tabs()}</div>`); wireTop();
    const tick = f => () => { H.ac(); H.SFX.tick(); f(); }; $("#o1M").onclick = tick(() => movesTeam(0)); $("#otR").onclick = $(".ot-l.b").onclick = tick(rivals); document.querySelectorAll(".ot-l.a .ot-m").forEach(b => b.onclick = tick(() => choose(+b.dataset.i)));
  }
  const bar = (a, b, n) => { const t = Math.max(a, b, 1); return `<div class="${a > b ? "aw" : a < b ? "bw" : ""}"><b>${a}</b><s><u style="width:${Math.round(a / t * 100)}%"></u></s><span>${n}</span><s><u style="width:${Math.round(b / t * 100)}%"></u></s><b>${b}</b></div>`; };
  function main() {
    ready(); const [w, l] = rec(SZ), head = `<div class="pgh">${H.BK("o1B", "対戦")}<h2>${TITLE[SZ]}</h2>${w + l ? `<small>${w}勝${l}敗</small>` : ""}</div>`;
    run = null; where = "main"; if (!me) { H.show(`<div class="pg o1">${head}<div class="pres">まだ選手がいない。1人育てると遊べる</div><button type="button" class="go2 egg" id="bkH">選手を育てる</button>${H.tabs()}</div>`); $("#o1B").onclick = () => { H.ac(); H.SFX.tick(); H.back(); }; H.wire(); return; }
    if (SZ > 1) return teamMain(head);
    /* v4.1.0: the four ways to play in the order of what counts: ランク戦, 勝ち抜き戦 and 練習場 side by side, the free match with its two men */
    const n = done(); H.show(`<div class="pg o1 ot-pg ot-1">${head}${SWITCH()}
${RK.door()}
${kingDoor()}
<div class="o1two">${OD.door()}<button type="button" class="o1d" id="o1D"><b>勝ち抜き戦</b><span>${XT() ? "EXTRA " : ""}${n < ALL.length ? H.esc(ALL[n].at) : "制覇"}</span><em>${n}<small>/${ALL.length}</small></em></button><button type="button" class="o1d o1pr" id="o1T"><b>練習場</b><span>好きなだけ打てる</span></button></div>
<div class="o1v">${who(me, "a")}<i aria-hidden="true">VS</i>${who(foe, "b")}</div>
<button type="button" class="go2 o1g" id="o1G">試合開始<small>レートは動かない・報酬なし</small></button>
${HALL()}
${FESTS()}
<div class="o1a">${H.AB.map(([k, n]) => bar(me.ab[k], foe.ab[k], n)).join("")}</div>
<button type="button" class="o1m" id="o1M"><b>使える技</b><span>${have(me)}<small>/${ONE.length}</small></span><em>相手 ${have(foe)}</em><i aria-hidden="true">›</i></button>
${H.RULE(RULE)}${H.tabs()}</div>`); $("#o1M").onclick = () => { H.ac(); H.SFX.tick(); moves(me); }; $("#o1D").onclick = () => { H.ac(); H.SFX.hit(); ladder(); }; $("#o1T").onclick = () => { H.ac(); H.SFX.hit(); play({ drill: true }); }; if ($("#o1K")) $("#o1K").onclick = () => { H.ac(); H.SFX.hit(); king(); }; RK.wireDoor(); OD.wireDoor();
    const tick = f => () => { H.ac(); H.SFX.tick(); f(); }; wireTop(); document.querySelectorAll(".o1c").forEach(b => b.onclick = tick(() => b.dataset.s === "a" ? choose() : rivals()));
  }

  // ---------------------------------------------- 勝ち抜き戦 (v3.9.0): seven places, three men each (fx/hl-one-ladder.js). What is kept: for every man beaten the lowest OVR it was done with, in the save (H.lad)
  const ALL = (window.HOOP_ONE_LADDER || []).flatMap((s, k) => s.L.map((m, j) => Object.assign({ hall: s.hall, at: `${s.name} ${j + 1}/${s.L.length}`, k }, m))), /* v4.4.0 EXTRA, the second round for those who are through or strong (OVR 350): the same men and places, each as strong as the own man times .90 (first) to 1.15 (last), all of them played as well as the computer can. Kept behind the first round in the same list (21 to 41). No reward */
    XTO = 350, LAP = 21, got1 = i => num(H.lad()[i]), xtOpen = () => ALL.every((_, i) => got1(i)) || !!me && me.ovr >= XTO, XT = () => !!mem.xt && xtOpen(), got = i => got1(i + (XT() ? LAP : 0)), Q = i => { const q = ALL[i]; if (!XT()) return q; const o = Math.max(60, Math.min(999, Math.round((me ? me.ovr : 100) * (.9 + .25 * i / (ALL.length - 1))))); return Object.assign({}, q, { ovr: o, lv: 2, at: "EXTRA " + q.at, st: Object.fromEntries(Object.entries(q.st).map(([k, v]) => [k, Math.min(999, Math.round(v * o / q.ovr))])) }); }, done = () => { let n = 0; while (n < ALL.length && got(n)) n++; return n; };
  const rung = i => { const q = Q(i), c = Object.assign({}, H.make(q.pos, q.ovr), { name: q.name, face: q.face, h: q.cm, st: q.st, pos: q.pos }); return Object.assign(man(c, 0, [0].concat(q.gear), false), { style: q.style }); };
  function ladder(at) {
    ready(); SZ = 1; const n = done(), i = at === undefined ? run && run.i <= n && run.i < ALL.length && !run.won ? run.i : Math.min(n, ALL.length - 1) : at, q = Q(i), fresh = run && run.won ? run.i : -1; run = { i }; foe = rung(i); const S = window.HOOP_ONE_LADDER;
    H.show(`<div class="pg o1 o1lad"><div class="pgh">${H.BK("o1B", "1v1")}<h2>勝ち抜き戦${XT() ? " EXTRA" : ""}</h2><small>${n}/${ALL.length}</small></div>
${xtOpen() ? `<div class="ot-sw xt-sw" role="radiogroup" aria-label="周">${["1周目", "EXTRA"].map((s, k) => `<button type="button" role="radio" aria-checked="${k === +XT()}" data-x="${k}">${s}</button>`).join("")}</div>` : ""}
<div class="o1v">${who(me, "a")}<i aria-hidden="true">VS</i>${who(foe, "b").replace(/<em>.*?<\/em>/, `<em class="${q.boss ? "bs" : ""}">${q.boss || q.at}</em>`).replace("<button", "<button disabled").replace(/をかえる。いまは /, "は ")}</div>
${q.tip ? `<p class="o1x"><b>${q.boss}</b>　${q.tip}</p>` : ""}
<button type="button" class="go2 o1g" id="o1G">挑戦する<small>${q.at}${got(i) ? "・突破ずみ" : ""}</small></button>
${S.map((s, k) => { const a = k * 3, open = n >= a, all = [0, 1, 2].every(j => got(a + j)); return `<section class="${open ? all ? "all" : "now" : "no"}"><h3 style="background-image:linear-gradient(90deg,rgba(10,16,34,.94) 26%,rgba(10,16,34,.25)),url(img/one/${s.hall}.webp)"><b>${s.name}</b><small>${all ? "突破" : open ? `${[0, 1, 2].filter(j => got(a + j)).length}/3` : ""}</small></h3><div class="o1r three">${s.L.map((m, j) => { const x = a + j, w = got(x), can = x <= n; return `<button type="button" class="o1p${x === i ? " on" : ""}${m.boss ? " boss" : ""}${can ? "" : " no"}${x === fresh ? " fresh" : ""}" data-i="${x}"${can ? "" : " disabled"} aria-label="${H.esc(m.name)}、OVR ${Q(x).ovr}${m.boss ? "、ボス" : ""}、${w ? "突破ずみ" : can ? "次の相手" : "まだ挑戦できない"}">${card(rung(x))}<b>${H.esc(H.short(m.name))}</b><small>${m.boss ? m.boss : m.pos + "　" + m.cm + "cm"}</small><u>${w ? `OVR ${w}で突破` : x === n ? "次の相手" : ""}</u></button>`; }).join("")}</div></section>`; }).join("")}
${H.RULE(`7つの会場で、21人を順に倒していく。会場の3人目はボスで、得意な攻め方が決まっている。相手の強さは決まっていて、選べない。負けても先に進んだ分はなくならず、何度でも挑戦できる。突破した相手とも、もう一度戦える。記録に残る「OVR◯◯で突破」は、勝ったときの自分の選手の、装備込みの OVR。低い選手で勝つと書きかわる。どの選手で挑戦してもよく、途中でかえてもよい。報酬はない。21人を全部倒すか、装備込みの OVR が${XTO}以上の選手がいると、EXTRA に挑める。会場と相手は同じで、相手の OVR が自分の選手の0.9倍から1.15倍まで上がっていき、全員がつよいコンピューターになる。`)}</div>`);
    const tick = f => () => { H.ac(); H.SFX.tick(); f(); }; $("#o1B").onclick = tick(() => { foe = null; main(); }); $(".o1c[data-s=a]").onclick = tick(choose); $("#o1G").onclick = () => { H.ac(); H.SFX.hit(); play(); };
    document.querySelectorAll(".xt-sw button").forEach(b => b.onclick = tick(() => { mem.xt = +b.dataset.x; save(); run = null; ladder(); }));
    document.querySelectorAll(".o1p").forEach(b => b.onclick = tick(() => { ladder(+b.dataset.i); const v = $("#ov"); if (v) v.scrollTop = 0; }));
    if (fresh >= 0) { H.SFX.star && H.SFX.star(3); }
  }
  // ---------------------------------------------- v4.3.0 1v1 KING, the last boss (window.HOOP_ONE_KING). Open from the start; every win pays, as often as it comes (owner). H.prize pays and says what it was, before the picture of the result, so that nothing is lost when the page is closed
  const KG = window.HOOP_ONE_KING, now = () => run.king ? KG : Q(run.i), KS = () => { const s = H.rk.s(); if (num(mem.kw) > s.kw) { s.kw = num(mem.kw); s.kb = Math.max(s.kb, 1); H.rk.save(); } return s; } /* v4.4.0: his numbers are in the save, so that friends see them */, UPK = 3, hot = () => Math.min(5, KS().ks), arts = () => { const w = H && H.rk ? KS().kw : 0; return ARTS.filter(a => w >= a[2] && a[0] !== "suit").map(a => a[0]); }, suit = () => H && H.rk && KS().kw >= 10 && !mem.nosuit /* v4.4.1: his uniform, only to be looked at; not against him, or both would wear the same */, ARTS = [["nut", "股抜き", 1, "ドリブル中、相手の正面でフェイクのボタンが光ったら押す。続けて使うと読まれる"], ["glass", "ひとりアリウープ", 3, "相手を抜いてゴールへ走り、フェイクのボタンが光ったら押す。ダンクができる選手だけ"], ["suit", "KING のユニフォーム", 10, "王冠の付いた黒と金のユニフォームで1v1に出る。強さは変わらない。KING との試合では着ない"]],
    kingRaw = () => Math.round(Math.max(700, Math.round((me ? me.ovr : 0) * 1.25)) * (1 + UPK / 100 * hot())), kingOvr = () => Math.min(999, kingRaw()) /* v4.3.1 (owner: he is too weak): 700 at least, and always a quarter above the man he meets, so that he stays the strongest however far the cards grow */, isKing = () => { const o = kingOvr(), st = Object.fromEntries(Object.entries(KG.st).map(([k, v]) => [k, Math.min(999, Math.round(v * o / KG.ovr))])), c = Object.assign({}, H.make(KG.pos, o), { name: KG.name, face: KG.face, h: KG.cm, st, pos: KG.pos }); return Object.assign(man(c, 0, null, false), { style: { ...KG.style, over: Math.min(1.44, Math.max(1, kingRaw() / 999)) }, gear: { h: 4, w: 4, j: 5 } }); };
  const kingDoor = () => KG ? `<button type="button" class="kg-door" id="o1K"><span><small>ラスボス</small><b>1v1 KING</b><em>${KS().ks > 1 ? `${KS().ks}連勝中` : KS().kw ? `${KS().kw}回 倒した` : "勝つたびに豪華報酬"}</em></span><i aria-hidden="true">›</i></button>` : "";
  const wb = n => n.replace(/(レインボー|練習|以上|装備か|の)(?=.)/g, "$1<wbr>");
  function king() {
    const got = run && run.king && run.prize, learnt = run && run.king && run.learnt, fell = run && run.king && run.fell; ready(); SZ = 1; run = { king: 1 }; const s = KS(); if (s.kp) { s.kp = 0; s.ks = 0; mem.kl = num(mem.kl) + 1; save(); H.rk.save(); } foe = isKing(); const w = s.kw, l = num(mem.kl), row = s.ks, to3 = 3 - row % 3;
    H.show(`<div class="pg o1 kg-pg"><div class="pgh">${H.BK("o1B", "1v1")}<h2>1v1 KING</h2>${w + l ? `<small>${w}勝${l}敗</small>` : ""}</div>
${got ? `<section class="kg-got"><h3>1v1 KING を倒した</h3><div>${got.map((g, i) => `<span style="--i:${i}"${g.big ? ' class="big"' : ""}>${g.html}<b>${wb(g.name)}</b><u>${g.n}</u></span>`).join("")}</div><p>${learnt ? `<strong>${learnt.includes("ユニ") ? `「${learnt}」が手に入った` : `自分の選手が「${learnt}」を覚えた`}</strong>` : "報酬は持ち物に入った"}</p></section>` : `<div class="kg-hero"><small>ラスボス</small><b>1v1 KING</b><span>${H.esc(KG.name)}</span><em>PG　210cm　OVR ${foe.ovr}</em></div>`}
<div class="o1v">${who(me, "a")}<i aria-hidden="true">VS</i>${who(foe, "b").replace(/<em>.*?<\/em>/, '<em class="bs">1v1 KING</em>').replace("<button", "<button disabled").replace(/をかえる。いまは /, "は ")}</div>
<button type="button" class="go2 o1g" id="o1G">${got ? "もう一度挑む" : "挑戦する"}<small>何回でも報酬</small></button>
<button type="button" class="kg-tr" id="kgT">KING を相手に練習する<small>守りから始まる。勝敗も連勝も動かない</small></button>
<p class="kg-row${row ? " on" : ""}"><b>${row ? `${row}連勝中` : "連勝ボーナス"}</b><span>${to3 === 3 && row ? "あと3勝で、また激レア確定" : `あと${to3}連勝で激レア確定`}</span><i aria-hidden="true">${[1, 2, 3].map(i => `<u class="${i <= row % 3 || row && row % 3 === 0 ? "on" : ""}"></u>`).join("")}</i></p>${!w && num(mem.kp1) ? `<p class="kg-row"><b>最高 ${num(mem.kp1)}点</b><span>${fell || "あと少し攻め方を変えてみる"}</span></p>` : fell ? `<p class="kg-row"><b>次は</b><span>${fell}</span></p>` : ""}
<section class="kg-pay"><h3>勝つたびにもらえる</h3><div>${H.prizes(row + 1).map(g => `<span>${g.html}<b>${wb(g.name)}</b><u>${g.n}</u></span>`).join("")}</div></section>
<section class="kg-art"><h3>KING から手に入るもの</h3>${ARTS.map(a => `<div class="${s.kw >= a[2] ? "ok" : "no"}"><b>${a[1]}</b><u>${s.kw >= a[2] ? "使える" : `あと${a[2] - s.kw}勝`}</u><small>${a[3]}</small></div>`.replace("<u>使える</u>", a[0] === "suit" ? `<button type="button" id="kgS">${mem.nosuit ? "着る" : "着ている"}</button>` : "<u>使える</u>")).join("")}</section>
<section class="kg-hof" id="kgH" hidden></section>
<p class="o1x"><b>攻め方が毎回変わる</b>　3点、中距離、ダンクを打ち分け、同じ攻めを続けない。股抜きは、球が光ったらすぐスティールを押すと取れる。同じフェイクを続けると読まれる</p>
<div class="o1a">${H.AB.map(([k, n]) => bar(me.ab[k], foe.ab[k], n)).join("")}</div>
${H.RULE("1v1 KING は、1v1でいちばん強い相手。最初から挑戦できる。11点先取で、10対10からは2点差がつくまで続く。KING の OVR は700から。挑む選手の装備込みの OVR が560を超えると、いつもその1.25倍になる（上限999。それを超える分は、読みと反応の速さに回る）。KING だけの技が2つある。相手の足の間に球を通して抜く「股抜き」と、ボードに当てた球を自分で受けて決める「ひとりアリウープ」。勝つと、その場で報酬が入り、何回でももらえる。続けて勝つと、KING の OVR が1勝ごとに3%上がり（最大15%）、練習ポイントも10ずつ増える（最大100）。3連勝ごとに激レアの装備が必ず出る。負けるか途中でやめると、連勝は0に戻る。ほかに減るものはない。対戦の回数も使わない。1回勝つと股抜き、3回勝つとひとりアリウープを、自分の選手が使えるようになる。10回勝つと KING のユニフォームを着られる。使えるのは1対1で、ランク戦、2対2、3対3では使えない。")}${H.tabs()}</div>`);
    const tick = f => () => { H.ac(); H.SFX.tick(); f(); }; $("#o1B").onclick = tick(() => { foe = null; run = null; main(); }); $(".o1c[data-s=a]").onclick = tick(choose); $("#o1G").onclick = () => { H.ac(); H.SFX.hit(); play(); }; $("#kgT").onclick = () => { H.ac(); H.SFX.hit(); play({ drill: true }); }; if ($("#kgS")) $("#kgS").onclick = () => { H.ac(); H.SFX.tick(); mem.nosuit = mem.nosuit ? 0 : 1; save(); $("#kgS").textContent = mem.nosuit ? "着る" : "着ている"; }; H.wire(); if (got && H.SFX.star) H.SFX.star(3); fame(); RK.load().then(fame);
  }
  /* after a loss: what he scored with most, and what to press against it */
  function tipOf(st) {
    const f = st && st.foe, u = st && st.you; if (!f || !f.fg) return ""; const three = num(f.two && f.two[0]) /* two: the shots that count two, from behind the line */, dk = num(f.dunk), mid = Math.max(0, num(f.fg[0]) - three - dk);
    if (u && num(u.fg && u.fg[1]) && num(u.fg[0]) / u.fg[1] < .3) return "自分のシュートが入っていない。相手を抜いてから、緑で離す"; return three >= dk && three >= mid ? `3点を${three}本決められた。近くで守り、打つ瞬間にブロック` : dk >= mid ? `ダンクを${dk}本決められた。少し離れ、下がりながら進む先をふさぐ` : `中距離を${mid}本決められた。止まった所へ寄ってブロック`;
  }
  /* who of the friends has beaten him, and how often */
  function fame() {
    const e = $("#kgH"), s = KS(), N = RK.net, L = (N ? N.L.filter(o => o.o1 && o.o1.kw).map(o => ({ n: o.name, w: o.o1.kw, b: o.o1.kb })) : []).concat(s.kw ? [{ own: 1, n: H.name(), w: s.kw, b: s.kb }] : []).sort((a, b) => b.w - a.w || b.b - a.b); if (!e || !L.length) return; e.hidden = false;
    e.innerHTML = `<h3>KING を倒した人</h3><ol>${L.slice(0, 10).map((x, i) => `<li class="${x.own ? "own" : ""}"><em>${N ? i + 1 : "－"}</em><b>${H.esc(x.n)}</b>${x.b > 1 ? `<small>最高${x.b}連勝</small>` : ""}<u>${x.w}<small>回</small></u></li>`).join("")}</ol>`;
  }
  const home = () => run ? run.king ? king() : ladder() : where === "rank" ? RK.page() : where === "day" ? OD.page() : main();

  // ---------------------------------------------- the moves that ask for an ability (the list comes from the game itself: fx/hl-one-moves.js)
  const MV = window.HOOP_ONE_MOVES || { KINDS: [], SKILLS: [] }, ONE = MV.SKILLS.filter(s => !s.team), lack = (m, s) => Object.entries(s.need).map(([k, v]) => [k, v, Math.max(0, v - m.ab[k])]), can = (m, s) => lack(m, s).every(x => !x[2]), have = m => ONE.filter(s => can(m, s)).length, near = m => ONE.map(s => [lack(m, s).reduce((a, x) => a + x[2], 0), s]).filter(x => x[0]).sort((a, b) => a[0] - b[0])[0];
  function moves(m) {
    const N = Object.fromEntries(H.AB), low = near(m);
    H.show(`<div class="pg o1 o1l"><div class="pgh">${H.BK("o1B", "1v1")}<h2>使える技</h2><small>${have(m)}/${ONE.length}</small></div><div class="o1t two" role="group" aria-label="だれの技か">${[me, foe].map((x, i) => `<button type="button" data-i="${i}" aria-pressed="${x === m}">${i ? "相手" : "自分"}　${H.esc(H.short(x.name))}</button>`).join("")}</div>
${m === me ? pcBox(m) : ""}${low ? `<p class="o1x">次に近い技 <b>${low[1].name}</b> ${lack(m, low[1]).filter(x => x[2]).map(x => `${N[x[0]]} あと${x[2]}`).join("、")}</p>` : `<p class="o1x">全部の技が使える</p>`}
${MV.KINDS.filter(([k]) => ONE.some(s => s.kind === k)).map(([k, n]) => `<section><h3>${n}</h3><div class="o1q">${ONE.filter(s => s.kind === k).map(s => `<div class="${can(m, s) ? "ok" : "no"}"><b>${s.name}</b><span>${lack(m, s).map(x => `<i class="${x[2] ? "ng" : ""}">${N[x[0]]}<u>${x[1]}</u></i>`).join("")}</span><small>${s.how}</small></div>`).join("")}</div></section>`).join("")}</div>`);
    $("#o1B").onclick = () => { H.ac(); H.SFX.tick(); main(); }; document.querySelectorAll(".o1t button").forEach(b => b.onclick = () => { H.ac(); H.SFX.tick(); moves(+b.dataset.i ? foe : me); });
  }
  /* v4.0.0: the same list for a team: who can do it, or what the man who is nearest to it still needs */
  function movesTeam(s) {
    const N = Object.fromEntries(H.AB), L = s ? foes.L : crew, miss = (m, q) => lack(m, q).reduce((a, x) => a + x[2], 0);
    H.show(`<div class="pg o1 o1l ot-mv"><div class="pgh">${H.BK("o1B", TITLE[SZ])}<h2>使える技</h2><small>${any(L)}/${MV.SKILLS.length}</small></div><div class="o1t two" role="group" aria-label="どちらの技か">${["自分のチーム", "相手のチーム"].map((x, i) => `<button type="button" data-i="${i}" aria-pressed="${i === s}">${x}</button>`).join("")}</div>
${MV.KINDS.map(([k, n]) => `<section><h3>${n}</h3><div class="o1q">${MV.SKILLS.filter(q => q.kind === k).map(q => { const who = L.filter(m => can(m, q)), m = who[0] || L.reduce((a, b) => miss(b, q) < miss(a, q) ? b : a); return `<div class="${who.length ? "ok" : "no"}"><b>${q.name}</b><span>${lack(m, q).map(x => `<i class="${x[2] ? "ng" : ""}">${N[x[0]]}<u>${x[1]}</u></i>`).join("")}</span><small>${q.how || ""}</small><p>${who.length === SZ ? "<em>全員</em>" : who.length ? who.map(m => `<em>${H.esc(H.short(m.name))}</em>`).join("") : `${H.esc(H.short(m.name))} ${lack(m, q).filter(x => x[2]).map(x => `${N[x[0]]}あと${x[2]}`).join("、")}`}</p></div>`; }).join("")}</div></section>`).join("")}</div>`);
    $("#o1B").onclick = () => { H.ac(); H.SFX.tick(); main(); }; document.querySelectorAll(".o1t button").forEach(b => b.onclick = () => { H.ac(); H.SFX.tick(); movesTeam(+b.dataset.i); });
  }

  /* v4.6.0: what each own card has done one against one. kept in the save of the team (TEAM.opc, v4.6.2, before that mem.pc) = { id: [won, lost, row now, best row, points, dunks, blocks, ankle breakers] }; cards that are gone are forgotten */
  const pcs = () => Object.assign({}, mem.pc && typeof mem.pc === "object" && !Array.isArray(mem.pc) ? mem.pc : null, H.pc()), pc = m => { const a = pcs()[m.id]; return Array.from({ length: 8 }, (_, i) => Array.isArray(a) ? num(a[i]) : 0); };
  function career(m, won, score, stat) {
    const L = mine(), all = pcs(), a = pc(m), y = stat && stat.you || {}; if (!L.some(x => x.id === m.id)) return; if (won) { a[0]++; a[2]++; a[3] = Math.max(a[3], a[2]); } else { a[1]++; a[2] = 0; } a[4] += num(score && score[0]); a[5] += num(y.dunk); a[6] += num(y.blk); a[7] += num(y.ank);
    H.pc(Object.fromEntries(L.filter(x => x.id === m.id || all[x.id]).map(x => [x.id, x.id === m.id ? a : all[x.id]]))); delete mem.pc; save();
  }
  const pcTag = m => { const a = pc(m); return a[0] + a[1] ? `<small class="pc-t">${a[0]}勝${a[1]}敗</small>` : '<small class="pc-t">&nbsp;</small>'; },
    pcBox = m => { const a = pc(m); return a[0] + a[1] ? `<section class="pc-b"><h3>この選手の1v1</h3><dl>${[["勝敗", `${a[0]}勝${a[1]}敗`], ["最多連勝", a[3]], ["得点", a[4]], ["ダンク", a[5]], ["ブロック", a[6]], ["アンクルブレイク", a[7]]].map(([n, v]) => `<div><dt>${n}</dt><dd>${v}</dd></div>`).join("")}</dl></section>` : ""; };

  // ---------------------------------------------- whom to take
  const cell = (m, i, on) => `<button type="button" class="o1p${on ? " on" : ""}" data-i="${i}" aria-label="${H.esc(m.name)}、${m.pos}、OVR ${m.ovr}">${card(m)}<b>${H.esc(H.short(m.name))}</b></button>`;
  /* one place of the own team: somebody who is in already changes places with the man who stands here */
  function chooseTeam(at) {
    const L = mine(), set = T => { mem.team = Object.assign({}, mem.team, { [SZ]: T }); save(); main(); }, own = mem.team && mem.team[SZ], tick = f => () => { H.ac(); H.SFX.tick(); f(); };
    H.show(`<div class="pg o1 o1l ot-ch"><div class="pgh">${H.BK("o1B", TITLE[SZ])}<h2>${at + 1}人目をえらぶ</h2><small>${L.length}人</small></div>
<div class="ot-now">${crew.map((m, i) => `<button type="button" data-i="${i}" aria-pressed="${i === at}">${card(m)}${tag(m)}</button>`).join("")}</div>
<div class="o1r">${L.map((m, i) => { const j = crew.findIndex(x => x.id === m.id); return cell(m, i, j === at).replace("</button>", j >= 0 ? `<u class="ot-in">${j === at ? "いまの選手" : "出場中"}</u></button>` : "</button>"); }).join("")}</div>${own && L.length > SZ ? `<button type="button" class="o1n" id="otA">いちばん強い組み合わせに戻す</button>` : ""}</div>`);
    $("#o1B").onclick = tick(main); document.querySelectorAll(".ot-now button").forEach(b => b.onclick = tick(() => chooseTeam(+b.dataset.i))); if ($("#otA")) $("#otA").onclick = tick(() => set(undefined));
    document.querySelectorAll(".o1p").forEach(b => b.onclick = () => { H.ac(); H.SFX.hit(); const T = crew.map(m => m.id), d = L[+b.dataset.i].id, j = T.indexOf(d); if (j === at) return main(); if (j >= 0) T[j] = T[at]; T[at] = d; set(T); });
  }
  /* the other team, whole teams only: four of the own strength, the opponents of the battle page, the friends */
  function rivalsTeam() {
    const T = TABS.filter(t => t[0] !== "own" && (t[0] !== "pal" || H.friends)); if (!T.some(t => t[0] === tab)) tab = "even"; const o = avg(crew), wait = tab === "pal" && !pals, G = tab === "even" ? levels() : (tab === "team" ? H.teams() : pals || []).map(from).filter(Boolean);
    const word = L => { const d = avg(L) / o - 1, a = Math.abs(d); return a < .02 ? "互角" : a < .12 ? d > 0 ? "少し上" : "少し下" : d > 0 ? "格上" : "格下"; }, now = g => g === foes || g.op && foes.op && (g.op === foes.op || g.op.name === foes.op.name && g.op.sc === foes.op.sc);
    const body = wait ? `<div class="pres" id="o1P">仲間のチームを読み込み中</div>` : !G.length ? `<div class="pres">${tab === "pal" ? "まだ登録したチームがない" : "いまは相手がいない"}</div>` : G.map((g, i) => `<button type="button" class="ot-t${now(g) ? " on" : ""}" data-i="${i}">${g.auto ? "" : `<h3>${H.esc(g.name)}</h3>`}<div class="ot-n"><small>平均</small><u>${Math.round(avg(g.L))}</u><b class="${avg(g.L) >= o * 1.02 ? "up" : ""}">${word(g.L)}</b></div><div class="ot-c">${g.L.map(m => one(m)).join("")}</div></button>`).join("");
    H.show(`<div class="pg o1 o1l ot-rv ot-${SZ}"><div class="pgh">${H.BK("o1B", TITLE[SZ])}<h2>相手をえらぶ</h2><small>自分の平均 ${Math.round(o)}</small></div><div class="o1t ot-k" role="group" aria-label="相手の種類">${T.map(([k, n]) => `<button type="button" data-k="${k}" aria-pressed="${tab === k}">${n}</button>`).join("")}</div>${body}${tab === "even" ? `<button type="button" class="o1n" id="o1N">別の4チームにする</button>` : ""}</div>`);
    const tick = f => () => { H.ac(); H.SFX.tick(); f(); }; $("#o1B").onclick = tick(main); document.querySelectorAll(".o1t button").forEach(b => b.onclick = tick(() => { tab = b.dataset.k; rivalsTeam(); })); if ($("#o1N")) $("#o1N").onclick = tick(() => { const mineNow = foes.auto; levels(true); if (mineNow) foes = sets[0]; rivalsTeam(); });
    document.querySelectorAll(".ot-t").forEach(b => b.onclick = () => { H.ac(); H.SFX.hit(); foes = G[+b.dataset.i]; main(); });
    if (wait) H.friends().then(L => { pals = L; }, () => { if ($("#o1P")) $("#o1P").textContent = "読み込めなかった。通信を確かめて、もう一度開く"; }).then(() => { if (pals && $("#o1P")) rivalsTeam(); });
  }
  function choose(at) {
    if (SZ > 1) return chooseTeam(num(at)); const L = mine(); H.show(`<div class="pg o1 o1l"><div class="pgh">${H.BK("o1B", "1v1")}<h2>自分の選手</h2><small>${L.length}人</small></div><div class="o1r">${L.map((m, i) => cell(m, i, m.id === me.id).replace("</button>", pcTag(m) + "</button>")).join("")}</div></div>`);
    $("#o1B").onclick = () => { H.ac(); H.SFX.tick(); home(); }; document.querySelectorAll(".o1p").forEach(b => b.onclick = () => { H.ac(); H.SFX.hit(); const m = L[+b.dataset.i], auto = foe && even && even.includes(foe); me = m; mem.me = m.id; save(); if (auto) foe = null; home(); });
  }
  const TABS = [["even", "同じくらい"], ["team", "対戦相手"], ["pal", "仲間"], ["own", "自分のカード"]];
  function rivals() {
    if (SZ > 1) return rivalsTeam();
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
  let match = null;   /* the rated match in the frame (fx/hl-one-rank.js); going away in the middle of it is a loss */
  function close() { if (!frame) return; const f = frame; frame = null; const rated = match; if (match) match.quit(); match = null; window.HOOP_ONE = null; document.body.classList.remove("o1on"); const i = f.querySelector("iframe"); if (i) i.src = "about:blank"; f.remove(); home(); if (rated && $("#ovi")) $("#ovi").scrollTop = 0; }
  /* o.drill: the practice court; o.match: a rated one, against o.foe; o.you: a borrowed man in the place of the own one (今日の1v1) */
  function play(o) {
    if (frame) return; o = o || {}; match = o.match || null; const rated = match, foe1 = o.foe || foe, you1 = o.you || me, n = run || rated || o.drill || o.you ? 1 : SZ, A = n > 1 ? line(crew) : [you1], B = n > 1 ? line(foes.L) : [foe1], T = m => ({ name: m.name, pos: m.pos, cm: m.cm, ovr: m.ovr, ab: m.ab, look: m.face, ...(m.bt ? { bt: m.bt } : null), ...(m.own && m !== B[0] && n === 1 && !(run && run.king) && suit() ? { gear: { ...m.gear, j: 5 }, crown: 1 } : { gear: m.gear }) }), S = H.sound(), FS = run || rated || o.drill || o.you ? null : fest(), f = frame = document.createElement("div"); f.id = "o1F";
    f.innerHTML = `<div class="o1load">${n > 1 ? `<div class="ot-ld ot-${n}">${[A, B].map((L, i) => `<div class="ot-l ${"ab"[i]}"><div class="ot-c">${L.map(m => one(m)).join("")}</div></div>`).join('<i aria-hidden="true">VS</i>')}</div>` : `<div class="o1v">${[you1, foe1].map((m, i) => `<div class="o1w ${"ab"[i]}">${card(m)}<b>${H.esc(H.short(m.name))}</b></div>`).join("<i>VS</i>")}</div>`}<p>スマホを横に持つと、大きく遊べる</p><div class="o1bar"><u></u></div><button type="button">やめる</button></div>`; const load = f.firstChild, bar = f.querySelector(".o1bar u"); load.querySelector("button").onclick = () => { H.SFX.tick(); close(); };
    window.HOOP_ONE = {
      you: n === 1 && arts().length ? Object.assign(T(A[0]), { style: { arts: arts() } }) : T(A[0]), rival: Object.assign(T(B[0]), B[0].style ? { style: B[0].style } : null), ...(n > 1 ? { team: { n, you: A.map(T), rival: B.map(T), names: [H.name ? String(H.name() || "自分のチーム") : "自分のチーム", foes.name] } } : null), hall: run ? now().hall : mem.hall, run: run && !o.drill ? { at: now().at, boss: now().boss || "", lv: now().lv, end: run.i === ALL.length - 1, king: !!run.king } : null, ...(rated ? { rank: rated.info, begin: rated.begin } : null), ...(run && run.king && !o.drill ? { begin: () => { KS().kp = 1; H.rk.save(); } } : null), ...(o.drill ? { drill: true } : null), ...(FS ? { fest: FS } : null), vol: S[0], mus: S[1], ball: H.ball ? H.ball() : "", pic: n => new URL(`img/cut/s/${n}.webp`, document.baseURI).href,
      load: p => { alive(); bar.style.width = Math.round(20 + p * 80) + "%"; }, ready: () => { if (frame !== f) return; clearTimeout(slow); bar.style.width = "100%"; load.classList.add("bye"); setTimeout(() => load.remove(), 320); try { i.contentWindow.focus(); } catch (e) { } },
      fail: () => { if (frame === f) stuck("読み込めなかった。通信を確かめて、もう一度試す"); },
      over: (won, score, stat) => { if (o.drill) return rec(1); if (FS) return rec(n); if (n === 1) RK.tally(won, stat); if (n === 1 && !o.you && !(run && run.king && !KS().kp)) career(you1, won, score, stat); if (rated) return rated.over(won, score); const k = (won ? "w" : "l") + (n > 1 ? n : ""); if (run && run.king) { const s = KS(); if (!s.kp) return rec(n); /* one end for one match */ s.kp = 0; if (won) { s.kw++; s.ks++; s.kb = Math.max(s.kb, s.ks); const a = ARTS.find(a => a[2] === s.kw); if (a) run.learnt = a[1]; run.prize = H.prize(s.ks); } else { s.ks = 0; mem.kl = num(mem.kl) + 1; mem.kp1 = Math.max(num(mem.kp1), num(score && score[0])); run.fell = tipOf(stat); } mem.kw = s.kw; H.rk.save(); } else if (run && won) { const w = got(run.i); run.won = true; if (!w || me.ovr < w) H.lad(run.i + (XT() ? LAP : 0), me.ovr); } mem[k] = num(mem[k]) + 1; save(); return rec(n); }, exit: () => { if (frame === f) close(); } };
    /* nothing has come for a while, or a file is missing: say so and offer another try; what still arrives goes on behind it */
    let slow = 0, tries = 0; const stopB = load.querySelector("button"), src = "one/index.html?v=" + (window.APP_VER_SHOWN || ""), alive = () => { clearTimeout(slow); slow = setTimeout(() => { if (frame === f && load.isConnected) stuck("通信に時間がかかっている"); }, 14e3); },
      stuck = t => { clearTimeout(slow); load.querySelector("p").textContent = t; stopB.textContent = "もどる"; if (load.querySelector(".o1re")) return; const b = document.createElement("button"); b.type = "button"; b.className = "o1re"; b.textContent = "もう一度読み込む"; b.onclick = () => { H.SFX.tick(); b.remove(); load.querySelector("p").textContent = "スマホを横に持つと、大きく遊べる"; stopB.textContent = "やめる"; bar.style.width = "20%"; alive(); i.src = src + "&r=" + ++tries; }; stopB.before(b); };
    const i = document.createElement("iframe"); i.title = TITLE[n]; i.allow = "autoplay; gamepad"; i.src = src; alive(); i.onerror = () => window.HOOP_ONE && window.HOOP_ONE.fail(); f.prepend(i); document.body.appendChild(f); document.body.classList.add("o1on"); requestAnimationFrame(() => { bar.style.width = "20%"; });
  }

  /* v3.9.0: what a card can do in the 1v1, for the page of the card itself. st: its numbers (with the equipment), before: the numbers of all the others, to tell what nobody of the team could do so far. Nothing for a man who is far from the first one */
  function part(AB, st, before) {
    const m = { ab: st }, ok = ONE.filter(s => can(m, s)), low = near(m); if (!MV.SKILLS.length || !ok.length && low[0] > 30) return null;
    const N = Object.fromEntries(AB), first = before ? ok.filter(s => !before.some(b => can({ ab: b }, s))) : [], hard = L => L.slice().sort((a, b) => Math.max(...Object.values(b.need)) - Math.max(...Object.values(a.need))), L = hard(first).concat(hard(ok.filter(s => !first.includes(s))));
    return { first: first.length, html: `<div class="c1v"><h5 class="c1h">1v1で使える技<b>${ok.length}<small>/${ONE.length}</small></b></h5>${L.length ? `<div class="c1t">${L.map((s, i) => `<span${i < first.length ? ' class="new"' : ""} style="--i:${i}">${i < first.length ? "<i>初</i>" : ""}${s.name}</span>`).join("")}</div>` : ""}${low ? `<p>次は <b>${low[1].name}</b> ${lack(m, low[1]).filter(x => x[2]).map(x => `${N[x[0]]}あと${x[2]}`).join("、")}</p>` : ""}<button type="button" class="c1b">この選手で1v1</button></div>` };
  }

  // ---------------------------------------------- v4.1.0 ランク戦, ランキング, 挑まれた記録: fx/hl-one-rank.js, which gets what it needs of this file here
  const RK = window.HoopOneRank({ get H() { return H; }, get me() { return me; }, mem, save, card, of, man, main: () => main(), ready: () => { ready(); SZ = 1; run = null; where = "rank"; }, choose: () => choose(), play });

  // ---------------------------------------------- 今日の1v1: fx/hl-one-day.js, which gets what it needs of this file here
  const OD = window.HoopOneDay({ get H() { return H; }, HALLS, man, RK, play, main: () => main(), enter: () => { SZ = 1; run = null; where = "day"; },
    vs: (a, b, x, y) => `<div class="o1v">${[[a, "a", x], [b, "b", y]].map(([m, s, t]) => who(m, s).replace(/<em>.*?<\/em>/, `<em>${t}</em>`).replace("<button", "<button disabled").replace(/をかえる。いまは /, "は ")).join('<i aria-hidden="true">VS</i>')}</div>`,
    bars: (a, b) => `<div class="o1a">${H.AB.map(([k, n]) => bar(a.ab[k], b.ab[k], n)).join("")}</div>` });

  const api = { part, entry: RK.entry, settle: RK.settle, get on() { return !!frame; }, page(h, op, pick, to) { H = h; run = null; nudge = 0; RK.settle(h.rk.s(), h.rk.save); if (to === "board") return RK.board(true); if (pick) { mem.me = pick; mem.mode = 1; save(); me = foe = null; } /* "この選手で1v1" on a card means one against one */ if (op) { foes = { op, L: [] }; /* readyTeam takes the men of this mode out of it */ const L = of(op); if (L.length) { ready(); foe = me && L.find(m => m.pos === me.pos) || L[0]; } } main(); }, close, qa: { moves: () => SZ > 1 ? movesTeam(0) : moves(me), get crew() { return crew; }, get foes() { return foes; }, get me() { return me; }, get foe() { return foe; }, play, choose, ladder, king, rank: RK, daily: OD, get run() { return run; }, rivals: k => { if (k) tab = k; rivals(); }, set foe(m) { foe = m; } } };
  window.HoopOne = api;
})();
