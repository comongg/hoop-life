/* HOOP LIFE ▸ Collection ▸ player fusion. All screens share the existing modal host. */
(function () {
  "use strict";
  const get = s => document.querySelector(s);
  const cross = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M7 7L25 25M25 7 7 25" fill="none" stroke="currentColor" stroke-width="4"/></svg>';
  const arrow = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4l-8 8 8 8" fill="none" stroke="currentColor" stroke-width="2.5"/></svg>';
  const skillIcon = '<svg viewBox="0 0 20 24" aria-hidden="true"><path d="M11 0L0 14h8L5 24l15-15h-9l4-9Z" fill="currentColor"/></svg>';
  /* v4.3.0 因子: the factors of a card in words. K: names of the skills, B: the bodies (fx/hl-one-body.js), T(face): the bodies of a face */
  const bodies = () => window.HOOP_ONE_BODY && window.HoopBodyIcon ? window.HOOP_ONE_BODY : null, T = (n, c) => { const B = bodies(); return B && c && window.HoopBody && HoopBody.fix(c.bt) || B && B.MEN[n] || []; };
  const K = {fin: "決定力", sht: "シュート", hdl: "ドリブル", pas: "パス", def: "守備", reb: "リバウンド", ath: "身体能力", iq: "IQ"};
  const bodyOf = k => k.startsWith("b:") ? bodies()?.TRAITS.find(t => t.id === k.slice(2)) : null, facName = k => K[k] || bodyOf(k)?.name || "";
  const stars = (n, up) => `<u class="fuSt" aria-hidden="true">${[1, 2, 3].map(i => `<i class="${i > n ? "" : up && i === n ? "on up" : "on"}">★</i>`).join("")}</u><span class="fuSr">星${n}つ</span>`;
  const bodyPct = s => Math.round(window.HoopFusion.BODY_P[s] * 100) + "%";
  const chip = f => facName(f.k) ? `<span class="fuFc${K[f.k] ? "" : " body"}">${bodyOf(f.k) ? window.HoopBodyIcon(f.k.slice(2)) : ""}${facName(f.k)}<u aria-hidden="true">${"★".repeat(f.s)}</u><span class="fuSr">星${f.s}つ</span></span>` : "";
  const chips = c => window.HoopFusion.factors(c, T).map(chip).join("");
  window.HoopFactor = Object.freeze({traits: T, chips, part: c => `<h5 class="hbh">因子<small>合成で新選手に渡る</small></h5><div class="fuFcs">${chips(c)}</div>`});
  function open(ctx) {
    const {team, expected, key, normalize, options, esc, AB, SFX, back, view, show, fit, accept, stale, burst, reduced, short} = ctx;
    // v1.6.41: opened from its own tab, the select screen carries the tab bar and has no back arrow; done() leaves after a fusion
    const done = ctx.done || back, tabbed = typeof ctx.tabs === "function";
    const {bench,id,plan,commit,reach,odds,trio,blend,STAR_UP,CAP_NONE,CAP_ONE} = window.HoopFusion;
    const NEED = 3, COLORS = ["ice", "pink", "gold"];
    const pool = bench(team).sort((a, b) => b.ovr - a.ovr);
    const label = Object.fromEntries(AB);
    const selected = [];
    let filter = "", offset = 0, preview = null;
    // v2.6.0: how well a card's skills suit a position (適性); the new player's position is random, so all five are told before the three are gone
    const fitTag = (pos, st, word, h) => { if (!fit) return ""; const x = fit(pos, st, h); return `<i class="apf" data-f="${Math.sign(x.f)}">${word}${x.tx}</i>`; };
    const tall = () => HoopFusion.lean(selected.map(k => pool.find(c => id(c) === k)).filter(Boolean));/* v3.0.0: the three hand on how tall they are */
    const fitBox = p => fit ? `<h3>ポジションごとの適性</h3><div class="fuFit">${["PG", "SG", "SF", "PF", "C"].map(k => `<span><b>${k}</b>${fitTag(k, p.st, "", HoopFusion.heights[k] + tall())}</span>`).join("")}</div>${tall() ? `<p>3人の身長は、同じポジションのふつうより平均${Math.abs(tall())}cm${tall() > 0 ? "高い" : "低い"}。新しい選手もその分だけ${tall() > 0 ? "高く" : "低く"}なる。</p>` : ""}` : "";
    const strongest = c => AB.reduce((a, b) => +c.st[b[0]] > +c.st[a[0]] ? b : a)[0];
    const faceNo = c => Math.max(1, Math.min(options.faces, Math.floor(+c.face || 1))), face = c => `img/cut/s/${faceNo(c)}.webp`; // v3.4.0: cut out, the light behind is in the style
    const name = c => esc(c.name);
    const keys = () => selected.map(id);
    // v1.6.41: the OVR after fusion and its chance, for the three picked cards
    const pct = (p, two) => { const n = Math.round(p * 100); return n < 1 ? "1%未満" : two && n > 99 ? "99%以上" : n + "%"; };
    const chances = () => { const o = odds(trio(team, keys())); return o.list.map(x => ({ovr: x.ovr, up: x.ovr - o.base, text: pct(x.p, o.list.length > 1)})); };
    const oddsLine = () => "合成後の OVR　" + chances().map(x => x.ovr + "（" + x.text + "）").join("　");
    const oddsBox = () => `<div class="fuOdds">${chances().map(x => `<span><b>OVR ${x.ovr}</b><small>${x.up > 0 ? "+" + x.up : "変わらず"}</small><em>${x.text}</em></span>`).join("")}</div>`;
    // The engine orders the parents by strength; keep the colors in tap order, even for namesakes.
    const donors = p => keys().map(key => p.fusion.parents.find(x => x.key === key.slice(0, 80)));
    const screen = (type, content) => show('<div class="pg fus ' + type + '">' + content + '</div>');
    const header = (title, root) => `<div class="fuHeader${root ? " root" : ""}">${root ? "" : `<button type="button" id="fusionBack" aria-label="${tabbed ? "合成の選択へ戻る" : "カード一覧へ戻る"}">${arrow}</button>`}<div><small>PLAYER FUSION</small><h2>${title}</h2></div><span aria-hidden="true">3 → 1</span></div>`;
    const button = (key, caption, style = "") => `<button type="button" class="fuAction ${style}" id="${key}">${caption}</button>`;
    const row = c => {
      const k = strongest(c);
      return `<button type="button" class="fusionPick" data-id="${esc(id(c))}" aria-pressed="false">
       <img class="fuFace" loading="lazy" alt="" src="${face(c)}">
       <span class="fuOvr"><small>OVR</small>${c.ovr}</span>
       <span class="fuTitle"><strong>${name(c)}</strong><span><b>${esc(c.pos)}</b> ${label[k]} ${+c.st[k]}${c.fusion?' <i>合成</i>':""} ${fitTag(c.pos, c.st, "適性", c.h)}</span><span class="fuFcs">${chips(c)}</span></span>
       <span class="fuCheck" aria-hidden="true">＋</span></button>`;
    };
    function slot(index, card, locked) {
      const color = COLORS[index];
      if (!card) return `<div class="fuSlot ${color} empty"><strong>＋</strong>${index + 1}人目</div>`;
      const donor = preview ? donors(preview)[index] : null;
      const k = donor?.skill || strongest(card);
      const content = `<img src="${face(card)}" alt=""><span class="fuPosition">${esc(card.pos)}</span>
       <span class="fuRating">${card.ovr}</span><strong>${ctx.nmS ? esc(ctx.nmS(card.name)) : name(card)}</strong>
       <small>${skillIcon}${label[k]} ${+card.st[k]}</small>`;
      if (locked) return `<div class="fuSlot ${color}">${content}</div>`;
      return `<button type="button" class="fuSlot ${color}" data-remove="${index}" aria-label="${name(card)}を選択から外す">${content}</button>`;
    }
    const slots = locked => [0, 1, 2].map(i => slot(i, selected[i], locked)).join('<span class="fuCross">' + cross + '</span>');
    // v1.6.41: a donor that covers a weak skill of the base is marked with how much it adds there
    const inherit = p => { const cv = reach(trio(team, keys())).covers; return donors(p).map((d, i) => { const c = cv.find(x => x.key === d.key && x.skill === d.skill);
      return `<div class="fuTrait ${COLORS[i]}"><span>${esc(d.name)}</span><b>${skillIcon}${label[d.skill]} <strong>${d.value}</strong>${c && c.gap > 0 ? `<i class="fuCover">補う +${c.gap}</i>` : ""}</b></div>`; }).join(""); };
    // v4.3.0: the factors that stay after this fusion, and what each one does to the new player
    const facRow = (f, born) => { const b = bodyOf(f.k); return `<div class="fuFac"><span>${b ? window.HoopBodyIcon(b.id) : skillIcon}</span><p><b>${facName(f.k)}${stars(f.s, f.up)}</b><small>${b ? (born ? (born.includes(b.id) ? "体に出た" : "今回は体に出なかった。因子は残る") : bodyPct(f.s) + " の確率で体に出る（1v1で効く）") : "OVR の" + Math.round(STAR_UP * f.s * 100) + "%ぶん高くなる"}</small></p></div>`; };
    const facBox = () => { const L = blend(reach(trio(team, keys())).order, T).filter(f => facName(f.k)); return L.length ? `<h3>新選手に残る因子</h3><div class="fuFacs">${L.map(f => facRow(f)).join("")}</div><p>星の多い順に、能力の因子が2つ、体の因子が1つまで残る。同じ因子を2人以上が持つと星が1つ増える（最大3つ）。能力の因子が伸ばした分だけほかの能力が下がり、OVR は変わらない。</p>` : ""; };
    const backToCollection = () => { SFX.tick(); back(); };
    function selectScreen() {
      const missing = pool.length < NEED;
      screen("fuSelect" + (tabbed ? " tabbed" : ""), `${header("選手合成", tabbed)}
       <div id="fusionPair" class="fuPair"></div>
       <div class="fuTip" id="fusionTip" role="status"></div>
       ${missing ? `<div class="fuEmpty"><strong>${pool.length ? "あと" + (NEED - pool.length) + "人で合成できる" : "控え選手が3人必要"}</strong>
         <p>育成で選手を増やすか、チームでスタメンから外そう。合成に使った3人は元に戻せない。</p></div>` :
        `<div class="fuFilters" role="group" aria-label="ポジションで絞り込む">${["","PG","SG","SF","PF","C"].map(v =>
          `<button type="button" data-position="${v}" aria-pressed="${filter===v}">${v||"全員"}</button>`).join("")}</div>
        <div class="fuList" id="fusionList" aria-label="控え選手一覧"></div>`}
       ${missing && tabbed ? "" : `<div class="fuActions">${missing ? button("fusionClose","カード一覧に戻る") : button("fusionReview","合成を確認","primary")}</div>`}${tabbed ? ctx.tabs() : ""}`);
      if (tabbed) ctx.wire(); else get("#fusionBack").onclick = backToCollection;
      if (missing && !tabbed) get("#fusionClose").onclick = backToCollection;
      const list = get("#fusionList");
      function renderList() {
        const rows = pool.filter(c => !filter || c.pos === filter);
        list.innerHTML = rows.length ? rows.map(row).join("") : '<p class="fuNo">このポジションに控え選手はいません</p>';
        list.scrollTop = offset;
      }
      function update() {
        preview = null;
        let invalid = false;
        if (selected.length === NEED) {
          try { preview = plan(team, keys(), options); } catch { invalid = true; }
        }
        get("#fusionPair").innerHTML = slots(false);
        get("#fusionTip").textContent = invalid ? "この組み合わせでは合成できません" :
          preview ? oddsLine() :
          selected.length ? "あと" + (NEED - selected.length) + "人選ぼう。選んだカードをタップで解除" : "控え選手から3人を選ぼう。スタメンは対象外";
        if (!list) return;
        const review = get("#fusionReview");
        review.disabled = !preview;
        review.textContent = preview ? "合成内容を確認" : "選手を選択　" + selected.length + " / " + NEED;
        for (const el of list.querySelectorAll(".fusionPick")) {
          const n = keys().indexOf(el.dataset.id);
          el.setAttribute("aria-pressed", String(n !== -1));
          el.setAttribute("data-choice", String(n));
          el.querySelector(".fuCheck").textContent = n === -1 ? "＋" : "✓";
          el.disabled = selected.length === NEED && n === -1;
        }
      }
      get("#fusionPair").onclick = e => {
        const b = e.target.closest("[data-remove]");
        if (!b) return;
        selected.splice(+b.dataset.remove, 1); SFX.tick(); update();
      };
      if (list) {
        renderList();
        list.onclick = e => {
          const item = e.target.closest(".fusionPick");
          if (!item || item.disabled) return;
          const i = keys().indexOf(item.dataset.id);
          if (i !== -1) selected.splice(i, 1);
          else if (selected.length < NEED) selected.push(pool.find(c => id(c) === item.dataset.id));
          SFX.tick(); update();
        };
        get(".fuFilters").onclick = e => {
          const tab = e.target.closest("[data-position]");
          if (!tab) return;
          filter = tab.dataset.position;
          for (const el of get(".fuFilters").children) el.setAttribute("aria-pressed", String(el === tab));
          offset = 0; SFX.tick(); renderList(); update();
        };
        get("#fusionReview").onclick = () => {
          if (!preview) return;
          offset = list.scrollTop; SFX.hint(); reviewScreen();
        };
      }
      update();
    }
    // v1.6.36: the base, how the other two count, and the cap (no UBA player 70, one UBA player 80)
    function grow() {
      const r = reach(trio(team, keys()));
      const cap = r.cap >= 99 ? "UBA の選手が2人以上で、上限なし。" :
        r.pros ? "UBA の選手が1人なので OVR は" + CAP_ONE + "まで（超えるには2人要る）。" :
        r.base >= CAP_NONE ? "UBA の選手がいないので、これ以上は上がらない。" : "UBA の選手がいないので OVR は" + CAP_NONE + "まで。";
      const g = Math.min(r.raw, r.cap) - r.base;
      const weak = r.base >= r.cap ? "" : g <= 0 ? "ほかの2人が弱すぎて OVR は上がらない。" : g < .5 ? "ほかの2人が弱く、OVR はほとんど上がらない。" : r.ceil < r.cap ? "ほかの2人の強さで、伸びは OVR " + r.ceil + " まで。" : "";
      const cover = r.base >= r.cap || g <= 0 ? "" : r.cover >= .5 ? "ほかの2人が弱い能力をよく補っているので、伸びが大きくなる。" : r.cover > 0 ? "ほかの2人が弱い能力を少し補っているので、少し伸びやすい。" : "";
      return "もとは OVR がいちばん高い " + esc(r.order[0].name) + "（" + r.base + "）。" + (weak || "ほかの2人が近い OVR ほど大きく伸びる。") + (cover || (r.base < r.cap && g > 0 ? "弱い能力を補い合う組ほど上がりやすい。" : "")) + cap + "ポジションはランダム。";
    }
    function reviewScreen() {
      let pending = false;
      const input = keys();
      screen("fuReview", `${header("合成の確認")}
       <div class="fuPair">${slots(true)}</div>
       <section class="fuNotes"><h3>合成後の OVR と確率</h3>${oddsBox()}${facBox()}<h3>新選手が引き継ぐ能力</h3>${inherit(preview)}${fitBox(preview)}
        <p>${grow()}肩書きと受賞歴は引き継がない。</p></section>
       <div class="fuWarning"><strong>選んだ3人は消えます</strong><span>新しい選手1人が控えに加わります。合成後は元に戻せません。</span></div>
       <p role="alert" id="fusionError" hidden></p>
       <div class="fuActions pair">${button("fusionCancel","選び直す")}${button("fusionCommit","3人を合成する","primary")}</div>`);
      const cancel = get("#fusionCancel"), submit = get("#fusionCommit"), backButton = get("#fusionBack");
      cancel.onclick = () => { if (!pending) { SFX.tick(); selectScreen(); } };
      backButton.onclick = tabbed ? cancel.onclick : backToCollection;
      const lock = value => { pending = value; submit.disabled = cancel.disabled = backButton.disabled = value; };
      submit.onclick = async () => {
        if (pending || !submit.isConnected) return;
        lock(true);
        get("#fusionError").hidden = true;
        // v3.3.5: what the three were before they are gone, so the result can tell how far the new player rose
        const three = trio(team, input), list = odds(three).list, top = list.reduce((a, b) => b.ovr > a.ovr ? b : a);
        const was = {ovr: reach(three).base, st: reach(three).order[0].st, top: list.length > 1 && top.p < .5 ? top : null};
        let out;
        try {
          const save = () => {
            if (!submit.isConnected) throw Error("aborted");
            return commit(localStorage, key, expected, team, input, options, normalize);
          };
          out = navigator.locks?.request ? await navigator.locks.request(key + ":fusion", save) : save();
        } catch (err) {
          if (!submit.isConnected) return;
          if (err.code === "stale") { stale(); return; }
          const error = get("#fusionError");
          error.textContent = ["pair", "invalid"].includes(err.code) ?
            "選手データを確認できません。合成は行われませんでした。" : "保存できませんでした。選手は消費されていません。";
          error.hidden = false; lock(false); error.scrollIntoView({block:"nearest"}); return;
        }
        accept(out);
        birth(out.card, was);
      };
    }
    function birth(card, was) {
      if (short || reduced) { result(card, was); return; }
      screen("fuBirth", `<div class="fuCombine">
        <div class="fuField" aria-hidden="true"></div>
        <div class="fuPair">${slots(true)}</div>
        <h2>FUSION</h2>
       </div>${button("fusionSkip","演出をスキップ")}`);
      const skip = get("#fusionSkip");
      const finish = () => { if (!skip.isConnected) return; clearTimeout(timer); result(card, was); };
      const timer = setTimeout(finish, 1450);
      skip.onclick = finish;
      SFX.riser(.86);
    }
    function result(card, was) {
      const {tc,frame,title} = ctx.cardLook(card);
      const priority = new Set(card.fusion.parents.map(x => x.skill));
      const up = card.ovr - was.ovr, lucky = was.top && card.ovr === was.top.ovr ? pct(was.top.p, true) : "";
      const gain = k => { const n = card.st[k] - Math.round(+was.st[k] || 0); return n ? `<i data-g="${Math.sign(n)}">${n > 0 ? "+" + n : "−" + -n}</i>` : ""; };
      const stats = AB.map(([k, n]) => `<div${priority.has(k) ? ' class="focus"' : ""}><span>${n}</span><b>${card.st[k]}${gain(k)}</b></div>`).join("");
      const rise = `<div class="fuRise${lucky ? " lucky" : ""}${up > 0 ? "" : " flat"}"><span class="fuSr">${up > 0 ? "OVR " + was.ovr + " から " + card.ovr : "OVR " + card.ovr + " のまま"}${lucky ? "、" + lucky + " の大成功" : ""}</span>
        <p aria-hidden="true"><small>OVR</small>${up > 0 ? `<b>${was.ovr}</b><i></i><b class="to">${card.ovr}</b><em>+${up}</em>` : `<b class="to">${card.ovr}</b><em>そのまま</em>`}</p>${lucky ? `<strong aria-hidden="true">${lucky} の大成功</strong>` : ""}</div>`;
      screen("fuResult", `<div id="fusionResult" aria-live="polite">
        <div class="fuLead"><small>${esc(title)}　／　${card.pos}　·　${card.h} cm　${fitTag(card.pos, card.st, "適性 ", card.h)}</small><h2>新選手誕生</h2></div>
        <button type="button" class="fuWinner cw ${tc}"${frame} id="fusionCard" aria-label="${name(card)}のカードを見る">
          <span class="face front"><span class="pic" style="--f:url(${document.baseURI.replace(/[^/]*$/, '')}img/cut/${faceNo(card)}.webp)"></span><span class="fr"></span>
            <span class="ovr"><small>OVR</small>${card.ovr}</span>${ctx.nickTag ? ctx.nickTag(card) : ""}
            <span class="nmc"><span class="nmt">${name(card)}</span></span></span></button>
        ${rise}<div class="fuStats">${stats}</div>${card.fusion.fac && card.fusion.fac.length ? `<div class="fuFacs">${card.fusion.fac.filter(f => facName(f.k)).map(f => facRow(f, T(card.face))).join("")}</div>` : ""}${ctx.nickList ? ctx.nickList(card) : ""}
        <p class="fuThanks">控えに入った。カードをタップすると合成元を見られる</p>
       </div><div class="fuActions">${button("fusionDone","カード一覧で見る","primary")}</div>`);
      const cardEl = get("#fusionCard");
      ctx.fitSoon(cardEl);
      get("#fusionDone").onclick = () => { SFX.tick(); done(card.id); };
      cardEl.onclick = () => view(card);
      if (reduced || short) {get("#fusionResult").classList.add("still"); SFX.swish(); return;}
      // the card flies in, the OVR climbs one point at a time (with the number on the card), then the cheer
      const box = get(".fuRise"), to = box.querySelector(".to"), face2 = cardEl.querySelector(".ovr").lastChild, n = Math.max(0, up), step = Math.min(150, 700 / Math.max(1, n));
      const at = (ms, f) => setTimeout(() => { if (cardEl.isConnected) f(); }, ms);
      const put = v => { to.textContent = v; face2.data = v; };
      box.classList.add("wait"); if (n) put(was.ovr);
      SFX.hit(); ctx.light(lucky ? "gold" : "white");
      for (let i = 1; i <= n; i++) at(430 + i * step, () => { put(was.ovr + i); to.classList.remove("bump"); void to.offsetWidth; to.classList.add("bump"); SFX.star(Math.min(5, i - 1)); });
      at(n ? 430 + n * step + 130 : 380, () => {
        box.classList.remove("wait"); box.classList.add("on");
        if (lucky) { SFX.rainbow(); ctx.light("rain"); ctx.jolt(); burst(cardEl, 1); } else { SFX.gold(); burst(cardEl); }
      });
    }
    selectScreen();
  }
  window.HoopFusionUI = Object.freeze({open});
})();
