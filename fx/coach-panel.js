/* The coach tell with the arena pictures of img/coach/ (26 coaches). The coach stands in the left half of a 3:2 picture
   and the line is set in the right half as text, in the colour of the tell's level. S.coach calls show() in place of its
   portrait band for levels 1 to 4 when the picture of that coach is decoded; otherwise the band is used as before.
   Register after scenes2.js. */
(() => {
  const S = FX.scenes;
  const IDS = ['c1', 'c2', 'c3', 'c6', 'c13', 'c14', 'c15', 'c18', 'c20', 'c25', 'c26', 'c28', 'c30', 'c38', 'c39', 'c49', 'c50', 'c53', 'c54', 'c55', 'c57', 'c60', 'k2', 'k3', 'k4', 'k5', 'k6'];
  /* the same words as the line pictures of img/logo/ that the band used: a short lead and the main words */
  const LINES = { c_notbad: ['悪く', 'ないな'], c_keep: ['その', '調子だ'], c_good: ['いい', '動きだ'], c_changed: ['少し', '変わったな'],
    c_grab: ['何か', '掴んだか？'], c_more: ['もっと', 'いけるぞ'], c_now: ['ここからが', '勝負だ'], c_believe: ['自分を', '信じろ'] };
  const INK = ['', '#55afff', '#46e59b', '#ff5945', '#ffd271'];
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
`;
  document.head.append(style);
  const url = id => (FX.opts.base || '') + 'img/coach/' + id + '.webp';
  const pics = new Map();
  function load(id) {
    if (!IDS.includes(id)) return Promise.resolve(false);
    let e = pics.get(id);
    if (!e) { const im = new Image(); im.decoding = 'async'; im.src = url(id); e = { im, ok: false, p: im.decode().then(() => (e.ok = true), () => false) }; pics.set(id, e); }
    return e.p;
  }
  const ok = id => !!pics.get(id)?.ok;
  const cq = typeof CSS !== 'undefined' && CSS.supports('width', '1cqw');
  S.coachPanel = {
    ids: IDS,
    load,
    /* the panel is used when the level is 1..4, the coach has a picture that is already decoded and the line is one of the 8 */
    accepts(p) { const lv = p.lv || 1; if (!cq || lv < 1 || lv > 4 || !LINES[p.line]) return false; if (!ok(p.img)) { load(p.img); return false; } return true; },
    /* the panel opens at t and closes after hold seconds, as the band did */
    show(sc, t, hold, p) {
      const lv = p.lv || 1, [lead, main] = LINES[p.line], calm = FX.opts.reduce, tl = sc.tl;
      const d = document.createElement('div'); d.className = 'cpn'; d.style.setProperty('--ink', INK[lv]);
      const n = Math.max([...lead].length * .74, [...main].length), left = LEFT[p.img] || 51;
      /* the main words fit between the text start and the right edge (about 46% of the width) */
      const fs = Math.min(9.6, (96 - left) / n / .97);
      d.innerHTML = `<div class="cpn-line" style="left:${left}%;right:auto;font-size:${fs.toFixed(2)}cqw"><b></b><strong></strong><i></i></div><div class="cpn-edge"></div>`;
      const im = pics.get(p.img).im.cloneNode(); im.alt = ''; d.prepend(im);
      const line = d.querySelector('.cpn-line'), [a, b, accent] = line.children, edge = d.querySelector('.cpn-edge');
      a.textContent = lead; b.textContent = main;
      sc.dom.append(d);
      tl.set(d, { opacity: 0 }, 0).set(d, { opacity: 1 }, t);
      const end = t + hold;
      if (!calm) {
        tl.fromTo(d, { clipPath: 'polygon(0 51%,100% 43%,100% 43%,0 51%)' }, { clipPath: 'polygon(0 8%,100% 0%,100% 92%,0 100%)', duration: .22, ease: 'power3.out' }, t)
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
    }
  };
  /* the pictures load one after another once the engine is idle, so a tell usually finds its coach ready */
  let i = 0;
  const next = () => { if (i < IDS.length) load(IDS[i++]).finally(() => setTimeout(next, 120)); };
  setTimeout(next, 2500);
})();
