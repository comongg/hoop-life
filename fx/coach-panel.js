/* The coach tell with the arena pictures of img/coach/ (all 75 staff of STAFF). The coach stands in the left half of a 3:2 picture
   and the line is set in the right half as text, in the colour of the tell's level. S.coach calls show() in place of its
   portrait band for levels 1 to 4, and legend() for level 5, when the picture of that coach is decoded; otherwise the band
   is used as before.
   Register after scenes2.js. */
(() => {
  const S = FX.scenes;
  const IDS = ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8', 'c9', 'c10', 'c11', 'c12', 'c13', 'c14', 'c15', 'c16', 'c17', 'c18', 'c19', 'c20', 'c21', 'c22', 'c23', 'c24', 'c25', 'c26', 'c27', 'c28', 'c29', 'c30', 'c31', 'c32', 'c33', 'c34', 'c35', 'c36', 'c37', 'c38', 'c39', 'c40', 'c41', 'c42', 'c43', 'c44', 'c45', 'c46', 'c47', 'c48', 'c49', 'c50', 'c51', 'c52', 'c53', 'c54', 'c55', 'c56', 'c57', 'c58', 'c59', 'c60', 'k1', 'k2', 'k3', 'k4', 'k5', 'k6', 'sa2', 'sa3', 'sa4', 'sa5', 'sa6', 'sa7', 'sa8', 'sa9', 'sa10'];
  /* the same words as the line pictures of img/logo/ that the band used: a short lead and the main words */
  const LINES = { s_contact:['すぐに','連絡を取れ！'],s_scholar:['奨学金を','用意しろ'],s_rival:['他の大学に','取られるな'],s_real:['この才能は','本物だ'],s_interest:['興味深い','選手だ'],s_raise:['評価を','引き上げろ'],s_watch:['もう少し','見てみよう'],s_list:['リストに','加えておけ'],c_notbad: ['悪く', 'ないな'], c_keep: ['その', '調子だ'], c_good: ['いい', '動きだ'], c_changed: ['少し', '変わったな'],
    c_grab: ['何か', '掴んだか？'], c_more: ['もっと', 'いけるぞ'], c_now: ['ここからが', '勝負だ'], c_believe: ['自分を', '信じろ'],
    legend_begin: ['伝説の', '始まり'],
    /* v1.6.22: the owner's other line pictures */
    c_basics: ['基礎を', '忘れるな'], c_focus: ['集中', 'しろ！'], c_notyet: ['まだ', 'まだだ'], c_endured: ['よく', '耐えたな'],
    s_who: ['あの選手は', '誰だ？'], s_name: ['名前を', '調べてくれ'], s_data: ['データを', '見せてくれ'], s_rank: ['全米ランキングを', '更新しろ'] };
  const INK = ['', '#55afff', '#46e59b', '#ff5945', '#ffd271', '#ffffff'];
  /* where the text starts, for a picture whose coach reaches further right */
  const LEFT = { c28: 58 };
  const style = document.createElement('style');
  style.textContent = `
.cpn{position:absolute;top:46%;left:50%;width:min(100vw,68vh,560px);aspect-ratio:1.5;transform:translate(-50%,-50%);container-type:inline-size;overflow:hidden;isolation:isolate;pointer-events:none}
.cpn img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.cpn .cpn-edge{position:absolute;inset:0;background:linear-gradient(106deg,transparent 48%,var(--ink) 48%,var(--ink) 56%,transparent 56%);opacity:.9}
.cpn .cpn-line{position:absolute;top:29%;right:2%;transform:skewX(-8deg) rotate(-4deg);color:#fff;font-weight:900;line-height:1.14;letter-spacing:-.04em;text-shadow:0 2px 8px #01050f,0 0 2px #01050f;white-space:nowrap;font-family:"Noto Sans JP","Yu Gothic",sans-serif}
.cpn .cpn-line b,.cpn .cpn-line strong{display:block;font-weight:900}
.cpn .cpn-line b{font-size:.74em;letter-spacing:.01em}
.cpn .cpn-line i{display:block;width:36cqw;height:.85cqw;margin-top:2cqw;background:var(--ink);transform-origin:left}
/* levels 1-4 (Codex's sample coach-48/blend.html, 2026-12-12): the picture fades out at the top and bottom and to the right, in two
   fixed wrappers outside the zooming img, so the scene's own effect shows around the coach and behind the words. A dark ellipse,
   outside the panel's clip, sits behind the words; the words themselves are not masked */
.cpn .cpn-v,.cpn .cpn-h{position:absolute;inset:0}
.cpn .cpn-v{-webkit-mask-image:linear-gradient(180deg,transparent 0%,#000 12%,#000 70%,transparent 100%);mask-image:linear-gradient(180deg,transparent 0%,#000 12%,#000 70%,transparent 100%)}
.cpn .cpn-h{-webkit-mask-image:linear-gradient(96deg,transparent 0%,#000 4%,#000 37%,#000e 44%,transparent 72%);mask-image:linear-gradient(96deg,transparent 0%,#000 4%,#000 37%,#000e 44%,transparent 72%)}
.cpn .cpn-glow{position:absolute;inset:0;background:radial-gradient(ellipse 63% 65% at 20% 39%,transparent 43%,color-mix(in srgb,var(--ink) 14%,transparent) 80%,transparent 100%);mix-blend-mode:screen}
.cpn .cpn-ray{position:absolute;inset:0;background:linear-gradient(166deg,transparent 69%,color-mix(in srgb,var(--ink) 12%,transparent) 72%,transparent 73%)}
.cpn.cpn-s{overflow:visible}
.cpn.cpn-s i{position:absolute;inset:-16% -14%;background:radial-gradient(ellipse 52% 43% at 61% 49%,#06070cf7 10%,#070913d4 42%,transparent 90%)}
.cpn.cpn-r{overflow:visible}
.cpn .cpn-rim{position:absolute;inset:0;box-sizing:border-box;border:1.2cqw solid #fff;border-image:linear-gradient(135deg,#ff3b5c,#ffb13b,#fff03b,#3bff8a,#3bc2ff,#8a5bff,#ff4dd2) 1}
`;
  document.head.append(style);
  const url = id => (FX.opts.base || '') + 'img/coach/' + id + '.webp';
  /* a decoded picture takes about 3.6 MB (1170x780), so only the last KEEP pictures stay decoded (75 would be about 261 MiB) */
  const pics = new Map(), KEEP = 10;
  function load(id) {
    if (!IDS.includes(id)) return Promise.resolve(false);
    let e = pics.get(id);
    if (e) { pics.delete(id); pics.set(id, e); return e.p; }
    const im = new Image(); im.decoding = 'async'; im.src = url(id);
    e = { im, ok: false }; e.p = im.decode().then(() => (e.ok = true), () => false); pics.set(id, e);
    while (pics.size > KEEP) { const [k, o] = pics.entries().next().value; pics.delete(k); o.im.src = ''; }
    return e.p;
  }
  const ok = id => !!pics.get(id)?.ok;
  const cq = typeof CSS !== 'undefined' && CSS.supports('width', '1cqw');
  S.coachPanel = {
    ids: IDS,
    load,
    kept: () => pics.size,
    /* the decoded picture of id, or null (fx/coach-chain.js draws it on its canvas) */
    pic: id => { const e = pics.get(id); return e && e.ok ? e.im : null; },
    /* the game calls this when it has picked the coach of a tell: the picture is decoded then, for at most ms */
    ready(id, ms, line) { if (!cq || !LINES[line] || !IDS.includes(id)) return Promise.resolve(false); return Promise.race([load(id), new Promise(r => setTimeout(() => r(false), ms))]); },
    /* the panel is used when the level is 1..5, the coach has a picture that is already decoded and the line is one of the 9 */
    accepts(p) { const lv = p.lv || 1; if (!cq || lv < 1 || lv > 5 || !LINES[p.line]) return false; if (!ok(p.img)) { load(p.img); return false; } return true; },
    /* the panel opens at t and closes after hold seconds, as the band did */
    show(sc, t, hold, p) {
      const lv = p.lv || 1, calm = FX.opts.reduce, tl = sc.tl, { d, im, a, b, accent, edge } = make(sc, p, INK[lv], true);
      const sh = document.createElement('div'); sh.className = 'cpn cpn-s'; sh.innerHTML = '<i></i>'; sc.dom.insertBefore(sh, d);
      tl.set(d, { opacity: 0 }, 0).set(d, { opacity: 1 }, t);
      tl.set(sh, { opacity: 0 }, 0).to(sh, { opacity: 1, duration: calm ? .01 : .16 }, t).to(sh, { opacity: 0, duration: .18 }, t + hold);
      const end = t + hold;
      if (!calm) {
        tl.fromTo(d, { clipPath: 'polygon(0 51%,100% 43%,100% 43%,0 51%)' }, { clipPath: 'polygon(0 0%,100% 0%,100% 100%,0 100%)', duration: .22, ease: 'power3.out' }, t)
          .to(d, { clipPath: 'polygon(0 51%,100% 43%,100% 43%,0 51%)', duration: .17, ease: 'power2.in' }, end);
        tl.fromTo(im, { scale: 1.1 }, { scale: 1, transformOrigin: '32% 28%', duration: hold + .2, ease: 'power2.out' }, t);
      }
      if (calm || FX.opts.flashSafe) edge.hidden = true;
      else tl.fromTo(edge, { xPercent: -65 }, { xPercent: 65, duration: .21, ease: 'power2.inOut' }, t);
      tl.fromTo(a, { opacity: 0, xPercent: calm ? 0 : 12 }, { opacity: 1, xPercent: 0, duration: .13 }, t + .14)
        .fromTo(b, { opacity: 0, xPercent: calm ? 0 : 22 }, { opacity: 1, xPercent: 0, duration: .14, ease: 'power3.out' }, t + .24)
        .fromTo(accent, { opacity: 0, scaleX: calm ? 1 : 0 }, { opacity: 1, scaleX: 1, duration: .16 }, t + .27)
        .to(d, { opacity: 0, duration: .12 }, end + .08);
      sc.sfx(t + .26, 'impact', { v: .3 + lv * .08 });
      return d;
    },
    /* level 5 (Codex's plan, 2026-12-12): the picture opens as a tall slit over the coach, then widens to show the line on the
       right; the rainbow stays on the rim, so the awakening that follows keeps its own rainbow */
    legend(sc, t, hold, p) {
      const calm = FX.opts.reduce, tl = sc.tl, { d, im, a, b, accent, edge } = make(sc, p, INK[5]), end = t + hold;
      const r = document.createElement('div'); r.className = 'cpn cpn-r'; r.innerHTML = '<i class="cpn-rim"></i>'; sc.dom.append(r);
      const rim = r.firstChild; edge.hidden = true;
      tl.set([d, r], { opacity: 0 }, 0).set([d, r], { opacity: 1 }, t);
      if (!calm) {
        /* the slit covers the coach (left 9% to 44% of the picture), opens top and bottom, then widens to the whole picture */
        tl.fromTo(d, { clipPath: 'inset(50% 56% 50% 9%)' }, { clipPath: 'inset(0% 56% 0% 9%)', duration: .32, ease: 'expo.out' }, t)
          .to(d, { clipPath: 'inset(0% 0% 0% 0%)', duration: .34, ease: 'power3.inOut' }, t + .5)
          .to(d, { clipPath: 'inset(50% 0% 50% 0%)', duration: .18, ease: 'power2.in' }, end);
        tl.fromTo(rim, { top: '50%', bottom: '50%', left: '9%', right: '56%' }, { top: '0%', bottom: '0%', duration: .32, ease: 'expo.out' }, t)
          .to(rim, { left: '0%', right: '0%', duration: .34, ease: 'power3.inOut' }, t + .5)
          .to(rim, { top: '50%', bottom: '50%', duration: .18, ease: 'power2.in' }, end);
        tl.fromTo(im, { scale: 1.25 }, { scale: 1, transformOrigin: '30% 30%', duration: hold + .2, ease: 'power2.out' }, t);
        tl.fromTo(rim, { filter: 'hue-rotate(0deg)' }, { filter: 'hue-rotate(360deg)', duration: .8, repeat: 1, ease: 'none' }, t);
      }
      tl.fromTo(a, { opacity: 0, xPercent: calm ? 0 : 12 }, { opacity: 1, xPercent: 0, duration: .14 }, t + .7)
        .fromTo(b, { opacity: 0, xPercent: calm ? 0 : 22 }, { opacity: 1, xPercent: 0, duration: .16, ease: 'power3.out' }, t + .8)
        .fromTo(accent, { opacity: 0, scaleX: calm ? 1 : 0 }, { opacity: 1, scaleX: 1, duration: .18 }, t + .84)
        .to([d, r], { opacity: 0, duration: .12 }, end + .08);
      sc.sfx(t + .82, 'impact', { v: .7 });
      return d;
    }
  };
  /* the picture with the line in the right half, added to the scene's DOM layer */
  function make(sc, p, ink, soft) {
    const [lead, main] = LINES[p.line];
    const d = document.createElement('div'); d.className = 'cpn'; d.style.setProperty('--ink', ink);
    const n = Math.max([...lead].length * .74, [...main].length), left = LEFT[p.img] || 51;
    /* the main words fit between the text start and the right edge (about 46% of the width) */
    const fs = Math.min(9.6, (96 - left) / n / .97);
    d.innerHTML = (soft ? `<div class="cpn-v"><div class="cpn-h"></div><div class="cpn-glow"></div></div><div class="cpn-ray"></div>` : '') +
      `<div class="cpn-line" style="left:${left}%;right:auto;font-size:${fs.toFixed(2)}cqw"><b></b><strong></strong><i></i></div><div class="cpn-edge"></div>`;
    const im = pics.get(p.img).im.cloneNode(); im.alt = '';
    if (soft) d.querySelector('.cpn-h').prepend(im); else d.prepend(im);
    const line = d.querySelector('.cpn-line'), [a, b, accent] = line.children, edge = d.querySelector('.cpn-edge');
    a.textContent = lead; b.textContent = main;
    sc.dom.append(d);
    return { d, im, a, b, accent, edge };
  }
  /* cache(): the files are fetched one after another into the browser's cache when the page asks (not decoded, so they take no image
     memory); a tell then decodes only its own coach */
  let i = 0, asked = false;
  const next = () => { if (i < IDS.length) fetch(url(IDS[i++]), { cache: 'force-cache' }).catch(() => { }).finally(() => setTimeout(next, 150)); };
  S.coachPanel.cache = () => { if (!asked) { asked = true; next(); } };
})();
