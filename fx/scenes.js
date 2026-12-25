/* HOOP LIFE scene scripts for the engine: the title of a win or an award, and PUSH. The card's reveal is in fx/reveal.js; Codex's pictures
   are fx/hl-encore.js and fx/hl-spotlight.js. A scene is FX.scenes[name] = { build(sc, p) } */
(() => {
  'use strict';
  const FX = window.FX, P = window.PIXI; const S = FX.scenes; const rnd = FX.rnd;
  const GOLD = [0xfff3b0, 0xffd23a, 0xffb000, 0xffe680, 0xffffff], RB = [0xff4d4d, 0xffa200, 0xffe600, 0x3ddc6f, 0x36a8ff, 0x8a5cff, 0xff4dd2];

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
    // vignette
    () => { const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'); const r = g.createRadialGradient(256, 256, 120, 256, 256, 362); r.addColorStop(0, 'rgba(0,0,0,0)'); r.addColorStop(1, 'rgba(0,0,0,1)'); g.fillStyle = r; g.fillRect(0, 0, 512, 512); FX.tex.vig = P.Texture.from(c); }
  ];
  FX.sceneTex = () => FX.sceneTexs.forEach(f => f());
  const rays = (sc, tex, o = {}) => { const s = sc.sprite(tex, { blend: o.blend || 'add' }, o.layer || sc.bg); const k = Math.hypot(sc.w, sc.h) / 1024 * (o.k || 2.1); s.scale.set(k); s.alpha = 0; s.position.set(o.x ?? sc.w / 2, o.y ?? sc.h / 2);
    const k2 = { u: (dt) => { s.rotation += dt * (o.spin ?? .35); } }; sc.kill.push(k2); return s; };
  const vig = (sc, a = .85) => { const s = sc.sprite('vig', {}, sc.top); s.width = sc.w * 1.3; s.height = sc.h * 1.3; s.alpha = a; return s; };
  const ember = (sc, cols, o = {}) => () => { const p = FX.pick; const x = rnd(0, sc.w), y = o.top ? -10 : sc.h + 10; sc.burst(x, y, { n: 1, colors: cols, speed: o.sp || 220, dir: o.top ? Math.PI / 2 : -Math.PI / 2, spread: .35, size: rnd(.15, .4), life: o.life || 2.2, tex: o.tex || 'dot', drag: .995, wob: o.wob ?? 40, gravity: o.g || 0, layer: o.layer }); };
  const subText = (sc, pos, str, o = {}) => str ? sc.text(pos, str, Object.assign({ cls: 'sub', y: 64, mode: 'type', stagger: .03 }, o)) : null;
  const GRADS = {
    gold: { v: 1, stops: ['#fffbe0', '#ffe066', '#ffb000', '#c86a00', '#6a3000'], stroke: '#2a1200' },
    rb: { v: 0, stops: ['#a86bff', '#ff4fa0', '#ff8a3c', '#ffc23a', '#ffe66a'], stroke: '#1c0a30' },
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

  /* the titles Codex drew a picture for: a round, a boss, a tournament */
  const ENC = { 'UBA優勝': 'uba', '全米大会': 'qualify', '州大会': 'state_champ', '全米ベスト4': 'four', 'UBAファイナル': 'ubaFinal', 'WIN': 'win', 'ボス撃破': 'boss', '全ボス制覇': 'clear', '準決勝進出': 'semi', '決勝進出': 'final', '優勝': 'champ', '3位': 'third' };

  /* ---------- title: gold | rb ---------- */
  S.title = {
    build(sc, p) {
      /* Codex's own pictures for the titles that have one (fx/hl-spotlight.js, fx/hl-encore.js) */
      const Sp = window.Spotlight, En = window.Encore, k = ENC[p.text];
      if (!k && Sp && Object.hasOwn(Sp.titleKeys, p.text) && Sp.attach(sc, Sp.titleKeys[p.text], { sub: p.sub })) return;
      if (k && En && En.attach(sc, k, { title: p.text, sub: String(p.sub).replace(/\s/g, '') === p.text ? '' : p.sub })) return;
      if (window.HLWords && HLWords.has(p.text)) { // v3.4.0
        const id = HLWords.id(p.text), quiet = FX.opts.calm || FX.opts.flashSafe, key = quiet ? 0 : .34, g = document.createElement('i'), sh = document.createElement('i'), big = HLWords.glow(id) === 'rainbow';
        const face = p.n && !!HLWords.seen(p.n), who = document.createElement('i'); who.className = 'wfc' + (quiet ? '' : ' go'); if (face) { who.style.backgroundImage = `url(${HLWords.cut(p.n)})`; who.style.setProperty('--rim', { gold: 'rgba(255,170,64,.95)', red: 'rgba(255,72,52,.95)' }[HLWords.glow(id)] || 'rgba(186,140,255,.95)'); }
        g.className = 'wbg' + (quiet ? '' : ' go'); g.style.backgroundImage = `url(${HLWords.BG({ gold: 'gold', red: 'red', blue: 'blue', violet: 'violet', rainbow: 'violet', none: 'night' }[HLWords.glow(id)])})`; sh.className = face ? 'wsh' : 'wsh mid'; sc.dom.append(g, ...(face ? [who] : []), sh);
        const b = HLWords.stage(sc.dom, { text: p.text, sub: p.sub, rise: p.rise, mid: !face, behind: face && !quiet ? who : null, embers: !quiet }); sc.tl.fromTo([g, sh, who], { opacity: 0 }, { opacity: 1, duration: .16 }, 0);
        sc.key(key); sc.tl.set(b, { opacity: 1 }, key); sc.at(key, () => b.hit(quiet));
        if (!quiet) sc.sfx(0, 'riser', { d: key }); sc.sfx(key, 'boom'); sc.sfx(key + .03, 'chord', { kind: big ? 'rainbow' : 'gold' }); sc.sfx(key + .1, 'crowd', { d: 2.2, v: .6 }); sc.at(key, () => sc.shake(quiet ? .1 : .7)); if (!quiet) sc.flash(key, 0xffffff, .55, .25);
        sc.tl.to({}, { duration: key + 2.5 }, 0); return;
      }
      const v = p.v || 'gold', rb = v === 'rb', cx = sc.w / 2, cy = sc.h * .44;
      const bg = sc.sprite(p.bg || 'bg_final', { cover: 1.2 }, sc.bg); bg.alpha = 0; const k0 = bg.scale.x;
      const dk = sc.rect(0x000000, 0, sc.bg); const r = rays(sc, rb ? 'raysRb' : 'raysGold', { y: cy, spin: rb ? .7 : .3 }); const vg = vig(sc, 0);
      sc.sfx(0, 'riser', { d: .5 }); sc.sfx(0, 'crowd', { d: 3, v: .6 });
      sc.fade(0, bg, 1, .4); sc.tl.to(bg.scale, { x: k0 / 1.2, y: k0 / 1.2, duration: 3.4, ease: 'power2.out' }, 0);
      sc.fade(0, dk, .3, .3); sc.fade(0, vg, .6, .4);
      sc.key(.5);
      sc.flash(.5, 0xffffff, .8, .35); sc.sfx(.5, 'boom'); sc.sfx(.52, 'chord', { kind: rb ? 'rainbow' : 'gold' }); sc.at(.5, () => sc.shake(.8));
      sc.fade(.5, r, .5, .3); sc.fade(.5, dk, .45, .3);
      svgWord(sc, .5, p.text || '優勝', { grad: rb ? 'rb' : 'gold', y: 44, mode: 'slam', italic: false, glow: rb ? 'rgba(255,120,220,.8)' : 'rgba(255,190,40,.9)', glow2: rb ? 'rgba(120,80,255,.5)' : 'rgba(255,120,0,.5)' });
      subText(sc, 1.0, p.sub, { y: 57 });
      sc.ring(.5, cx, cy, { r: 440, d: .7, color: rb ? 0xffffff : 0xffc928, amp: 30 });
      sc.emit(.55, 2.8, 90, ember(sc, rb ? RB : GOLD, { top: true, sp: 240, tex: 'conf', g: 140, wob: 90, life: 2.6 }));
      sc.tl.to({}, { duration: 3.6 }, 0);
    }
  };

  /* ---------- PUSH ---------- */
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

  FX.sh = { rays, vig, ember, GOLD, RB };
})();
