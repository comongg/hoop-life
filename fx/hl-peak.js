/* HOOP LIFE v3.1.0: the few great moments of a life get their picture, for about a second and a half, over the standing board.
   The plates are Codex's (fx/hl-spotlight.js draws them), the words of the first place are the owner's (img/logo). A tap ends one.
   It needs neither the board nor the effect engine, only a canvas */
(root => {
'use strict';
// the scene of Spotlight, how many of its seconds before the impact are shown, in how many real seconds, and how long the picture stays
const K = {
  national: ['national', .30, .26, 1.20], uba: ['uba', .30, .26, 1.32], mvp: ['mvp', .30, .26, 1.15],
  finals: ['finals', .30, .26, 1.20], limit: ['limit', .30, .26, 1.45], draft: ['draft', .75, .46, 1.12]
};
const LOGO = { monster: 1, otherdim: 1 }, RAY = k => `img/ui/ray_${k === 'otherdim' ? 'dim' : 'peak'}.webp`, ready = {}, load = {};
/* one plate each, cut out of Codex's sheets: 60 to 120 KB instead of 600 */
function get(k) {
  if (load[k]) return load[k];
  const im = new Image(); im.src = LOGO[k] ? `img/logo/${k}.webp` : `img/spotlight/p_${k}.webp`; if (LOGO[k]) new Image().src = RAY(k);
  return load[k] = im.decode().then(() => { ready[k] = im; if (!LOGO[k] && root.Spotlight) root.Spotlight.ones[k] = im; return true; }, () => { delete load[k]; return false; });
}
const wait = ms => new Promise(r => setTimeout(r, ms));
let now = null;
/* p: name, team, sub, pick, stats for a plate; logo, face, text, sub, sub2 for the first place of the year.
   o: still (calm or no flashes), short, go() at the start, hit() at the impact. True when it was shown */
async function play(k, p, o) {
  o = o || {}; p = p || {}; const lg = p.logo, id = lg || k; if (now || !lg && !K[k]) return false;
  if (!ready[id] && !await Promise.race([get(id), wait(350).then(() => false)])) return false;
  const box = document.createElement('div'); box.className = 'pkv' + (lg ? ' pkl ' + lg : '') + (o.still ? ' still' : ''); box.setAttribute('role', 'status'); box.setAttribute('aria-label', [p.text || (root.Spotlight && !lg ? root.Spotlight.scenes[k][1] : ''), p.name, p.sub].filter(Boolean).join(' '));
  let paint = () => {}, lead = .26, hold = 1.30;
  if (lg) {
    const el = (t, c, s) => { const e = document.createElement(t); e.className = c; if (s) e.textContent = s; box.appendChild(e); return e; };
    { const r = el('img', 'pkr'); r.alt = ''; r.src = RAY(lg); } el('i', 'pkf').style.backgroundImage = p.face; const w = ready[id].cloneNode(); w.className = 'pkw'; w.alt = p.text || ''; box.appendChild(w); el('b', 'pkb', p.sub); el('small', 'pks', p.sub2);
  } else {
    const [scene, span, l, h] = K[k], key = root.Spotlight.timing(scene).key; lead = l; hold = h;
    const c = document.createElement('canvas'); c.width = 864; c.height = 1536; c.className = 'pkc'; const bd = root.HLBackdrop && root.HLBackdrop(box, c);
    paint = s => { root.Spotlight.draw(c, scene, o.still ? key + .97 : s < lead ? key - (lead - s) * span / lead : key + s - lead, o.still ? Object.assign({}, p, { still: true }) : p); if (bd) bd(o.still); };
    paint(0); box.appendChild(c);
  }
  if (o.short) hold *= .6;
  document.body.appendChild(box); if (o.go) o.go();
  return now = new Promise(res => {
    const t0 = performance.now(); let hit = false, over = false, raf = 0;
    const end = () => { if (over) return; over = true; cancelAnimationFrame(raf); box.classList.add('out'); setTimeout(() => { box.remove(); now = null; res(true); }, 150); };
    /* a tap that began before the picture (the last ball was just let go) does not close it */
    box.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); if (performance.now() - t0 > 320) end(); });
    const step = () => { if (over) return; const s = (performance.now() - t0) / 1000; if (!hit && (o.still || s >= lead)) { hit = true; box.classList.add('hit'); if (o.hit) o.hit(); } if (!o.still) paint(s); if (s >= lead + hold) end(); else raf = requestAnimationFrame(step); };
    raf = requestAnimationFrame(step); setTimeout(end, (lead + hold) * 1000 + 700); // a page in the background gets no frames
  });
}
root.HLPeak = { load: (...a) => a.forEach(get), play, get on() { return !!now; } };
})(globalThis);
