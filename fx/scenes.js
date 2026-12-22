/* HOOP LIFE scene scripts. Each: FX.scenes[name] = { build(sc, p), variants?, fallback? }
   p.v selects a variant; omitted -> random among variants. */
(() => {
  'use strict';
  const FX = window.FX, P = window.PIXI; const S = FX.scenes; const rnd = FX.rnd, pick = FX.pick;
  const GOLD = [0xfff3b0, 0xffd23a, 0xffb000, 0xffe680, 0xffffff], RB = [0xff4d4d, 0xffa200, 0xffe600, 0x3ddc6f, 0x36a8ff, 0x8a5cff, 0xff4dd2], RED = [0xff3030, 0xff7a6a, 0xffd0c8];

  /* extra textures (rays) */
  // one step per texture, so the game can rest between them; sceneTex() makes them all at once
  const mk = (cols, n, soft) => { const c = document.createElement('canvas'); c.width = c.height = 1024; const g = c.getContext('2d'); g.translate(512, 512);
      for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + Math.random() * .04, base = Math.PI / n * (soft ? .8 : .62) * (.6 + Math.random() * .7); g.fillStyle = cols[i % cols.length];
        for (const [kw, al] of [[1, .14], [.75, .2], [.5, .3], [.28, .55], [.1, .8]]) { g.globalAlpha = al; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 720, a - base * kw, a + base * kw); g.closePath(); g.fill(); } }
      g.globalAlpha = 1;
      const r = g.createRadialGradient(0, 0, 0, 0, 0, 512); r.addColorStop(0, 'rgba(0,0,0,0)'); r.addColorStop(.18, 'rgba(0,0,0,0)'); r.addColorStop(1, 'rgba(0,0,0,1)'); g.globalCompositeOperation = 'destination-out'; g.fillStyle = r; g.fillRect(-512, -512, 1024, 1024);
      return P.Texture.from(c); };
  FX.sceneTexs = [
    () => FX.tex.raysGold = mk(['rgba(255,214,90,.95)', 'rgba(255,170,20,.55)'], 36),
    () => FX.tex.raysRb = mk(['#ff4d4d', '#ffa200', '#ffe600', '#3ddc6f', '#36a8ff', '#8a5cff', '#ff4dd2'], 42, true),
    () => FX.tex.raysRed = mk(['rgba(255,60,50,.9)', 'rgba(120,0,0,.6)'], 30),
    () => FX.tex.raysWhite = mk(['rgba(255,255,255,.9)', 'rgba(200,230,255,.4)'], 48),
    // vignette
    () => { const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'); const r = g.createRadialGradient(256, 256, 120, 256, 256, 362); r.addColorStop(0, 'rgba(0,0,0,0)'); r.addColorStop(1, 'rgba(0,0,0,1)'); g.fillStyle = r; g.fillRect(0, 0, 512, 512); FX.tex.vig = P.Texture.from(c); }
  ];
  FX.sceneTex = () => FX.sceneTexs.forEach(f => f());
  const rays = (sc, tex, o = {}) => { const s = sc.sprite(tex, { blend: o.blend || 'add' }, o.layer || sc.bg); const k = Math.hypot(sc.w, sc.h) / 1024 * (o.k || 2.1); s.scale.set(k); s.alpha = 0; s.position.set(o.x ?? sc.w / 2, o.y ?? sc.h / 2);
    const k2 = { u: (dt) => { s.rotation += dt * (o.spin ?? .35); } }; sc.kill.push(k2); return s; };
  const vig = (sc, a = .85) => { const s = sc.sprite('vig', {}, sc.top); s.width = sc.w * 1.3; s.height = sc.h * 1.3; s.alpha = a; return s; };
  const at = (pos, d) => typeof pos === 'number' ? pos + d : `${pos}+=${d}`;
  const ember = (sc, cols, o = {}) => () => { const p = FX.pick; const x = rnd(0, sc.w), y = o.top ? -10 : sc.h + 10; sc.burst(x, y, { n: 1, colors: cols, speed: o.sp || 220, dir: o.top ? Math.PI / 2 : -Math.PI / 2, spread: .35, size: rnd(.15, .4), life: o.life || 2.2, tex: o.tex || 'dot', drag: .995, wob: o.wob ?? 40, gravity: o.g || 0, layer: o.layer }); };

  /* =========================================================
     1) reel stop per tier: p = {x,y,w,h (tile rect), tier: 1..6}
     ========================================================= */
  S.stop = {
    build(sc, p) {
      const x = p.x ?? sc.w / 2, y = p.y ?? sc.h / 2, tier = p.tier ?? 1, tw = p.w || 80, th = p.h || 110;
      sc.p.domShake = tier >= 4;
      if (tier <= 2) { // normal: crisp small spark, very short
        sc.sfx(0, 'stop', { p: 1 + tier * .1 });
        sc.pburst(0, x, y + th * .2, { n: 10, colors: [0xffffff, 0xbcd6ff], speed: 260, life: .35, tex: 'spark', align: true, size: .22, drag: .9 });
        sc.ring(0, x, y, { r: 70, d: .3, color: 0x9cc4ff, distort: false, alpha: .7 });
        sc.tl.to({}, { duration: .32 });
        return;
      }
      if (tier === 3) { // blue/green: double ring + upward sparkles
        sc.sfx(0, 'stop', { p: 1.3 }); sc.sfx(.02, 'glint', { f: 2200 });
        sc.ring(0, x, y, { r: 110, d: .4, color: 0x3ddc6f, distort: false }); sc.ring(.07, x, y, { r: 70, d: .35, color: 0xffffff, distort: false });
        sc.pburst(0, x, y, { n: 18, colors: [0x3ddc6f, 0xb9ffd9, 0xffffff], speed: 300, life: .55, tex: 'star', size: .16, gravity: -200 });
        sc.tl.to({}, { duration: .45 }); return;
      }
      if (tier === 4) { // RED: lightning strike from top onto the tile + red ground ring
        sc.sfx(0, 'zap'); sc.sfx(.12, 'thunder', { v: .45 }); sc.sfx(.12, 'stop', { p: .8 });
        sc.lightning(0, x + rnd(-40, 40), -20, x, y, { color: 0xff3b3b, w: 3.2, d: .3, flicker: 4 });
        sc.flash(.12, 0xff2020, .35, .25);
        sc.ring(.12, x, y, { r: 150, d: .45, color: 0xff3030, amp: 14, wl: 80, ft: .5 });
        sc.pburst(.12, x, y, { n: 26, colors: RED, speed: 520, life: .5, tex: 'spark', align: true, size: .3, drag: .9, gravity: 600 });
        sc.at(.12, () => sc.shake(.45)); sc.tl.to({}, { duration: .7 }, 0); return;
      }
      if (tier === 5) { // GOLD: punch-in on tile, pillar, gold shockwave w/ distortion, coins
        sc.domCam(0, { zoom: 1.07, origin: `${x}px ${y}px`, d: .16, ease: 'power4.out' }); sc.domCam(.5, { zoom: 1, d: .45, ease: 'power2.inOut' });
        sc.sfx(0, 'impact', { v: .8 }); sc.sfx(.02, 'metal', { f: 330, v: .8 }); sc.sfx(.15, 'coin'); sc.sfx(.2, 'glint');
        const pl = sc.pillar(0, x, { y, w: tw * 1.6, color: 0xffcf40, d: .8 });
        sc.ring(0, x, y, { r: 240, d: .55, color: 0xffd23a, amp: 22, wl: 120 }); sc.ring(.08, x, y, { r: 130, d: .45, color: 0xffffff, distort: false });
        sc.pburst(0, x, y, { n: 60, colors: GOLD, speed: 640, life: .9, tex: 'dot', size: .26, gravity: 300 });
        sc.pburst(0, x, y, { n: 14, colors: GOLD, speed: 360, life: 1, tex: 'star', size: .3, gravity: 500, spinK: 1.5 });
        sc.flash(0, 0xffd070, .45, .35); sc.at(0, () => sc.shake(.5));
        sc.tl.to({}, { duration: 1.05 }, 0); return;
      }
      // RAINBOW (6): darken all but tile, slowmo, rainbow pillar, prism rings, star rain
      const dk = sc.rect(0x000000, 0, sc.bg); const hole = new P.Graphics().roundRect(x - tw / 2 - 8, y - th / 2 - 8, tw + 16, th + 16, 14).fill(0xffffff);
      sc.fade(0, dk, .78, .12); sc.sfx(0, 'drop'); sc.sfx(.35, 'boom', { v: .9 }); sc.sfx(.38, 'chord', { kind: 'rainbow', d: 1.6 });
      sc.domCam(0, { zoom: 1.1, origin: `${x}px ${y}px`, d: .35, ease: 'power2.out' }); sc.domCam(1.2, { zoom: 1, d: .5, ease: 'power2.inOut' });
      const r1 = rays(sc, 'raysRb', { x, y, k: 1.4, spin: .6 }); sc.tl.to(r1, { alpha: .9, duration: .25 }, .35).to(r1, { alpha: 0, duration: .6 }, 1.15);
      sc.pillar(.35, x, { y, w: tw * 2.2, color: 0xffffff, d: 1 });
      sc.flash(.35, 0xffffff, .8, .5); sc.at(.35, () => sc.shake(.8));
      [0, .1, .2].forEach((d, i) => sc.ring(.35 + d, x, y, { r: 200 + i * 90, d: .7, color: RB[i * 2], distort: i === 0, amp: 30 }));
      sc.pburst(.35, x, y, { n: 90, colors: RB, speed: 800, life: 1.1, size: .28, gravity: 250 });
      sc.tl.call(() => sc.burst(x, y, { n: 24, colors: RB, speed: 420, life: 1.3, tex: 'star', size: .35, gravity: 300 }), null, .37);
      sc.emit(.4, 1, 60, ember(sc, RB, { top: true, sp: 260, tex: 'conf', g: 120, wob: 80, life: 2 }));
      sc.fade(1.1, dk, 0, .4);
      sc.tl.to({}, { duration: 1.6 }, 0);
    }
  };

  /* =========================================================
     2) GOLD big cut-in: p = {logo, sub, pl}  variants: crack | charge | cutin
     ========================================================= */
  S.gold = {
    variants: ['crack', 'charge', 'cutin'],
    build(sc, p) {
      /* v1.6.12: a skill's gold growth always gets the play scene of fx/gold-drive.js when it can (it was one variant in three); crack and
         charge stay for the other gold cut-ins and for a play scene that cannot run */
      const v = p.v || (!p.noDrive && S.goldDrive?.accepts(p) ? 'cutin' : pick(this.variants)), cx = sc.w / 2, cy = sc.h * .42, logo = p.logo || 'big_growth';
      // the cut-in for one skill is the 2.5D play scene of fx/gold-drive.js when its picture is ready (otherwise the cut-in below)
      /* v1.6.9: noDrive when the courtside reach has just shown the same skill's play (Codex's courtside README) */
      if (v === 'cutin' && !p.noDrive && S.goldDrive?.accepts(p)) return S.goldDrive.build(sc, p);
      const bg = sc.sprite(p.bg || 'bg_final', { cover: 1.15 }, sc.bg); bg.alpha = 0; bg.tint = 0x8a6a30;
      const r = rays(sc, 'raysGold', { y: cy, spin: .25 }); const vg = vig(sc, 0);
      const blk = sc.rect(0x000000, 0, sc.top);
      const tail = (t0) => { // shared afterglow (different per variant before this)
        sc.emit(t0, 2, 26, ember(sc, GOLD, { sp: 140, life: 2.6 }));
        if (p.sub) { const s = sc.text(at(t0, .25), p.sub, { cls: 'sub', y: 64, mode: 'type', stagger: .03 }); }
        sc.tl.to([bg, r, vg], { alpha: 0, duration: .35 }, at(t0, 2.1));
      };
      if (v === 'crack') {
        // black, heartbeat, golden cracks spread, glass shatters -> gold world + logo strips merge + shockwave
        sc.tl.set(blk, { alpha: .92 }, 0); sc.sfx(0, 'heart'); sc.sfx(.25, 'glass', { v: .35 });
        const cr = sc.cracks(.25, cx, cy, { color: 0xffd23a, d: .55, n: 16 }); sc.at(.25, () => sc.shake(.2));
        sc.sfx(.62, 'heart');
        sc.key(.95);
        sc.sfx(.95, 'glass', { v: 1 }); sc.sfx(.95, 'boom'); sc.sfx(1.0, 'chord', { kind: 'gold' });
        sc.tl.to(cr, { alpha: 0, duration: .05 }, .95);
        // shatter the black pane: render a black texture with gold edge
        const pane = FX.memo('pane_goldcrack', () => { const c = document.createElement('canvas'); c.width = 256; c.height = 456; const g = c.getContext('2d'); g.fillStyle = '#050505'; g.fillRect(0, 0, 256, 456); g.strokeStyle = 'rgba(255,210,58,.9)'; g.lineWidth = 2; for (let i = 0; i < 30; i++) { g.beginPath(); g.moveTo(rnd(0, 256), rnd(0, 456)); g.lineTo(rnd(0, 256), rnd(0, 456)); g.stroke(); } return P.Texture.from(c); });
        sc.tl.set(blk, { alpha: 0 }, .95);
        sc.shatter(.95, pane, { w: sc.w, h: sc.h, ix: cx, iy: cy, force: 1300, cols: 6, rows: 10, layer: sc.top, fadeAt: .9 });
        sc.tl.to(bg, { alpha: 1, duration: .1 }, .95).to(r, { alpha: .9, duration: .2 }, .95).to(vg, { alpha: .8, duration: .2 }, .95);
        sc.flash(.95, 0xffe070, .9, .45); sc.at(.95, () => sc.shake(.9)); sc.ring(.95, cx, cy, { r: 420, d: .8, color: 0xffd23a, amp: 34, wl: 170 });
        sc.camera(.95, { zoom: 1.12, d: .08, ease: 'power4.out' }); sc.camera(1.05, { zoom: 1, d: 1.6, ease: 'power2.out' });
        const lg = sc.logoAssemble(1.0, logo, { y: cy, mode: 'merge', glint: .6, hold: 2.2 }); sc.camera(1.7, { zoom: 1.05, d: 1.8, ease: 'sine.inOut' }); sc.sfx(1.42, 'metal', { f: 260 }); sc.sfx(1.6, 'glint');
        sc.pburst(1.0, cx, cy, { n: 80, colors: GOLD, speed: 900, life: 1.1, size: .3, gravity: 380 }); sc.tl.call(() => sc.burst(cx, cy, { n: 20, colors: GOLD, speed: 500, life: 1.3, tex: 'star', size: .34, gravity: 400 }), null, 1.0);
        tail(1.35); sc.tl.to(lg, { alpha: 0, duration: .3 }, 3.45); sc.tl.to({}, { duration: 3.8 }, 0);
      } else if (v === 'charge') {
        // darkness, energy converges (implosion) with riser, then explosion, logo slams from depth
        sc.tl.set(blk, { alpha: .85 }, 0); sc.sfx(0, 'riser', { d: 1.1 }); sc.sfx(0, 'fire', { d: 1.1 });
        const core = sc.sprite('glow', { x: cx, y: cy, blend: 'add', tint: 0xffc840 }, sc.top); core.scale.set(.1); sc.tl.to(core.scale, { x: 1.6, y: 1.6, duration: 1.05, ease: 'power2.in' }, 0);
        const conv = { u: null }; let on = true; const k = { u: (dt) => { if (!on || sc.tl.time() > 1.05) return; for (let i = 0; i < 4; i++) { const a = rnd(0, 6.28), R = rnd(220, 420); const s = sc.burst(cx + Math.cos(a) * R, cy + Math.sin(a) * R, { n: 1, colors: GOLD, speed: 0, life: .45, tex: 'spark', size: .35, layer: sc.top }); } } };
        // converge particles: spawn with inward velocity
        sc.emit(0, 1.05, 70, () => { const a = rnd(0, 6.28), R = rnd(260, 460); sc.burst(cx + Math.cos(a) * R, cy + Math.sin(a) * R, { n: 1, colors: GOLD, speed: R * 1.9, dir: a + Math.PI, spread: .02, life: .5, tex: 'spark', align: true, size: .4, drag: 1, layer: sc.top }); });
        sc.speedlines(.2, .85, { color: 0xffe9a0, alpha: .5, n: 60, layer: sc.top, inner: .25 });
        sc.camera(0, { zoom: 1.08, d: 1.05, ease: 'power1.in' });
        sc.key(1.05);
        sc.tl.set(blk, { alpha: 0 }, 1.05).to(core, { alpha: 0, duration: .2 }, 1.05);
        sc.sfx(1.05, 'boom', { v: 1.1 }); sc.sfx(1.07, 'chord', { kind: 'gold' });
        sc.tl.to(bg, { alpha: 1, duration: .08 }, 1.05).to(r, { alpha: 1, duration: .15 }, 1.05).to(vg, { alpha: .75, duration: .2 }, 1.05);
        sc.flash(1.05, 0xffffff, 1, .5); sc.at(1.05, () => sc.shake(1)); sc.camera(1.05, { zoom: 1, d: .5, ease: 'expo.out' });
        sc.ring(1.05, cx, cy, { r: 500, d: .9, color: 0xffd23a, amp: 40, wl: 200 }); sc.ring(1.15, cx, cy, { r: 300, d: .7, color: 0xffffff, distort: false });
        sc.zoomBlur(1.05, cx, cy, .35, .6);
        sc.pburst(1.05, cx, cy, { n: 120, colors: GOLD, speed: 1100, life: 1.2, size: .3, gravity: 300 });
        const lg = sc.logoAssemble(1.1, logo, { y: cy, mode: 'depth', glint: .5, hold: 2.1 }); sc.camera(1.7, { zoom: 1.05, rot: -.02, d: 1.7, ease: 'sine.inOut' }); sc.sfx(1.55, 'glint');
        tail(1.3); sc.tl.to(lg, { alpha: 0, duration: .3 }, 3.4); sc.tl.to({}, { duration: 3.75 }, 0);
      } else { // cutin: player band slides, speed lines, logo side-merge, double shockwave
        sc.tl.to(blk, { alpha: .6, duration: .1 }, 0); sc.sfx(0, 'whoosh', { d: .3 }); sc.sfx(.05, 'stamp');
        sc.speedlines(0, 1.1, { color: 0xffffff, alpha: .55, layer: sc.mid });
        sc.cutin(0, p.cut || 'pl_dunk', { color: 0x2a1800, edge: 0xffc928, hold: .9, zoom: 2.2, cy: sc.h * .12, rot: -.12 });
        sc.key(1.1);
        sc.tl.set(blk, { alpha: 0 }, 1.1); sc.tl.to(bg, { alpha: 1, duration: .1 }, 1.1).to(r, { alpha: .95, duration: .2 }, 1.1).to(vg, { alpha: .8, duration: .2 }, 1.1);
        sc.sfx(1.1, 'impact'); sc.sfx(1.12, 'chord', { kind: 'gold' });
        sc.flash(1.1, 0xffe080, .8, .4); sc.at(1.1, () => sc.shake(.8));
        const lg = sc.logoAssemble(1.12, logo, { y: cy, mode: 'side', glint: .5, hold: 2.2 }); sc.camera(1.8, { zoom: 1.05, d: 1.7, ease: 'sine.inOut' }); sc.sfx(1.4, 'metal', { f: 300 });
        sc.ring(1.38, cx, cy, { r: 380, d: .7, color: 0xffd23a, amp: 26 }); sc.ring(1.5, cx, cy, { r: 260, d: .6, color: 0xffffff, distort: false });
        sc.tl.call(() => sc.burst(cx, cy, { n: 70, colors: GOLD, speed: 900, life: 1, size: .28, gravity: 350 }), null, 1.38);
        tail(1.5); sc.tl.to(lg, { alpha: 0, duration: .3 }, 3.55); sc.tl.to({}, { duration: 3.9 }, 0);
      }
    }
  };

  /* =========================================================
     3) RAINBOW cut: variants prism | white
     ========================================================= */
  S.rainbow = {
    variants: ['prism', 'white'],
    build(sc, p) {
      /* v1.6.12: the prism variant whenever Codex's rainbow clip can play (it was one variant in two) */
      const v = p.v || (S.clip?.ready?.('rain') ? 'prism' : pick(this.variants)), cx = sc.w / 2, cy = sc.h * .42, logo = p.logo || 'awaken';
      const blk = sc.rect(0x000000, 0, sc.bg);
      const tun = rays(sc, 'raysRb', { y: cy, spin: .9, k: 2.4 }); const tun2 = rays(sc, 'raysWhite', { y: cy, spin: -.5, k: 2.6 });
      const vg = vig(sc, 0);
      if (v === 'prism') {
        // 1) time slows, colour drains (grey veil), single heartbeat; 2) beam from sky; 3) prism explosion, tunnel, logo from depth
        // with the clip media/rain-mobile.mp4 (fx/clip.js) under the canvas, the clip carries the ball, the burst, the flash and the light: only the sounds, the shake, the logo, the confetti and the skill line are added here
        /* if play() is refused after all, a dark cover and the rainbow tunnel come back so the logo and the line stay readable */
        const vid = !!S.clip?.rain(sc, t => {
          t += .02; sc.tl.to(blk, { alpha: .85, duration: .15 }, t);
          sc.tl.to(tun, { alpha: .8, duration: .2 }, t).to(tun2, { alpha: .35, duration: .2 }, t).to(vg, { alpha: .7, duration: .2 }, t);
        });
        if (FX.camEl && !vid) sc.domCam(0, { filter: 'grayscale(1) brightness(.55)', zoom: 1.03, d: .5, ease: 'power2.out' });
        sc.sfx(0, 'drop'); sc.sfx(.45, 'heart'); sc.sfx(.9, 'silence', { d: .35 });
        sc.sfx(1.0, 'whoosh', { d: .25, v: .6 });
        sc.key(1.25);
        sc.sfx(1.25, 'boom', { v: 1.2 }); sc.sfx(1.27, 'chord', { kind: 'rainbow', d: 2.4 }); sc.at(1.25, () => sc.shake(1.1));
        if (!vid) {
        sc.tl.to(blk, { alpha: .55, duration: .5 }, 0);
        const beam = sc.sprite('beam', { x: cx, y: -sc.h * .1, blend: 'add', tint: 0xffffff }, sc.fg); beam.scale.set(.2, sc.h * 1.6 / 512); beam.alpha = 0;
        sc.tl.to(beam, { alpha: 1, duration: .1 }, 1.0).to(beam, { y: cy, duration: .25, ease: 'power3.in' }, 1.0).to(beam.scale, { x: 5, duration: .25, ease: 'power2.in' }, 1.0);
        sc.tl.to(beam, { alpha: 0, duration: .5 }, 1.3);
        sc.tl.to(blk, { alpha: 1, duration: .05 }, 1.25); if (FX.camEl) sc.domCam(1.25, { filter: 'none', zoom: 1, d: .3 });
        sc.flash(1.25, 0xffffff, 1, .7);
        sc.tl.to(tun, { alpha: .8, duration: .2 }, 1.25).to(tun2, { alpha: .35, duration: .2 }, 1.25).to(vg, { alpha: .7, duration: .2 }, 1.25);
        sc.tl.fromTo(tun.scale, { x: .2, y: .2 }, { x: tun.scale.x, y: tun.scale.y, duration: .7, ease: 'expo.out' }, 1.25);
        [0, .09, .18, .27].forEach((d, i) => sc.ring(1.25 + d, cx, cy, { r: 260 + i * 110, d: .9, color: RB[(i * 2) % 7], distort: i === 0, amp: 44, wl: 220 }));
        sc.zoomBlur(1.25, cx, cy, .45, .9);
        sc.pburst(1.25, cx, cy, { n: 160, colors: RB, speed: 1300, life: 1.4, size: .3, gravity: 200 });
        sc.tl.call(() => sc.burst(cx, cy, { n: 40, colors: RB, speed: 600, life: 1.6, tex: 'star', size: .4, gravity: 260 }), null, 1.3);
        }
        const lg = sc.logoAssemble(1.35, logo, { y: cy, mode: 'depth', glint: .6, hold: 2.5 }); sc.camera(2.0, { zoom: 1.06, rot: .02, d: 2, ease: 'sine.inOut' }); sc.sfx(1.95, 'shimmer');
        sc.emit(1.4, 2.4, 70, ember(sc, RB, { top: true, sp: 240, tex: 'conf', g: 140, wob: 90, life: 2.4 }));
        if (p.sub) sc.text(1.75, p.sub, { cls: 'sub', y: 64, mode: 'type', stagger: .03 });
        sc.tl.to([tun, tun2, vg, blk, lg], { alpha: 0, duration: .4 }, 4.0); sc.tl.to({}, { duration: 4.4 }, 0);
      } else {
        // white-out: the screen turns white, cracks, rainbow shards burst through
        const wht = sc.rect(0xffffff, 0, sc.top); sc.sfx(0, 'riser', { d: .9 });
        sc.tl.to(wht, { alpha: 1, duration: .9, ease: 'power2.in' }, 0); sc.camera(0, { zoom: 1.06, d: .9, ease: 'power1.in' });
        sc.at(.9, () => sc.shake(.3)); sc.sfx(.9, 'glass', { v: .5 });
        const cr = sc.cracks(.9, cx, cy, { color: 0x7a8cff, d: .35, n: 18 }); cr.blendMode = 'normal';
        sc.key(1.3);
        sc.tl.set(cr, { alpha: 0 }, 1.3).set(blk, { alpha: 1 }, 1.3);
        const pane = FX.memo('pane_rbwhite', () => { const c = document.createElement('canvas'); c.width = 256; c.height = 456; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 256, 456); const gr = g.createLinearGradient(0, 0, 256, 456); ['#ffd6d6', '#fff2c4', '#d8ffe2', '#d6ecff', '#ecdcff'].forEach((c2, i) => gr.addColorStop(i / 4, c2)); g.globalAlpha = .6; g.fillStyle = gr; g.fillRect(0, 0, 256, 456); return P.Texture.from(c); });
        sc.tl.set(wht, { alpha: 0 }, 1.3); sc.shatter(1.3, pane, { w: sc.w, h: sc.h, ix: cx, iy: cy, force: 1600, cols: 7, rows: 12, layer: sc.top, fadeAt: 1 });
        sc.sfx(1.3, 'glass', { v: 1.2 }); sc.sfx(1.3, 'boom'); sc.sfx(1.33, 'chord', { kind: 'rainbow', d: 2.2 });
        sc.tl.to(tun, { alpha: 1, duration: .15 }, 1.3).to(vg, { alpha: .7, duration: .2 }, 1.3); sc.at(1.3, () => sc.shake(1));
        sc.ring(1.3, cx, cy, { r: 520, d: .9, color: 0xffffff, amp: 40 }); sc.pburst(1.3, cx, cy, { n: 140, colors: RB, speed: 1200, life: 1.3, size: .3, gravity: 220 });
        const lg = sc.logoAssemble(1.38, logo, { y: cy, mode: 'merge', glint: .55, hold: 2.4 }); sc.camera(2.0, { zoom: 1.06, d: 1.9, ease: 'sine.inOut' }); sc.sfx(1.8, 'metal', { f: 392 }); sc.sfx(1.85, 'shimmer');
        sc.emit(1.4, 2.2, 60, ember(sc, RB, { top: true, sp: 240, tex: 'conf', g: 140, wob: 90, life: 2.4 }));
        if (p.sub) sc.text(1.75, p.sub, { cls: 'sub', y: 64, mode: 'type', stagger: .03 });
        sc.tl.to([tun, vg, blk, lg], { alpha: 0, duration: .4 }, 3.9); sc.tl.to({}, { duration: 4.3 }, 0);
      }
    }
  };

  /* =========================================================
     4) PREMIUM FREEZE: silence, cracks, full-screen shatter, 3 lightning, BGM, ice logo, rainbow explosion
     ========================================================= */
  S.freeze = {
    build(sc, p) {
      const cx = sc.w / 2, cy = sc.h * .42, logo = p.logo || 'freeze';
      const blk = sc.rect(0x000000, 0, sc.bg); const ice = rays(sc, 'raysWhite', { y: cy, spin: .15, k: 2.4 }); ice.tint = 0x9fd8ff;
      const vg = vig(sc, 0);
      // 0.0 everything stops: silence + desaturate + slight zoom
      sc.sfx(0, 'silence', { d: 1.35 }); if (FX.camEl) sc.domCam(0, { filter: 'saturate(0) brightness(.7) contrast(1.2)', zoom: 1.02, d: .05 });
      sc.tl.to(blk, { alpha: .35, duration: .05 }, 0);
      // 0.5 / 0.8 / 1.05 cracks tick across screen (no sound but tiny ticks)
      sc.sfx(.5, 'tick'); sc.sfx(.8, 'tick'); sc.sfx(1.05, 'tick');
      const cr = sc.cracks(.5, cx * rnd(.7, 1.3), sc.h * rnd(.3, .6), { color: 0xffffff, d: .8, n: 20, ease: 'steps(3)' });
      sc.key(1.35);
      // 1.35 shatter + 3 lightning strikes with thunder, BGM starts
      if (FX.camEl) sc.domCam(1.35, { filter: 'none', zoom: 1, d: .2 });
      const pane = FX.memo('pane_freeze', () => { const c = document.createElement('canvas'); c.width = 256; c.height = 456; const g = c.getContext('2d'); g.fillStyle = 'rgba(40,50,70,.92)'; g.fillRect(0, 0, 256, 456); g.strokeStyle = 'rgba(200,230,255,.8)'; for (let i = 0; i < 40; i++) { g.beginPath(); g.moveTo(rnd(0, 256), rnd(0, 456)); g.lineTo(rnd(0, 256), rnd(0, 456)); g.stroke(); } return P.Texture.from(c); });
      sc.tl.set(cr, { alpha: 0 }, 1.35).set(blk, { alpha: 1 }, 1.35);
      sc.shatter(1.35, pane, { w: sc.w, h: sc.h, ix: cx, iy: cy, force: 1700, cols: 7, rows: 12, layer: sc.top, fadeAt: 1.2, gravity: 1800 });
      sc.sfx(1.35, 'glass', { v: 1.3 }); sc.sfx(1.35, 'boom', { v: 1.2 });
      sc.at(1.35, () => { sc.shake(1.1); FX.A.bgm('premium'); });
      const strikes = [1.55, 1.85, 2.1];
      strikes.forEach((t, i) => { const x = sc.w * [.25, .78, .5][i]; sc.lightning(t, x + rnd(-30, 30), -20, x, sc.h * rnd(.55, .8), { color: i === 2 ? 0xd9b3ff : 0x9fd8ff, w: 4.2, d: .35, flicker: 6 }); sc.flash(t, 0xbfe4ff, .55, .25); sc.sfx(t, 'thunder', { v: .8 }); sc.at(t, () => sc.shake(.6)); });
      sc.tl.to(ice, { alpha: .9, duration: .3 }, 1.4).to(vg, { alpha: .85, duration: .3 }, 1.4);
      // 2.45 ice crystals converge -> logo forms (strips from top/bottom), ice ring
      sc.emit(1.6, .9, 50, () => { const a = rnd(0, 6.28), R = rnd(200, 380); sc.burst(cx + Math.cos(a) * R, cy + Math.sin(a) * R, { n: 1, colors: [0xffffff, 0xbfe4ff, 0x9fd8ff], speed: R * 1.6, dir: a + Math.PI, spread: .02, life: .55, tex: 'star', size: .18, drag: 1 }); });
      const lg = sc.logoAssemble(2.45, logo, { y: cy, mode: 'merge', glint: .5, hold: 3.1 }); sc.camera(3.4, { zoom: 1.07, d: 2.2, ease: 'sine.inOut' }); sc.sfx(2.45, 'metal', { f: 523, v: 1 }); sc.sfx(2.5, 'glint', { f: 3200 });
      sc.ring(2.45, cx, cy, { r: 360, d: .8, color: 0xbfe4ff, amp: 30 });
      // 3.2 rainbow explosion: the reward reveal
      sc.sfx(3.2, 'boom', { v: 1.2 }); sc.sfx(3.22, 'chord', { kind: 'premium', d: 2.6 });
      const rb = rays(sc, 'raysRb', { y: cy, spin: 1, k: 2.6 }); sc.tl.to(rb, { alpha: .85, duration: .15 }, 3.2).to(ice, { alpha: 0, duration: .3 }, 3.2);
      sc.flash(3.2, 0xffffff, 1, .6); sc.at(3.2, () => sc.shake(1));
      [0, .1, .2].forEach((d, i) => sc.ring(3.2 + d, cx, cy, { r: 320 + i * 120, d: .9, color: RB[i * 3 % 7], distort: i === 0, amp: 40 }));
      sc.pburst(3.2, cx, cy, { n: 180, colors: RB, speed: 1400, life: 1.5, size: .3, gravity: 200 }); sc.tl.call(() => sc.burst(cx, cy, { n: 40, colors: RB, speed: 700, life: 1.8, tex: 'star', size: .42, gravity: 260 }), null, 3.22);
      sc.emit(3.25, 2.4, 80, ember(sc, RB, { top: true, sp: 260, tex: 'conf', g: 140, wob: 90, life: 2.6 }));
      if (p.sub) sc.text(3.5, p.sub, { cls: 'rb', y: 66, fit: 44, mode: 'slam', stagger: .05 });
      sc.tl.to([rb, vg, blk, lg], { alpha: 0, duration: .45 }, 5.6); sc.tl.call(() => { if (!p.keepBgm) FX.A.stopBgm(1); }, null, 5.6); sc.tl.to({}, { duration: 6.1 }, 0);
    }
  };

  FX.sh = { rays, vig, ember, at, GOLD, RB, RED };
  /* image list needed by these scenes (keys -> paths relative to page) */
  FX.sceneImages = [
    ['bg_final', 'img/bg_final.jpg'], ['bg_zone', 'img/bg_zone.jpg'], ['bg_card', 'img/bg_card.jpg'], ['bg_draft', 'img/bg_draft.jpg'],
    ['pl_dunk', 'img/ui/pl_dunk.webp'], ['pl_shot', 'img/ui/pl_shot.webp'], ['pl_drib', 'img/ui/pl_drib.webp'], ['pl_layup', 'img/ui/pl_layup.webp'],
    ['hoop', 'img/hoop.webp'], ['bg_col', 'img/bg_col.jpg'], ['bg_high', 'img/bg_high.jpg'], ['fire', 'img/ui/fire.webp'], ['trophy', 'img/ui/trophy.webp'], ['ball', 'img/ball.webp'], ['star2', 'img/ui/star2.webp'],
    ...'k1 k2 k3 k4 k5 k6'.split(' ').map(n => [n, `img/${n}.jpg`]),
    ...'rapid big_growth amazing awaken super_awaken true_awaken full_bloom freeze allspin gp_enter comeback superstar allstar nat_watch five varsity legend goat pick1 round1 draft_conf miracle buzzer state_champ notyet legend_begin c_notbad c_keep c_good c_changed c_grab c_more c_now c_believe s_contact s_scholar s_rival s_real s_interest s_raise s_watch s_list gm limit_break nat_champ final_mvp innate career_high hof nat_rank gp_rush genius otherdim offscale monster'.split(' ').map(n => [n, `img/logo/${n}.webp`]),
  ];
})();
