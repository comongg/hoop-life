/* Short silent clips (media/*.mp4, H.264) played in step with a scene's timeline.
   - RUSH meteor: rush-intro.mp4 (0.9 s) covers the screen until the impact; the scene's flash and logo follow.
   - RAINBOW prism: rain-mobile.mp4 (4.4 s) is the background under the canvas; the logo and the skill line stay on top.
   A clip is used only when it has loaded (canplaythrough), the player has not asked for less motion or short effects,
   and play() is allowed; otherwise the scene draws its own version. A seek (skip) never fires timeline events, so the clip's
   visibility is set by tweens (they render on a seek) and its position follows the timeline on every frame.
   Register after scenes.js and scenes2.js. */
(() => {
  const S = FX.scenes;
  const st = document.createElement('style');
  st.textContent = `.fxclip{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 42%;pointer-events:none;opacity:0}`;
  document.head.append(st);
  function clip(src) {
    const v = document.createElement('video');
    v.muted = true; v.defaultMuted = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.setAttribute('muted', '');
    v.preload = 'auto'; v.disablePictureInPicture = true; v.className = 'fxclip';
    const c = { v, ok: false, bad: false };
    v.addEventListener('canplaythrough', () => { c.ok = true; }, { once: true });
    v.addEventListener('error', () => { c.bad = true; });
    c.load = () => {
      if (c.started) return; c.started = true;
      v.src = (FX.opts.base || '') + src; v.load();
      /* iOS Safari fetches a clip only once it is played: a muted play, then a pause at the first frame */
      const p = v.play(); if (p) p.then(() => { v.pause(); v.currentTime = 0; }, () => { });
    };
    return c;
  }
  const clips = { rush: clip('media/rush-intro.mp4'), rain: clip('media/rain-mobile.mp4') };
  /* o.until: when the clip leaves; o.under: below the canvas (a background) rather than over everything; o.fadeAt: fade out from then */
  function use(sc, c, o) {
    if (!c.ok || c.bad || FX.opts.reduce || FX.opts.short || !FX.layer) return false;
    const v = c.v, tl = sc.tl, end = o.until;
    v.pause(); v.style.opacity = '0';
    try { v.currentTime = 0; } catch (e) { }
    if (o.under) FX.layer.insertBefore(v, FX.layer.firstChild); else sc.dom.append(v);
    tl.set(v, { opacity: 1 }, 0);
    if (o.fadeAt != null) tl.to(v, { opacity: 0, duration: end - o.fadeAt, ease: 'power1.in' }, o.fadeAt);
    tl.set(v, { opacity: 0 }, end);
    let on = false;
    const step = () => {
      const t = tl.time();
      if (t >= end || !v.isConnected) { if (on) { on = false; v.pause(); } return; }
      const ts = Math.min(4, Math.max(.25, tl.timeScale()));
      if (v.playbackRate !== ts) v.playbackRate = ts;
      if (!on || Math.abs(v.currentTime - t) > .2) { try { v.currentTime = t; } catch (e) { } }
      if (!on) { on = true; const p = v.play(); if (p) p.catch(() => { tl.set(v, { opacity: 0 }, tl.time()); }); }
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
    rain: sc => use(sc, clips.rain, { until: 4.4, under: true, fadeAt: 4.0 }),
    /* loading starts once the home screen is idle, after the engine's own warm-up */
    load() { clips.rush.load(); setTimeout(() => clips.rain.load(), 1500); }
  };
  setTimeout(() => S.clip.load(), 4000);
})();
