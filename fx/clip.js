/* Short silent clips (media/*.mp4, H.264) played in step with a scene's timeline.
   - RUSH meteor: rush-intro.mp4 (0.9 s) covers the screen until the impact; the scene's flash and logo follow.
   - RAINBOW prism: rain-mobile.mp4 (4.4 s) is the background under the canvas; the logo and the skill line stay on top.
   - FULL BLOOM: full-bloom.mp4 (2.35 s, by Codex) is the background from the flash at 0.75 s; the tiles and the 8 pillars before it,
     and the flash, the logo and the line stay the scene's own.
   A clip is used only when it has loaded, its first muted play() at load time was not refused (NotAllowedError: iOS refuses it in
   Low Power Mode), and the player has not asked for less motion or short effects; otherwise the scene draws its own version.
   v1.6.15: the file is fetched whole and played from a blob URL. iOS Safari ignores preload="auto", loads a clip only as far as it
   is played and often never fires canplaythrough, so on an iPhone no clip counted as loaded and every scene drew its old version.
   A clip now counts as loaded when its bytes are in memory and the element has its first frame (loadeddata, canplay, or readyState 2),
   and only NotAllowedError marks it refused (an AbortError from a pause by the browser does not). ?clipdiag shows the states.
   If play() is still refused in the scene, the clip hides and o.fail() lets the scene put back what the clip was to carry. A seek (skip) never fires timeline events, so the clip's
   visibility is set by tweens (they render on a seek) and its position follows the timeline on every frame.
   Register after scenes.js and scenes2.js. */
(() => {
  const S = FX.scenes;
  const st = document.createElement('style');
  st.textContent = `.fxclip{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 42%;pointer-events:none;opacity:0}`;
  document.head.append(st);
  function clip(src, name) {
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
         transparent) instead of detached. Both are off by default; they let an iPhone test tell which loading works (v1.6.17). */
      if (mode.dom && !v.isConnected) { if (!pen.isConnected) document.body.append(pen); pen.append(v); } /* a scene moves it out of the pen */
      (mode.http ? Promise.resolve((FX.opts.base || '') + src) : blobOf((FX.opts.base || '') + src)).then(url => {
        c.got = true; v.src = url; v.load();
        /* a muted play, then a pause at the first frame, so that the first frame is decoded before the scene */
        const p = v.play(); if (p) p.then(() => { v.pause(); v.currentTime = 0; }, e => { if (e && e.name === 'NotAllowedError') { c.bad = true; c.why = 'refused'; } else c.why = e && e.name || 'play failed'; });
      }, () => { c.bad = true; c.why = 'fetch failed'; });
      if (diag) { made.push(c); if (made.length > 8) made.shift(); } /* kept only for ?clipdiag: a video element holds many nodes */
    };
    return c;
  }
  /* the bytes of each clip file, fetched once; the oldest URLs are let go after 14 files (the year's clip is always among the newest) */
  const blobs = new Map(), made = [], diag = /[?&]clipdiag/.test(location.search),
    mode = { http: /[?&]cliphttp/.test(location.search), dom: /[?&]clipdom/.test(location.search) };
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
    const tick = () => { box.textContent = [(window.APP_VER_SHOWN || '') + (mode.http ? ' http' : ' blob') + (mode.dom ? ' dom' : '') + ` rm:${+matchMedia('(prefers-reduced-motion: reduce)').matches} calm:${+!!FX.opts.calm} short:${+!!FX.opts.short}` + (window.reachWhy ? ' last old reach: ' + window.reachWhy : '')].concat(made.slice(-8).map(c => `${c.name} ${c.src.split('/').pop()} got:${+c.got} rs:${c.v.readyState} ok:${+c.ok} bad:${+c.bad} ${c.why}`)).filter(Boolean).join(String.fromCharCode(10)) || 'no clips yet'; if (!box.isConnected) document.body.append(box); };
    setInterval(tick, 500);
  }
  /* rewind: Codex's rewind-intro.mp4 (1.75 s) for the rewind comeback (fx/scenes2.js S.revive), v1.6.10 */
  const clips = { rush: clip('media/rush-intro.mp4', 'rush'), rain: clip('media/rain-mobile.mp4', 'rain'), bloom: clip('media/full-bloom.mp4', 'bloom'), rewind: clip('media/rewind-intro.mp4', 'rewind') };
  /* o.from: when the clip starts (its time is the timeline's minus this); o.until: when it leaves; o.under: below the canvas
     (a background) rather than over everything; o.parent / o.before: where to put it otherwise (default: the scene's DOM layer);
     o.fadeAt: fade out from then; o.fail: called once if play() is refused during the scene */
  function use(sc, c, o) {
    if (!c.ok || c.bad || FX.opts.short || !FX.layer) return false; /* less motion (the device's or the game's) no longer stops the clips (v1.6.17); short effects keep the scene's own short version */
    const v = c.v, tl = sc.tl, end = o.until, from = o.from || 0;
    v.pause(); v.style.opacity = '0';
    try { v.currentTime = 0; } catch (e) { }
    if (o.under) FX.layer.insertBefore(v, FX.layer.firstChild); else (o.parent || sc.dom).insertBefore(v, o.before || null);
    tl.set(v, { opacity: 1 }, from);
    if (o.fadeAt != null) tl.to(v, { opacity: 0, duration: end - o.fadeAt, ease: 'power1.in' }, o.fadeAt);
    tl.set(v, { opacity: 0 }, end);
    let on = false, failed = false;
    const step = () => {
      if (failed) return;
      const t = tl.time() - from;
      if (t < 0 || t + from >= end || !v.isConnected) { if (on) { on = false; v.pause(); } return; }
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
  S.clip = {
    clips,
    rush: sc => use(sc, clips.rush, { until: .9 }),
    rain: (sc, fail) => use(sc, clips.rain, { until: 4.4, under: true, fadeAt: 4.0, fail }),
    bloom: (sc, fail) => use(sc, clips.bloom, { from: .75, until: 3.1, under: true, fadeAt: 2.85, fail }),
    failed: null,
    /* v1.6.12: whether a scene's own clip can play now (the scene then picks the variant that uses it, not one in two) */
    ready: name => { const c = clips[name]; return !!c && c.ok && !c.bad && !FX.opts.short && !!FX.layer; },
    /* for other scenes' own clips (fx/gold-drive.js): make(src, name) gives a clip to load(), use(sc, clip, o) plays it in a scene */
    make: clip, use,
    /* loading starts once the home screen is idle, after the engine's own warm-up */
    load() { clips.rush.load(); setTimeout(() => clips.rain.load(), 1500); setTimeout(() => clips.bloom.load(), 3000); setTimeout(() => clips.rewind.load(), 4500); }
  };
  setTimeout(() => S.clip.load(), 4000);
})();
