/* HOOP LIFE v3.4.0 the big words. Every one is a picture made in Blender (F:/hoop-type) in the metal of the title and of the abyss:
   before, one word was brushed, the next was slanted gothic, the third was a serif, and none of them looked like the rest of the game.
   A word lands white-hot, cools to its own metal, and a light runs over it. It needs neither the board nor the effect engine */
(root => {
'use strict';
const TEXT = {
  '全米制覇': 'national', 'UBA優勝': 'uba', 'MVP': 'mvp', 'ファイナルMVP': 'finals', '限界突破': 'limit', '怪物誕生': 'monster', '異次元の才能': 'otherdim',
  'GOAT': 'goat', 'LEGEND': 'legend', 'SUPERSTAR': 'superstar', 'ALL-STAR': 'allstar', 'MYTHIC': 'mythic', '殿堂入り': 'hof', '天才降臨': 'genius', 'キャリアハイ': 'high', '規格外': 'offscale',
  '肩書き 珍しい': 'nk1', '肩書き レア': 'nk2', '肩書き 伝説': 'nk3', '肩書き 固有': 'nk3',
  'ボス戦': 'boss', '最後のボス': 'lastboss', 'ボス撃破': 'bosswin', '全ボス制覇': 'allboss', '防衛成功': 'defend', '逆転': 'comeback', '大逆転': 'comeback', '完勝': 'perfect', 'WIN': 'win',
  '準々決勝': 'rquarter', '準決勝': 'rsemi', '決勝': 'rfinal', '3位決定戦': 'rbronze', '防衛戦': 'defense', 'CHANCE': 'chance', '激アツ': 'hot', '超激アツ': 'hotter', 'PREMIUM': 'premium',
  '準決勝進出': 'semi', '決勝進出': 'final', '優勝': 'champ', '3位': 'third', 'ライバル出現': 'rival', 'VS': 'vs', '因縁の相手': 'vsblue', '宿命の対決': 'vsred', '頂上決戦': 'vsgold',
  '挫折': 'quit', '指名なし': 'nopick', '全米ランキング入り': 'natrank', '大会MVP': 'tmvp', '新人王': 'rookie', '得点王': 'scoring', '1軍入り': 'varsity', '2軍から': 'second', '5-STAR': 'five', '4-STAR': 'four',
  '全米大会': 'qualify', '州大会': 'state', '州大会制覇': 'state', '全米ベスト4': 'best4', 'UBAファイナル': 'ubafinal'
};
/* the light behind a word */
const GLOW = { red: 'monster superstar boss lastboss comeback rival vsred hot defense', blue: 'allstar defend semi natrank second four qualify best4 ubafinal vsblue nk1 mythic chance rquarter rsemi', violet: 'otherdim legend', rainbow: 'goat genius allboss nk3 premium', none: 'quit nopick' };
const RGB = { gold: '255,176,48', red: '255,84,40', blue: '70,150,255', violet: '190,90,255', rainbow: '255,150,230', none: '90,110,150' };
const glow = k => { for (const g in GLOW) if (GLOW[g].split(' ').includes(k)) return g; return /^pick([2-9]|\d\d)$/.test(k) ? 'blue' : 'gold'; };
const ims = {}, loads = {}, url = k => `img/word/${k}.webp`;
const id = t => { const m = /^全体(\d+)位指名$/.exec(t || ''); return m ? +m[1] >= 1 && +m[1] <= 60 ? 'pick' + +m[1] : '' : TEXT[t] || ''; };
function get(k) {
  if (!k) return Promise.resolve(false); if (loads[k]) return loads[k];
  const im = new Image(); im.src = url(k); return loads[k] = im.decode().then(() => { ims[k] = im; return true; }, () => { delete loads[k]; return false; });
}
const load = (...a) => Promise.all(a.flat().filter(Boolean).map(get));
/* how wide a word stands, in % of a 9:16 stage: short words tall, long ones from edge to edge */
const wide = a => Math.min(94, 56 * Math.sqrt(a), 27 * a / .5625);
function el(k, label) {
  const im = ims[k]; if (!im) return null; const e = document.createElement('span'), a = im.naturalWidth / im.naturalHeight; e.className = 'wd wd-' + glow(k); e.setAttribute('role', 'img'); e.setAttribute('aria-label', label || '');
  e.style.cssText = `--w:url("${new URL(url(k), document.baseURI).href}");--g:${RGB[glow(k)]};--wd:${wide(a).toFixed(1)}%;aspect-ratio:${im.naturalWidth}/${im.naturalHeight}`;
  const p = im.cloneNode(); p.alt = ''; p.draggable = false; e.append(p); for (const c of ['h', 's']) { const i = document.createElement('i'); i.className = c; if (c === 's') i.append(document.createElement('u')); e.append(i); } return e;
}
/* a word and the lines under it, over a picture of 9:16. p: { text, top, name, team, sub, tail, stats: [[label, value]], rise: [label, from, to], mid } */
function block(p) {
  const w = el(id(p.text), p.text); if (!w) return null; const b = document.createElement('div'); b.className = 'wdb' + (p.mid ? ' mid' : '');
  const add = (c, t) => { const e = document.createElement('div'); e.className = c; e.textContent = t; b.append(e); return e; }; if (p.top) add('wdo', p.top); b.append(w);
  if (p.rise) { const g = add('wdr', ''), q = (t, c) => { const e = document.createElement(t); e.textContent = c; g.append(e); }; q('small', p.rise[0]); q('span', p.rise[1]); q('i', '▶'); q('b', p.rise[2]); }
  else if (p.stats) { const g = add('wdg', ''); p.stats.slice(0, 8).forEach(([n, v], i) => { const c = document.createElement('div'), s = document.createElement('span'), q = document.createElement('b'); c.style.setProperty('--i', i); s.textContent = n; q.textContent = v; c.append(s, q); g.append(c); }); if (p.name) g.before(add('wdn', p.name)); }
  else {
    const m = /^(\d+)-(\d+)(?:[\s　]+(.*))?$/.exec(p.sub || ''); // the score of a game stands in large figures
    if (m) { const g = add('wsc', ''), i = document.createElement('i'), s = document.createElement('span'); i.textContent = '-'; s.textContent = m[2]; g.append(m[1], i, s); }
    [p.name, p.team, ...String(m ? m[3] || '' : p.sub || '').split('\n')].filter(Boolean).slice(0, 4).forEach((t, i) => { const e = add(i || !p.name ? 'wds' : 'wdn', t); e.style.setProperty('--i', i); });
  }
  if (p.tail) add('wdx', p.tail);
  b.hit = still => { b.classList.add(still ? 'still' : 'hit', 'on'); }; return b;
}
/* what flies round a word: sparks thrown as it lands, foil that turns in the light as it falls, embers that rise. One canvas behind the word, in the light of its metal */
const INK = {
  gold: { foil: ['#ffe28a', '#ffc33a', '#f0a01c', '#d97f10'], spark: '255,196,84', ember: '255,150,40', n: [64, 26] }, red: { foil: [], spark: '255,132,52', ember: '255,86,26', n: [0, 60] },
  blue: { foil: ['#dceaff', '#8fc0ff', '#4a86e6', '#ffc33a'], spark: '150,204,255', ember: '96,168,255', n: [44, 22] }, violet: { foil: ['#e6c8ff', '#b673ff', '#8a45e6', '#ffc33a'], spark: '214,150,255', ember: '166,96,255', n: [40, 40] },
  rainbow: { foil: ['#ff5c7a', '#ffb52e', '#fff06a', '#59f0a0', '#5cc4ff', '#b57cff'], spark: '255,226,170', ember: '255,190,240', n: [84, 26] }, none: { foil: [], spark: '150,170,210', ember: '110,130,170', n: [0, 10] }
};
function dust(host, kind, before, calm) { // before: the element it stands behind; calm: only what the landing throws, no embers
  const c = document.createElement('canvas'), K = INK[kind] || INK.gold, R = Math.random; c.className = 'wdp'; before ? before.before(c) : host.append(c); let w = host.clientWidth || innerWidth, h = host.clientHeight || innerHeight, k = 1, on = false, last = 0;
  const g = c.getContext('2d'), P = [], glow = {}, fit = () => { w = host.clientWidth || innerWidth; h = host.clientHeight || innerHeight; k = Math.min(2, root.devicePixelRatio || 1, Math.sqrt(1500000 / Math.max(1, w * h))); c.width = Math.round(w * k); c.height = Math.round(h * k); };
  const dot = rgb => glow[rgb] || (glow[rgb] = (() => { const d = document.createElement('canvas'), q = d.getContext('2d'); d.width = d.height = 64; const f = q.createRadialGradient(32, 32, 0, 32, 32, 32); f.addColorStop(0, 'rgba(255,255,255,1)'); f.addColorStop(.18, `rgba(${rgb},.95)`); f.addColorStop(.5, `rgba(${rgb},.28)`); f.addColorStop(1, `rgba(${rgb},0)`); q.fillStyle = f; q.fillRect(0, 0, 64, 64); return d; })());
  const foil = (x, y, vx, vy) => { const z = .55 + R() * 1.05; P.push({ t: 0, m: 0, x, y, vx, vy, z, s: (1.9 + R() * 3.6) * z * Math.min(w, h * .6) / 393, w: R() < .45 ? .34 + R() * .2 : .8 + R() * .5, r: R() * 6.3, vr: (R() - .5) * 5, a: R() * 6.3, va: 4 + R() * 9, c: K.foil[R() * K.foil.length | 0], g: 210 + 160 * z, L: 3.4 }); };
  const ember = any => P.push({ t: 0, m: 1, x: R() * w, y: any ? h * (.2 + R() * .9) : h * (1.02 + R() * .06), vx: (R() - .5) * 26, vy: -(30 + R() * 90), s: (2 + R() * 5.5) * (R() < .12 ? 2.2 : 1), a: R() * 6, L: 2.2 + R() * 2.4 });
  function hit(b, only) { // only: 'spark' or 'foil'; b: where the word stands, in px of the page
    const o = c.getBoundingClientRect(), x = b.left - o.left + b.width / 2, y = b.top - o.top + b.height / 2, u = Math.min(w, h * .6) / 393;
    if (only !== 'foil') for (let i = 0; i < 64; i++) { const a = R() * 6.283, q = .3 + R() * .7, v = (260 + R() * 620) * u; P.push({ t: 0, m: 2, x: x + Math.cos(a) * b.width * .46 * q, y: y + Math.sin(a) * b.height * .46 * q, vx: Math.cos(a) * v, vy: Math.sin(a) * v * .8 - 60, L: .35 + R() * .55, s: (1.1 + R() * 1.7) * u }); }
    if (K.foil.length && only !== 'spark') { for (let i = 0; i < K.n[0]; i++) { const l = i % 2; foil(l ? w * (1.02 + R() * .05) : -w * (.02 + R() * .05), h * (.50 + R() * .34), (l ? -1 : 1) * (120 + R() * 420) * u, -(330 + R() * 560) * u); } for (let i = 0; i < K.n[0] * .7; i++) foil(R() * w, -h * (.02 + R() * .55), (R() - .5) * 60, 60 + R() * 120); }
  }
  function tick(now) {
    if (!c.isConnected) return; const dt = Math.min(.05, Math.max(0, (now - last) / 1000)); last = now; g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, w, h); if (on && !calm && R() < dt * K.n[1] * .55) ember();
    for (let i = P.length; i--;) { const p = P[i]; p.t += dt; if (p.t > p.L || p.y > h * 1.1 && p.vy > 0) { P.splice(i, 1); continue; }
      if (p.m === 0) { p.vy += p.g * dt; const d = Math.exp(-dt * 1.7); p.vx *= d; if (p.vy > 150 * p.z + 60) p.vy = 150 * p.z + 60; p.r += p.vr * dt; p.a += p.va * dt; p.x += (p.vx + Math.sin(p.a * .5) * 26) * dt; p.y += p.vy * dt;
        const q = Math.cos(p.a), l = Math.abs(q), s = p.s, u = s * p.w; g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.transform(Math.max(.08, l), 0, q * .28, 1, 0, 0); g.globalAlpha = Math.min(1, (p.L - p.t) * 2) * (p.z > 1.35 ? .7 : 1); g.fillStyle = p.c; g.fillRect(-u, -s, u * 2, s * 2);
        g.fillStyle = q < 0 ? `rgba(30,12,0,${(.30 + .34 * (1 - l)).toFixed(2)})` : `rgba(20,8,0,${(.34 * (1 - l)).toFixed(2)})`; g.fillRect(-u, -s, u * 2, s * 2); const f = Math.max(0, Math.sin(p.a + 1.1)) ** 9; if (f > .04) { g.globalCompositeOperation = 'lighter'; g.fillStyle = `rgba(255,248,226,${f.toFixed(2)})`; g.fillRect(-u, -s, u * 2, s * 2); if (f > .6 && s > 3) { const e = s * 3.4 * f; g.globalAlpha *= .55; g.drawImage(dot(K.spark), -e, -e, e * 2, e * 2); } }
        g.restore(); }
      else if (p.m === 1) { p.x += (p.vx + Math.sin(p.t * 3 + p.a) * 18) * dt; p.y += p.vy * dt; const f = Math.min(1, p.t * 4, (p.L - p.t) * 1.6) * (.62 + .38 * Math.sin(p.t * 17 + p.a)), s = p.s * 2.1; g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.max(0, f); g.drawImage(dot(K.ember), p.x - s, p.y - s, s * 2, s * 2); g.globalCompositeOperation = 'source-over'; }
      else { const d = Math.exp(-dt * 3.4); p.vx *= d; p.vy = p.vy * d + 300 * dt; p.x += p.vx * dt; p.y += p.vy * dt; const f = 1 - p.t / p.L; g.globalCompositeOperation = 'lighter'; g.globalAlpha = f; g.strokeStyle = `rgba(${f > .6 ? '255,250,232' : K.spark},1)`; g.lineWidth = p.s * (.4 + f); g.lineCap = 'round'; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x - p.vx * .045, p.y - p.vy * .045); g.stroke(); g.globalCompositeOperation = 'source-over'; } }
    g.globalAlpha = 1; requestAnimationFrame(tick);
  }
  requestAnimationFrame(now => { fit(); last = now; tick(now); }); return { rise() { on = true; if (!calm) for (let i = 0; i < K.n[1] * .8; i++) ember(true); }, hit(b, only) { on = true; hit(b, only); } };
}
/* the stage the block stands on: as large as a 9:16 picture held inside the page. What flies stands behind the word and covers the whole page */
function stage(host, p) {
  const b = block(p); if (!b) return null; const s = document.createElement('div'), D = p.plain ? null : { q: null }; s.className = 'wdt'; const land = b.hit;
  if (D) { const m = glow(id(p.text)); D.q = dust(host, m, null, !!p.behind); if (p.behind) { D.b = dust(host, m, p.behind); D.b.rise(); } else if (p.embers) D.q.rise(); } s.append(b); host.append(s); b.stage = s;
  b.hit = still => { land(still); if (still) host.querySelectorAll(':scope>.wdp').forEach(c => c.remove()); else if (D) requestAnimationFrame(() => { const w = b.querySelector('.wd'); if (w) { const o = b.getBoundingClientRect(), r = w.offsetWidth, y = w.offsetTop, h = w.offsetHeight; const at = { left: o.left + (o.width - r) / 2, top: o.top + y, width: r, height: h }; D.q.hit(at, D.b ? 'spark' : ''); if (D.b) D.b.hit(at, 'foil'); } }); };
  return b;
}
/* the ground of a word without a picture of its own: slabs thrown outward from one light (F:/hoop-type/bg), and the player cut out before it */
const BG = k => `img/word/bg_${k}.webp`, bgs = {}, ground = k => bgs[k] || (bgs[k] = (() => { const i = new Image(); i.src = BG(k); return i.decode().then(() => true, () => { delete bgs[k]; return false; }); })());
const cut = n => `img/cut/${n}.webp`, people = {}, met = {}, person = n => people[n] || (people[n] = (() => { const i = new Image(); i.src = cut(n); return i.decode().then(() => met[n] = true, () => { delete people[n]; return false; }); })());
root.HLWords = { id, load, url, el, block, stage, dust, glow, BG, ground, cut, person, seen: n => !!met[n], ready: k => !!ims[k], has: t => !!ims[id(t)] };
})(globalThis);
