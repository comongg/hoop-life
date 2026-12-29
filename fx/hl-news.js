/* HOOP LIFE ▸ アップデートのお知らせ (v3.6.0, owner: whoever opens the game after an update shall be told what is new).
   LIST: the newest first (also on the screen: the newest stands where the eye goes first), one entry for every version that brings something a player can see or do; small repairs get none. go: the button leads there (index.html, newsGo).
   What was read is kept on this device by its version number, outside the save. Somebody who has never played gets no notice: to him everything is new. */
(function () {
  "use strict";
  const KEY = "hooplife_news_v1", LIST = [
    { v: "v4.8.1", L: [{ t: "狙い目と注意が正しくなった", s: "1v1 の試合前の画面で、自分のドリブルと相手の守備のように、試合で実際にぶつかる能力どうしを比べて教える。", go: "one" }] },
    { v: "v4.8.0", L: [{ t: "1v1 の相手が同じ攻めを覚える", s: "同じ形で何度も抜くと、相手が先回りしたり、下がって待ったりする。1回目は今までどおり決まるので、攻め方を混ぜると強い。能力で上回っていれば力で決められる。", go: "one" }, { t: "ダンクの競り合い", s: "ダンクに合わせて相手が跳んでくるようになった。決まるかどうかは、決定力と相手の守備の差で変わる。", go: "one" }] },
    { v: "v4.7.0", L: [{ t: "KING の技をランク戦でも", s: "1v1 KING に勝って覚えた股抜きとひとりアリウープが、ランク戦でも使える。覚えた人の選手は、だれかに挑まれた時にも自分からその技を出す。", go: "one" }, { t: "1v1 の守りを見直した", s: "スティールは連打すると取れにくくなり、狙って取ると自分の球になりやすくなった。下がってすぐのダッシュは、続けると相手が読んでくる。股抜きを読むと、球を奪える。", go: "one" }] },
    { v: "v4.6.1", L: [{ t: "5点先取と21点先取", s: "お祭りルールに試合の長さを足した。短くさっと1試合も、長い勝負も選べる。", go: "one" }] },
    { v: "v4.6.0", L: [{ t: "選手ごとの1v1の成績", s: "1対1の勝敗、最多連勝、得点、ダンク、ブロック、アンクルブレイクが選手ごとに残る。選手をえらぶ画面と「使える技」の画面で見られる。", go: "one" }] },
    { v: "v4.5.0", L: [{ t: "1v1 お祭りルール", s: "普通の試合で、全部の技、疲れない、ダンク2点、早回しを自由に組み合わせられる。能力が低い選手でも360ダンクが出せる。2対2と3対3でも使える。", go: "one" }] },
    { v: "v4.4.2", L: [{ t: "KING を相手に練習", s: "1v1 KING の画面から、KING の攻めを止める練習を何度でもできる。設定の「ゆっくり」で動きを見て覚えられる。勝敗も連勝も動かない。", go: "one" }] },
    { v: "v4.4.1", L: [{ t: "1v1の新しい曲", s: "ランク戦、屋外のコート、1v1 KING に、それぞれ専用の曲が付いた。大きい会場では、観客のざわめきも聞こえる。", go: "one" }, { t: "KING のユニフォーム", s: "1v1 KING に10回勝つと、王冠の付いた黒と金のユニフォームを着られる。" }] },
    { v: "v4.4.0", L: [{ t: "今日の1v1", s: "1日ごとに、全員が同じ選手を借りて同じ相手と戦う。カードの強さは関係なく、腕だけの勝負。記録は1日1回。", pic: "img/one/daynews.webp", go: "one" }, { t: "KING の技を覚える", s: "1v1 KING に1回勝つと「股抜き」、3回勝つと「ひとりアリウープ」が自分の選手でも使える。連勝するほど報酬も増え、3連勝で激レアの装備が確定。登場の演出と、KING 戦だけの曲も付いた。", pic: "img/one/artnews.webp", go: "one" }, { t: "勝ち抜き戦 EXTRA", s: "21人を全部倒すか、OVR 350以上の選手がいると挑める2周目。相手の強さが自分の選手に合わせて上がる。" }, { t: "育成の続き", s: "育成の途中で画面を閉じても、ホームの「育成の続き」から再開できる。" }, { t: "キングより上のランク", s: "1v1 ランク戦に、キング ★1、★2と続く段階ができた。" }] },
    { v: "v4.3.0", L: [{ t: "ラスボス 1v1 KING", s: "210cmのPG。3点もダンクも打ち分け、毎回違う攻め方をする。最初から挑戦できて、勝つたびに何回でも豪華な報酬がもらえる。", pic: "img/one/kingnews.webp", go: "one" }, { t: "合成の因子", s: "どの選手も、得意な能力と体の特徴の因子を持つ。合成すると新しい選手に渡り、同じ因子を重ねると星が増える。", pic: "img/one/factor.webp", go: "fus" }, { t: "店の見た目に14品", s: "桜、海、溶岩、宇宙のコートと、1v1で使うボールが6種類、チーム名の色が4つ増えた。強さは変わらない。", pic: "img/one/looks.webp", go: "shop" }] },
    { v: "v4.2.0", L: [{ t: "体の個性", s: "顔によって体つきが変わる。特徴は、当たりが強い、身軽、腕が長い、手が大きい、脚が長いの5つ。強みと弱みがあり、カードのアイコンでわかる。", pic: "img/one/body.webp", go: "one" }, { t: "1v1のぶつかり合い", s: "体の大きい選手は押しこめて、軽い選手は押される。肩の幅や向きでも当たり方が変わる。" }] },
    { v: "v4.1.0", L: [{ t: "1v1 ランク戦とランキング", s: "勝つとレートが上がる。5試合でランクが決まり、ブロンズからキングまで7段階。仲間の選手にも挑戦できる。", pic: "img/one/rank.webp", go: "one" }, { t: "1v1 練習場", s: "シュート、攻め、守りを好きなだけ試せる。離すのが早いか遅いかも、打つたびに出る。" }, { t: "リングに当たっても入る", s: "弾んでから入る球と、入りそうで外れる球が増えた。最後まで結果がわからない。" }] },
    { v: "v4.0.0", L: [{ t: "2対2と3対3", s: "育てた選手でチームを組んで戦う。味方へパスを出すと、受けた選手をそのまま動かせる。1v1の画面の上で切り替える。", pic: "img/one/team.webp", go: "one" }, { t: "パスの技とアリウープ", s: "2対2と3対3だけの技が3つ。能力が条件に届くと出せる。" }] },
    { v: "v3.9.0", L: [{ t: "1v1 勝ち抜き戦", s: "7つの会場で21人を順に倒していく。会場の3人目は、得意技を持つボス。負けても進んだ分は残る。", pic: "img/one/ladder.webp", go: "one" }, { t: "完成した選手の技", s: "選手が完成すると、1v1で使える技がカードの下に出る。そのまま1v1で試せる。" }] },
    { v: "v3.8.0", L: [{ t: "新しい曲が4つ", s: "ホーム、チームの試合、1v1の試合前と試合中の曲が変わった。4Qに入ると、曲も大詰めに進む。音量は設定の「音楽」で変えられる。" }] },
    { v: "v3.7.0", L: [{ t: "1v1に17の技", s: "360スリーやウィンドミルなど、能力が条件に届くと出せる。1v1の「使える技」で条件を見られる。", pic: "img/one/moves.webp", go: "one" }] },
    { v: "v3.6.0", L: [{ t: "試合前の能力くらべ", s: "1v1の前に、ふたりの能力と身長を見比べられる。", pic: "img/one/vs.webp", go: "one" }] },
    { v: "v3.5.0", L: [{ t: "1v1", s: "自分の選手を動かして戦う1対1。対戦の画面の一番上から、何回でも。", pic: "img/ui/m_one.webp", go: "one" }] }];
  const num = v => /^v\d+\.\d+\.\d+$/.test(v) ? v.slice(1).split(".").reduce((a, b) => a * 1000 + +b, 0) : 0, MAX = 4;
  const read = () => { try { return localStorage.getItem(KEY) || ""; } catch (e) { return ""; } }, mark = v => { try { localStorage.setItem(KEY, v); } catch (e) { } };
  /* what this player has not been told yet. A device without a mark comes from before the notices: it hears about the two newest versions */
  const fresh = app => { const r = num(read()), a = num(app); return LIST.filter((e, i) => num(e.v) <= a && (r ? num(e.v) > r : i < 2)); };
  function show(app, H) {
    const E = fresh(app), all = E.flatMap(e => e.L), L = all.slice(0, MAX); if (!L.length) { mark(app); return false; }
    const go = L.find(x => x.go && H.can(x.go)), e = document.createElement("div"); e.id = "nws"; e.setAttribute("role", "dialog"); e.setAttribute("aria-modal", "true"); e.setAttribute("aria-labelledby", "nwsH"); let pic = 0;
    e.innerHTML = `<div class="box" tabindex="-1"><header><small>${H.esc(app)}</small><h2 id="nwsH">アップデートのお知らせ</h2></header><div class="nwsl">${L.map(x => `<section>${x.pic && pic++ < 2 ? `<img src="${x.pic}" alt="" draggable="false">` : ""}<h3><i>NEW</i>${H.esc(x.t)}</h3><p>${H.esc(x.s)}</p></section>`).join("")}${all.length > MAX ? `<p class="nwsm">ほかに${all.length - MAX}件</p>` : ""}</div><footer>${go ? `<button type="button" class="y">${H.esc(H.say(go.go))}</button>` : ""}<button type="button" class="${go ? "" : "y"}">${go ? "閉じる" : "OK"}</button></footer></div>`;
    const B = [...e.querySelectorAll("footer button")], end = f => () => { if (!e.isConnected) return; H.ac(); H.tick(); mark(app); e.classList.add("bye"); setTimeout(() => e.remove(), 220); if (f) f(); };
    B.forEach((b, i) => { b.onclick = end(go && !i ? () => H.go(go.go) : null); }); e.onclick = x => { if (x.target === e) end()(); }; e.onkeydown = x => { if (x.key === "Escape") end()(); };
    document.body.appendChild(e); try { e.firstChild.focus({ preventScroll: true }); } catch (x) { } return true;
  }
  window.HoopNews = { LIST, fresh, show, mark, read, num };
})();
