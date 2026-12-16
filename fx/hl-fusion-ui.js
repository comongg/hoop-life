/* HOOP LIFE ▸ Collection ▸ player fusion. All screens share the existing modal host. */
(function () {
  "use strict";
  const get = s => document.querySelector(s);
  const cross = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M7 7L25 25M25 7 7 25" fill="none" stroke="currentColor" stroke-width="4"/></svg>';
  const arrow = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4l-8 8 8 8" fill="none" stroke="currentColor" stroke-width="2.5"/></svg>';
  const skillIcon = '<svg viewBox="0 0 20 24" aria-hidden="true"><path d="M11 0L0 14h8L5 24l15-15h-9l4-9Z" fill="currentColor"/></svg>';
  function open(ctx) {
    const {team, expected, key, normalize, options, esc, faceUrl, AB, SFX, back, view, show, accept, stale, burst, reduced, short} = ctx;
    const {bench,id,plan,commit} = window.HoopFusion;
    const pool = bench(team).sort((a, b) => b.ovr - a.ovr);
    const label = Object.fromEntries(AB);
    const selected = [];
    let filter = "", offset = 0, preview = null;
    const strongest = c => AB.reduce((a, b) => +c.st[b[0]] > +c.st[a[0]] ? b : a)[0];
    const face = c => faceUrl(Math.max(1, Math.min(options.faces, Math.floor(+c.face || 1))));
    const name = c => esc(c.name);
    const keys = () => selected.map(id);
    // The engine canonicalizes by ID; keep A/B colors in tap order, even for namesakes.
    const donors = p => {
      const sorted = keys().sort();
      return keys().map(key => p.fusion.parents[sorted.indexOf(key)]);
    };
    const screen = (type, content) => show('<div class="pg fus ' + type + '">' + content + '</div>');
    const header = title => `<div class="fuHeader"><button type="button" id="fusionBack" aria-label="コレクションへ戻る">${arrow}</button><div><small>PLAYER FUSION</small><h2>${title}</h2></div><span aria-hidden="true">2 → 1</span></div>`;
    const button = (key, caption, style = "") => `<button type="button" class="fuAction ${style}" id="${key}">${caption}</button>`;
    const row = c => {
      const k = strongest(c);
      return `<button type="button" class="fusionPick" data-id="${esc(id(c))}" aria-pressed="false">
       <img class="fuFace" loading="lazy" alt="" src="${face(c)}">
       <span class="fuOvr"><small>OVR</small>${c.ovr}</span>
       <span class="fuTitle"><strong>${name(c)}</strong><span><b>${esc(c.pos)}</b> ${label[k]} ${+c.st[k]}${c.fusion?' <i>合成</i>':""}</span></span>
       <span class="fuCheck" aria-hidden="true">＋</span></button>`;
    };
    function slot(index, card, locked) {
      const color = index ? "pink" : "ice";
      if (!card) return `<div class="fuSlot ${color} empty"><strong>＋</strong>${index + 1}人目</div>`;
      const donor = preview ? donors(preview)[index] : null;
      const k = donor?.skill || strongest(card);
      const content = `<img src="${face(card)}" alt=""><span class="fuPosition">${esc(card.pos)}</span>
       <span class="fuRating">${card.ovr}</span><strong>${name(card)}</strong>
       <small>${skillIcon}${label[k]} ${+card.st[k]}</small>`;
      if (locked) return `<div class="fuSlot ${color}">${content}</div>`;
      return `<button type="button" class="fuSlot ${color}" data-remove="${index}" aria-label="${name(card)}を選択から外す">${content}</button>`;
    }
    const slots = locked => slot(0, selected[0], locked) + '<span class="fuCross">' + cross + '</span>' + slot(1, selected[1], locked);
    const inherit = p => donors(p).map((d, i) =>
      `<div class="fuTrait ${i ? "pink" : "ice"}"><span>${esc(d.name)}</span><b>${skillIcon}${label[d.skill]} <strong>${d.value}</strong></b></div>`).join("");
    const backToCollection = () => { SFX.tick(); back(); };
    function selectScreen() {
      const missing = pool.length < 2;
      screen("fuSelect", `${header("選手合成")}
       <div id="fusionPair" class="fuPair"></div>
       <div class="fuTip" id="fusionTip" role="status"></div>
       ${missing ? `<div class="fuEmpty"><strong>${pool.length ? "あと1人で合成できる" : "控え選手が2人必要"}</strong>
         <p>育成で選手を増やすか、チームでスタメンから外そう。合成に使った2人は元に戻せない。</p></div>` :
        `<div class="fuFilters" role="group" aria-label="ポジションで絞り込む">${["","PG","SG","SF","PF","C"].map(v =>
          `<button type="button" data-position="${v}" aria-pressed="${filter===v}">${v||"全員"}</button>`).join("")}</div>
        <div class="fuList" id="fusionList" aria-label="控え選手一覧"></div>`}
       <div class="fuActions">${missing ? button("fusionClose","コレクションに戻る") : button("fusionReview","合成を確認","primary")}</div>`);
      get("#fusionBack").onclick = backToCollection;
      if (missing) get("#fusionClose").onclick = backToCollection;
      const list = get("#fusionList");
      function renderList() {
        const rows = pool.filter(c => !filter || c.pos === filter);
        list.innerHTML = rows.length ? rows.map(row).join("") : '<p class="fuNo">このポジションに控え選手はいません</p>';
        list.scrollTop = offset;
      }
      function update() {
        preview = null;
        let invalid = false;
        if (selected.length === 2) {
          try { preview = plan(team, keys(), options); } catch { invalid = true; }
        }
        get("#fusionPair").innerHTML = slots(false);
        get("#fusionTip").textContent = invalid ? "この組み合わせでは合成できません" :
          preview ? "それぞれの得意な能力を1つずつ継承" :
          selected.length ? "もう1人選ぼう。選んだカードをタップで解除" : "控え選手から2人を選ぼう。スタメンは対象外";
        if (!list) return;
        const review = get("#fusionReview");
        review.disabled = !preview;
        review.textContent = preview ? "合成内容を確認" : "選手を選択　" + selected.length + " / 2";
        for (const el of list.querySelectorAll(".fusionPick")) {
          const n = keys().indexOf(el.dataset.id);
          el.setAttribute("aria-pressed", String(n !== -1));
          el.setAttribute("data-choice", String(n));
          el.querySelector(".fuCheck").textContent = n === -1 ? "＋" : "✓";
          el.disabled = selected.length === 2 && n === -1;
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
          else if (selected.length < 2) selected.push(pool.find(c => id(c) === item.dataset.id));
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
    function reviewScreen() {
      let pending = false;
      const input = keys();
      screen("fuReview", `${header("合成の確認")}
       <div class="fuPair">${slots(true)}</div>
       <section class="fuNotes"><h3>新選手が引き継ぐ能力</h3>${inherit(preview)}
        <p>残る6つの能力は2人のバランスで決まる。肩書きや受賞歴は引き継がない。</p></section>
       <div class="fuWarning"><strong>選んだ2人は消えます</strong><span>新しい選手1人が控えに加わります。合成後は元に戻せません。</span></div>
       <p role="alert" id="fusionError" hidden></p>
       <div class="fuActions pair">${button("fusionCancel","選び直す")}${button("fusionCommit","2人を合成する","primary")}</div>`);
      const cancel = get("#fusionCancel"), submit = get("#fusionCommit"), backButton = get("#fusionBack");
      backButton.onclick = backToCollection;
      cancel.onclick = () => { if (!pending) { SFX.tick(); selectScreen(); } };
      const lock = value => { pending = value; submit.disabled = cancel.disabled = backButton.disabled = value; };
      submit.onclick = async () => {
        if (pending || !submit.isConnected) return;
        lock(true);
        get("#fusionError").hidden = true;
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
        birth(out.card);
      };
    }
    function birth(card) {
      if (short || reduced) { result(card); return; }
      screen("fuBirth", `<div class="fuCombine">
        <div class="fuField" aria-hidden="true"></div>
        <div class="fuPair">${slots(true)}</div>
        <h2>FUSION</h2>
       </div>${button("fusionSkip","演出をスキップ")}`);
      const skip = get("#fusionSkip");
      const finish = () => { if (!skip.isConnected) return; clearTimeout(timer); result(card); };
      const timer = setTimeout(finish, 1450);
      skip.onclick = finish;
      SFX.riser(.86);
    }
    function result(card) {
      const {tc,frame,title} = ctx.cardLook(card);
      const priority = new Set(card.fusion.parents.map(x => x.skill));
      const stats = AB.map(([k, n]) => `<div${priority.has(k) ? ' class="focus"' : ""}><span>${n}</span><b>${card.st[k]}</b></div>`).join("");
      screen("fuResult", `<div id="fusionResult" aria-live="polite">
        <div class="fuLead"><small>${esc(title)}　／　${card.pos}　·　${card.h} cm</small><h2>新選手誕生</h2></div>
        <button type="button" class="fuWinner cw ${tc}"${frame} id="fusionCard" aria-label="${name(card)}のカードを見る">
          <span class="face front"><span class="pic" style="background-image:url(${face(card)})"></span><span class="fr"></span>
            <span class="ovr"><small>OVR</small>${card.ovr}</span>
            <span class="nmc"><span class="nmt">${name(card)}</span></span></span></button>
        <div class="fuStats">${stats}</div>
        <p class="fuThanks">控え選手に追加した。カードをタップで合成元を確認</p>
       </div><div class="fuActions">${button("fusionDone","コレクションへ","primary")}</div>`);
      const cardEl = get("#fusionCard");
      ctx.fitSoon(cardEl);
      get("#fusionDone").onclick = () => { SFX.tick(); back(card.id); };
      cardEl.onclick = () => view(card);
      if (reduced || short) {get("#fusionResult").classList.add("still"); SFX.swish();}
      else {SFX.gold();setTimeout(() => {if (cardEl.isConnected) burst(cardEl);},380);}
    }
    selectScreen();
  }
  window.HoopFusionUI = Object.freeze({open});
})();
