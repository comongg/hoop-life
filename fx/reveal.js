/* HOOP LIFE card reveal, part 1 (before PUSH): darkness -> arena entrance -> spotlights -> silhouette -> position -> stats -> rarity hint.
   Part 2 (after PUSH) is the existing card flip plus the tier scenes (allstar / red / legend / goat).
   p: { hint 0..4 (light colour shown: white, blue, red, gold, rainbow; never above the real rarity), pos, posName, posDesc, st:[[label,value]], ovr, name } */
(() => {
  'use strict';
  const FX = window.FX, P = window.PIXI, S = FX.scenes, rnd = FX.rnd;
  const { rays, vig, ember, GOLD, RB } = FX.sh;
  const LADDER = [
    { c: 0xe4ecff, css: '#e4ecff', snd: 0 },
    { c: 0x3d8bff, css: '#5aa2ff', snd: 1 },
    { c: 0xff4a1c, css: '#ff6a3a', snd: 2 },
    { c: 0xffc928, css: '#ffd54a', snd: 3 },
    { c: 0xff4fd8, css: '#ff7ae6', snd: 4 },
  ];
  const SIL = { PG: 'pl_drib', SG: 'pl_shot', SF: 'pl_shot', PF: 'pl_dunk', C: 'pl_dunk' };
  const css = document.createElement('style');
  css.textContent = `
.rvpos{position:absolute;left:5%;top:15%;font:400 min(30vw,150px)/.86 Anton,"Noto Sans JP",sans-serif;letter-spacing:.01em;color:transparent;
 background:linear-gradient(180deg,#fff 0,#dfe6f2 45%,#8c97ab 52%,#eef2f8 100%);-webkit-background-clip:text;background-clip:text;
 -webkit-text-stroke:2px rgba(255,255,255,.35);filter:drop-shadow(0 4px 0 #000) drop-shadow(0 0 18px rgba(0,0,0,.8));transform-origin:0 50%}
.rvpd{position:absolute;left:6%;top:calc(15% + min(28vw,140px));font:900 min(4.4vw,19px)/1.35 "Noto Sans JP",sans-serif;color:#fff;text-shadow:0 2px 0 #000,0 0 10px #000;max-width:42vw}
.rvpd small{display:block;font-weight:700;font-size:.78em;color:#b9c4d8}
.rvst{position:absolute;right:4%;top:15%;width:min(44vw,210px);display:grid;gap:5px;font:800 min(3.6vw,15px)/1 "Noto Sans JP",sans-serif;color:#dfe6f2}
.rvst>div{display:grid;grid-template-columns:1fr auto;gap:3px 8px;align-items:end;padding:5px 8px 6px;background:linear-gradient(90deg,rgba(6,10,20,.66),rgba(6,10,20,.84));border-right:3px solid var(--rc,#e4ecff);clip-path:polygon(8px 0,100% 0,100% 100%,0 100%)}
.rvst b{font:400 min(5.6vw,24px)/1 Anton,sans-serif;color:#fff;font-variant-numeric:tabular-nums;min-width:2ch;text-align:right}
.rvst i{grid-column:1/-1;height:3px;background:rgba(255,255,255,.12);position:relative;overflow:hidden}
.rvst i::after{content:"";position:absolute;inset:0;transform-origin:0 50%;transform:scaleX(var(--v,0));background:linear-gradient(90deg,var(--rc,#e4ecff),#fff)}
.rvovr{position:absolute;left:0;right:0;bottom:7%;display:flex;justify-content:center;align-items:baseline;gap:10px;color:#fff;white-space:nowrap;filter:drop-shadow(0 4px 0 #000) drop-shadow(0 0 20px rgba(0,0,0,.9))}
.rvovr small{font:400 min(7vw,30px)/1 Anton,sans-serif;color:#b9c4d8;letter-spacing:.06em}
.rvovr b{font:400 min(24vw,116px)/.9 Anton,sans-serif;font-variant-numeric:tabular-nums}
.rvlab{position:absolute;left:50%;top:6%;transform:translateX(-50%);font:900 min(3.6vw,15px)/1 "Noto Sans JP",sans-serif;letter-spacing:.4em;color:#b9c4d8;white-space:nowrap}
/* v3.3.4: past 100 a number is gold, past 200 it has all colours */
.rvst .h1 b,.rvovr.h1 b{background:linear-gradient(180deg,#fff6c8,#ffd23a 45%,#e08a00);-webkit-background-clip:text;background-clip:text;color:transparent}.rvst .h2 b,.rvovr.h2 b{background:linear-gradient(100deg,#ff7ae0,#ffb347 28%,#fff35c 46%,#58e3a8 64%,#58b8ff 82%,#b383ff);-webkit-background-clip:text;background-clip:text;color:transparent}
.rvst .h1{--rc:#ffd23a}.rvst .h2{--rc:#ff9be8}
.rvhint{position:absolute;left:0;right:0;bottom:24%;text-align:center;font:900 min(5vw,22px)/1 "Noto Sans JP",sans-serif;letter-spacing:.08em;color:#fff;white-space:nowrap;text-shadow:0 2px 0 #000,0 0 14px var(--rc,#fff)}
body.calm .rvpos,body.calm .rvst>div{filter:none}`;
  document.head.appendChild(css);

  /* counting numbers and filling bars. The values are tweened on plain objects and written to the page every frame by the scene's
     updater: a skip seeks the timeline with callbacks suppressed, and the numbers must still land on their final values. */
  const counter = (sc, pos, el, to, d, bar, on) => {
    const o = { v: 0 }; let shown = -1; sc.tl.to(o, { v: to, duration: d, ease: 'power2.out' }, pos); if (on) sc.tl.to(o, { v: on.to, duration: on.d, ease: 'expo.out' }, on.at);
    sc.kill.push({ u: () => { const r = Math.round(o.v); if (r !== shown) { shown = r; el.textContent = r; if (bar) bar.style.setProperty('--v', Math.min(1, o.v / 100).toFixed(3)); } } });
  };

  S.reveal = {
    build(sc, p) {
      const W = sc.w, H = sc.h, cx = W / 2, hint = Math.max(0, Math.min(4, p.hint | 0)), big = hint > 0, red = FX.opts.reduce;
      const T = big ? 1 : .78; const t = x => +(x * T).toFixed(3);
      const fy = H * .76, px = W < H ? cx - W * .085 : cx; // floor line under the player's feet, and where he stands: beside the list of his skills
      const num = v => Math.max(0, Math.min(999, Math.round(+v || 0))), high = v => v >= 200 ? 'h2' : v >= 100 ? 'h1' : '';

      // ---------- 1) darkness ----------
      const blk = sc.rect(0x000000, 1, sc.top);
      sc.sfx(0, 'rumble', { d: 1.6 * T });
      if (big) { sc.sfx(t(.15), 'heart'); }
      const lab = document.createElement('div'); lab.className = 'rvlab'; lab.textContent = 'NEW PLAYER CARD'; sc.dom.appendChild(lab);
      sc.tl.fromTo(lab, { opacity: 0, letterSpacing: '1.2em' }, { opacity: 1, letterSpacing: '.4em', duration: .6, ease: 'power3.out' }, t(.1)).to(lab, { opacity: 0, duration: .3 }, t(1.3));

      // ---------- 2) arena entrance: the tunnel doors part and the camera walks into the arena ----------
      const bg = sc.sprite('bg_final', { cover: 1.45 }, sc.bg); const k0 = bg.scale.x; bg.alpha = 1;
      // two steel tunnel doors: panel lines, a lit edge along the seam, and light leaking through the gap
      const door = (left) => {
        const g = new P.Graphics(), w = W / 2 + 2, x0 = left ? 0 : 0;
        g.rect(x0, 0, w, H).fill(0x0c111c);
        for (let y = H * .08; y < H; y += H * .16) g.rect(x0, y, w, 2).fill({ color: 0x24304a, alpha: .9 });
        for (let i = 1; i < 3; i++) g.rect(left ? w * i / 3 : w - w * i / 3, 0, 2, H).fill({ color: 0x1b2438, alpha: .9 });
        g.rect(left ? w - 10 : 0, 0, 10, H).fill({ color: 0x3a4a6c, alpha: .9 });
        g.rect(left ? w - 3 : 0, 0, 3, H).fill({ color: 0xbfd2ff, alpha: .55 });
        const hd = new P.Graphics().roundRect(left ? w - 34 : 22, H * .47, 12, H * .1, 6).fill(0x5d6f96); g.addChild(hd);
        return g;
      };
      const doorL = door(true), doorR = door(false); doorR.x = W / 2 - 2;
      sc.mid.addChild(doorL, doorR);
      const gap = sc.sprite('beam', { x: cx, y: -20, blend: 'add', tint: 0xfff2cf }, sc.mid); gap.anchor.set(.5, 0); gap.scale.set(.35, H * 1.2 / 512); gap.alpha = 0;
      const leak = sc.sprite('glow', { x: cx, y: fy, blend: 'add', tint: 0xfff2cf }, sc.mid); leak.scale.set(W / 200, W / 900); leak.alpha = 0;
      sc.tl.to(leak, { alpha: .8, duration: .3 }, t(.35)).to(leak.scale, { x: W / 40, duration: .7, ease: 'power2.in' }, t(.55)).to(leak, { alpha: 0, duration: .35 }, t(1.15));
      const flood = sc.rect(0xfff6e0, 0, sc.top); flood.blendMode = 'add';
      sc.tl.to(flood, { alpha: FX.opts.flashSafe ? .2 : .55, duration: .18, ease: 'power2.in' }, t(.8)).to(flood, { alpha: 0, duration: .5 }, t(.98));
      sc.fade(t(.3), blk, 0, .35);
      sc.tl.to(gap, { alpha: .9, duration: .25 }, t(.35)).to(gap.scale, { x: 1.4, duration: .7, ease: 'power2.in' }, t(.55));
      sc.sfx(t(.5), 'doors');
      sc.sfx(t(.55), 'crowd', { d: 2.2, v: .45 });
      sc.tl.to(doorL, { x: -W / 2 - 10, duration: .75, ease: 'power3.inOut' }, t(.55)).to(doorR, { x: W + 10, duration: .75, ease: 'power3.inOut' }, t(.55)).to(gap, { alpha: 0, duration: .3 }, t(1.05));
      sc.tl.fromTo(bg.scale, { x: k0 * 1.38, y: k0 * 1.38 }, { x: k0 * 1.04, y: k0 * 1.04, duration: 1.5 * T, ease: 'power2.out' }, t(.55));
      sc.tl.fromTo(bg, { y: H * .62 }, { y: H * .5, duration: 1.5 * T, ease: 'power2.out' }, t(.55));
      // dust in the air rushing past the camera
      if (!red) sc.emit(t(.6), .8 * T, 60, () => { const a = rnd(0, Math.PI * 2); sc.burst(cx + Math.cos(a) * 30, H * .45 + Math.sin(a) * 30, { n: 1, colors: [0xfff2cf, 0xffffff], dir: a, spread: .05, speed: rnd(500, 1100), life: .6, size: rnd(.12, .25), drag: 1, blend: 'add' }); });

      // ---------- 3) the house lights go down, three spotlights bang on ----------
      const dk = sc.rect(0x02040a, 0, sc.bg);
      const tLights = t(1.5);
      sc.tl.to(dk, { alpha: .86, duration: .12, ease: 'none' }, tLights);
      sc.sfx(tLights, 'lightsOff');
      const vg = vig(sc, 0); sc.tl.to(vg, { alpha: .9, duration: .2 }, tLights);
      const beams = [[-.05, .14], [1.05, .26], [.5, .38]].map(([bx, dt], i) => {
        const b = sc.sprite('beam', { x: W * bx, y: -30, blend: 'add', tint: LADDER[0].c }, sc.bg); b.anchor.set(.5, 0);
        const dx = px - b.x, dy = fy - b.y; b.rotation = Math.atan2(-dx, dy); b.scale.set(i === 2 ? 3.2 : 2.1, Math.hypot(dx, dy) * 1.06 / 512); b.alpha = 0;
        sc.tl.set(b, { alpha: i === 2 ? .7 : .55 }, tLights + dt); sc.sfx(tLights + dt, 'lights', { p: 1 + i * .12 });
        sc.at(tLights + dt, () => sc.shake(red ? .05 : .16));
        return b;
      });
      const pool = sc.sprite('glow', { x: px, y: fy, blend: 'add', tint: LADDER[0].c }, sc.bg); pool.scale.set(W / 90, W / 420); pool.alpha = 0;
      sc.tl.to(pool, { alpha: .85, duration: .15 }, tLights + .38);
      // haze drifting through the beams
      const haze = new P.Container(); haze.alpha = .16; sc.bg.addChild(haze);
      sc.emit(tLights + .1, 3.2, red ? 6 : 14, () => sc.burst(cx + rnd(-W * .35, W * .35), fy + rnd(-20, 10), { n: 1, tex: 'smoke', colors: [0x9fb2d8], dir: -Math.PI / 2, spread: .4, speed: rnd(20, 60), life: rnd(1.6, 2.6), size: rnd(1.1, 1.8), drag: .99, blend: 'add', layer: haze }));

      // ---------- 4) the silhouette ----------
      const tSil = tLights + .42;
      const silKey = SIL[p.pos] || 'pl_shot', silTex = FX.img[silKey];
      const halo = sc.sprite('glow', { x: px, y: fy - H * .26, blend: 'add', tint: LADDER[0].c }, sc.mid); halo.scale.set(W / 70, H / 120); halo.alpha = 0;
      const sil = sc.sprite(silKey, { x: px, y: fy + 4, h: H * .5 }, sc.mid); sil.anchor.set(.5, 1); sil.tint = 0x000000; sil.alpha = 0;
      if (silTex && silTex.width > silTex.height * .9) sil.scale.set(Math.min(sil.scale.x, W * .78 / silTex.width));
      let rim = null;
      if (FX.filters && FX.filters.OutlineFilter) { rim = new FX.filters.OutlineFilter({ thickness: 2.5, color: LADDER[0].c, alpha: .9, quality: .12 }); sil.filters = [rim]; }
      const s0 = sil.scale.x;
      sc.tl.fromTo(sil, { alpha: 0, y: fy + 40 }, { alpha: 1, y: fy + 4, duration: .55, ease: 'power3.out' }, tSil);
      sc.tl.fromTo(sil.scale, { x: s0 * .94, y: s0 * .94 }, { x: s0, y: s0, duration: 2.6, ease: 'power1.out' }, tSil);
      sc.tl.to(halo, { alpha: .45, duration: .5 }, tSil);
      sc.sfx(tSil, 'whoosh', { d: .5, v: .35 });
      // a lone dribble echoing in the empty arena, fading away
      [[.05, 1], [.4, .72], [.7, .5], [.95, .32]].forEach(([d, v]) => sc.sfx(tSil + d * T, 'bounce', { v }));

      // ---------- 5) position ----------
      const tPos = tSil + .32;
      const pe = document.createElement('div'); pe.className = 'rvpos'; pe.textContent = p.pos || ''; sc.dom.appendChild(pe);
      const pd = document.createElement('div'); pd.className = 'rvpd'; pd.innerHTML = `${p.posName || ''}<small>${p.posDesc || ''}</small>`; sc.dom.appendChild(pd);
      sc.tl.fromTo(pe, { opacity: 0, x: -80, skewX: -18, scale: 1.25 }, { opacity: 1, x: 0, skewX: 0, scale: 1, duration: .32, ease: 'expo.out' }, tPos);
      sc.tl.fromTo(pd, { opacity: 0, x: -30 }, { opacity: 1, x: 0, duration: .3, ease: 'power3.out' }, tPos + .14);
      sc.sfx(tPos, 'stamp');

      // ---------- 6) stats, one bar after another, then the overall ----------
      const tSt = tPos + .3 * T;
      const box = document.createElement('div'); box.className = 'rvst'; sc.dom.appendChild(box);
      (p.st || []).forEach(([label, v], i) => {
        const row = document.createElement('div'); row.innerHTML = `<span>${label}</span><b>0</b><i></i>`; box.appendChild(row);
        const at = tSt + i * .085 * T, n = num(v); if (high(n)) row.className = high(n);
        sc.tl.fromTo(row, { opacity: 0, x: 40 }, { opacity: 1, x: 0, duration: .22, ease: 'power3.out' }, at);
        counter(sc, at + .05, row.querySelector('b'), n, .45, row.querySelector('i'));
        sc.sfx(at + .05, 'statTick', { p: 1 + i * .07 });
      });
      const tOvr = tSt + 8 * .085 * T + .2;
      const ov = document.createElement('div'); ov.className = 'rvovr'; ov.innerHTML = '<small>OVR</small><b>0</b>'; sc.dom.appendChild(ov);
      sc.tl.fromTo(ov, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: .25, ease: 'power3.out' }, tOvr);
      /* past the old ceiling: the number stops at 99, trembles, and breaks through to what it really is */
      const O = num(p.ovr), over = O > 99, tB = tOvr + .92;
      counter(sc, tOvr, ov.querySelector('b'), over ? 99 : O, .6, null, over ? { to: O, at: tB, d: O > 199 ? .75 : .5 } : null);
      if (over) {
        sc.sfx(tOvr + .62, 'heart'); if (!red) sc.tl.fromTo(ov, { x: 0 }, { x: 5, duration: .035, yoyo: true, repeat: 7, ease: 'none' }, tOvr + .62).set(ov, { x: 0 }, tB - .01);
        sc.at(tB, () => { ov.classList.add(high(O)); sc.shake(red ? .12 : .5); }); sc.flash(tB, 0xffe27a, .5, .32); sc.ring(tB, cx, H * .86, { r: 420, d: .6, color: 0xffd23a, distort: true, amp: 26 }); sc.pburst(tB, cx, H * .86, { n: O > 199 ? 80 : 46, colors: O > 199 ? RB : [0xffd23a, 0xffffff, 0xff8a3a], speed: 760, life: 1, size: .3, gravity: 300 });
        sc.sfx(tB, 'boom'); sc.sfx(tB + .05, 'chord', { kind: O > 199 ? 'rainbow' : 'gold', d: 1 }); sc.tl.fromTo(ov, { scale: 1.42 }, { scale: 1, duration: .42, ease: 'back.out(2.2)' }, tB);
      }
      sc.sfx(tOvr, 'reel', { d: .55 }); sc.sfx(tOvr + .6, 'coin');
      if (!over) sc.tl.fromTo(ov, { scale: 1 }, { scale: 1.12, duration: .08, yoyo: true, repeat: 1, ease: 'power2.out' }, tOvr + .6);

      // ---------- 7) rarity hint: the light climbs white -> blue -> red -> gold -> rainbow, up to the hint ----------
      const tKey = over ? tB + .85 : tOvr + .9;
      sc.key(tKey - .25);
      const recolor = (pos, c) => {
        sc.at(pos, () => { [...beams, pool, halo].forEach(o => { o.tint = c; }); if (rim) rim.color = c; box.style.setProperty('--rc', LADDER.find(l => l.c === c).css); });
      };
      const he = document.createElement('div'); he.className = 'rvhint'; sc.dom.appendChild(he);
      const WORD = ['', 'CHANCE', '激アツ', '超激アツ', 'PREMIUM'];
      if (hint === 0) {
        sc.sfx(tKey, 'glint', { f: 2200 });
        sc.tl.to(halo, { alpha: .65, duration: .2, yoyo: true, repeat: 1 }, tKey);
      }
      for (let i = 1; i <= hint; i++) {
        const at = tKey + (i - 1) * .55, L = LADDER[i];
        recolor(at, L.c);
        sc.sfx(at, 'hintUp', { lv: i });
        sc.flash(at, L.c, .35 + i * .08, .3);
        sc.ring(at, px, fy - H * .25, { r: 260 + i * 60, d: .55, color: L.c, distort: i >= 3, amp: 18 + i * 4 });
        sc.at(at, () => sc.shake(red ? .1 : .22 + i * .1));
        sc.tl.to(halo, { alpha: .55 + i * .1, duration: .15 }, at);
        sc.pburst(at, px, fy - H * .25, { n: 26 + i * 14, colors: i === 4 ? RB : [L.c, 0xffffff], speed: 500 + i * 120, life: .9, size: .26, gravity: 260 });
        sc.at(at, () => { he.style.setProperty('--rc', L.css); he.textContent = WORD[i]; });
        sc.tl.fromTo(he, { opacity: 0, scale: 1.4 }, { opacity: 1, scale: 1, duration: .2, ease: 'back.out(2)' }, at);
      }
      if (hint === 4) {
        const rr = rays(sc, 'raysRb', { y: fy - H * .26, spin: .8, k: 2.4 }); sc.tl.to(rr, { alpha: .55, duration: .3 }, tKey + 1.65);
        sc.emit(tKey + 1.65, 1.2, 60, ember(sc, RB, { top: true, sp: 200, tex: 'conf', g: 120, wob: 80, life: 2 }));
      } else if (hint === 3) {
        sc.emit(tKey + 1.1, 1.2, 30, ember(sc, GOLD, { sp: 140, life: 2 }));
      }
      const tEnd = tKey + Math.max(0, hint - 1) * .55 + (hint ? 1.05 : .75);
      // hand-off: the light swallows the screen and the card waits behind it
      sc.tl.to([pe, pd, box, ov, he], { opacity: 0, duration: .25 }, tEnd - .3);
      sc.tl.to(sil, { alpha: 0, duration: .3 }, tEnd - .3);
      sc.flash(tEnd - .1, LADDER[hint].c, hint ? .7 : .45, .35);
      sc.tl.to(sc.root, { alpha: 0, duration: .35, ease: 'power1.in' }, tEnd);
      sc.tl.to(sc.dom, { opacity: 0, duration: .2 }, tEnd);
      sc.tl.to({}, { duration: tEnd + .36 }, 0);
    }
  };
})();
