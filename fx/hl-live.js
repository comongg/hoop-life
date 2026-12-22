/* Optional live adapter for the HOOP LIFE FX scene registry.
   Load after multi.js, spotlight.js, spotlight/adapter.js, encore.js, and fxengine. */
(() => {
  'use strict';

  const LOGO_KEYS = Object.freeze({ awaken: 'awaken', super_awaken: 'super_awaken', true_awaken: 'true_awaken' });
  const GOLD_TITLES = Object.freeze({ rapid: '急成長', big_growth: '大成長', amazing: '驚異の成長' });

  function parseItems(sub) {
    if (typeof sub !== 'string' || !sub.trim()) return [];
    const rows = sub.split(/\r?\n/).map(line => {
      const match = /^\s*(金|虹)\s+(.+?)\s*\+(\d{1,2})\s*$/.exec(line);
      if (!match) return null;
      const amount = Number(match[3]);
      if (!match[2].trim() || !Number.isInteger(amount) || amount < 0 || amount > 99) return null;
      return [match[2].trim(), amount, match[1]];
    });
    return rows.some(row => !row) ? [] : rows;
  }

  function install(FX, options = {}) {
    if (!FX || !FX.scenes) return null;
    if (FX.__hoopLive) return FX.__hoopLive;
    const S = FX.scenes;
    const baseSpot = options.spotlightBase || 'img/spotlight/';
    const baseEncore = options.encoreBase || 'img/encore/';
    const encoreKeys = ['gold', 'rain', 'uba', 'nopick', 'second', 'stars', 'five', 'nat_watch', 'varsity', 'growth_sign', 'something', 'talent_glimpse', 'awaken_sign', 'rush_end', 'gm', 'notyet', 'bd1', 'bd4', 'chain', 'fast'];
    /* the pictures load when `ready` is first read (only the old roulette's scenes show them) */
    let all = null;
    const load = () => {
    globalThis.MultiGrowth?.load?.(); FX.pics?.('old', {});
    const required = encoreKeys.map(k =>
      globalThis.Encore?.load?.(k, baseEncore) ?? Promise.resolve(false));
    const spotlightKeys = [...new Set(Object.values(LOGO_KEYS).concat(['height', 'draft', 'step']))];
    for (const k of spotlightKeys) required.push(globalThis.Spotlight?.load?.(k, baseSpot) ?? Promise.resolve(false));
    return Promise.all(required.map(p => Promise.resolve(p).catch(() => false))).then(results => results.every(Boolean));
    };
    const state = FX.__hoopLive = { get ready() { return all = all || load(); }, originals: Object.create(null), installed: true };

    function replace(name, decide) {
      const def = S[name];
      if (!def || typeof def.build !== 'function' || def.build.__hoopLiveWrapped) return;
      const original = def.build;
      state.originals[name] = original;
      function wrapped(sc, p = {}) {
        const result = decide(sc, p);
        if (result === true) return;
        return original.call(this, sc, p);
      }
      wrapped.__hoopLiveWrapped = true;
      def.build = wrapped;
    }

    function canScene(sc) {
      return !!(sc?.dom && sc?.tl && typeof sc.key === 'function' && typeof sc.sfx === 'function');
    }

    function attachMulti(sc, kind, items, p) {
      if (!canScene(sc) || !items.length || items.length > 8 || !globalThis.MultiGrowth || !globalThis.Encore?.ready?.(kind)) return false;
      const canvas = document.createElement('canvas');
      canvas.width = 540; canvas.height = 960;
      canvas.setAttribute('aria-hidden', 'true');
      canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;object-fit:contain;pointer-events:none;background:' + (globalThis.HLBackdrop ? 'transparent' : '#080b18');
      const bd = globalThis.HLBackdrop?.(sc.dom, canvas); /* v1.6.22: the bars of an iPad or iPhone screen show this picture blurred */
      const params = {
        items,
        title: kind === 'rain' ? (items.length === 1 ? '覚醒' : '同時覚醒') : (items.length === 1 ? (GOLD_TITLES[p.logo] || '急成長') : '同時成長'),
        still: !!(p.still || FX.opts?.calm || FX.opts?.flashSafe) /* v1.6.20: the game's own settings, not the device's reduce motion */
      };
      const timing = globalThis.MultiGrowth.timing(kind, params);
      const clock = { t: 0 };
      const draw = () => { globalThis.Encore.draw(canvas, kind, clock.t, params); bd?.(); };
      if (params.still) {
        clock.t = timing.key + 0.16 + (items.length - 1) * 0.14 + 0.2;
        draw(); bd?.(true);
      } else draw();
      sc.dom.appendChild(canvas);
      sc.key(params.still ? 0 : timing.key);
      for (const [at, sound, opts] of globalThis.MultiGrowth.cues(kind, params)) { if (params.still && (sound === 'riser' || sound === 'silence' || sound === 'heart')) continue; sc.sfx(params.still ? Math.max(0, at - timing.key) : at, sound, opts || {}); } /* v1.6.20: a still keeps the sound */
      sc.tl.to(clock, { t: timing.duration, duration: params.still ? Math.min(1.8, timing.duration) : timing.duration, ease: 'none', onUpdate: params.still ? undefined : draw }, 0);
      return true;
    }

    replace('gold', (sc, p) => {
      /* v1.6.13: an explicit variant (tests, the FX lab) keeps the scene's own variant */
      if (p.bloom || p.v) return false;
      if (['varsity', 'five'].includes(p.logo) && canScene(sc) && globalThis.Encore?.attach?.(sc, p.logo, { sub: p.sub }) === true) return true;
      const items = parseItems(p.sub);
      if (!items.length || items.some(row => row[1] > 99)) return false;
      const kind = items.some(row => row[2] === '虹') ? 'rain' : 'gold';
      if (items.length > 1) return attachMulti(sc, kind, items, p);
      const playUnavailable = S.goldDrive?.accepts?.(p) === false;
      return items[0][2] === '金' && (p.noDrive === true || playUnavailable) ? attachMulti(sc, 'gold', items, p) : false;
    });

    replace('rainbow', (sc, p) => {
      if (p.bloom || p.v) return false;
      const items = parseItems(p.sub);
      if (items.length > 1) return attachMulti(sc, 'rain', items, p);
      const key = LOGO_KEYS[p.logo];
      return key && globalThis.Spotlight?.attach?.(sc, key, { sub: p.sub }) === true;
    });

    replace('blue', (sc, p) => {
      return p.logo === 'nat_watch' && canScene(sc) && globalThis.Encore?.attach?.(sc, 'nat_watch', { sub: p.sub }) === true;
    });

    return state;
  }

  globalThis.HOOPLive = Object.freeze({ install, parseItems });
})();

