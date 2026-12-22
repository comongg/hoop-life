/* Short silent clips played in step with a scene's timeline.
   - RUSH meteor: rush-intro (0.9 s) covers the screen until the impact; the scene's flash and logo follow.
   - RAINBOW prism: rain-mobile (4.4 s) is the background under the canvas; the logo and the skill line stay on top.
   - FULL BLOOM: full-bloom (2.35 s, by Codex) is the background from the flash at 0.75 s; the tiles and the 8 pillars before it,
     and the flash, the logo and the line stay the scene's own.
   v1.6.18: the clips are drawn by Codex's three-pack (three-pack/hoop-three.js on Three.js r149, MIT) instead of played from
   media/*.mp4. An iPhone did not show the MP4 clips; the drawn ones need no video. One WebGL renderer draws the clip that plays,
   off the page, and each clip copies the frame into its own 2D canvas, so a clip is still one element the scenes place, show and
   remove as before. That canvas answers the few video calls the scenes make (play, pause, currentTime, playbackRate, onended).
   A clip counts as loaded when its pictures are in memory. If Three.js cannot start (no WebGL, the script did not load, the
   context was lost), the clip falls back to its MP4 file as in v1.6.17. ?clipmp4 keeps the MP4 clips (to compare).
   MP4 clips (v1.6.15): the file is fetched whole and played from a blob URL; a clip counts as loaded when its bytes are in memory
   and the element has its first frame, and only NotAllowedError marks it refused. If play() is still refused in the scene, the
   clip hides and o.fail() lets the scene put back what the clip was to carry. A seek (skip) never fires timeline events, so the
   clip's visibility is set by tweens (they render on a seek) and its position follows the timeline on every frame.
   Register after scenes.js and scenes2.js. */
