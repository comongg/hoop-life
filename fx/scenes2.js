/* HOOP LIFE scene scripts, part 2: red / blue / rush / bloom / coach / reach / push / revive / draft / legend / goat */
(() => {
  'use strict';
  const FX = window.FX, P = window.PIXI, S = FX.scenes, rnd = FX.rnd, pick = FX.pick;
  const { rays, vig, ember, at, GOLD, RB, RED } = FX.sh;
  const BLUE = [0x36a8ff, 0x9fd8ff, 0xffffff], FIRE = [0xff3b1f, 0xff7a1a, 0xffb000, 0xffe27a];
  const pane = (fill, line, n = 30) => FX.memo('pane' + fill + line + n, () => { const c = document.createElement('canvas'); c.width = 256; c.height = 456; const g = c.getContext('2d'); g.fillStyle = fill; g.fillRect(0, 0, 256, 456); if (line) { g.strokeStyle = line; g.lineWidth = 2; for (let i = 0; i < n; i++) { g.beginPath(); g.moveTo(rnd(0, 256), rnd(0, 456)); g.lineTo(rnd(0, 256), rnd(0, 456)); g.stroke(); } } return P.Texture.from(c); });
  const fire = (sc, x, y, o = {}) => sc.burst(x, y, Object.assign({ n: 1, colors: [0xfff0a0, 0xffd060], c2: 0xff2a00, speed: rnd(300, 600), dir: -Math.PI / 2, spread: .15, life: rnd(.5, .9), tex: 'flame', size: rnd(.5, 1), sy: 1.4, spinK: 0, shrink: .9, drag: .97, wob: 30, blend: 'add' }, o));
  const subText = (sc, pos, str, o = {}) => str ? sc.text(pos, str, Object.assign({ cls: 'sub', y: 64, mode: 'type', stagger: .03 }, o)) : null;

  /* ---------- RED (SUPERSTAR, red tier): slash | thunder ---------- */
  S.red = {
    variants: ['slash', 'thunder'],
    build(sc, p) {
      const v = p.v || pick(this.variants), cx = sc.w / 2, cy = sc.h * .42, logo = p.logo || 'superstar';
      const dk = sc.rect(0x120000, 0, sc.bg); const r = rays(sc, 'raysRed', { y: cy, spin: .3 }); const vg = vig(sc, 0);
      if (v === 'slash') {
        sc.fade(0, dk, .75, .15); sc.sfx(0, 'swish');
        // three sword-like slashes cross the screen
        [[.0, -.1, .25, 1.1, .8], [.12, 1.1, .2, -.1, .7], [.24, -.1, .55, 1.1, .45]].forEach(([t, x0, y0, x1, y1], i) => {
          const pf = (u) => [sc.w * (x0 + (x1 - x0) * Math.min(1, u)), sc.h * (y0 + (y1 - y0) * Math.min(1, u))];
          sc.trail(t, pf, { color: 0xff2020, d: .16, len: 1, ease: 'power4.out', w: 44, keep: .35 }); sc.trail(t, pf, { color: 0xffffff, d: .16, len: 1, ease: 'power4.out', w: 10, keep: .3 });
          sc.sfx(t + .1, 'metal', { f: 700 + i * 120, v: .5 }); sc.at(t + .12, () => sc.shake(.35)); sc.flash(t + .12, 0xff2020, .3, .15);
        });
        sc.key(.5);
        sc.cutin(.5, p.cut || 'pl_shot', { color: 0x2a0000, edge: 0xff3030, hold: .75, zoom: 2.1, cy: sc.h * .1, rot: .12, from: 'right' }); sc.sfx(.5, 'whoosh', { d: .25 });
        sc.speedlines(.5, .8, { color: 0xffd0c8, alpha: .5, layer: sc.mid });
        sc.tl.to(r, { alpha: .85, duration: .2 }, 1.25).to(vg, { alpha: .8, duration: .2 }, 1.25);
        sc.sfx(1.25, 'impact'); sc.sfx(1.27, 'chord', { kind: 'red' }); sc.flash(1.25, 0xff4030, .7, .35); sc.at(1.25, () => sc.shake(.7));
        const lg = sc.logoAssemble(1.27, logo, { y: cy, mode: 'side', glint: .45, hold: 1.4 });
        sc.ring(1.45, cx, cy, { r: 360, d: .6, color: 0xff3030, amp: 22 }); sc.pburst(1.45, cx, cy, { n: 60, colors: RED, speed: 800, life: .9, tex: 'spark', align: true, size: .3, drag: .92, gravity: 500 });
        sc.emit(1.4, 1.4, 20, ember(sc, RED, { sp: 160, life: 2 }));
        subText(sc, 1.6, p.sub); sc.tl.to({}, { duration: 3.0 }, 0);
      } else {
        sc.fade(0, dk, .9, .1); sc.sfx(0, 'zap'); sc.sfx(.05, 'thunder', { v: .6 });
        sc.lightning(0, sc.w * .3, -20, cx, cy, { color: 0xff3b3b, w: 4, d: .35, flicker: 5 }); sc.flash(0, 0xff2020, .4, .2); sc.at(0, () => sc.shake(.5));
        sc.sfx(.45, 'zap'); sc.sfx(.5, 'thunder', { v: .9 });
        sc.lightning(.45, sc.w * .75, -20, cx, cy, { color: 0xff6040, w: 5, d: .35, flicker: 5 }); sc.flash(.45, 0xff3030, .5, .25); sc.at(.45, () => sc.shake(.7));
        const cr = sc.cracks(.5, cx, cy, { color: 0xff5040, d: .3, n: 14 });
        sc.key(.85);
        sc.tl.to(cr, { alpha: 0, duration: .05 }, .85); sc.shatter(.85, pane('#140000', 'rgba(255,60,40,.8)'), { w: sc.w, h: sc.h, ix: cx, iy: cy, force: 1200, cols: 6, rows: 10, layer: sc.top, fadeAt: .8 });
        sc.tl.set(dk, { alpha: .6 }, .85).to(r, { alpha: .9, duration: .15 }, .85).to(vg, { alpha: .8, duration: .2 }, .85);
        sc.sfx(.85, 'glass'); sc.sfx(.85, 'boom'); sc.sfx(.88, 'chord', { kind: 'red' }); sc.flash(.85, 0xffffff, .7, .35); sc.at(.85, () => sc.shake(.9));
        sc.ring(.85, cx, cy, { r: 420, d: .7, color: 0xff3030, amp: 30 }); sc.zoomBlur(.85, cx, cy, .3, .5);
        const lg = sc.logoAssemble(.9, logo, { y: cy, mode: 'depth', glint: .5, hold: 1.6 });
        sc.pburst(.85, cx, cy, { n: 80, colors: RED, speed: 900, life: 1, size: .28, gravity: 350 });
        sc.emit(1, 1.6, 22, ember(sc, RED, { sp: 160, life: 2 }));
        subText(sc, 1.3, p.sub); sc.tl.to({}, { duration: 2.9 }, 0);
      }
    }
  };

  /* ---------- BLUE (ALL-STAR, 4-star): short and crisp. wipe | spin ---------- */
  S.blue = {
    variants: ['wipe', 'spin'],
    build(sc, p) {
      const v = p.v || pick(this.variants), cx = sc.w / 2, cy = sc.h * .42, logo = p.logo || 'allstar';
      const band = new P.Graphics().rect(-sc.w, -sc.h * .14, sc.w * 3, sc.h * .28).fill({ color: 0x0a2a6a, alpha: .92 }); band.position.set(cx, cy); band.rotation = -.08; sc.mid.addChild(band);
      const e1 = new P.Graphics().rect(-sc.w, -3, sc.w * 3, 6).fill(0x36a8ff); e1.position.set(cx, cy - sc.h * .14); e1.rotation = -.08; const e2 = new P.Graphics().rect(-sc.w, -3, sc.w * 3, 6).fill(0x36a8ff); e2.position.set(cx, cy + sc.h * .14); e2.rotation = -.08; sc.mid.addChild(e1, e2);
      if (v === 'wipe') {
        sc.tl.from(band.scale, { y: 0, duration: .18, ease: 'power3.out' }, 0).from([e1, e2], { x: -sc.w * 2, duration: .25, ease: 'power3.out', stagger: .05 }, 0);
        sc.sfx(0, 'whoosh', { d: .2, v: .6 }); sc.sfx(.15, 'stop', { p: 1.4 }); sc.sfx(.2, 'glint', { f: 2400 });
        sc.logoAssemble(.12, logo, { y: cy, mode: 'side', glint: .35, w: Math.min(sc.w * .8, 400) });
        sc.ring(.35, cx, cy, { r: 260, d: .5, color: 0x36a8ff, distort: false }); sc.pburst(.35, cx, cy, { n: 30, colors: BLUE, speed: 500, life: .7, tex: 'star', size: .2, gravity: 200 });
      } else {
        sc.tl.from(band, { alpha: 0, duration: .15 }, 0);
        const st = sc.sprite('star2', { x: cx, y: cy, h: sc.h * .3, blend: 'add' }, sc.mid); st.alpha = 0; st.tint = 0x9fd8ff;
        sc.tl.fromTo(st, { alpha: 0, rotation: -3 }, { alpha: .5, rotation: 0, duration: .45, ease: 'power3.out' }, 0).to(st, { alpha: 0, duration: .3 }, .7);
        sc.sfx(0, 'riser', { d: .35, v: .5 }); sc.sfx(.35, 'impact', { v: .6 }); sc.sfx(.38, 'glint');
        sc.logoAssemble(.3, logo, { y: cy, mode: 'depth', glint: .3, w: Math.min(sc.w * .8, 400) });
        sc.ring(.35, cx, cy, { r: 300, d: .5, color: 0x9fd8ff, amp: 14 }); sc.at(.35, () => sc.shake(.3));
      }
      subText(sc, .5, p.sub, { y: 60 });
      sc.tl.to([band, e1, e2], { alpha: 0, duration: .25 }, 1.45); sc.tl.to({}, { duration: 1.75 }, 0);
    }
  };

  /* ---------- RUSH enter: blaze | meteor ---------- */
  S.rush = {
    variants: ['blaze', 'meteor'],
    build(sc, p) {
      /* v1.6.12: the meteor variant whenever Codex's RUSH clip can play (it was one variant in two) */
      const v = p.v || (S.clip?.ready?.('rush') ? 'meteor' : pick(this.variants)), cx = sc.w / 2, cy = sc.h * .42, logo = p.logo || 'gp_enter';
      const bg = sc.sprite('bg_zone', { cover: 1.1 }, sc.bg); bg.alpha = 0; const dk = sc.rect(0x000000, 0, sc.bg); const vg = vig(sc, 0);
      const flames = (t0, d, rate) => sc.emit(t0, d, rate, () => fire(sc, rnd(-20, sc.w + 20), sc.h + 20, { speed: rnd(500, 950), life: rnd(.6, 1.1), size: rnd(.7, 1.4) }));
      if (v === 'blaze') {
        sc.fade(0, dk, .85, .12); sc.sfx(0, 'fire', { d: 1.1 }); sc.sfx(0, 'riser', { d: .9 });
        // flame wall rising from the bottom edge, camera tilts up
        flames(0, 2.6, 90); sc.camera(0, { zoom: 1.06, y: sc.h * .58, d: .9, ease: 'power2.in' });
        const fr = sc.sprite('fire', { x: cx, y: cy, w: sc.w * 1.1, blend: 'add' }, sc.mid); fr.alpha = 0;
        sc.key(.9);
        sc.tl.to(bg, { alpha: .9, duration: .1 }, .9).to(vg, { alpha: .8, duration: .2 }, .9).to(dk, { alpha: .35, duration: .2 }, .9);
        sc.tl.fromTo(fr, { alpha: 0 }, { alpha: .9, duration: .1 }, .9).fromTo(fr.scale, { x: fr.scale.x * .3, y: fr.scale.y * .3 }, { x: fr.scale.x * 1.4, y: fr.scale.y * 1.4, duration: .7, ease: 'expo.out' }, .9).to(fr, { alpha: 0, duration: .6 }, 1.3);
        sc.camera(.9, { zoom: 1, y: sc.h / 2, d: .5, ease: 'expo.out' });
        sc.sfx(.9, 'boom'); sc.sfx(.92, 'chord', { kind: 'red' }); sc.flash(.9, 0xff6020, .8, .4); sc.at(.9, () => sc.shake(.9));
        sc.ring(.9, cx, cy, { r: 420, d: .7, color: 0xff7a1a, amp: 30 }); sc.zoomBlur(.9, cx, cy, .35, .6);
        sc.pburst(.9, cx, cy, { n: 70, colors: FIRE, speed: 900, life: .9, tex: 'spark', align: true, size: .35, drag: .93 });
        sc.logoAssemble(.95, logo, { y: cy, mode: 'merge', glint: .5, hold: 1.4 });
      } else {
        sc.fade(0, dk, .92, .1); sc.sfx(0, 'silence', { d: .4 });
        // a fireball streaks diagonally across the dark screen and hits the centre: the clip media/rush-intro.mp4 (fx/clip.js) when it is ready, else drawn here
        if (!S.clip?.rush(sc)) {
        const path = (u) => { const t = Math.min(1, u); return [sc.w * (1.15 - 1.15 * .565 * t * 1.0), sc.h * (-.08 + .5 * t)]; };
        sc.trail(.35, path, { color: 0xff5a10, d: .55, len: .5, ease: 'power2.in', head: 1.6, w: 70 }); sc.trail(.35, path, { color: 0xffe27a, d: .55, len: .3, ease: 'power2.in', w: 26 });
        const ball = sc.sprite('ball', { w: 70 }, sc.fg); ball.alpha = 0; const bt = { t: 0 };
        sc.tl.set(ball, { alpha: 1 }, .35).to(bt, { t: 1, duration: .55, ease: 'power2.in', onUpdate: () => { const [x, y] = path(bt.t); ball.position.set(x, y); ball.rotation += .3; } }, .35).set(ball, { alpha: 0 }, .9);
        sc.emit(.35, .55, 160, () => { const [x, y] = path(bt.t); fire(sc, x + rnd(-10, 10), y + rnd(-10, 10), { speed: rnd(60, 160), dir: -2.2, spread: .5, life: rnd(.3, .55), size: rnd(.4, .8) }); });
        }
        sc.sfx(.35, 'whoosh', { d: .55 }); sc.sfx(.35, 'fire', { d: .6 });
        sc.key(.9);
        sc.sfx(.9, 'boom', { v: 1.1 }); sc.sfx(.92, 'chord', { kind: 'red' }); sc.flash(.9, 0xffffff, .9, .45); sc.at(.9, () => sc.shake(1));
        sc.tl.to(bg, { alpha: .9, duration: .1 }, .9).to(vg, { alpha: .8, duration: .2 }, .9).to(dk, { alpha: .3, duration: .2 }, .9);
        [0, .08].forEach((d, i) => sc.ring(.9 + d, cx, cy, { r: 380 + i * 140, d: .7, color: i ? 0xffb000 : 0xff3b1f, distort: !i, amp: 36 }));
        sc.pburst(.9, cx, cy, { n: 70, colors: [0xfff0a0], c2: 0xff2a00, speed: 1000, life: .8, tex: 'glow', size: .5, shrink: .8, drag: .92, spinK: 0 });
        flames(1, 1.8, 50);
        sc.logoAssemble(.95, logo, { y: cy, mode: 'depth', glint: .5, hold: 1.4 });
      }
      subText(sc, 1.4, p.sub);
      sc.tl.to({}, { duration: 3.1 }, 0);
    }
  };

  /* ---------- ALL SPIN (full bloom confirmed) and FULL BLOOM (8 stats grow) ---------- */
  S.allspin = {
    build(sc, p) {
      const cx = sc.w / 2, cy = sc.h * .42; const dk = sc.rect(0x000000, 0, sc.bg); const t1 = rays(sc, 'raysRb', { y: cy, spin: 2.2, k: 2.4 }); const vg = vig(sc, 0);
      sc.fade(0, dk, .8, .1); sc.sfx(0, 'riser', { d: .7 }); sc.speedlines(0, 1.4, { color: 0xffffff, alpha: .6, n: 90 });
      sc.camera(0, { rot: .3, zoom: 1.1, d: .7, ease: 'power2.in' });
      sc.key(.7);
      sc.tl.to(t1, { alpha: .8, duration: .1 }, .7).to(vg, { alpha: .7, duration: .1 }, .7); sc.camera(.7, { rot: 0, zoom: 1, d: .6, ease: 'expo.out' });
      sc.sfx(.7, 'boom'); sc.sfx(.72, 'chord', { kind: 'rainbow', d: 1.5 }); sc.flash(.7, 0xffffff, .9, .4); sc.at(.7, () => sc.shake(.9));
      sc.ring(.7, cx, cy, { r: 460, d: .8, color: 0xffffff, amp: 34 });
      sc.logoAssemble(.75, p.logo || 'allspin', { y: cy, mode: 'depth', glint: .45, hold: .9 });
      sc.pburst(.7, cx, cy, { n: 120, colors: RB, speed: 1100, life: 1.1, size: .28, gravity: 200 });
      subText(sc, 1.05, p.sub); sc.tl.to({}, { duration: 2.3 }, 0);
    }
  };
  S.bloom = {
    build(sc, p) {
      const cx = sc.w / 2, cy = sc.h * .3; const dk = sc.rect(0x000000, 0, sc.bg); const vg = vig(sc, 0);
      sc.fade(0, dk, .55, .2);
      // 8 rainbow pillars rise one after another across the 8 tiles (tile rects if given)
      const tiles = p.tiles || Array.from({ length: 8 }, (_, i) => ({ x: sc.w * (.14 + .24 * (i % 4)), y: sc.h * (i < 4 ? .42 : .62) }));
      tiles.forEach((t, i) => { const tt = .08 * i; sc.pillar(tt, t.x, { y: t.y, w: 90, color: RB[i % 7], d: .9 }); sc.sfx(tt, 'tick'); sc.pburst(tt, t.x, t.y, { n: 16, colors: [RB[i % 7], 0xffffff], speed: 360, life: .7, tex: 'star', size: .2, gravity: 250 }); });
      sc.key(.75);
      // from the flash, the clip media/full-bloom.mp4 (fx/clip.js, by Codex) lies under the canvas when it is ready: it carries the light rays and
      // the confetti, so they are not drawn here, and the dark cover lifts so the clip shows; the pillars, the flash, the logo and the line stay
      /* if play() is refused after all, the dark cover comes back and the rays and the confetti start from then */
      const vid = !!S.clip?.bloom(sc, t => {
        t += .02; sc.tl.to(dk, { alpha: .55, duration: .15 }, t);
        const r = rays(sc, 'raysRb', { y: cy, spin: .4, k: 2.3 }); sc.tl.to(r, { alpha: .6, duration: .3 }, t).to(vg, { alpha: .7, duration: .3 }, t);
        sc.emit(t, Math.max(.3, 3 - t), 90, ember(sc, RB, { top: true, sp: 200, tex: 'conf', g: 110, wob: 110, life: 2.6 }));
      });
      if (vid) sc.tl.to(dk, { alpha: 0, duration: .12 }, .75);
      else { const r = rays(sc, 'raysRb', { y: cy, spin: .4, k: 2.3 }); sc.tl.to(r, { alpha: .6, duration: .3 }, .75).to(vg, { alpha: .7, duration: .3 }, .75); }
      sc.sfx(.75, 'boom'); sc.sfx(.78, 'chord', { kind: 'gold', d: 2 }); sc.flash(.75, 0xfff2c0, .7, .4); sc.at(.75, () => sc.shake(.6));
      sc.logoAssemble(.8, p.logo || 'full_bloom', { y: cy, mode: 'merge', glint: .5, hold: 1.6 });
      if (!vid) sc.emit(.8, 2.2, 90, ember(sc, RB, { top: true, sp: 200, tex: 'conf', g: 110, wob: 110, life: 2.6 }));
      subText(sc, 1.2, p.sub, { y: 52 }); sc.tl.to({}, { duration: 3.1 }, 0);
    }
  };

  /* ---------- COACH / SCOUT cut-in: structure changes with level 1..5 ---------- */
  S.coach = {
    build(sc, p) {
      const lv = p.lv || 1, img = p.img || ['', 'k6', 'k4', 'k2', 'k1', 'k3'][lv], line = p.line, cx = sc.w / 2, cy = sc.h * .45;
      const bandY = sc.h * .46, lw = Math.min(sc.w * .62, 300);
      /* levels 1..4: the arena picture of fx/coach-panel.js with the line as text, when that coach has one; otherwise the portrait band and the line picture */
      const pn = lv <= 4 && S.coachPanel?.accepts(p) ? S.coachPanel : null;
      const band = (t, o) => pn ? pn.show(sc, t, o.hold, p) : sc.cutin(t, img, o);
      const lineAt = (t, mode) => { if (!line || pn) return; const lg = sc.logoAssemble(t, line, { x: sc.w * .63, y: bandY + sc.h * .02, mode, glint: .3, w: lw, n: 4 }); return lg; };
      if (lv <= 2) { // calm: a band slides in, short
        const dk = sc.rect(0x000000, 0, sc.bg); sc.fade(0, dk, .35, .12);
        band(0, { color: lv === 1 ? 0x0a2a7a : 0x0a4a22, edge: lv === 1 ? 0x2f7bff : 0x22b455, y: bandY, hold: 1.05, zoom: 1.25, cx: .22, rot: -.06 });
        sc.sfx(0, 'whoosh', { d: .22, v: .5 }); sc.sfx(.2, 'stop', { p: 1 + lv * .15 });
        lineAt(.15, 'side'); sc.tl.to(dk, { alpha: 0, duration: .2 }, 1.1); sc.tl.to({}, { duration: 1.35 }, 0); return;
      }
      if (lv === 3) { // red: band crashes in from the right, lightning runs along the edges
        const dk = sc.rect(0x200000, 0, sc.bg); sc.fade(0, dk, .6, .1);
        band(0, { color: 0x3a0505, edge: 0xff3030, y: bandY, hold: 1.15, zoom: 1.3, cx: .22, rot: .08, from: 'right' });
        sc.speedlines(0, 1.2, { color: 0xff8070, alpha: .5, layer: sc.mid });
        sc.sfx(0, 'whoosh', { d: .2 }); sc.sfx(.2, 'impact', { v: .7 }); sc.sfx(.22, 'zap'); sc.at(.2, () => sc.shake(.5));
        sc.lightning(.22, -10, bandY - sc.h * .17, sc.w + 10, bandY - sc.h * .14, { color: 0xff4040, w: 2.5, d: .3, flicker: 4 });
        sc.lightning(.32, sc.w + 10, bandY + sc.h * .15, -10, bandY + sc.h * .19, { color: 0xff4040, w: 2.5, d: .3, flicker: 4 });
        lineAt(.2, 'side'); sc.tl.to(dk, { alpha: 0, duration: .2 }, 1.2); sc.tl.to({}, { duration: 1.5 }, 0); return;
      }
      if (lv === 4) { // gold: blackout, the band breaks through glass
        const dk = sc.rect(0x000000, 0, sc.bg); sc.tl.set(dk, { alpha: .85 }, 0); sc.sfx(0, 'heart');
        const cr = sc.cracks(.15, cx, bandY, { color: 0xffd23a, d: .3, n: 12 }); sc.sfx(.15, 'glass', { v: .4 });
        sc.key(.5);
        sc.tl.to(cr, { alpha: 0, duration: .05 }, .5); sc.shatter(.5, pane('#060504', 'rgba(255,210,58,.7)'), { w: sc.w, h: sc.h, ix: cx, iy: bandY, force: 1100, cols: 5, rows: 9, layer: sc.top, fadeAt: .7 });
        sc.tl.set(dk, { alpha: .55 }, .5); sc.sfx(.5, 'glass'); sc.sfx(.52, 'chord', { kind: 'gold', d: 1.2 }); sc.flash(.5, 0xffe070, .7, .35); sc.at(.5, () => sc.shake(.8));
        const r = rays(sc, 'raysGold', { y: bandY, spin: .3 }); sc.tl.to(r, { alpha: .7, duration: .2 }, .5);
        band(.5, { color: 0x2a1800, edge: 0xffc928, y: bandY, hold: 1.25, zoom: 1.3, cx: .22, rot: -.1 });
        sc.ring(.55, cx, bandY, { r: 320, d: .6, color: 0xffd23a, amp: 22 });
        lineAt(.65, 'merge'); sc.tl.to([dk, r], { alpha: 0, duration: .25 }, 1.75); sc.tl.to({}, { duration: 2.05 }, 0); return;
      }
      // lv5 rainbow: time stops (grey), a tall portrait band opens vertically, rainbow rim, "legend begins"
      if (S.coachPanel?.accepts(p)) { // with the arena picture (fx/coach-panel.js): the same time stop, then the picture opens; the rainbow only on its rim
        if (FX.camEl) sc.domCam(0, { filter: 'grayscale(1) brightness(.5)', d: .2 });
        const dk = sc.rect(0x000000, 0, sc.bg); sc.fade(0, dk, .6, .2); sc.sfx(0, 'silence', { d: .5 }); sc.sfx(.05, 'tick'); sc.sfx(.45, 'heart');
        sc.key(.7);
        S.coachPanel.legend(sc, .7, 1.6, p);
        if (FX.camEl) sc.domCam(.7, { filter: 'none', d: .3 });
        sc.sfx(.7, 'boom'); sc.sfx(.72, 'chord', { kind: 'rainbow', d: 1.8 }); sc.flash(.7, 0xffffff, .9, .45); sc.at(.7, () => sc.shake(.8));
        sc.tl.to(dk, { alpha: 0, duration: .3 }, 2.35); sc.tl.to({}, { duration: 2.65 }, 0); return;
      }
      if (FX.camEl) sc.domCam(0, { filter: 'grayscale(1) brightness(.5)', d: .2 });
      const dk = sc.rect(0x000000, 0, sc.bg); sc.fade(0, dk, .6, .2); sc.sfx(0, 'silence', { d: .5 }); sc.sfx(.05, 'tick'); sc.sfx(.45, 'heart');
      const col = new P.Container(); sc.mid.addChild(col); col.position.set(cx, cy);
      const bw = sc.w * .62, bh = sc.h * .62; const rim = new P.Graphics().rect(-bw / 2 - 6, -bh / 2 - 6, bw + 12, bh + 12).fill(0xffffff); col.addChild(rim);
      const face = new P.Sprite(FX.img[img]); face.anchor.set(.5); const fk = Math.max(bw / face.texture.width, bh / face.texture.height); face.scale.set(fk); col.addChild(face);
      const m = new P.Graphics().rect(-bw / 2, -bh / 2, bw, bh).fill(0xffffff); col.addChild(m); face.mask = m;
      const rr = rays(sc, 'raysRb', { y: cy, spin: .8, k: 2.3 });
      sc.key(.7);
      sc.tl.fromTo(col.scale, { x: 1, y: 0 }, { y: 1, duration: .35, ease: 'expo.out' }, .7).fromTo(face.scale, { x: fk * 1.4, y: fk * 1.4 }, { x: fk, y: fk, duration: 1.6, ease: 'power2.out' }, .7);
      sc.tl.to(rr, { alpha: .8, duration: .2 }, .7); if (FX.camEl) sc.domCam(.7, { filter: 'none', d: .3 });
      sc.sfx(.7, 'boom'); sc.sfx(.72, 'chord', { kind: 'rainbow', d: 1.8 }); sc.flash(.7, 0xffffff, .9, .45); sc.at(.7, () => sc.shake(.8));
      sc.tl.to(rim, { tint: 0xff4dd2, duration: .2, repeat: 7, yoyo: true }, .7);
      sc.pburst(.72, cx, cy, { n: 90, colors: RB, speed: 900, life: 1.1, size: .28, gravity: 200 });
      if (line) sc.logoAssemble(1.0, line, { y: cy + bh * .42, mode: 'depth', glint: .4, w: Math.min(sc.w * .9, 440) });
      sc.tl.to([col, rr, dk], { alpha: 0, duration: .3 }, 2.35); sc.tl.to({}, { duration: 2.65 }, 0);
    }
  };

  /* ---------- REACH: the decisive tile is singled out. colour 1..5 changes the staging ---------- */
  S.reach = {
    build(sc, p) {
      const rc = p.rc || 1, x = p.x ?? sc.w / 2, y = p.y ?? sc.h / 2;
      const col = [0, 0x2f7bff, 0x22b455, 0xff3030, 0xffc928, 0xffffff][rc];
      const dk = sc.rect(0x000000, 0, sc.bg);
      sc.fade(0, dk, .36, .15);
      sc.sfx(0, 'heart');
      if (!FX.opts.reduce) {
        sc.domCam(0, { zoom: 1.035, origin: `${x}px ${y}px`, d: .25 });
        sc.domCam(.78, { zoom: 1, d: .27 });
        sc.ring(.24, x, y, { r: Math.min(145, (p.w || 85)*1.5), d: .5, color: col, distort: false });
      }
      if (rc >= 3) sc.sfx(.24, 'impact', { v: .42 });
      if (window.courtCall) window.courtCall(sc.dom, {rc,y,opposite:p.opposite,ability:p.ability,reduce:FX.opts.reduce,tl:sc.tl,ms:1050});
      else sc.text(.1, 'リーチ', {y:y<sc.h*.5?68:31});
      sc.tl.to(dk, { alpha: 0, duration: .25 }, .8);
    }
  };

  /* gradient lettering as SVG: renders the same on every browser (CSS background-clip text does not) */
  const GRADS = {
    gold: { v: 1, stops: ['#fffbe0', '#ffe066', '#ffb000', '#c86a00', '#6a3000'], stroke: '#2a1200' },
    hot: { v: 1, stops: ['#fffbe0', '#ffe066', '#ff8a00', '#e01000', '#8a0000'], stroke: '#2a0000' },
    rb: { v: 0, stops: ['#a86bff', '#ff4fa0', '#ff8a3c', '#ffc23a', '#ffe66a'], stroke: '#1c0a30' },
    silver: { v: 1, stops: ['#ffffff', '#f1f4fa', '#c9d0dc', '#8d96a8', '#4a5262'], stroke: '#141820' },
    blue: { v: 1, stops: ['#f0f8ff', '#9fd8ff', '#36a8ff', '#1556d8', '#0a2470'], stroke: '#06102e' },
    green: { v: 1, stops: ['#f2fff4', '#a8f5b8', '#2fd26a', '#108a3c', '#064020'], stroke: '#03200f' },
  };
  const svgWord = (sc, t, str, o = {}) => {
    const g = GRADS[o.grad || 'gold'], fs = 176, chars = [...str].reduce((a, ch) => a + (/[\x00-\x7f]/.test(ch) ? .55 : 1), 0), tw = Math.min(560, chars * fs * .98);
    const el = document.createElement('div'); el.style.cssText = `position:absolute;left:50%;top:${o.y ?? 50}%;width:min(96vw,560px);transform:translate(-50%,-50%);filter:drop-shadow(4px 6px 0 ${g.stroke}) drop-shadow(0 0 10px ${o.glow || 'rgba(255,90,0,.95)'}) drop-shadow(0 0 28px ${o.glow2 || 'rgba(255,40,0,.6)'})`;
    const id = 'hg' + Math.random().toString(36).slice(2, 7), txt = str.replace(/[<&]/g, ''), it = o.italic === false ? '' : ' font-style="italic"';
    const T = (extra) => `<text x="300" y="172" text-anchor="middle" font-family="Noto Sans JP,sans-serif" font-weight="900" font-size="${fs}"${it} ${extra}>${txt}</text>`;
    el.innerHTML = `<svg viewBox="0 0 600 210" style="display:block;width:100%;overflow:visible"><defs><linearGradient id="${id}" x1="0" y1="0" x2="${g.v ? 0 : 1}" y2="${g.v ? 1 : 0}">${g.stops.map((c, i) => `<stop offset="${(i / (g.stops.length - 1)).toFixed(2)}" stop-color="${c}"/>`).join('')}</linearGradient></defs>`
      /* no textLength: on iPhone it squeezed the fill but not the stroke, so the outline stuck out at both ends.
         The text is measured below and scaled as a whole instead. No SVG filter either (it made the text vanish on iPhone);
         the hard shadow is a CSS drop-shadow on the box */
      + T(`fill="url(#${id})" stroke="${g.stroke}" stroke-width="10" paint-order="stroke" stroke-linejoin="round"`) + `</svg>`;
    sc.dom.appendChild(el); window.gsap.set(el, { opacity: 0 });
    { const te = el.querySelector('text'), fit = () => { let w = 0; try { w = te.getComputedTextLength(); } catch (e) { }
        if (w > 0) { const k = Math.min(1.1, tw / w); te.setAttribute('transform', `matrix(${k.toFixed(4)},0,0,1,${(300 * (1 - k)).toFixed(1)},0)`); } };
      fit(); if (document.fonts && document.fonts.status !== 'loaded') document.fonts.ready.then(fit); }
    if (o.mode === 'slam') sc.tl.fromTo(el, { opacity: 0, scale: 4, rotation: -8 }, { opacity: 1, scale: 1, rotation: 0, duration: .22, ease: 'power4.in' }, t).to(el, { scale: 1.06, duration: .08, yoyo: true, repeat: 1 }, t + .22);
    else sc.tl.fromTo(el, { opacity: 0, scale: .2, y: 60 }, { opacity: 1, scale: 1, y: 0, duration: .45, ease: 'back.out(2.4)' }, t);
    sc.tl.to(el, { scale: 1.04, duration: .5, yoyo: true, repeat: 2, ease: 'sine.inOut' }, t + .6);
    return el;
  };

  /* ---------- STEP UP: a five-chevron gauge fills from the bottom; each step slams a coloured word ---------- */
  const STEPC = [null, [0xe8edf6, 'silver', 'rgba(220,230,255,.9)'], [0x36a8ff, 'blue', 'rgba(54,168,255,.95)'], [0x2fd26a, 'green', 'rgba(47,210,106,.95)'], [0xff3030, 'hot', 'rgba(255,48,48,.95)'], [0xffc928, 'gold', 'rgba(255,200,40,1)']];
  S.step = {
    build(sc, p) {
      const n = Math.max(1, Math.min(5, p.n || 1)), cx = sc.w / 2, gy = sc.h * .72, gap = Math.min(sc.h * .062, 52), cw = Math.min(sc.w * .42, 200), ty = 30, per = .52;
      const dk = sc.rect(0x000000, 0, sc.bg); sc.fade(0, dk, p.plate ? .3 : .55, .15); /* lighter over Codex's picture (fx/hl-routes.js) */
      const vg = vig(sc, 0); sc.fade(0, vg, p.plate ? .45 : .7, .2);
      const r3 = rays(sc, 'raysRed', { y: sc.h * ty / 100, spin: .4 }), r5 = rays(sc, 'raysGold', { y: sc.h * .45, spin: .3, k: 1.6 });
      // chevrons: dim outlines first, lit one by one from the bottom
      const chev = (i, color, alpha) => { const g = new P.Graphics(), y = gy - i * gap, h = gap * .62, w = cw * (1 - i * .06);
        g.poly([cx - w / 2, y + h / 2, cx, y - h / 2, cx + w / 2, y + h / 2, cx + w / 2 - h * .55, y + h / 2, cx, y - h / 2 + h * .55, cx - w / 2 + h * .55, y + h / 2]).fill({ color, alpha });
        sc.mid.addChild(g); return g; };
      const base = []; for (let i = 0; i < 5; i++) { const g = chev(i, 0x2a3346, 1); g.alpha = 0; base.push(g); sc.tl.to(g, { alpha: .9, duration: .12 }, .05 + i * .03); }
      let prev = null; const parts = [];
      for (let s = 1; s <= n; s++) {
        const t = .18 + (s - 1) * per, c = STEPC[s], y = gy - (s - 1) * gap, last = s === n;
        if (last) sc.key(t);
        const lit = chev(s - 1, c[0], 1); lit.alpha = 0; lit.blendMode = 'normal'; sc.tl.to(lit, { alpha: 1, duration: .06 }, t);
        parts.push(lit); const glow = chev(s - 1, c[0], .9); parts.push(glow); glow.blendMode = 'add'; glow.alpha = 0; sc.tl.to(glow, { alpha: 1, duration: .05 }, t).to(glow, { alpha: .25, duration: .4 }, t + .05);
        sc.tl.fromTo(lit.scale, { x: 1.25, y: 1.25 }, { x: 1, y: 1, duration: .2, ease: 'back.out(3)' }, t); lit.pivot.set(cx, y); lit.position.set(cx, y); glow.pivot.set(cx, y); glow.position.set(cx, y);
        sc.ring(t, cx, y, { r: 120 + s * 60, d: .45, color: c[0], amp: 6 + s * 4, flat: .5 });
        sc.pburst(t, cx, y, { n: 10 + s * 8, colors: [0xffffff, c[0]], speed: 380 + s * 90, dir: -Math.PI / 2, spread: 1.1, life: .5, tex: 'spark', align: true, size: .28, drag: .9, gravity: 600 });
        sc.sfx(t, 'stop', { p: 1 + s * .12 }); if (s >= 3) sc.sfx(t, 'impact', { v: .35 + s * .1 });
        if (s >= 3) sc.at(t, () => sc.shake(.18 * s)); if (s === 4) { sc.flash(t, 0xff3030, .35, .25); sc.tl.to(r3, { alpha: .55, duration: .15 }, t); }
        if (prev) sc.tl.to(prev, { opacity: 0, y: -90, scale: .7, duration: .16, ease: 'power2.in' }, t - .02);
        prev = svgWord(sc, t, 'STEP ' + s, { grad: c[1], y: ty, mode: 'slam', glow: c[2], glow2: c[2].replace(/[\d.]+\)$/, '.45)') });
      }
      const tEnd = .18 + (n - 1) * per;
      if (n === 5) { // the top step: gold burst, confetti, push-in
        sc.sfx(tEnd, 'chord', { kind: 'gold', d: 1.1 }); sc.sfx(tEnd, 'boom', { v: .8 }); sc.flash(tEnd, 0xffe070, .7, .4);
        sc.tl.to(r3, { alpha: 0, duration: .2 }, tEnd).to(r5, { alpha: .85, duration: .25 }, tEnd);
        sc.camera(tEnd, { zoom: 1.08, d: .5, ease: 'expo.out' }); sc.camera(tEnd + .9, { zoom: 1, d: .3 });
        sc.pburst(tEnd + .05, cx, sc.h * .2, { n: 70, colors: GOLD, speed: 700, life: 1.4, conf: true, tex: 'conf', gravity: 500, drag: .95, size: .5 });
        base.forEach((g, i) => sc.tl.to(g, { alpha: 0, duration: .2 }, tEnd + .9));
        sc.tl.to({}, { duration: tEnd + 1.25 }, 0);
      } else sc.tl.to({}, { duration: tEnd + .62 }, 0);
      sc.tl.addLabel('out', '>-.22'); sc.tl.to([dk, vg, r3, r5, ...base, ...parts], { alpha: 0, duration: .2 }, 'out'); if (prev) sc.tl.to(prev, { opacity: 0, duration: .2 }, 'out');
    }
  };

  /* ---------- tournament milestone / title: gold | rb ---------- */
  S.title = {
    variants: ['gold', 'rb'],
    build(sc, p) {
      const v = p.v || 'gold', rb = v === 'rb', cx = sc.w / 2, cy = sc.h * .44;
      const bg = sc.sprite(p.bg || 'bg_final', { cover: 1.2 }, sc.bg); bg.alpha = 0; const k0 = bg.scale.x;
      const dk = sc.rect(0x000000, 0, sc.bg); const r = rays(sc, rb ? 'raysRb' : 'raysGold', { y: cy, spin: rb ? .7 : .3 }); const vg = vig(sc, 0);
      sc.sfx(0, 'riser', { d: .5 }); sc.sfx(0, 'crowd', { d: 3, v: .6 });
      sc.fade(0, bg, 1, .4); sc.tl.to(bg.scale, { x: k0 / 1.2, y: k0 / 1.2, duration: 3.4, ease: 'power2.out' }, 0);
      sc.fade(0, dk, .3, .3); sc.fade(0, vg, .6, .4);
      sc.key(.5);
      sc.flash(.5, 0xffffff, .8, .35); sc.sfx(.5, 'boom'); sc.sfx(.52, 'chord', { kind: rb ? 'rainbow' : 'gold' }); sc.at(.5, () => sc.shake(.8));
      sc.fade(.5, r, .5, .3); sc.fade(.5, dk, .45, .3);
      /* v1.6.22: the owner's logo picture (img/logo/) in place of the drawn word, when one is given and loaded */
      if (!(p.logo && FX.img[p.logo] && sc.logoAssemble(.5, p.logo, { y: cy, mode: 'merge', glint: .5, hold: 1.8 })))
      svgWord(sc, .5, p.text || '優勝', { grad: rb ? 'rb' : 'gold', y: 44, mode: 'slam', italic: false, glow: rb ? 'rgba(255,120,220,.8)' : 'rgba(255,190,40,.9)', glow2: rb ? 'rgba(120,80,255,.5)' : 'rgba(255,120,0,.5)' });
      subText(sc, 1.0, p.sub, { y: 57 });
      sc.ring(.5, cx, cy, { r: 440, d: .7, color: rb ? 0xffffff : 0xffc928, amp: 30 });
      sc.emit(.55, 2.8, 90, ember(sc, rb ? RB : GOLD, { top: true, sp: 240, tex: 'conf', g: 140, wob: 90, life: 2.6 }));
      sc.tl.to({}, { duration: 3.6 }, 0);
    }
  };

  /* ---------- 激アツ gimmick: drop | burn ---------- */
  S.gekiatsu = {
    variants: ['drop', 'burn'],
    build(sc, p) {
      const v = p.v || pick(this.variants), cx = sc.w / 2, hy = sc.h * .3, ty = 58;
      const dk = sc.rect(0x0a0000, 0, sc.bg); const vg = vig(sc, 0); vg.tint = 0xff2000;
      const hoop = sc.sprite('hoop', { w: Math.min(sc.w * .86, 420), x: cx, y: -sc.h * .3 }, sc.mid);
      const word = (t, mode) => svgWord(sc, t, p.text || '激アツ', { grad: 'hot', y: ty, mode });
      const lamps = (t0, d) => [[.08, .06], [.92, .06]].forEach(([fx, fy], i) => {
        const b = sc.sprite('beam', { x: sc.w * fx, y: sc.h * fy, blend: 'add', tint: 0xff1a00 }, sc.fg); b.anchor.set(.5, 0); b.scale.set(3, sc.h * .9 / 512); b.alpha = 0;
        sc.tl.to(b, { alpha: .75, duration: .1 }, t0).to(b, { rotation: (i ? -1 : 1) * Math.PI * 2 * d * 1.6, duration: d, ease: 'none' }, t0).to(b, { alpha: 0, duration: .2 }, t0 + d - .2);
        const g = sc.sprite('glow', { x: sc.w * fx, y: sc.h * fy, blend: 'add', tint: 0xff3000 }, sc.fg); g.scale.set(.9); g.alpha = 0; sc.tl.to(g, { alpha: 1, duration: .12, yoyo: true, repeat: Math.round(d / .12) - 1 }, t0);
      });
      const land = (t) => {
        sc.sfx(t, 'boom', { v: 1.1 }); sc.sfx(t, 'metal', { f: 140, v: 1 }); sc.at(t, () => sc.shake(1)); sc.flash(t, 0xffffff, .6, .3);
        sc.ring(t, cx, hy + sc.h * .12, { r: 380, d: .6, color: 0xff5a00, amp: 30, flat: .45 });
        sc.pburst(t, cx, hy + sc.h * .13, { n: 60, colors: [0xffffff, 0xffd060, 0xff6a00], speed: 900, dir: Math.PI / 2, spread: 1.3, life: .7, tex: 'spark', align: true, size: .35, drag: .92, gravity: 900 });
      };
      if (v === 'drop') {
        sc.fade(0, dk, .8, .15); sc.fade(0, vg, .9, .2); sc.sfx(0, 'riser', { d: .55 }); lamps(0, 2.2);
        sc.key(.5);
        sc.tl.to(hoop, { y: hy, duration: .5, ease: 'bounce.out' }, .5); land(.72);
        sc.sfx(.95, 'impact'); sc.sfx(.97, 'chord', { kind: 'red' }); word(.95, 'slam');
        sc.emit(1.0, 1.2, 90, () => fire(sc, cx + rnd(-sc.w * .45, sc.w * .45), sc.h * (ty / 100) + rnd(10, 50), { speed: rnd(160, 320), life: rnd(.35, .6), size: rnd(.3, .6) }));
        sc.tl.to(hoop, { y: -sc.h * .35, duration: .35, ease: 'back.in(1.6)' }, 2.25); sc.sfx(2.25, 'whoosh', { d: .3 });
        sc.tl.to({}, { duration: 2.7 }, 0);
      } else {
        sc.fade(0, dk, .92, .12); sc.fade(0, vg, .9, .3); sc.sfx(0, 'fire', { d: 1.2 }); sc.sfx(0, 'riser', { d: .8 });
        sc.emit(0, 2.3, 110, () => fire(sc, rnd(-20, sc.w + 20), sc.h + 20, { speed: rnd(600, 1000), life: rnd(.6, 1.1), size: rnd(.8, 1.5) }));
        sc.camera(0, { zoom: 1.06, d: .8, ease: 'power2.in' });
        sc.lightning(.55, sc.w * .12, -20, sc.w * .2, sc.h * .75, { color: 0xff3b3b, w: 3.5, d: .3, flicker: 4 });
        sc.lightning(.7, sc.w * .88, -20, sc.w * .8, sc.h * .75, { color: 0xff3b3b, w: 3.5, d: .3, flicker: 4 }); sc.sfx(.55, 'zap'); sc.sfx(.7, 'thunder', { v: .7 });
        sc.key(.85);
        word(.85, 'merge'); sc.sfx(.85, 'boom'); sc.sfx(.87, 'chord', { kind: 'red' }); sc.flash(.85, 0xff6020, .7, .35); sc.at(.85, () => sc.shake(.8)); sc.camera(.85, { zoom: 1, d: .4, ease: 'expo.out' });
        sc.ring(.85, cx, sc.h * ty / 100, { r: 420, d: .7, color: 0xff3000, amp: 30 }); lamps(.9, 1.6);
        sc.tl.to(hoop, { y: hy, duration: .45, ease: 'bounce.out' }, 1.25); land(1.45);
        sc.tl.to(hoop, { y: -sc.h * .35, duration: .35, ease: 'back.in(1.6)' }, 2.45); sc.sfx(2.45, 'whoosh', { d: .3 });
        sc.tl.to({}, { duration: 2.9 }, 0);
      }
    }
  };

  /* ---------- PUSH press: lv 1..5 ---------- */
  S.push = {
    build(sc, p) {
      const lv = p.lv || 3, x = p.x ?? sc.w / 2, y = p.y ?? sc.h * .82;
      const col = [0, 0x2f7bff, 0x22b455, 0xff3030, 0xffc928, 0xffffff][lv];
      sc.sfx(0, 'impact', { v: .5 + lv * .1 }); sc.at(0, () => sc.shake(.2 + lv * .08));
      sc.ring(0, x, y, { r: 120 + lv * 40, d: .4, color: col, amp: 10 + lv * 4, distort: lv >= 3 });
      sc.pburst(0, x, y, { n: 16 + lv * 10, colors: lv === 5 ? RB : [col, 0xffffff], speed: 400 + lv * 120, life: .5, tex: 'spark', align: true, size: .25, drag: .9 });
      if (lv >= 4) sc.pillar(0, x, { y, w: 120, color: lv === 5 ? 0xffffff : 0xffcf40, d: .45 });
      if (lv === 5) sc.flash(0, 0xffffff, .5, .25);
      sc.tl.to({}, { duration: .5 }, 0);
    }
  };

  /* ---------- REVIVE (black screen comeback): slit | rewind ---------- */
  S.revive = {
    variants: ['slit', 'rewind'],
    build(sc, p) {
      /* v1.6.12: the rewind variant whenever Codex's rewind clip can play (it was one variant in two) */
      const v = p.v || (S.clip?.ready?.('rewind') ? 'rewind' : pick(this.variants)), x = p.x ?? sc.w / 2, y = p.y ?? sc.h / 2, cx = sc.w / 2, cy = sc.h * .4;
      /* p.gold: the tile comes back gold (a hit), so the light after the key is gold, not rainbow (Codex's review, v1.6.5) */
      const gd = !!p.gold, C = gd ? GOLD : RB;
      const blk = sc.rect(0x000000, 0, sc.top); const r = rays(sc, gd ? 'raysGold' : 'raysRb', { y: cy, spin: .9, k: 2.4 }); const vg = vig(sc, 0);
      if (v === 'slit') {
        // blackout, a heartbeat, then the picture switches back on like an old TV: a thin line opens up
        sc.tl.to(blk, { alpha: 1, duration: .25 }, 0); sc.sfx(0, 'drop'); sc.sfx(.5, 'heart'); sc.sfx(.95, 'heart');
        const line = new P.Graphics().rect(-sc.w, -1.5, sc.w * 2, 3).fill(0xffffff); line.position.set(cx, sc.h / 2); line.alpha = 0; line.blendMode = 'add'; sc.top.addChild(line);
        sc.tl.set(line, { alpha: 1 }, 1.35).fromTo(line.scale, { x: 0 }, { x: 1, duration: .18, ease: 'expo.out' }, 1.35); sc.sfx(1.35, 'glint', { f: 2400 });
        sc.key(1.7);
        sc.tl.to(line.scale, { y: sc.h / 3, duration: .12, ease: 'power2.in' }, 1.7).to(line, { alpha: 0, duration: .25 }, 1.82).set(blk, { alpha: 0 }, 1.8);
      } else if (S.clip && S.clip.use(sc, S.clip.clips.rewind, { until: 1.75, fail: t => sc.speedlines(t, Math.max(.2, 1.6 - t), { color: 0xffffff, alpha: .4, n: 50, inner: .05 }) })) {
        /* v1.6.10: Codex's rewind-intro (演出改善提案/rewind, 1.75 s, silent) covers the start: the shot hits the rim at 0.267 s, the clock
           and the ball run back from 0.88 s and the ball drops in at 1.56 s. The sounds up to the drop are Codex's cues (rewind.js); the key
           at 1.7 s and the light, logo and line from 1.75 s stay the scene's own. Short effects, less motion, a clip not loaded or refused
           at load keep the drawn rewind below; a play() refused in the scene puts the speed lines back. */
        sc.tl.set(blk, { alpha: 1 }, 0);
        for (const [t, n, o] of [[0, 'whoosh', { d: .21, v: .28 }], [.267, 'metal', { f: 526, v: .85 }], [.88, 'whoosh', { d: .45, up: false }], [.91, 'tick'], [1.05, 'tick'], [1.16, 'tick'], [1.24, 'tick'], [1.3, 'tick'], [1.33, 'glint'], [1.56, 'swish']]) sc.sfx(t, n, o || {});
        sc.key(1.7); sc.tl.set(blk, { alpha: 0 }, 1.7);
      } else {
        // the picture glitches and runs backwards (RGB split + reverse speed lines), then snaps to rainbow
        sc.tl.to(blk, { alpha: .7, duration: .2 }, 0); sc.sfx(0, 'drop');
        if (FX.camEl) { sc.domCam(.2, { filter: 'grayscale(1) contrast(1.4)', d: .1 }); }
        if (FX.filters && FX.filters.RGBSplitFilter && !FX.opts.reduce) { const f = new FX.filters.RGBSplitFilter({ red: { x: -8, y: 0 }, green: { x: 0, y: 3 }, blue: { x: 8, y: 0 } }); sc.at(.3, () => { sc.cam.filters = [...(sc.cam.filters || []), f]; }); sc.at(1.7, () => { sc.cam.filters = (sc.cam.filters || []).filter(z => z !== f); }); }
        sc.speedlines(.3, 1.3, { color: 0xffffff, alpha: .4, n: 50, inner: .05 });
        for (let i = 0; i < 6; i++) { sc.sfx(.35 + i * .2, 'tick'); sc.at(.35 + i * .2, () => sc.shake(.12)); }
        sc.camera(.3, { zoom: .92, rot: -.05, d: 1.3, ease: 'power1.in' });
        sc.key(1.7);
        sc.tl.set(blk, { alpha: 0 }, 1.7); if (FX.camEl) sc.domCam(1.7, { filter: 'none', d: .1 }); sc.camera(1.7, { zoom: 1, rot: 0, d: .4, ease: 'expo.out' });
      }
      const T = 1.75;
      if((function reviveOverlay(sc,p,T){
  const api=window.Encore, items=p.upgrades;
  if(!api||!Array.isArray(items)||items.length<1||items.length>8)return false;
  const kind=items.some(row=>row[2]==='虹')?'rain':'gold';
  if(!api.ready(kind))return false;
  const c=document.createElement('canvas'),args={items,title:items.length===1?"大逆転":undefined},clock={t:0}; /* v1.6.16: Codex combined/revive.patch, one line too */
  c.width=540;c.height=960;
  c.style.cssText='position:absolute;inset:0;width:100%;height:100%;object-fit:contain;background:#030614;visibility:hidden;pointer-events:none';
  const {key,duration}=api.timing(kind,args);
  const still=FX.opts.calm||FX.opts.flashSafe; /* v1.6.20: the game's own setting, not the device's reduce motion */
  const paint=()=>api.draw(c,kind,clock.t,args);
  clock.t=key;
  if(still)api.draw(c,kind,duration-.01,{...args,still:true});else paint();
  sc.dom.appendChild(c);
  // Keep the original rewind intro, 1.7s key, stopTile and single onKey. Only replace the outcome.
  sc.tl.set(c,{visibility:'visible'},T);
  if(!still)for(const [pos,name,opt] of api.cues(kind,args))if(pos>=key)sc.sfx(T+pos-key,name,opt||{});
  sc.tl.to(clock,{t:duration,duration:still?1.8:duration-key,ease:'none',onUpdate:still?undefined:paint},T);
  return true;
})(sc,p,T))return;
      sc.tl.to(r, { alpha: .75, duration: .15 }, T).to(vg, { alpha: .75, duration: .2 }, T);
      sc.sfx(T, 'boom', { v: 1.1 }); sc.sfx(T + .02, 'chord', { kind: gd ? 'gold' : 'rainbow', d: 2 }); sc.flash(T, 0xffffff, 1, .55); sc.at(T, () => sc.shake(1));
      sc.ring(T, x, y, { r: 300, d: .7, color: 0xffffff, amp: 34 }); sc.pillar(T, x, { y, w: 160, color: 0xffffff, d: .9 });
      sc.pburst(T, x, y, { n: 130, colors: C, speed: 1100, life: 1.2, size: .28, gravity: 260 });
      sc.logoAssemble(T + .1, p.logo || 'comeback', { y: cy, mode: 'merge', glint: .5, hold: 1.6 });
      sc.emit(T + .1, 1.8, 50, ember(sc, C, { top: true, sp: 220, tex: 'conf', g: 120, wob: 80, life: 2.2 }));
      subText(sc, T + .45, p.sub); sc.tl.to({}, { duration: T + 2.5 }, 0);
    }
  };

  /* ---------- DRAFT: spotlights + camera flashes; pick1 adds the rainbow finale ---------- */
  S.draft = {
    build(sc, p) {
      const cx = sc.w / 2, cy = sc.h * .3, top = p.pick === 1, logo = p.logo || (top ? 'pick1' : 'round1');
      const dk = sc.rect(0x000000, 0, sc.bg); sc.tl.set(dk, { alpha: .85 }, 0); const vg = vig(sc, 0);
      sc.sfx(0, 'crowd', { d: 3, v: .5 });
      // three spotlights sweep, then converge
      const spots = [0, 1, 2].map(i => { const s = sc.sprite('beam', { x: sc.w * (.2 + .3 * i), y: -20, blend: 'add', tint: 0xfff2c0 }, sc.bg); s.anchor.set(.5, 0); s.scale.set(2.2, sc.h * 1.3 / 512); s.alpha = .55; s.rotation = rnd(-.5, .5); return s; });
      spots.forEach((s, i) => sc.tl.to(s, { rotation: `+=${i % 2 ? .7 : -.7}`, duration: .5, ease: 'sine.inOut', yoyo: true, repeat: 1 }, 0).to(s, { rotation: Math.atan2(-(sc.w / 2 - s.x), sc.h * .55), duration: .3, ease: 'power3.out' }, 1.0));
      sc.sfx(1.0, 'riser', { d: .4 });
      sc.key(1.3);
      sc.tl.to(spots, { alpha: 0, duration: .3 }, 1.4).to(dk, { alpha: .82, duration: .2 }, 1.3).to(vg, { alpha: .8, duration: .2 }, 1.3);
      sc.sfx(1.3, 'boom'); sc.sfx(1.32, 'chord', { kind: top ? 'rainbow' : 'gold', d: 2 }); sc.sfx(1.35, 'crowd', { d: 3, v: 1 });
      sc.flash(1.3, 0xffffff, 1, .5); sc.at(1.3, () => sc.shake(1));
      // camera flashes from the press row
      sc.emit(1.4, 2.2, 14, () => { const fx = rnd(0, sc.w), fy = rnd(sc.h * .55, sc.h); const g = sc.sprite('glow', { x: fx, y: fy, blend: 'add' }, sc.mid); g.scale.set(rnd(.4, .9)); window.gsap.to(g, { alpha: 0, duration: .25, ease: 'power2.out' }); });
      const r = rays(sc, top ? 'raysRb' : 'raysGold', { y: cy, spin: .35, k: 2.3 }); sc.tl.to(r, { alpha: top ? .7 : .8, duration: .2 }, 1.3);
      sc.ring(1.3, cx, cy, { r: 440, d: .8, color: top ? 0xffffff : 0xffd23a, amp: 34 });
      sc.logoAssemble(1.35, logo, { y: cy, mode: top ? 'depth' : 'merge', glint: .5, hold: 2 });
      if (p.name) sc.text(1.75, p.name, { cls: top ? 'rb' : 'gold', y: 50, fit: 52, mode: 'slam', stagger: .05 });
      if (p.team) subText(sc, 2.2, p.team, { y: 60 });
      sc.pburst(1.3, cx, cy, { n: 120, colors: top ? RB : GOLD, speed: 1100, life: 1.2, size: .28, gravity: 300 });
      sc.emit(1.4, 2.4, top ? 90 : 50, ember(sc, top ? RB : GOLD, { top: true, sp: 220, tex: 'conf', g: 120, wob: 90, life: 2.4 }));
      sc.tl.to({}, { duration: 4.2 }, 0);
    }
  };

  /* ---------- LEGEND card: golden colonnade ---------- */
  S.legend = {
    build(sc, p) {
      const cx = sc.w / 2, cy = sc.h * .3; const dk = sc.rect(0x000000, 0, sc.bg); sc.fade(0, dk, .8, .2); const vg = vig(sc, 0);
      sc.sfx(0, 'riser', { d: 1 });
      // five gold pillars rise from left and right towards the centre, one after another
      [0, 4, 1, 3, 2].forEach((k, i) => { const t = .12 * i, x = sc.w * (.1 + .2 * k); sc.pillar(t, x, { y: sc.h * .7, w: k === 2 ? 220 : 110, color: 0xffcf40, d: 1.4 }); sc.sfx(t, 'metal', { f: 220 + i * 55, v: .4 }); });
      sc.camera(0, { zoom: 1.08, y: sc.h * .45, d: 1, ease: 'power2.inOut' });
      sc.key(.95);
      const r = rays(sc, 'raysGold', { y: cy, spin: .2, k: 2.3 }); sc.tl.to(r, { alpha: .85, duration: .25 }, .95).to(vg, { alpha: .8, duration: .25 }, .95);
      sc.sfx(.95, 'boom'); sc.sfx(.97, 'chord', { kind: 'gold', d: 2.2 }); sc.flash(.95, 0xffe080, .8, .5); sc.at(.95, () => sc.shake(.8));
      sc.camera(.95, { zoom: 1, y: sc.h / 2, d: 1.2, ease: 'power2.out' });
      [0, .12].forEach((d, i) => sc.ring(.95 + d, cx, cy, { r: 380 + i * 140, d: .8, color: i ? 0xffffff : 0xffd23a, distort: !i, amp: 30 }));
      sc.logoAssemble(1.0, p.logo || 'legend', { y: cy, mode: 'merge', glint: .55, hold: 2 });
      sc.pburst(.95, cx, cy, { n: 100, colors: GOLD, speed: 1000, life: 1.2, size: .3, gravity: 330 });
      sc.emit(1, 2.4, 40, ember(sc, GOLD, { sp: 150, life: 2.6 }));
      subText(sc, 1.5, p.sub, { y: 48 }); sc.tl.to({}, { duration: 3.6 }, 0);
    }
  };

  /* ---------- GOAT card: the premium of premiums ---------- */
  S.goat = {
    build(sc, p) {
      const cx = sc.w / 2, cy = sc.h * .3; const blk = sc.rect(0x000000, 0, sc.bg); const vg = vig(sc, 0);
      // 1) total silence and darkness, two heartbeats, the card trembles
      sc.tl.to(blk, { alpha: 1, duration: .3 }, 0); sc.sfx(0, 'silence', { d: 1.3 }); sc.sfx(.35, 'heart'); sc.sfx(.85, 'heart');
      if (FX.camEl) { sc.domCam(0, { filter: 'brightness(.25)', d: .3 }); }
      // 2) gold and rainbow lightning strike the centre
      [[1.2, .2, 0xffd23a], [1.4, .8, 0xd9b3ff], [1.55, .5, 0xffffff]].forEach(([t, fx, c]) => { sc.lightning(t, sc.w * fx, -20, cx, cy + 40, { color: c, w: 5, d: .35, flicker: 6 }); sc.sfx(t, 'thunder', { v: .9 }); sc.flash(t, c, .5, .2); sc.at(t, () => sc.shake(.6)); });
      const cr = sc.cracks(1.55, cx, cy + 40, { color: 0xffe9a0, d: .3, n: 22 });
      sc.key(1.95);
      // 3) the world shatters, the rainbow tunnel opens and the logo comes from depth
      sc.tl.to(cr, { alpha: 0, duration: .05 }, 1.95); if (FX.camEl) sc.domCam(1.95, { filter: 'none', d: .2 });
      sc.tl.set(blk, { alpha: .65 }, 1.95); sc.shatter(1.95, pane('#000', 'rgba(255,230,160,.8)', 40), { w: sc.w, h: sc.h, ix: cx, iy: cy, force: 1800, cols: 7, rows: 12, layer: sc.top, fadeAt: 1.1, gravity: 1600 });
      sc.sfx(1.95, 'glass', { v: 1.3 }); sc.sfx(1.95, 'boom', { v: 1.3 }); sc.at(1.95, () => { sc.shake(1.2); FX.A.bgm('premium'); });
      const t1 = rays(sc, 'raysRb', { y: cy, spin: .9, k: 2.6 }); const t2 = rays(sc, 'raysGold', { y: cy, spin: -.4, k: 2.4 });
      sc.tl.to(t1, { alpha: .7, duration: .2 }, 1.95).to(t2, { alpha: .5, duration: .2 }, 1.95).to(vg, { alpha: .8, duration: .2 }, 1.95);
      sc.flash(1.95, 0xffffff, 1, .7); sc.zoomBlur(1.95, cx, cy, .45, .8);
      [0, .1, .2, .3].forEach((d, i) => sc.ring(1.95 + d, cx, cy, { r: 300 + i * 120, d: .9, color: RB[(i * 2) % 7], distort: i === 0, amp: 44 }));
      sc.pburst(1.95, cx, cy, { n: 180, colors: RB, speed: 1400, life: 1.5, size: .3, gravity: 220 });
      sc.pburst(2.0, cx, cy, { n: 40, colors: GOLD, speed: 700, life: 1.8, tex: 'star', size: .42, gravity: 260 });
      sc.logoAssemble(2.05, p.logo || 'goat', { y: cy, mode: 'depth', glint: .6, hold: 3 });
      const tr = sc.sprite('trophy', { x: cx, y: cy + sc.h * .2, h: sc.h * .17 }, sc.mid); tr.alpha = 0; sc.tl.fromTo(tr, { alpha: 0, y: sc.h * 1.1 }, { alpha: 1, y: cy + sc.h * .21, duration: .6, ease: 'back.out(1.4)' }, 2.5); sc.sfx(2.5, 'metal', { f: 392 });
      sc.emit(2.1, 3, 90, ember(sc, RB, { top: true, sp: 260, tex: 'conf', g: 140, wob: 90, life: 2.6 }));
      sc.sfx(2.6, 'crowd', { d: 3, v: 1 });
      subText(sc, 2.9, p.sub, { y: 56 });
      sc.tl.call(() => FX.A.stopBgm(1.2), null, 5.3); sc.tl.to({}, { duration: 5.6 }, 0);
    }
  };
})();
