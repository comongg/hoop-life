/* HOOP LIFE v3.1.0: the few great moments of a life get their picture, for about a second and a half, over the standing board.
   The plates are Codex's (fx/hl-spotlight.js draws them), the words are fx/hl-words.js. A tap ends one.
   It needs neither the board nor the effect engine, only a canvas */
(root => {
'use strict';
// the scene of Spotlight, how many of its seconds before the impact are shown, in how many real seconds, and how long the picture stays
const K = {
  national: ['national', .30, .26, 1.20], uba: ['uba', .30, .26, 1.32], mvp: ['mvp', .30, .26, 1.15],
  finals: ['finals', .30, .26, 1.20], limit: ['limit', .30, .26, 1.45], draft: ['draft', .75, .46, 1.12]
};
const FIRST = { monster: ['red', '255,96,52'], otherdim: ['violet', '176,120,255'] }, ready = {}, load = {}, words = root.HLWords;
const label = (k, p) => k === 'draft' ? '全体' + p.pick + '位指名' : root.Spotlight && root.Spotlight.scenes[k] ? root.Spotlight.scenes[k][1] : '';
/* one plate each, cut out of Codex's sheets: 60 to 120 KB instead of 600. The first place of the year has the player's own face, and light */
function get(k) {
  if (load[k]) return load[k]; if (words && k !== 'draft') words.load(FIRST[k] ? k : words.id(label(k)));
  if (FIRST[k]) return load[k] = words.ground(FIRST[k][0]).then(ok => { if (ok) ready[k] = 1; else delete load[k]; return ok; });
  const pic = u => { const im = new Image(); im.src = u; return im.decode().then(() => im, () => null); };
  if (k === 'draft') Promise.all([pic('img/word/env_shut.webp'), pic('img/word/env_open.webp')]).then(([shut, open]) => { if (shut && open && root.Spotlight) root.Spotlight.env = { shut, open }; });
  return load[k] = pic(`img/spotlight/p_${k}.webp`).then(im => { if (!im) { delete load[k]; return false; } ready[k] = im; if (root.Spotlight) root.Spotlight.ones[k] = im; return true; });
}
const wait = ms => new Promise(r => setTimeout(r, ms));
let now = null;
/* p: name, team, sub, pick, stats for a plate; first (monster or otherdim), n (the number of the face), text, sub, sub2 for the first place of the year.
   o: still (calm or no flashes), short, go() at the start, hit() at the impact. True when it was shown */
async function play(k, p, o) {
  o = o || {}; p = p || {}; const fst = FIRST[p.first] ? p.first : '', id = fst || k, text = fst ? p.text : label(k, p), wid = words ? words.id(text) : ''; if (now || !fst && !K[k]) return false;
  if (!ready[id] || wid && !words.ready(wid)) await Promise.race([Promise.all([get(id), wid && words.load(wid), fst && p.n && words.person(p.n)]), wait(1100)]);
  if (!ready[id] || fst && !words.ready(wid)) return false;
  const box = document.createElement('div'); box.className = 'pkv' + (fst ? ' pkl ' + fst : '') + (o.still ? ' still' : ''); box.setAttribute('role', 'status'); box.setAttribute('aria-label', [text, p.name, p.sub].filter(Boolean).join(' '));
  let paint = () => {}, lead = .26, hold = 1.45, B = null;
  if (fst) {
    const el = c => { const e = document.createElement('i'); e.className = c; box.appendChild(e); return e; }, [ground, rim] = FIRST[fst];
    el('wbg go').style.backgroundImage = `url(${words.BG(ground)})`; const f = el('wfc go'); if (p.n) f.style.backgroundImage = `url(${words.cut(p.n)})`; f.style.setProperty('--rim', `rgba(${rim},.9)`); el('wsh');
    B = words.stage(box, { text, name: p.sub, sub: p.sub2, behind: o.still ? null : f });
  } else {
    const [scene, span, l, h] = K[k], key = root.Spotlight.timing(scene).key; lead = l; hold = h;
    const c = document.createElement('canvas'); c.width = 864; c.height = 1536; c.className = 'pkc'; const bd = root.HLBackdrop && root.HLBackdrop(box, c), mode = wid && words.ready(wid) ? 'bg' : 'full';
    paint = s => { root.Spotlight.draw(c, scene, o.still ? key + .97 : s < lead ? key - (lead - s) * span / lead : key + s - lead, o.still ? Object.assign({}, p, { still: true }) : p, mode); if (bd) bd(o.still); };
    paint(0); box.appendChild(c); if (mode === 'bg') B = words.stage(box, { text, name: p.name, team: p.team, sub: p.sub, stats: p.stats });
  }
  if (o.short) hold *= .6;
  document.body.appendChild(box); if (o.go) o.go();
  return now = new Promise(res => {
    const t0 = performance.now(); let hit = false, over = false, raf = 0;
    const end = () => { if (over) return; over = true; cancelAnimationFrame(raf); box.classList.add('out'); setTimeout(() => { box.remove(); now = null; res(true); }, 150); };
    /* a tap that began before the picture (the last ball was just let go) does not close it */
    box.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); if (performance.now() - t0 > 320) end(); });
    const step = () => { if (over) return; const s = (performance.now() - t0) / 1000; if (!hit && (o.still || s >= lead)) { hit = true; box.classList.add('hit'); if (B) B.hit(o.still); if (o.hit) o.hit(); } if (!o.still) paint(s); if (s >= lead + hold) end(); else raf = requestAnimationFrame(step); };
    raf = requestAnimationFrame(step); setTimeout(end, (lead + hold) * 1000 + 700); // a page in the background gets no frames
  });
}
root.HLPeak = { load: (...a) => a.forEach(get), play, get on() { return !!now; } };
})(globalThis);