(() => {
  const S = FX.scenes;
  const st = document.createElement('style');
  st.textContent = `.fxclip{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 42%;pointer-events:none;opacity:0}`;
  document.head.append(st);
  const q = location.search, diag = /[?&]clipdiag/.test(q),
    mode = { http: /[?&]cliphttp/.test(q), dom: /[?&]clipdom/.test(q), mp4: /[?&]clipmp4/.test(q) };
  const made = [];
  function videoClip(src, name) {
    const v = document.createElement('video');
    v.muted = true; v.defaultMuted = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.setAttribute('muted', '');
    v.preload = 'auto'; v.disablePictureInPicture = true; v.className = 'fxclip';
    v.dataset.src = src; /* the file's own name (the element plays a blob URL) */
    const c = { v, name, src, got: false, seen: false, bad: false, why: '' };
    Object.defineProperty(c, 'ok', { get: () => c.got && (c.seen || v.readyState >= 2), set: x => { c.seen = !!x; }, enumerable: true });
    for (const e of ['loadeddata', 'canplay', 'canplaythrough']) v.addEventListener(e, () => { if (c.got) c.seen = true; });
    v.addEventListener('error', () => { if (c.got) { c.bad = true; c.why = 'error ' + (v.error && v.error.code); } });
    c.load = () => {
      if (c.started) return; c.started = true;
      /* ?cliphttp: play the file's own https URL instead of a blob; ?clipdom: keep the loading element in the page (1 px, nearly
         transparent) instead of detached (v1.6.17, to tell on an iPhone which loading works) */
      if (mode.dom && !v.isConnected) { if (!pen.isConnected) document.body.append(pen); pen.append(v); } /* a scene moves it out of the pen */
      (mode.http ? Promise.resolve((FX.opts.base || '') + src) : blobOf((FX.opts.base || '') + src)).then(url => {
        c.got = true; v.src = url; v.load();
        /* a muted play, then a pause at the first frame, so that the first frame is decoded before the scene */
        const p = v.play(); if (p) p.then(() => { v.pause(); v.currentTime = 0; }, e => { if (e && e.name === 'NotAllowedError') { c.bad = true; c.why = 'refused'; } else c.why = e && e.name || 'play failed'; });
      }, () => { c.bad = true; c.why = 'fetch failed'; });
    };
    return c;
  }
  /* ---------- the drawn clips (three-pack) ---------- */
  const three = { e: null, p: null, lost: false, why: '', real: null, got07: [], dunkLate: false };
  function addScript(src) {
    return new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => no(Error('load ' + src)); document.head.append(s); });
  }
  /* Three.js and the pack load once, on the first clip that loads (the home screen's idle load or a year's reach) */
  function engine() {
    if (!three.p) {
      const base = FX.opts.base || '';
      three.p = (window.THREE ? Promise.resolve() : addScript(base + 'three-pack/vendor/three-r149.min.js?v=1'))
        .then(() => window.HoopThree ? 0 : addScript(base + 'three-pack/hoop-three.js?v=5'))
        .then(() => {
          const cv = document.createElement('canvas');
          /* v1.6.37: the live corner three and rebound draw at 1080x1920 (the 540x960 picture was stretched about 2x on a phone) */
          const player = HoopThree.create(cv, { base, pack: base + 'three-pack/', width: 540, hiWidth: 1080, onLost: () => { three.lost = true; three.why = 'context lost'; } });
          three.e = { player, cv };
          three.real = real07(base);
          return three.e;
        });
      three.p.catch(e => { three.why = e && e.message || 'three failed'; });
    }
    return three.p;
  }
  /* v1.6.40: Codex's realistic #07 (owner-adopted: 演出改善提案/three-pack-real07-corner-adopted, three-pack-real07-rebound-handoff,
     dunk07-adopted). The corner three's shooter, the rebound's first rebounder and the made dunk (sky-in) use the same 52-bone model
     (three-pack/HoopLife-07.glb, MakeHuman CC0 base); it is fetched once and handed to the three add-ons as one blob URL. Each add-on
     is installed before the first prepare() of its keys; if the scripts or the model fail, those keys keep the earlier players. */
  const REAL07 = /^(?:corner|rebound)-(?:in|out|tip)$|^sky-in$/;
  function real07(base) {
    const pack = base + 'three-pack/';
    const p = Promise.all(['real07-corner-r149.js?v=1', 'real07-rebound-r149.js?v=1', 'dunk07.js?v=1'].map(f => addScript(pack + f).catch(() => null)))
      .then(() => fetch(pack + 'HoopLife-07.glb?v=1'))
      .then(r => { if (!r.ok) throw Error('07 HTTP ' + r.status); return r.blob(); })
      .then(async blob => {
        const url = URL.createObjectURL(blob);
        const add = (name, loader) => loader ? Promise.resolve().then(() => loader.preload(url)).then(m => m ? name : null, () => null) : null;
        try {
          const ok = await Promise.all([add('corner', window.HLRealCorner07Loader), add('rebound', window.HLRealRebound07Loader), add('dunk', window.HLDunk07)]);
          if (ok[0]) HLRealCorner07Loader.install();
          if (ok[1]) HLRealRebound07Loader.install();
          /* the dunk's add-on lengthens sky-in to 3.65 s: it is not switched on once a sky-in clip went ahead with the earlier dunk */
          if (ok[2] && !three.dunkLate && HLDunk07.install()) window.HLReachHiKeys = Object.freeze(['sky-in']); else ok[2] = null;
          three.got07 = ok.filter(Boolean);
        } finally { URL.revokeObjectURL(url); }
      });
    return p.catch(e => { three.why07 = e && e.message || 'real07 failed'; });
  }
  /* a clip of those keys waits for the add-ons, at most 20 s (then it goes on with the earlier player) */
  function real07Ready(key) {
    if (!REAL07.test(key) || !three.real) return Promise.resolve();
    let late;
    return Promise.race([three.real, new Promise(r => { late = setTimeout(() => { if (key === 'sky-in') three.dunkLate = true; r(); }, 20000); })]).then(() => clearTimeout(late));
  }
  function threeClip(src, name) {
    const cv = document.createElement('canvas'); cv.width = 1; cv.height = 1; /* the full size is set on the first frame */
    cv.className = 'fxclip'; cv.dataset.src = src; cv.dataset.three = '1';
    const g = cv.getContext('2d');
    let got = false, seen = false, bad = false, why = '', alt = null, prep = null, last = -1, want = 0;
    let playing = false, driven = false, cur = 0, t0 = 0, rate = 1, raf = 0;
    const key = src.split(/[?#]/)[0].split('/').pop().replace(/\.mp4$/i, '');
    let ready = !REAL07.test(key); /* the #07 keys build their scene only after the add-ons are in */
    const c = { name, src, three: true, started: false };
    /* the MP4 clip, when Three.js cannot draw */
    const fallback = w => { if (alt) return; why = w; alt = videoClip(src, name); alt.load(); };
    Object.defineProperties(c, {
      v: { get: () => alt ? alt.v : cv, enumerable: true },
      ok: { get: () => { if (alt) return alt.ok; if (three.lost) { fallback('context lost'); return false; } return got && !bad; }, set: x => { if (alt) alt.ok = x; }, enumerable: true },
      bad: { get: () => alt ? alt.bad : bad, set: x => { if (alt) alt.bad = x; else bad = !!x; }, enumerable: true },
      got: { get: () => alt ? alt.got : got, enumerable: true },
      seen: { get: () => alt ? alt.seen : seen, enumerable: true },
      why: { get: () => alt ? alt.why : why, set: x => { if (alt) alt.why = x; else why = x; }, enumerable: true },
      drawn: { get: () => !alt, enumerable: true }
    });
    const dur = () => { const r = window.HoopThree && HoopThree.table[key]; return r ? r.duration : 0; };
    /* put this clip's scene in the shared renderer (another clip may have it); the frame asked for meanwhile is drawn when it is ready */
    function prime() {
      const E = three.e; if (!E || prep || three.lost || alt || !ready) return;
      if (E.player.key === key) return;
      prep = E.player.prepare(src).then(r => { prep = null; if (r) { last = -1; draw(want); } }, e => { prep = null; bad = true; why = 'three ' + (e && e.message); });
    }
    function draw(t) {
      want = t; const E = three.e; if (!E || three.lost || alt) return false;
      if (E.player.key !== key) { prime(); return false; }
      if (t === last) return true;
      if (!E.player.seek(t)) return false;
      if (cv.width !== E.cv.width) { cv.width = E.cv.width; cv.height = E.cv.height; }
      g.drawImage(E.cv, 0, 0); last = t; seen = true; return true;
    }
    const at = () => playing ? Math.min(dur(), cur + (performance.now() - t0) / 1000 * rate) : cur;
    function loop() {
      raf = 0; if (!playing) return;
      const t = at(); draw(t);
      if (t >= dur()) { playing = false; cur = dur(); if (typeof cv.onended === 'function') cv.onended(); return; }
      raf = requestAnimationFrame(loop);
    }
    /* the video calls the scenes make */
    cv.play = () => { if (!playing) { if (cur >= dur()) cur = 0; playing = true; t0 = performance.now(); draw(cur); if (!raf) raf = requestAnimationFrame(loop); } return Promise.resolve(); };
    cv.pause = () => { driven = false; if (playing) { cur = at(); playing = false; } };
    cv.drive = () => { driven = true; }; /* use() moves it with the timeline: it counts as playing */
    cv.load = () => { };
    Object.defineProperties(cv, {
      currentTime: { get: at, set: t => { cur = Math.max(0, Math.min(+t || 0, dur() || +t || 0)); if (playing) t0 = performance.now(); draw(cur); } },
      paused: { get: () => !playing && !driven },
      ended: { get: () => !playing && cur >= dur() && dur() > 0 },
      duration: { get: dur },
      playbackRate: { get: () => rate, set: x => { if (playing) { cur = at(); t0 = performance.now(); } rate = +x || 1; } },
      readyState: { get: () => got ? 4 : 0 }
    });
    c.prime = () => { if (!alt) draw(at()); };
    c.load = () => {
      if (c.started) return; c.started = true;
      engine().then(E => {
        if (!HoopThree.table[key]) throw Error('no drawn clip ' + key);
        return real07Ready(key).then(() => { ready = true; return E.player.preload(src); });
      }).then(() => { got = true; }, e => fallback('three: ' + (e && e.message || e)));
    };
    return c;
  }
  const clip = (src, name) => {
    const c = mode.mp4 ? videoClip(src, name) : threeClip(src, name);
    if (diag) { made.push(c); if (made.length > 8) made.shift(); } /* kept only for ?clipdiag */
    return c;
  };
  /* the bytes of each clip file, fetched once; the oldest URLs are let go after 14 files (the year's clip is always among the newest) */
  const blobs = new Map();
  const pen = document.createElement('div'); pen.style.cssText = 'position:fixed;left:0;top:0;width:2px;height:2px;overflow:hidden;opacity:.01;pointer-events:none;z-index:-1';
  function blobOf(u) {
    if (!blobs.has(u)) {
      const p = fetch(u).then(r => { if (!r.ok) throw Error(r.status); return r.blob(); }).then(b => URL.createObjectURL(b));
      p.catch(() => blobs.delete(u)); blobs.set(u, p);
      while (blobs.size > 14) { const [k, q] = blobs.entries().next().value; blobs.delete(k); q.then(x => setTimeout(() => URL.revokeObjectURL(x), 30000), () => { }); }
    }
    return blobs.get(u);
  }
  /* ?clipdiag: a small list of the clips and their states at the bottom of the screen, to check on a phone */
  if (diag) {
    const box = document.createElement('pre'); box.style.cssText = 'position:fixed;left:2px;bottom:2px;z-index:99999;margin:0;padding:3px 5px;font:10px/1.25 monospace;color:#9f9;background:rgba(0,0,0,.72);pointer-events:none;max-width:98vw;white-space:pre-wrap';
    const tick = () => { box.textContent = [(window.APP_VER_SHOWN || '') + (mode.mp4 ? ' mp4' : ' three' + (three.e ? ':on' : three.why ? ':' + three.why : ':wait') + (three.e ? ' 07:' + (three.got07.join('+') || (three.why07 ? 'x ' + three.why07 : '-')) : '')) + (mode.http ? ' http' : '') + (mode.dom ? ' dom' : '') + ` rm:${+matchMedia('(prefers-reduced-motion: reduce)').matches} calm:${+!!FX.opts.calm} short:${+!!FX.opts.short}` + (window.reachWhy ? ' last old reach: ' + window.reachWhy : '')].concat(made.slice(-8).map(c => `${c.name} ${c.src.split('/').pop()} ${c.drawn ? 'drawn' : 'mp4'} got:${+c.got} rs:${c.v.readyState} ok:${+c.ok} bad:${+c.bad} ${c.why}`)).filter(Boolean).join(String.fromCharCode(10)) || 'no clips yet'; if (!box.isConnected) document.body.append(box); };
    setInterval(tick, 500);
  }
  /* rewind: Codex's rewind-intro (1.75 s) for the rewind comeback (fx/scenes2.js S.revive), v1.6.10 */
  const clips = { rush: clip('media/rush-intro.mp4', 'rush'), rain: clip('media/rain-mobile.mp4', 'rain'), bloom: clip('media/full-bloom.mp4', 'bloom'), rewind: clip('media/rewind-intro.mp4', 'rewind') };
  /* o.from: when the clip starts (its time is the timeline's minus this); o.until: when it leaves; o.under: below the canvas
     (a background) rather than over everything; o.parent / o.before: where to put it otherwise (default: the scene's DOM layer);
     o.fadeAt: fade out from then; o.fail: called once if play() is refused during the scene */
  function use(sc, c, o) {
    if (!c.ok || c.bad || !FX.layer) return false; /* less motion (v1.6.17) and short effects (v1.6.18) no longer stop the clips: short effects seek the timeline to the key, and the clip follows it */
    const v = c.v, tl = sc.tl, end = o.until, from = o.from || 0, drawn = !!c.drawn;
    v.pause(); v.style.opacity = '0';
    try { v.currentTime = 0; } catch (e) { } /* a drawn clip puts its scene in the renderer now, before the timeline starts */
    if (o.under) FX.layer.insertBefore(v, FX.layer.firstChild); else (o.parent || sc.dom).insertBefore(v, o.before || null);
    tl.set(v, { opacity: 1 }, from);
    if (o.fadeAt != null) tl.to(v, { opacity: 0, duration: end - o.fadeAt, ease: 'power1.in' }, o.fadeAt);
    tl.set(v, { opacity: 0 }, end);
    let on = false, failed = false;
    const step = () => {
      if (failed) return;
      const t = tl.time() - from;
      if (t < 0 || t + from >= end || !v.isConnected) { if (on) { on = false; v.pause(); } return; }
      if (drawn) { if (!on) { on = true; v.drive(); } v.currentTime = t; return; } /* a drawn clip shows the timeline's own time on every frame */
      const ts = Math.min(4, Math.max(.25, tl.timeScale()));
      if (v.playbackRate !== ts) v.playbackRate = ts;
      if (!on || Math.abs(v.currentTime - t) > .2) { try { v.currentTime = t; } catch (e) { } }
      if (!on) {
        on = true; const p = v.play();
        if (p) p.catch(() => {
          if (failed || !v.isConnected) return; /* refused after the scene ended: nothing to put back */
          failed = true; v.pause(); tl.set(v, { opacity: 0 }, tl.time()); S.clip.failed = c.name;
          if (o.fail) o.fail(tl.time());
        });
      }
    };
    sc.kill.push({ u: step });
    /* the clip is not the scene's own child when it lies under the canvas: take it away with the scene */
    const d0 = sc.destroy.bind(sc);
    sc.destroy = () => { v.pause(); v.style.opacity = '0'; v.remove(); d0(); };
    return true;
  }
  /* asking for one of the four clips starts its loading: only the old roulette's scenes show them */
  const want = {}; for (const k of Object.keys(clips)) Object.defineProperty(want, k, { enumerable: true, get: () => { if (!clips[k].started) { clips[k].load(); FX.pics?.('old', {}); } return clips[k]; } });
  S.clip = {
    clips: want, three,
    rush: sc => use(sc, clips.rush, { until: .9 }),
    rain: (sc, fail) => use(sc, clips.rain, { until: 4.4, under: true, fadeAt: 4.0, fail }),
    bloom: (sc, fail) => use(sc, clips.bloom, { from: .75, until: 3.1, under: true, fadeAt: 2.85, fail }),
    failed: null,
    /* v1.6.12: whether a scene's own clip can play now (the scene then picks the variant that uses it, not one in two) */
    ready: name => { const c = want[name]; return !!c && c.ok && !c.bad && !!FX.layer; },
    /* for other scenes' own clips (fx/gold-drive.js, the reach, the red match-up): make(src, name) gives a clip to load(),
       use(sc, clip, o) plays it in a scene */
    make: clip, use,
    /* v1.6.40: which #07 add-ons are in ('corner', 'rebound', 'dunk'), for ?clipdiag and the tests */
    get real07() { return three.got07.slice(); },
    real07Ready: () => three.real || Promise.resolve(),
    /* called by the page once the old scenes are wanted (index.html fxOld, fxlab.html); the RUSH scene is put in the renderer first,
       so that its shaders are built before the first RUSH */
    load() {
      clips.rush.load(); setTimeout(() => clips.rain.load(), 1500); setTimeout(() => clips.bloom.load(), 3000); setTimeout(() => clips.rewind.load(), 4500);
      if (!mode.mp4) engine().then(E => E.player.preload('media/rush-intro.mp4')).then(() => { if (three.e && !three.e.player.key) three.e.player.prepare('media/rush-intro.mp4').catch(() => { }); }, () => { });
    }
  };
})();
