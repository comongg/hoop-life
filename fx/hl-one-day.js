/* HOOP LIFE ▸ 今日の1v1: every day the same borrowed man, the same opponent, the same place and the same level of the computer for everybody, all from the date in Japan. So the cards do not count, only the thumbs.
   One try a day is recorded, afterwards it can be played again without a record. The record is TEAM.o1d, a flat text "2026-12-28|11|7|183" (day, own points, his points, seconds; "|1" at the end: begun and not finished), and travels with the team as rec.o1d.
   Nothing else is touched: no rating, no ladder, no KING, no counts, no reward.
   K: what fx/hl-one.js lends: H, own, HALLS, man, vs, bars, main, enter, play, RK. HoopOneDay.of(day), read(text) and norm(text) are also used by index.html and need no page. */
(function () {
  "use strict";
  const AB = ["fin", "sht", "hdl", "pas", "def", "reb", "ath", "iq"], HALL = ["final", "street", "high", "sunset", "col", "day", "mid"], LV = ["やさしい", "ふつう", "強い"], LEFT = 5999, $ = s => document.querySelector(s);
  /* sixteen made-up men, small and big ones in turn: an odd step from one to the other always sets a guard against a big man. The eight numbers are per cent of the OVR of the day, in the order of AB. style: how the computer plays him (as in fx/hl-one-ladder.js) */
  const MEN = [
    ["早瀬 駆", "PG", 178, 116, "速さで抜く", [105, 85, 120, 100, 85, 70, 140, 95], { run: 1 }],
    ["ガレス・オルソン", "C", 214, 114, "ゴール下の壁", [120, 60, 65, 85, 130, 150, 95, 95], { like: .3 }],
    ["ノア・ベルク", "SG", 192, 137, "外から3本", [80, 145, 100, 100, 90, 75, 95, 115], { like: 1.7 }],
    ["ドレイク・モーガン", "PF", 206, 19, "力で押しこむ", [145, 75, 80, 80, 105, 125, 115, 75], { like: .3 }],
    ["ダリオ・クルス", "PG", 185, 96, "切り返しの名手", [100, 95, 150, 115, 80, 60, 110, 90], { cross: 1.6, fav: ["fancy", "roll"] }],
    ["高峰 巌", "C", 209, 102, "リバウンド王", [105, 75, 75, 85, 120, 160, 95, 85], { like: .4 }],
    ["真壁 透", "SG", 190, 110, "守って勝つ", [85, 85, 90, 90, 145, 95, 110, 100], null],
    ["マテオ・シルバ", "PF", 208, 138, "外も打つ大型", [90, 140, 85, 95, 95, 105, 85, 105], { like: 1.5 }],
    ["ルーク・ハンセン", "PG", 188, 101, "下がって打つ", [90, 130, 115, 90, 90, 70, 100, 115], { like: 1.5, back: .3, fav: ["fade", "knee"] }],
    ["イーサン・ブルック", "C", 216, 53, "長い腕で止める", [105, 70, 70, 85, 150, 120, 110, 90], { like: .4 }],
    ["日向 蓮司", "PG", 181, 122, "レイアップ職人", [145, 75, 120, 95, 90, 70, 115, 90], { like: .3, nodunk: 1, fav: ["whirl", "wrap", "clutch", "euro"] }],
    ["ジョエル・カーター", "SF", 202, 132, "走って叩きこむ", [125, 75, 100, 80, 95, 100, 145, 80], { like: .3, run: 1, fav: ["lane", "legs"] }],
    ["アモン・リード", "SG", 195, 141, "高く跳ぶ", [115, 85, 100, 85, 90, 85, 150, 90], { run: 1, fav: ["lane", "legs", "spin"] }],
    ["剣崎 嵐", "PF", 204, 134, "中距離の職人", [95, 125, 90, 100, 100, 105, 90, 95], { like: 1.3, back: .2, fav: ["fade"] }],
    ["織田 仁", "PG", 174, 17, "読みで勝つ", [90, 120, 110, 115, 90, 55, 90, 130], { like: 1.4 }],
    ["ゼノ・バルディ", "SF", 201, 139, "大きなハンドラー", [105, 95, 125, 115, 95, 90, 95, 80], { cross: 1.4, fav: ["roll", "fancy"] }]];
  const STEP = [3, 11, 5, 13, 7, 9];
  /* what the computer against itself showed (F:/hoop-webkit/qa/daysim.mjs): at the same OVR a big man of the defending kind beats a small one far too often. So each man gets a few per cent more or less than the OVR of the day, in the order of MEN */
  const EVEN = [5, -5, 0, -2, 3, -4, 0, 0, 0, -6, 5, 0, 5, 2, 7, 0];
  const day = t => new Date((t === undefined ? Date.now() : t) + 324e5).toISOString().slice(0, 10);   /* the date in Japan, whatever the clock of the phone is set to */
  const good = d => /^20\d\d-[01]\d-[0-3]\d$/.test(d);
  /* one man at an OVR: the shape of his numbers, times the OVR */
  const at = (i, o) => { const m = MEN[i], v = m[5], sum = v.reduce((a, b) => a + b, 0), st = Object.fromEntries(AB.map((k, j) => [k, Math.round(o * v[j] * 8 / sum)])); return { i, name: m[0], pos: m[1], h: m[2], face: m[3], tag: m[4], st, style: m[6], ovr: Math.round(AB.reduce((a, k) => a + st[k], 0) / 8), title: "PRO PLAYER" }; };
  /* the day: 96 days until the same two meet again the same way round; nobody of yesterday is there today */
  function of(key) {
    const [y, m, d] = key.split("-").map(Number), n = Math.floor(Date.UTC(y, m - 1, d) / 864e5), R = HoopDaily.rng(HoopDaily.hash("one" + key)), i = n % 16, j = (i + STEP[Math.floor(n / 16) % 6]) % 16, o = 160 + Math.floor(R() * 17) * 5, e = EVEN[j] - EVEN[i], luck = R() < .5 ? 1 : 2, up = k => Math.round(o * (1 + EVEN[k] / 100));
    return { key, you: at(i, up(i)), foe: at(j, up(j)), hall: HALL[n % 7], lv: e < -3 ? 1 : e > 3 ? 2 : luck };   /* whoever borrows the weaker kind meets ふつう, the stronger kind 強い */
  }
  /* a record from the save or from the server. What no match can end with is nobody's record */
  function read(x) {
    const m = typeof x === "string" && /^(20\d\d-[01]\d-[0-3]\d)\|(\d\d?)\|(\d\d?)\|(\d{1,4})(\|1)?$/.exec(x); if (!m) return null; const a = +m[2], b = +m[3], s = +m[4], hi = Math.max(a, b), gap = Math.abs(a - b);
    if (hi < 11 || gap < 2 || hi > 12 && gap > 3 || s < 1 || s > LEFT || m[5] && (a || b !== 11)) return null; return { d: m[1], a, b, s, x: !!m[5] };
  }
  const norm = x => read(x) ? x : "", by = (p, q) => q.a - q.b - (p.a - p.b) || p.s - q.s;
  const clock = s => s >= 60 ? `${Math.floor(s / 60)}分${String(s % 60).padStart(2, "0")}秒` : `${s}秒`, end = s => `${s.a}対${s.b}で${s.a > s.b ? "勝ち" : "負け"}`;

  const make = K => {
    let shown = "", open = "", t0 = 0;   /* open: the day of the try that is being played */
    const mine = () => { const s = read(K.H.day()); return s && s.d === day() ? s : null; }, tick = f => () => { K.H.ac(); K.H.SFX.tick(); f(); };
    const door = () => { const s = mine(); return `<button type="button" class="od-door${s ? s.a > s.b ? " won" : " done" : ""}" id="odD"><b>今日の1v1</b><span>${s ? end(s) : "記録は1日1回"}</span></button>`; };
    const wireDoor = () => { $("#odD").onclick = () => { K.H.ac(); K.H.SFX.hit(); page(); }; };
    const men = D => [D.you, D.foe].map(c => Object.assign(K.man(c, 0, null, false), { cm: c.h, style: c.style }));

    const RULE = "毎日ちがう選手を1人借りて、決まった相手と戦う。選手、相手、会場、相手の強さは、その日は全員同じ。自分のカードの強さは関係なく、操作の腕だけで決まる。日本時間の0時に入れかわる。11点先取で、10対10からは2点差がつくまで続く。記録になるのは1日1回で、最初の試合だけ。対戦の画面で「試合開始」を押したときに1回と数える。そのあと途中でやめたりアプリを閉じたりすると、0対11の負けになる。試合が終わったあとは、記録なしで何回でも遊べる。順位は点差で決まり、同じ点差なら時間が短いほうが上になる。時間は、試合を止めているあいだも数える。KING から覚えた技は使えない。報酬はなく、レートや勝ち抜き戦、通算の成績は変わらない。";
    function page() {
      K.enter(); open = ""; const H = K.H, key = shown = day(), D = of(key), [a, b] = men(D), s = mine(), [, m, d] = key.split("-").map(Number), hall = K.HALLS.find(h => h[0] === D.hall);
      H.show(`<div class="pg o1 od-pg"><div class="pgh">${H.BK("o1B", "1v1")}<h2>今日の1v1</h2><small>${m}月${d}日</small></div>
${s ? `<div class="od-res${s.a > s.b ? " won" : ""}" id="odR">${result(s)}</div>` : `<p class="od-say">みんな同じ選手、同じ相手。腕だけの勝負</p>`}
${K.vs(a, b, D.you.tag, D.foe.tag)}
<button type="button" class="go2 o1g" id="o1G">${s ? "もう一度遊ぶ" : "試合開始"}<small>${s ? "今日の記録は変わらない" : "記録になるのは今日1回だけ"}</small></button>
<p class="od-at"><span>会場<b>${hall[1]}</b></span><span>相手の動き<b>${LV[D.lv]}</b></span></p>
<section class="od-day"><h3>今日の順位<small id="odN"></small></h3><div id="odL"></div></section>
${K.bars(a, b)}
${H.RULE(RULE)}${H.tabs()}</div>`);
      H.wire(); $("#o1B").onclick = tick(K.main); $(".od-pg .o1w.a>small").textContent = "借りる選手"; $("#o1G").onclick = () => { H.ac(); H.SFX.hit(); if (day() !== shown) return page(); start(D, a, b); }; list(); K.RK.load().then(list);
    }
    const result = (s, r, n) => `<small>今日の記録</small><b>${s.a}<i>対</i>${s.b}</b><span>${s.x ? "途中で終わったので負け" : `${s.a > s.b ? "勝ち" : "負け"}　${clock(s.s)}`}</span>${r ? `<em>${n > 1 && r === 1 ? "いま1位" : `いま${n}人中 ${r}位`}</em>` : ""}`;
    /* today's results of everybody who is registered, and the own one */
    function list() {
      const e = $("#odL"); if (!e || day() !== shown) return; const H = K.H, s = mine(), N = K.RK.net, L = (N ? N.L.filter(o => o.o1d && o.o1d.d === shown).map(o => Object.assign({ n: o.name }, o.o1d)) : []).concat(s ? [Object.assign({ own: 1, n: H.name() }, s)] : []).sort(by), rank = x => 1 + L.filter(y => by(y, x) < 0).length;
      $("#odN").textContent = L.length ? `${L.length}人` : "";
      e.innerHTML = (L.length ? `<ol>${L.slice(0, 60).map(x => `<li class="${x.own ? "own" : ""}${N && rank(x) === 1 && x.a > x.b ? " top" : ""}"><em>${N ? rank(x) : "－"}</em><b>${H.esc(x.n)}</b><span class="${x.a > x.b ? "w" : "l"}">${x.a}対${x.b}</span><small>${x.x ? "途中まで" : clock(x.s)}</small></li>`).join("")}</ol>` : N ? `<p>まだだれも記録を出していない</p>` : "") + (N ? "" : `<p id="odW">${waited ? "仲間の記録を読み込めなかった" : "仲間の記録を読み込み中"}</p>`) + (s && !H.rk.on() ? "<p>1対1ランキングの画面で登録すると、自分の記録も仲間に見える</p>" : "");
      if (s && N) $("#odR").innerHTML = result(s, rank(L.find(x => x.own)), L.length); if (!N) { waited = true; } else waited = false;
    }
    let waited = false;

    /* the match. The frame knows a "run" (勝ち抜き戦): the level is given and there is no choice of it. It reads run.lv at one place only, in the button 試合開始 of the page with the two men (and in もう一回), at the moment the ball is thrown in:
       that is the start of the try. Until then going back costs nothing. The try is saved at once as a loss of 0:11, and the real result takes its place */
    function start(D, a, b) {
      const save = (x, y, s, left) => K.H.day([D.key, x, y, s].concat(left ? 1 : []).join("|")), first = () => { const s = read(K.H.day()); return !s || s.d !== D.key; };
      const run = { day: 1, at: first() ? "今日の記録になる試合" : "記録なしの試合", boss: "", end: false, king: false, get lv() { if (first()) { open = D.key; t0 = Date.now(); run.at = "今日の記録"; save(0, 11, LEFT, true); } else if (!open) run.at = "記録なし"; return D.lv; } };
      K.play({ you: a, foe: b }); if (!window.HOOP_ONE) return; const you = Object.assign({}, window.HOOP_ONE.you); delete you.style;
      Object.assign(window.HOOP_ONE, { you, hall: D.hall, run, over: (won, score) => { if (open) { const s = Math.max(1, Math.min(LEFT - 1, Math.round((Date.now() - t0) / 1000))); open = ""; save(score[0], score[1], s); if (won) run.at = `記録 ${clock(s)}で`; } return [0, 0]; } });
    }
    return { door, wireDoor, page };
  };
  window.HoopOneDay = Object.assign(make, { of, read, norm, day, good, by, MEN });
})();
