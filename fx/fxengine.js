/* HOOP LIFE FX engine: GSAP timelines + PixiJS (WebGL) overlay.
   Public: FX.init(opts), FX.play(name, params) -> Promise, FX.skip(), FX.opts, FX.scenes (registry), FX.A (audio) */
(() => {
  'use strict';
  const P = window.PIXI, G = window.gsap;
  const FX = window.FX = {
    ok: false, opts: { flashSafe: false, reduce: false, mute: false, slow: 1, base: '' },
    scenes: {}, layer: null, app: null, tex: {}, img: {}, cur: null, camEl: null,
  };
  const rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[(Math.random() * a.length) | 0];
  const W = () => FX.app.screen.width, H = () => FX.app.screen.height;
  FX.rnd = rnd; FX.pick = pick;
  const memo = {}; FX.memo = (k, f) => memo[k] || (memo[k] = f()); // textures built once and reused by every play

  /* ---------- generated textures ---------- */
  function cvs(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); return P.Texture.from(c); }
  function makeTextures() {
    const T = FX.tex;
    T.glow = cvs(128, 128, (g, w) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.25, 'rgba(255,255,255,.55)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, w, w); });
    T.dot = cvs(32, 32, (g) => { const r = g.createRadialGradient(16, 16, 0, 16, 16, 16); r.addColorStop(0, '#fff'); r.addColorStop(.45, 'rgba(255,255,255,.9)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 32, 32); });
    T.spark = cvs(128, 16, (g, w, h) => { const r = g.createLinearGradient(0, 0, w, 0); r.addColorStop(0, 'rgba(255,255,255,0)'); r.addColorStop(.75, 'rgba(255,255,255,.8)'); r.addColorStop(1, '#fff'); g.fillStyle = r; g.beginPath(); g.moveTo(0, h / 2); g.lineTo(w - 6, 2); g.lineTo(w, h / 2); g.lineTo(w - 6, h - 2); g.closePath(); g.fill(); });
    T.star = cvs(96, 96, (g) => { g.translate(48, 48); const r = g.createRadialGradient(0, 0, 0, 0, 0, 48); r.addColorStop(0, '#fff'); r.addColorStop(.2, 'rgba(255,255,255,.9)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; for (let k = 0; k < 2; k++) { g.beginPath(); g.moveTo(0, -48); g.quadraticCurveTo(4, -4, 48, 0); g.quadraticCurveTo(4, 4, 0, 48); g.quadraticCurveTo(-4, 4, -48, 0); g.quadraticCurveTo(-4, -4, 0, -48); g.fill(); g.rotate(Math.PI / 4); g.scale(.55, .55); } });
    T.ring = cvs(256, 256, (g) => { const r = g.createRadialGradient(128, 128, 96, 128, 128, 128); r.addColorStop(0, 'rgba(255,255,255,0)'); r.addColorStop(.55, 'rgba(255,255,255,1)'); r.addColorStop(.7, 'rgba(255,255,255,.5)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 256, 256); });
    T.smoke = cvs(128, 128, (g) => { for (let i = 0; i < 26; i++) { const x = 64 + rnd(-26, 26), y = 64 + rnd(-26, 26), rr = rnd(14, 34); const r = g.createRadialGradient(x, y, 0, x, y, rr); r.addColorStop(0, 'rgba(255,255,255,.12)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); } });
    T.flame = cvs(64, 128, (g) => { const r = g.createRadialGradient(32, 92, 2, 32, 80, 60); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.3, 'rgba(255,255,255,.7)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.beginPath(); g.moveTo(32, 0); g.bezierCurveTo(60, 50, 64, 100, 32, 128); g.bezierCurveTo(0, 100, 4, 50, 32, 0); g.fill(); });
    T.conf = cvs(16, 8, (g) => { g.fillStyle = '#fff'; g.fillRect(0, 0, 16, 8); });
    T.beam = cvs(64, 512, (g, w, h) => { const r = g.createLinearGradient(0, 0, w, 0); r.addColorStop(0, 'rgba(255,255,255,0)'); r.addColorStop(.5, 'rgba(255,255,255,1)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, w, h); const v = g.createLinearGradient(0, 0, 0, h); v.addColorStop(0, 'rgba(0,0,0,1)'); v.addColorStop(.15, 'rgba(0,0,0,0)'); v.addColorStop(.85, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,1)'); g.globalCompositeOperation = 'destination-out'; g.fillStyle = v; g.fillRect(0, 0, w, h); });
    FX.mkTrail = (hh) => cvs(256, hh, (g, w, h) => { const r = g.createLinearGradient(0, 0, w, 0); r.addColorStop(0, 'rgba(255,255,255,0)'); r.addColorStop(.6, 'rgba(255,255,255,.7)'); r.addColorStop(1, 'rgba(255,255,255,1)'); g.fillStyle = r; g.fillRect(0, 0, w, h); const v = g.createLinearGradient(0, 0, 0, h); v.addColorStop(0, 'rgba(0,0,0,1)'); v.addColorStop(.42, 'rgba(0,0,0,0)'); v.addColorStop(.58, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,1)'); g.globalCompositeOperation = 'destination-out'; g.fillStyle = v; g.fillRect(0, 0, w, h); });
    T.trail = cvs(256, 32, (g, w, h) => { const r = g.createLinearGradient(0, 0, w, 0); r.addColorStop(0, 'rgba(255,255,255,0)'); r.addColorStop(1, 'rgba(255,255,255,1)'); g.fillStyle = r; g.fillRect(0, 0, w, h); const v = g.createLinearGradient(0, 0, 0, h); v.addColorStop(0, 'rgba(0,0,0,1)'); v.addColorStop(.5, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,1)'); g.globalCompositeOperation = 'destination-out'; g.fillStyle = v; g.fillRect(0, 0, w, h); });
    T.white = P.Texture.WHITE;
  }

  /* ---------- particles (pooled sprites) ---------- */
  const parts = [];
  function spawn(layer, o) {
    const s = new P.Sprite(FX.tex[o.tex || 'dot']); s.anchor.set(.5); s.blendMode = o.blend || 'add';
    s.x = o.x; s.y = o.y; s.tint = o.color ?? 0xffffff; s.alpha = o.alpha ?? 1;
    const sc = o.size || 1; s.scale.set(sc * (o.sx || 1), sc * (o.sy || 1)); s.rotation = o.rot || 0;
    layer.addChild(s);
    parts.push({ s, c1: o.color ?? 0xffffff, c2: o.c2, vx: o.vx || 0, vy: o.vy || 0, g: o.gravity || 0, drag: o.drag ?? .985, life: o.life || 1, t: 0, spin: o.spin || 0, fade: o.fade ?? 1, grow: o.grow || 0, shrink: o.shrink || 0, sx: o.sx, sy: o.sy, align: o.align, a0: s.alpha, sc0: sc, wob: o.wob || 0, ph: rnd(0, 6.28) });
    return s;
  }
  function stepParts(dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i], s = p.s; p.t += dt;
      if (p.t >= p.life || s.destroyed) { if (!s.destroyed) s.destroy(); parts.splice(i, 1); continue; }
      p.vx *= Math.pow(p.drag, dt * 60); p.vy = p.vy * Math.pow(p.drag, dt * 60) + p.g * dt;
      s.x += (p.vx + (p.wob ? Math.sin(p.t * 9 + p.ph) * p.wob : 0)) * dt; s.y += p.vy * dt;
      if (p.align) s.rotation = Math.atan2(p.vy, p.vx); else s.rotation += p.spin * dt;
      const k = p.t / p.life;
      s.alpha = p.a0 * (p.fade ? (k < .7 ? 1 : 1 - (k - .7) / .3) : 1);
      if (p.grow) s.scale.set(s.scale.x + p.grow * dt * Math.sign(s.scale.x || 1), s.scale.y + p.grow * dt);
      if (p.flick) s.alpha *= rnd(.5, 1);
      if (p.c2 != null) { const a = p.c1, b = p.c2, u = Math.min(1, k * 1.4); s.tint = (Math.round(((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * u) << 16) | (Math.round(((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * u) << 8) | Math.round((a & 255) + ((b & 255) - (a & 255)) * u); }
      if (p.shrink) { const q = Math.max(.05, 1 - k * p.shrink); s.scale.set(p.sc0 * (p.sx || 1) * q, p.sc0 * (p.sy || 1) * q); }
    }
  }

  /* ---------- scene object (one per FX.play) ---------- */
  class Scene {
    constructor(params) {
      this.p = params || {}; this.root = new P.Container(); FX.app.stage.addChild(this.root);
      this.cam = new P.Container(); this.root.addChild(this.cam);
      this.cam.pivot.set(W() / 2, H() / 2); this.cam.position.set(W() / 2, H() / 2);
      this.bg = new P.Container(); this.mid = new P.Container(); this.fg = new P.Container(); this.top = new P.Container();
      this.cam.addChild(this.bg, this.mid, this.fg); this.root.addChild(this.top);
      this.dom = document.createElement('div'); this.dom.className = 'fxdom'; FX.layer.appendChild(this.dom);
      this.tl = G.timeline({ paused: true }); this.kill = []; this.trauma = 0; this.shakeT = 0;
      this.ticker = (t) => this.update(t.deltaMS / 1000 * FX.opts.slow * G.globalTimeline.timeScale() * this.tl.timeScale());
      FX.app.ticker.add(this.ticker);
    }
    get w() { return W(); } get h() { return H(); }
    update(dt) {
      if (this.trauma > 0) {
        this.trauma = Math.max(0, this.trauma - dt * 1.6); this.shakeT += dt * 38;
        const k = (FX.opts.reduce ? .25 : 1) * this.trauma * this.trauma, n = (a) => Math.sin(this.shakeT * a) * Math.cos(this.shakeT * a * .73);
        this.root.x = 26 * k * n(1.3); this.root.y = 26 * k * n(1.7); this.root.rotation = .05 * k * n(.9);
        if (FX.camEl && this.p.domShake !== false) FX.camEl.style.translate = `${(22 * k * n(1.1)).toFixed(1)}px ${(22 * k * n(1.9)).toFixed(1)}px`;
      } else if (this.root.x || this.root.y) { this.root.x = this.root.y = this.root.rotation = 0; if (FX.camEl) FX.camEl.style.translate = ''; }
      FX.timeK = this.tl.timeScale();
      for (const f of this.kill) f.u && f.u(dt);
    }
    at(pos, fn) { this.tl.call(fn, null, pos); return this; }
    /* --- building blocks (all return display objects; timing is done with this.tl) --- */
    rect(color, alpha = 1, layer = this.top) { const g = new P.Graphics().rect(-40, -40, W() + 80, H() + 80).fill({ color, alpha: 1 }); g.alpha = alpha; layer.addChild(g); return g; }
    sprite(tex, o = {}, layer = this.mid) {
      const t = (typeof tex === 'string' ? (FX.img[tex] || FX.tex[tex]) : tex) || P.Texture.EMPTY; const s = new P.Sprite(t); if (t === P.Texture.EMPTY) { s.visible = false; (layer || this.mid).addChild(s); return s; } s.anchor.set(o.ax ?? .5, o.ay ?? .5);
      if (o.cover) { const k = Math.max(W() / t.width, H() / t.height) * (o.cover === true ? 1 : o.cover); s.scale.set(k); s.position.set(W() / 2, H() / 2); }
      else { if (o.w) s.scale.set(o.w / t.width); if (o.h) s.scale.set(o.h / t.height); s.position.set(o.x ?? W() / 2, o.y ?? H() / 2); }
      if (o.blend) s.blendMode = o.blend; if (o.tint != null) s.tint = o.tint; s.alpha = o.alpha ?? 1; layer.addChild(s); return s;
    }
    shake(v) { this.trauma = Math.min(1.2, this.trauma + v); }
    flash(pos, color = 0xffffff, peak = 1, dur = .35) {
      const g = this.rect(color, 0, this.top); g.blendMode = 'add';
      const safe = FX.opts.flashSafe; const pk = safe ? Math.min(.28, peak) : peak, d = safe ? Math.max(dur, .5) : dur;
      this.tl.to(g, { alpha: pk, duration: .04, ease: 'none' }, pos).to(g, { alpha: 0, duration: d, ease: 'power2.out' }, '>');
      return g;
    }
    fade(pos, g, a, d = .3, ease = 'power2.out') { this.tl.to(g, { alpha: a, duration: d, ease }, pos); }
    burst(x, y, o = {}) {
      const n = Math.round((o.n || 40) * (FX.opts.reduce ? .4 : 1)), cols = [].concat(o.colors || 0xffffff);
      for (let i = 0; i < n; i++) {
        const a = o.dir != null ? o.dir + rnd(-(o.spread || .5), o.spread || .5) : rnd(0, Math.PI * 2), sp = (o.speed || 400) * rnd(.25, 1);
        const p = spawn(o.layer || this.fg, { x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, tex: o.tex || 'dot', color: pick(cols), size: (o.size || .35) * rnd(.5, 1.2), life: (o.life || 1) * rnd(.6, 1), gravity: o.gravity || 0, drag: o.drag ?? .96, spin: rnd(-8, 8) * (o.spinK ?? 1), align: o.align, sx: o.sx, sy: o.sy, blend: o.blend, wob: o.wob, c2: o.c2, shrink: o.shrink, fade: o.fade });
        if (o.flick) parts[parts.length - 1].flick = true; if (o.conf) { p.scale.set(rnd(.5, 1), rnd(.5, 1)); }
      }
    }
    pburst(pos, x, y, o) { this.tl.call(() => this.burst(x, y, o), null, pos); }
    emit(pos, dur, rate, fn) { // continuous emitter: fn(scene) spawns one
      const o = { acc: 0, on: false, u: (dt) => { if (!o.on) return; o.acc += dt * rate * (FX.opts.reduce ? .4 : 1); while (o.acc >= 1) { o.acc--; fn(this); } } };
      this.kill.push(o); this.tl.call(() => { o.on = true; }, null, pos).call(() => { o.on = false; }, null, typeof pos === 'number' ? pos + dur : `${pos}+=${dur}`);
      return o;
    }
    ring(pos, x, y, o = {}) { // shockwave ring
      const s = this.sprite('ring', { x, y, blend: 'add', tint: o.color ?? 0xffffff }, o.layer || this.fg); s.scale.set(o.from ?? .05); s.alpha = 0;
      const to = (o.r || 300) / 128;
      this.tl.set(s, { alpha: o.alpha ?? 1 }, pos).to(s.scale, { x: to, y: to * (o.flat || 1), duration: o.d || .6, ease: 'expo.out' }, pos).to(s, { alpha: 0, duration: (o.d || .6) * .9, ease: 'power1.in' }, pos);
      if (o.distort !== false && FX.filters && !FX.opts.reduce) {
        const f = new FX.filters.ShockwaveFilter({ center: { x, y }, amplitude: o.amp ?? 28, wavelength: o.wl ?? 140, speed: o.speed ?? 900, brightness: 1.15, radius: -1, time: 0 });
        const tgt = this.cam; const holder = { t: 0 };
        this.tl.call(() => { tgt.filters = [...(tgt.filters || []), f]; }, null, pos)
          .to(holder, { t: o.ft ?? .9, duration: o.ft ?? .9, ease: 'none', onUpdate: () => { f.time = holder.t; } }, pos)
          .call(() => { tgt.filters = (tgt.filters || []).filter(x => x !== f); }, null, `${typeof pos === 'number' ? pos : pos}+=${o.ft ?? .9}`);
      }
      return s;
    }
    zoomBlur(pos, x, y, strength = .25, d = .5) {
      if (!FX.filters || FX.opts.reduce) return; const f = new FX.filters.ZoomBlurFilter({ strength: 0, center: { x, y }, innerRadius: 40 }); const h = { s: strength };
      this.tl.call(() => { this.cam.filters = [...(this.cam.filters || []), f]; f.strength = strength; }, null, pos).to(h, { s: 0, duration: d, ease: 'power2.out', onUpdate: () => { f.strength = h.s; } }, pos)
        .call(() => { this.cam.filters = (this.cam.filters || []).filter(z => z !== f); }, null, typeof pos === 'number' ? pos + d : `${pos}+=${d}`);
    }
    speedlines(pos, dur, o = {}) { // 集中線: redrawn each frame
      const g = new P.Graphics(); g.blendMode = o.blend || 'normal'; (o.layer || this.fg).addChild(g); g.alpha = 0;
      const cx = o.x ?? W() / 2, cy = o.y ?? H() / 2, R = Math.hypot(W(), H()), n = o.n || 70, inner = o.inner ?? .32, col = o.color ?? 0xffffff;
      const draw = () => { g.clear(); for (let i = 0; i < n; i++) { const a = rnd(0, Math.PI * 2), w = rnd(.004, .016), r0 = R * rnd(inner, inner + .25); g.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0).lineTo(cx + Math.cos(a - w) * R, cy + Math.sin(a - w) * R).lineTo(cx + Math.cos(a + w) * R, cy + Math.sin(a + w) * R).closePath(); } g.fill({ color: col, alpha: o.alpha ?? .85 }); };
      const k = { acc: 0, on: false, u: (dt) => { if (!k.on) return; k.acc += dt; if (k.acc > (FX.opts.reduce ? .2 : .05)) { k.acc = 0; draw(); } } }; this.kill.push(k);
      const end = typeof pos === 'number' ? pos + dur : `${pos}+=${dur}`;
      this.tl.call(() => { k.on = true; draw(); }, null, pos).to(g, { alpha: 1, duration: .08 }, pos).to(g, { alpha: 0, duration: .25 }, end).call(() => { k.on = false; }, null, end);
      return g;
    }
    lightning(pos, x1, y1, x2, y2, o = {}) {
      const g = new P.Graphics(); g.blendMode = 'add'; (o.layer || this.fg).addChild(g); g.alpha = 0; const col = o.color ?? 0xbfe4ff;
      const bolt = (ax, ay, bx, by, depth, wid) => {
        const pts = [[ax, ay]], seg = 9 + (depth ? 0 : 4), len = Math.hypot(bx - ax, by - ay), nx = -(by - ay) / len, ny = (bx - ax) / len;
        for (let i = 1; i < seg; i++) { const t = i / seg, off = rnd(-1, 1) * len * .09 * (1 - Math.abs(t - .5)); pts.push([ax + (bx - ax) * t + nx * off, ay + (by - ay) * t + ny * off]); } pts.push([bx, by]);
        for (const [w, a] of [[wid * 5, .18], [wid * 2.2, .45], [wid, 1]]) { g.moveTo(pts[0][0], pts[0][1]); for (const q of pts.slice(1)) g.lineTo(q[0], q[1]); g.stroke({ width: w, color: a === 1 ? 0xffffff : col, alpha: a, cap: 'round', join: 'round' }); }
        if (depth < 2) for (let b = 0; b < 2; b++) { const q = pts[(2 + Math.random() * (pts.length - 4)) | 0], a = Math.atan2(by - ay, bx - ax) + rnd(-.9, .9), L = len * rnd(.15, .35); bolt(q[0], q[1], q[0] + Math.cos(a) * L, q[1] + Math.sin(a) * L, depth + 1, wid * .5); }
      };
      const redraw = () => { g.clear(); bolt(x1, y1, x2, y2, 0, o.w || 4); };
      const fl = o.flicker || 5, d = o.d || .45;
      this.tl.call(redraw, null, pos).set(g, { alpha: 1 }, pos);
      for (let i = 1; i < fl; i++) this.tl.call(() => { redraw(); g.alpha = rnd(.4, 1); }, null, typeof pos === 'number' ? pos + d * i / fl : `${pos}+=${d * i / fl}`);
      this.tl.to(g, { alpha: 0, duration: .18 }, typeof pos === 'number' ? pos + d : `${pos}+=${d}`);
      return g;
    }
    trail(pos, pathFn, o = {}) { // light trail following pathFn(t)->[x,y]
      const N = 24, pts = Array.from({ length: N }, (_, i) => new P.Point(i * .01, 0)); const tw = Math.round(o.w || 32); if (!FX.tex['trail' + tw]) FX.tex['trail' + tw] = FX.mkTrail(tw); const m = new P.MeshRope({ texture: FX.tex['trail' + tw], points: pts, textureScale: 0 });
      m.blendMode = 'add'; m.tint = o.color ?? 0xffffff; (o.layer || this.fg).addChild(m); m.alpha = 0; const st = { t: 0 }; const len = o.len || .25;
      const upd = () => { for (let i = 0; i < N; i++) { const tt = Math.max(0, st.t - len * (1 - i / (N - 1))); const [x, y] = pathFn(tt); pts[i].x = x + i * .02; pts[i].y = y; } };
      this.tl.set(m, { alpha: 1 }, pos).to(st, { t: o.keep ? 1 : 1 + len, duration: o.d || .8, ease: o.ease || 'power2.inOut', onUpdate: upd }, pos).to(m, { alpha: 0, duration: o.keep || .2 }, o.keep ? '>' : '>-0.2');
      if (o.head) { const hd = this.sprite('glow', { blend: 'add', tint: o.color ?? 0xffffff }, o.layer || this.fg); hd.scale.set(o.head); hd.alpha = 0; this.tl.set(hd, { alpha: 1 }, pos).to(st, { duration: 0 }, pos); const k = { u: () => { const [x, y] = pathFn(Math.min(1, st.t)); hd.position.set(x, y); hd.alpha = st.t >= 1 + len - .01 ? 0 : 1; } }; this.kill.push(k); }
      return m;
    }
    shatter(pos, tex, o = {}) { // split a texture (or display object) into triangular shards that fly away
      const t = typeof tex === 'string' ? FX.img[tex] : tex; const cols = o.cols || 7, rows = o.rows || 10;
      const x0 = o.x ?? W() / 2, y0 = o.y ?? H() / 2, sw = o.w ?? t.width, sh = o.h ?? t.height, ox = x0 - sw / 2, oy = y0 - sh / 2;
      const grid = []; for (let j = 0; j <= rows; j++) { grid[j] = []; for (let i = 0; i <= cols; i++) { const ed = i === 0 || j === 0 || i === cols || j === rows; grid[j][i] = [i / cols + (ed ? 0 : rnd(-.35, .35) / cols), j / rows + (ed ? 0 : rnd(-.35, .35) / rows)]; } }
      const cont = new P.Container(); (o.layer || this.fg).addChild(cont); const shards = [];
      const ix = o.ix ?? x0, iy = o.iy ?? y0;
      for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
        const a = grid[j][i], b = grid[j][i + 1], c = grid[j + 1][i + 1], d = grid[j + 1][i];
        for (const tri of (Math.random() < .5 ? [[a, b, c], [a, c, d]] : [[a, b, d], [b, c, d]])) {
          const cx = (tri[0][0] + tri[1][0] + tri[2][0]) / 3, cy = (tri[0][1] + tri[1][1] + tri[2][1]) / 3;
          const v = new Float32Array(tri.flatMap(q => [(q[0] - cx) * sw, (q[1] - cy) * sh])), uv = new Float32Array(tri.flat());
          const m = new P.MeshSimple({ texture: t, vertices: v, uvs: uv, indices: new Uint32Array([0, 1, 2]) });
          m.position.set(ox + cx * sw, oy + cy * sh); cont.addChild(m);
          const dx = m.x - ix, dy = m.y - iy, dl = Math.hypot(dx, dy) || 1, f = (o.force || 900) * rnd(.4, 1.1) * (1.2 - Math.min(1, dl / Math.max(sw, sh)));
          shards.push({ m, vx: dx / dl * f + rnd(-60, 60), vy: dy / dl * f + rnd(-60, 60) - (o.lift || 0), vr: rnd(-7, 7) });
        }
      }
      const st = { on: false }; const k = { u: (dt) => { if (!st.on) return; for (const s of shards) { s.vy += (o.gravity ?? 1400) * dt; s.m.x += s.vx * dt; s.m.y += s.vy * dt; s.m.rotation += s.vr * dt; s.m.scale.x = s.m.scale.y = Math.max(0, s.m.scale.x - dt * (o.shrink ?? .3)); } } }; this.kill.push(k);
      cont.visible = false; this.tl.call(() => { cont.visible = true; }, null, typeof pos === 'number' ? pos - .001 : pos);
      this.tl.call(() => { st.on = true; }, null, typeof pos === 'number' ? pos + (o.delay || 0) : `${pos}+=${o.delay || 0}`);
      this.tl.to(cont, { alpha: 0, duration: .5 }, typeof pos === 'number' ? pos + (o.fadeAt || 1.1) : `${pos}+=${o.fadeAt || 1.1}`);
      return cont;
    }
    cracks(pos, x, y, o = {}) { // glass crack lines growing from a point
      const g = new P.Graphics(); (o.layer || this.top).addChild(g); g.blendMode = 'add'; const lines = [], n = o.n || 14, R = Math.hypot(W(), H());
      for (let i = 0; i < n; i++) { let a = (i / n) * Math.PI * 2 + rnd(-.2, .2), px = x, py = y; const seg = []; for (let k = 0; k < 9; k++) { const L = R * rnd(.04, .09); a += rnd(-.35, .35); px += Math.cos(a) * L; py += Math.sin(a) * L; seg.push([px, py]); } lines.push(seg); }
      const rings = [.08, .17, .29].map(f => R * f); const st = { t: 0 };
      const draw = () => { g.clear(); const k = st.t; for (const seg of lines) { let px = x, py = y; g.moveTo(px, py); const m = Math.max(1, Math.round(seg.length * k)); for (let i = 0; i < m; i++) { g.lineTo(seg[i][0], seg[i][1]); } } g.stroke({ width: 2.2, color: o.color ?? 0xe8f6ff, alpha: .95 });
        rings.forEach((r, ri) => { if (k < .35 + ri * .2) return; for (let i = 0; i < n; i++) { const s1 = lines[i], s2 = lines[(i + 1) % n], q = Math.min(s1.length - 1, 2 + ri * 2); g.moveTo(s1[q][0], s1[q][1]).lineTo(s2[q][0], s2[q][1]); } }); g.stroke({ width: 1.3, color: o.color ?? 0xe8f6ff, alpha: .7 }); };
      this.tl.to(st, { t: 1, duration: o.d || .5, ease: o.ease || 'steps(6)', onUpdate: draw }, pos);
      return g;
    }
    text(pos, str, o = {}) { // DOM big text with per-char fly-in
      const el = document.createElement('div'); el.className = 'fxt ' + (o.cls || ''); const fz = o.fit ? Math.min(o.fit, W() * .88 / Math.max(...str.split('\n').map(l => [...l].reduce((a, c) => a + (/[\x00-\x7f]/.test(c) ? .6 : 1), 0)))).toFixed(1) + 'px' : (o.size || 'min(18vw,96px)'); el.style.cssText = `left:${o.x ?? 50}%;top:${o.y ?? 50}%;font-size:${fz}`;
      el.innerHTML = [...str].map(c => c === '\n' ? '<br>' : `<i>${c === ' ' ? '&nbsp;' : c.replace(/[<&]/g, '')}</i>`).join(''); this.dom.appendChild(el);
      const ch = el.querySelectorAll('i'); G.set(el, { xPercent: -50, yPercent: -50, opacity: 0 });
      this.tl.set(el, { opacity: 1 }, pos);
      const mode = o.mode || 'drop';
      if (mode === 'drop') this.tl.from(ch, { y: -120, scale: 2.6, opacity: 0, duration: .32, ease: 'back.out(2.2)', stagger: o.stagger ?? .06 }, pos);
      else if (mode === 'merge') this.tl.from(ch, { x: (i) => (i - (ch.length - 1) / 2) * 140, y: (i) => (i % 2 ? 160 : -160), rotation: (i) => (i % 2 ? 40 : -40), opacity: 0, scale: .4, duration: .5, ease: 'expo.out', stagger: .03 }, pos);
      else if (mode === 'slam') this.tl.from(ch, { scale: 6, opacity: 0, duration: .22, ease: 'power4.in', stagger: o.stagger ?? .09 }, pos);
      else if (mode === 'type') this.tl.from(ch, { opacity: 0, duration: .01, stagger: o.stagger ?? .07 }, pos);
      return el;
    }
    logoAssemble(pos, name, o = {}) { // logo image split into vertical strips that fly in and merge, then metallic glint
      const t = FX.img[name]; if (!t) return null; const w = o.w || Math.min(W() * .92, 470), k = w / t.width, h = t.height * k; const n = o.n || 6;
      const cont = new P.Container(); cont.position.set(o.x ?? W() / 2, o.y ?? H() * .42); (o.layer || this.fg).addChild(cont); cont.alpha = 0; const strips = [];
      for (let i = 0; i < n; i++) {
        const fr = new P.Rectangle(t.frame.x + t.width * i / n, t.frame.y, t.width / n, t.height); const tt = new P.Texture({ source: t.source, frame: fr });
        const s = new P.Sprite(tt); s.anchor.set(0, .5); s.scale.set(k); s.x = -w / 2 + w * i / n; cont.addChild(s); strips.push(s);
      }
      this.tl.set(cont, { alpha: 1 }, pos);
      const mode = o.mode || 'merge';
      if (mode === 'merge') this.tl.from(strips, { y: (i) => (i % 2 ? 1 : -1) * H() * .7, alpha: 0, duration: .42, ease: 'expo.out', stagger: { each: .035, from: 'center' } }, pos);
      else if (mode === 'side') this.tl.from(strips, { x: (i) => (i < n / 2 ? -W() : W()), alpha: 0, duration: .38, ease: 'expo.out', stagger: { each: .03, from: 'edges' } }, pos);
      else if (mode === 'depth') { this.tl.fromTo(cont.scale, { x: 5, y: 5 }, { x: 1, y: 1, duration: .5, ease: 'expo.out' }, pos).fromTo(cont, { alpha: 0 }, { alpha: 1, duration: .2 }, pos); }
      const gl = new P.Sprite(FX.tex.beam); gl.anchor.set(.5); gl.blendMode = 'add'; gl.rotation = .5; gl.scale.set(1.4, h / 512 * 2); gl.alpha = 0; cont.addChild(gl); const msk = new P.Sprite(t); msk.anchor.set(.5); msk.scale.set(k); cont.addChild(msk); gl.mask = msk;
      this.tl.set(gl, { alpha: .9, x: -w * .7 }, `${typeof pos === 'number' ? pos : pos}+=${o.glint ?? .55}`).to(gl, { x: w * .7, duration: .45, ease: 'power2.inOut' }, '<').to(gl, { alpha: 0, duration: .1 }, '>-0.1');
      if (o.hold) { const t1 = typeof pos === 'number' ? pos + .9 : `${pos}+=.9`; this.tl.to(cont.scale, { x: 1.04, y: 1.04, duration: o.hold, ease: 'sine.inOut' }, t1); for (let g2 = 1; g2 * 1.1 < o.hold; g2++) this.tl.set(gl, { alpha: .8, x: -w * .7 }, typeof pos === 'number' ? pos + .9 + g2 * 1.1 : `${pos}+=${.9 + g2 * 1.1}`).to(gl, { x: w * .7, duration: .5, ease: 'power2.inOut' }, '<').to(gl, { alpha: 0, duration: .1 }, '>-0.1'); }
      cont.w = w; cont.h = h; return cont;
    }
    cutin(pos, imgName, o = {}) { // character cut-in on a diagonal band with speed lines
      const band = new P.Container(); (o.layer || this.fg).addChild(band); const bh = o.bh || H() * .34, y = o.y ?? H() * .5;
      const BW = W() * 1.5, BX = -W() * .25; const bgG = new P.Graphics().rect(BX, -bh / 2, BW, bh).fill({ color: o.color ?? 0x101418 }); band.addChild(bgG);
      const edge1 = new P.Graphics().rect(BX, -bh / 2 - 6, BW, 6).fill({ color: o.edge ?? 0xffffff }); const edge2 = new P.Graphics().rect(BX, bh / 2, BW, 6).fill({ color: o.edge ?? 0xffffff }); band.addChild(edge1, edge2);
      const lines = new P.Graphics(); band.addChild(lines); for (let i = 0; i < 26; i++) { const yy = rnd(-bh / 2, bh / 2), L = rnd(80, 300), xx = rnd(BX, BX + BW); lines.rect(xx, yy, L, rnd(1, 3)).fill({ color: o.edge ?? 0xffffff, alpha: rnd(.15, .5) }); }
      const t = FX.img[imgName]; const ch = new P.Sprite(t); ch.anchor.set(.5, .5); const ck = (bh * (o.zoom || 1.5)) / t.height; ch.scale.set(ck); ch.position.set(W() * (o.cx ?? .5), o.cy ?? 0);
      const m = new P.Graphics().rect(BX, -bh / 2, BW, bh).fill(0xffffff); band.addChild(m); ch.mask = m; band.addChild(ch);
      band.position.set(0, y); band.rotation = o.rot ?? -.14; band.pivot.set(0, 0); band.x = 0;
      const from = o.from === 'right' ? W() * 1.8 : -W() * 1.8;
      this.tl.from(band, { x: from, duration: .26, ease: 'power4.out' }, pos).from(ch, { x: `+=${o.from === 'right' ? -120 : 120}`, duration: 1.2, ease: 'power1.out' }, pos).to(lines, { x: o.from === 'right' ? 400 : -400, duration: 1.2, ease: 'none' }, pos);
      const out = typeof pos === 'number' ? pos + (o.hold || 1) : `${pos}+=${o.hold || 1}`;
      this.tl.to(band, { x: -from, duration: .22, ease: 'power3.in' }, out);
      return band;
    }
    pillar(pos, x, o = {}) { // light pillar (godray-ish) rising from a point
      const s = this.sprite('beam', { x, y: o.y ?? H() / 2, blend: 'add', tint: o.color ?? 0xffffff }, o.layer || this.fg); s.scale.set(0, (o.h || H() * 1.4) / 512); s.alpha = 0;
      this.tl.set(s, { alpha: 1 }, pos).to(s.scale, { x: (o.w || 260) / 64, duration: .25, ease: 'expo.out' }, pos).to(s, { alpha: 0, duration: o.d || .9, ease: 'power2.in' }, typeof pos === 'number' ? pos + .25 : `${pos}+=.25`);
      return s;
    }
    camera(pos, vars) { // move camera: {zoom, x, y, rot, d, ease}  x/y = focus point in screen px
      const d = vars.d ?? .5, ease = vars.ease || 'power3.out'; const tw = {};
      if (vars.zoom != null) this.tl.to(this.cam.scale, { x: vars.zoom, y: vars.zoom, duration: d, ease }, pos);
      if (vars.x != null || vars.y != null) this.tl.to(this.cam.pivot, { x: vars.x ?? W() / 2, y: vars.y ?? H() / 2, duration: d, ease }, pos);
      if (vars.rot != null) this.tl.to(this.cam, { rotation: vars.rot, duration: d, ease }, pos);
      return tw;
    }
    domCam(pos, vars) { // move the DOM game screen (FX.camEl) together with the scene
      const el = FX.camEl; if (!el) return; const d = vars.d ?? .5;
      this.tl.to(el, { scale: vars.zoom ?? 1, rotation: vars.rot ?? 0, filter: vars.filter ?? 'none', transformOrigin: vars.origin || '50% 50%', duration: d, ease: vars.ease || 'power3.out' }, pos);
    }
    slow(pos, k, d = .4) { this.tl.to(this.tl, { timeScale: k, duration: d, ease: 'power2.out' }, pos); }
    sfx(pos, name, o) { this.tl.call(() => FX.A.play(name, o), null, pos); }
    key(label) { this.tl.addLabel('key', label ?? '>'); }
    end() { this.tl.call(() => { }, null, '>'); }
    destroy() {
      FX.app.ticker.remove(this.ticker); this.tl.kill();
      // context: true matters. In PixiJS 8 a Graphics given an options object keeps its own GraphicsContext alive, and every scene
      // then left its shapes' GPU batches behind (about 0.7 MB per big effect, found with qa/leak.mjs)
      this.root.destroy({ children: true, context: true }); this.dom.remove(); this.kill.length = 0;
      for (let i = parts.length - 1; i >= 0; i--) if (parts[i].s.destroyed) parts.splice(i, 1);
      if (FX.camEl) { FX.camEl.style.translate = ''; G.set(FX.camEl, { clearProps: 'scale,rotation,filter,transform' }); }
    }
  }
  FX.Scene = Scene;

  /* ---------- play / skip ---------- */
  FX.live = 0;
  const layerOn = (d) => { FX.live = Math.max(0, FX.live + d); FX.layer.classList.toggle('on', FX.live > 0); if (!FX.live) FX.app.render(); };
  async function run(name, params, main) {
    const def = FX.scenes[name]; if (!def) { console.warn('no scene', name); return; }
    if (!FX.ok) { if (def.fallback) await def.fallback(params); return; }
    { const w = FX.pics && FX.pics(name, params); if (w) await w; } // the game loads the pictures of the old scenes when one is first asked for
    if (main && FX.cur) FX.cur.tl.progress(1);
    layerOn(1); FX.fit(); const sc = new Scene(params); if (main) FX.cur = sc;
    try { await def.build(sc, params); } catch (e) { console.error(e); }
    { const D = sc.tl.duration(); if (D > 1.2 && !params.noOutro) { const od = Math.min(.35, D * .12); sc.tl.to(sc.root, { alpha: 0, duration: od, ease: 'power1.in' }, D - od).to(sc.dom, { opacity: 0, duration: od, ease: 'power1.in' }, D - od); } }
    let keyDone = false; const onKey = () => { if (!keyDone) { keyDone = true; params.onKey && params.onKey(); } };
    sc.onKey = onKey; const kt = sc.tl.labels.key; if (params.onKey) sc.tl.call(onKey, null, kt != null ? kt : 0);
    sc.tl.timeScale(1 / Math.max(.05, FX.opts.slowmo || 1));
    if (FX.opts.short && kt != null && main) sc.tl.seek(Math.max(0, kt - .001), true);
    sc.t0 = performance.now();
    await new Promise(r => { sc.tl.eventCallback('onComplete', r); sc.done = r; sc.tl.play(); });
    onKey();
    if (FX.cur === sc) FX.cur = null;
    sc.destroy(); layerOn(-1);
  }
  FX.play = (name, params = {}) => run(name, params, true);   // main scene: skippable, replaces the previous main scene
  FX.fire = (name, params = {}) => run(name, params, false);  // light overlay that runs alongside (tile stops, PUSH)
  FX.skip = function () { // 1st tap: jump to the key moment (the reveal still plays); later taps: finish 3x faster
    const sc = FX.cur; if (!sc) return false; if (performance.now() - sc.t0 < 250) return true;
    const kt = sc.tl.labels.key; if (kt != null && sc.tl.time() < kt - .05) { sc.tl.seek(Math.max(0, kt - .001), true); FX.A && FX.A.stopAll && FX.A.stopAll(); return true; }
    sc.tl.timeScale(Math.max(sc.tl.timeScale(), 3)); return true;
  };
  FX.stop = function () { if (FX.cur) { FX.cur.tl.progress(1); } };

  /* ---------- init ---------- */
  /* first-use costs (texture upload to the GPU, filter shader compile) are paid here, a few at a time while the home screen is idle,
     instead of as a 200-400 ms freeze in the middle of the first big effect. Draws into a tiny off-screen target, so nothing shows. */
  const warm = new Set();
  FX.warm = async function () {
    if (!FX.app) return;
    const r = FX.app.renderer, rt = P.RenderTexture.create({ width: 16, height: 16 });
    const frame = async () => { await new Promise(res => requestAnimationFrame(res)); if (FX.rest) await FX.rest(); }; // FX.rest: the game's own pause (not while a life is played)
    const draw = (objs) => { const c = new P.Container(); objs.forEach(o => c.addChild(o)); r.render({ container: c, target: rt, clear: true }); c.destroy({ children: true }); };
    const texs = [...new Set([...Object.values(FX.img), ...Object.values(FX.tex)])].filter(t => t && t.source && !warm.has(t)); texs.forEach(t => warm.add(t)); // called again, it warms only what is new
    for (let i = 0; i < texs.length; i += 4) {
      if (FX.cur) await new Promise(res => { const w = () => FX.cur ? setTimeout(w, 300) : res(); w(); });
      try { draw(texs.slice(i, i + 4).map(t => { const s = new P.Sprite(t); s.width = s.height = 8; s.blendMode = 'add'; return s; })); } catch (e) { }
      await frame();
    }
    const F = FX.warmed ? null : FX.filters; FX.warmed = true;
    if (F) for (const mk of [() => new F.ShockwaveFilter({ center: { x: 8, y: 8 }, time: .1 }), () => new F.ZoomBlurFilter({ strength: .1, center: { x: 8, y: 8 } }), () => new F.OutlineFilter({ thickness: 2 }), () => new F.RGBSplitFilter()]) {
      try { const f = mk(), s = new P.Sprite(P.Texture.WHITE); s.width = s.height = 8; s.filters = [f]; draw([s]); f.destroy(); } catch (e) { }
      await frame();
    }
    rt.destroy(true);
  };
  /* the stage must be as large as the page. resizeTo: window measures innerWidth and innerHeight, and on an iPhone those shrink while the page
     is zoomed; a stage measured then stayed small (an effect filled only the top-left two thirds of the screen). So every scene first
     fits the stage to the effect layer, which always covers the page */
  FX.fit = function () {
    if (!FX.app || !FX.app.renderer || !FX.layer) return false; const w = FX.layer.clientWidth, h = FX.layer.clientHeight, s = FX.app.screen;
    if (!w || !h || (Math.abs(s.width - w) < 1 && Math.abs(s.height - h) < 1)) return false; FX.app.renderer.resize(w, h); return true;
  };
  FX.loadImages = async function (list) { await Promise.all(list.map(async ([k, url]) => { if (FX.img[k]) return; try { FX.img[k] = await P.Assets.load(FX.opts.base + url); } catch (e) { console.warn('img', url); } })); };
  FX.init = async function (opts = {}) {
    Object.assign(FX.opts, opts);
    FX.layer = document.createElement('div'); FX.layer.id = 'fxlayer'; document.body.appendChild(FX.layer);
    // PixiJS puts touch-action: none on its canvas; the layer takes no taps (pointer-events: none), and the page asks every element for
    // manipulation (no zoom on a fast second tap), so the canvas says the same
    const st = document.createElement('style'); st.textContent = `#fxlayer{position:fixed;inset:0;z-index:${opts.z || 80};pointer-events:none;display:none}#fxlayer.on{display:block}#fxlayer canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:manipulation!important}
.fxdom{position:absolute;inset:0;overflow:hidden}.fxt{position:absolute;white-space:nowrap;font:900 1em/1 "Noto Sans JP",sans-serif;letter-spacing:-.02em;color:#fff;-webkit-text-stroke:.06em #1a0b00;paint-order:stroke fill;text-shadow:0 .06em 0 #000,0 0 .25em rgba(0,0,0,.6)}.fxt i{display:inline-block;font-style:normal}
.fxt.gold{background:linear-gradient(180deg,#fffbe0 0,#ffe27a 30%,#e0a000 55%,#fff1a8 70%,#b97a00);-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-stroke:.05em #3a2200;filter:drop-shadow(0 .05em 0 #000) drop-shadow(0 0 .2em rgba(255,190,40,.7))}
.fxt.gold i{background:inherit;-webkit-background-clip:text;background-clip:text}
.fxt.rb{background:linear-gradient(90deg,#ff4d4d,#ffb000,#ffe600,#3ddc6f,#36a8ff,#8a5cff,#ff4dd2);-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-stroke:.05em #fff;filter:drop-shadow(0 0 .2em rgba(255,255,255,.8))}
.fxt.rb i{background:inherit;-webkit-background-clip:text;background-clip:text}
.fxt.hot{background:linear-gradient(180deg,#fffbe0 0,#ffe066 22%,#ff8a00 50%,#e01000 78%,#7a0000);-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-stroke:.045em #2a0000;filter:drop-shadow(0 .05em 0 #000) drop-shadow(0 0 .12em rgba(255,90,0,.95)) drop-shadow(0 0 .35em rgba(255,40,0,.6));font-style:italic;letter-spacing:.02em}
.fxt.hot i{background:linear-gradient(180deg,#fffbe0 0,#ffe066 22%,#ff8a00 50%,#e01000 78%,#7a0000);-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent;padding:0 .04em}
.fxt.sub{font-size:min(5.4vw,24px)!important;line-height:1.45;text-align:center;-webkit-text-stroke:0;text-shadow:0 2px 0 #000,0 0 10px #000}`;
    document.head.appendChild(st);
    if (!P || !G) { console.warn('FX: libs missing'); return false; }
    try {
      FX.app = new P.Application();
      await FX.app.init({ backgroundAlpha: 0, resizeTo: window, antialias: false, resolution: Math.min(window.devicePixelRatio || 1, opts.maxDpr || 2), autoDensity: true, preference: 'webgl', powerPreference: 'high-performance',
        // keep effect textures on the GPU for the whole session (about 42 MB). With the 60 s default every big effect re-uploaded its images and froze for 200-400 ms
        gcActive: true, gcMaxUnusedTime: 1200000, gcFrequency: 120000 });
      /* PixiJS measures the stage again on every window resize, from innerWidth and innerHeight, which a zoomed iPhone gives small: a resize
         in the middle of an effect shrank it again. After each of its measurements the stage is fitted to the effect layer once more */
      { const pixiResize = FX.app.resize; FX.app.resize = function () { pixiResize.call(this); FX.fit(); }; }
      if (FX.rest) await FX.rest(); FX.layer.appendChild(FX.app.canvas); makeTextures(); FX.filters = P.filters || null;
      FX.app.ticker.add(t => stepParts(t.deltaMS / 1000 * G.globalTimeline.timeScale() * (FX.cur ? (FX.timeK || 1) : 1)));
      FX.ok = true;
    } catch (e) { console.warn('FX: WebGL init failed', e); FX.ok = false; }
    return FX.ok;
  };
})();
