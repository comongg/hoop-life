/* HOOP LIFE v3.2.0 自慢の画像: one card as a picture of 1080 x 1350 that can be sent or kept. It is drawn on the device out of the game's own
   pictures, and nothing leaves the device until the player sends it. The card itself is measured from the real card on the page, so every
   frame, place and colour is the game's own */
(root => {
'use strict';
const W = 1080, H = 1350, UI = '"Noto Sans JP","Hiragino Sans",sans-serif', NUM = 'Anton,Impact,sans-serif';
const pic = u => new Promise(r => { if (!u) return r(null); const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = u; });
const urls = s => [...String(s).matchAll(/url\(["']?([^"')]+)["']?\)/g)].map(m => m[1]);
const first = async L => { for (const u of L) { const i = await pic(u); if (i) return i; } return null; };
function round(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
/* cover, with the place of css background-position */
function cover(g, im, x, y, w, h, px, py) { const k = Math.max(w / im.width, h / im.height), sw = w / k, sh = h / k; g.drawImage(im, (im.width - sw) * px, (im.height - sh) * py, sw, sh, x, y, w, h); }
function text(g, t, x, y, o) {
  let s = o.size; const f = n => (o.weight || 900) + ' ' + n + 'px ' + (o.font || UI); g.font = f(s); while (o.max && g.measureText(t).width > o.max && s > 10) g.font = f(s -= 1);
  g.textAlign = o.align || 'left'; g.textBaseline = o.base || 'alphabetic'; if (o.glow) { g.shadowColor = o.glow; g.shadowBlur = o.blur || 18; g.shadowOffsetY = o.dy || 0; } g.fillStyle = o.fill || '#fff'; g.fillText(t, x, y); g.shadowColor = 'transparent'; g.shadowBlur = g.shadowOffsetY = 0; return g.measureText(t).width;
}
/* where the parts of the real card stand, in the units of a card 1 wide */
function measure(html) {
  const host = document.createElement('div'); host.style.cssText = 'position:fixed;left:-3000px;top:0;width:400px;visibility:hidden;pointer-events:none'; host.innerHTML = html; document.body.appendChild(host);
  const cw = host.querySelector('.cw'), card = host.querySelector('.card'), fr = host.querySelector('.front'); card.style.transition = 'none'; card.classList.add('flip'); const b = card.getBoundingClientRect(), css = getComputedStyle(cw), v = n => css.getPropertyValue(n).trim(), k = 1 / b.width;
  const box = q => { const e = fr.querySelector(q); if (!e) return null; const r = e.getBoundingClientRect(), s = getComputedStyle(e); if (!r.width || s.display === 'none') return null; return { x: (r.left - b.left) * k, y: (r.top - b.top) * k, w: r.width * k, h: r.height * k, fs: parseFloat(s.fontSize) * k, color: s.color, font: s.fontFamily, bg: s.backgroundColor, t: e.textContent.trim() }; };
  const tag = fr.querySelector('.nkr span'), out = { h: b.height * k, pic: box('.pic'), ovr: box('.ovr'), nm: box('.nmc'), tt: box('.tt'), nk: tag ? box('.nkr span') : null, face: urls(getComputedStyle(fr.querySelector('.pic')).backgroundImage), frame: urls(getComputedStyle(fr.querySelector('.fr')).backgroundImage), light: ['--ka', '--kb', '--kc'].map((q, i) => getComputedStyle(fr.querySelector('.pic')).getPropertyValue(q).trim() || ['#aebfd8', '#2b3850', '#0c1220'][i]), over: +v('--pz') > 1, nc: v('--nc') || '#fff', au: v('--au') || '#ffc928' };
  /* v4.2.0 the icons of the body: the drawing and the place of each one */
  out.body = [...fr.querySelectorAll('.hbd .hbi')].map(e => { const r = e.getBoundingClientRect(), c = e.cloneNode(true); c.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); c.setAttribute('width', 240); c.setAttribute('height', 240); return { x: (r.left - b.left) * k, y: (r.top - b.top) * k, w: r.width * k, u: 'data:image/svg+xml,' + encodeURIComponent(c.outerHTML) }; });
  host.remove(); return out;
}
function drawCard(g, m, A, x, y, w) {
  const P = () => { const p = m.pic; g.save(); round(g, x + p.x * w, y + p.y * w, p.w * w, p.h * w, 8); g.clip(); { const X = x + p.x * w, Y = y + p.y * w, W_ = p.w * w, H_ = p.h * w, q = g.createRadialGradient(X + W_ / 2, Y + H_ * .4, 0, X + W_ / 2, Y + H_ * .4, Math.hypot(W_, H_) * .52); q.addColorStop(0, m.light[0]); q.addColorStop(.54, m.light[1]); q.addColorStop(1, m.light[2]); g.fillStyle = q; g.fillRect(X, Y, W_, H_); const e = g.createRadialGradient(X + W_ / 2, Y + H_ * .38, 0, X + W_ / 2, Y + H_ * .38, H_ * .42); e.addColorStop(0, 'rgba(255,255,255,.5)'); e.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = e; g.fillRect(X, Y, W_, H_); if (A.face) cover(g, A.face, X, Y + H_ * .018, W_, H_, .5, 0); } const d = g.createLinearGradient(0, y + (p.y + p.h * .6) * w, 0, y + (p.y + p.h) * w); d.addColorStop(0, 'rgba(0,0,0,0)'); d.addColorStop(1, 'rgba(0,0,0,.6)'); g.fillStyle = d; g.fillRect(x + p.x * w, y + p.y * w, p.w * w, p.h * w); g.restore(); };
  if (!m.over) P(); if (A.frame) g.drawImage(A.frame, x, y, w, m.h * w); if (m.over) P();
  (m.body || []).forEach((q, i) => { const im = A.body && A.body[i]; if (im) { g.save(); g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 5; g.shadowOffsetY = 3; g.drawImage(im, x + q.x * w, y + q.y * w, q.w * w, q.w * w); g.restore(); } });
  if (m.ovr) { const o = m.ovr; g.fillStyle = 'rgba(9,13,31,.92)'; round(g, x + o.x * w, y + o.y * w, o.w * w, o.h * w, 10); g.fill(); g.lineWidth = 3; g.strokeStyle = '#ffd23c'; g.stroke(); const n = o.t.replace('OVR', '').trim(), mid = y + (o.y + o.h / 2) * w; text(g, 'OVR', x + (o.x + .02) * w, mid + o.h * w * .24, { size: o.h * w * .34, fill: '#ffe08a' }); text(g, n, x + (o.x + o.w - .018) * w, mid + o.h * w * .33, { size: o.h * w * .84, weight: 400, font: NUM, align: 'right', max: o.w * w * .6 }); }
  if (m.tt) text(g, m.tt.t, x + m.tt.x * w, y + (m.tt.y + m.tt.h * .8) * w, { size: m.tt.fs * w, max: m.tt.w * w, glow: '#000', blur: 8 });
  if (m.nm) text(g, m.nm.t, x + (m.nm.x + m.nm.w / 2) * w, y + (m.nm.y + m.nm.h / 2) * w, { size: m.nm.fs * w * 1.04, max: m.nm.w * w * .94, align: 'center', base: 'middle', fill: m.nc, glow: '#000', blur: 6 });
  if (m.nk) { const k = m.nk; g.fillStyle = 'rgba(10,14,26,.94)'; round(g, x + k.x * w, y + k.y * w, k.w * w, k.h * w, k.h * w / 2); g.fill(); g.lineWidth = 2.5; g.strokeStyle = '#ffd23a'; g.stroke(); text(g, k.t, x + (k.x + k.w / 2) * w, y + (k.y + k.h / 2) * w, { size: k.fs * w, max: k.w * w * .92, align: 'center', base: 'middle', fill: '#ffe9a8' }); }
}
/* the shape of a player: eight skills, the best one reaches the edge */
function radar(g, x, y, r, S, col) {
  const n = S.length, top = Math.max(60, ...S.map(s => s[1])), at = (i, k) => [x + Math.sin(i / n * Math.PI * 2) * r * k, y - Math.cos(i / n * Math.PI * 2) * r * k];
  for (const k of [1, .66, .33]) { g.beginPath(); for (let i = 0; i <= n; i++) g.lineTo(...at(i, k)); g.closePath(); g.fillStyle = k === 1 ? 'rgba(6,10,24,.66)' : 'rgba(255,255,255,.035)'; g.fill(); g.lineWidth = k === 1 ? 2.5 : 1.5; g.strokeStyle = 'rgba(190,205,240,' + (k === 1 ? .5 : .22) + ')'; g.stroke(); }
  g.beginPath(); S.forEach((s, i) => g.lineTo(...at(i, Math.max(.08, s[1] / top)))); g.closePath(); g.save(); g.shadowColor = col; g.shadowBlur = 26; g.globalAlpha = .5; g.fillStyle = col; g.fill(); g.restore(); g.lineWidth = 5; g.lineJoin = 'round'; g.strokeStyle = col; g.stroke();
  S.forEach((s, i) => { const [a, b] = at(i, 1.17); text(g, s[2], a, b, { size: 23, align: 'center', base: 'middle', fill: '#dfe7f7', glow: '#000', blur: 6 }); });
}
/* c: { name, title, pos, h, ovr, line, chips, stats: [[label, value, short]], html: the real card, team } */
async function draw(c) {
  const m = measure(c.html), [face, frame, back, logo, pos] = await Promise.all([first(m.face), first(m.frame), pic('img/bg_final.webp'), pic('img/ui/logo.webp'), pic('img/ui/pos_' + c.pos + '.webp')]);
  if (!face || !frame) throw Error('pictures');
  const all = c.name + c.title + c.line + c.chips.join('') + c.stats.map(s => s[0] + s[2]).join('') + c.team + 'OVRcm選手カード'; try { await Promise.race([Promise.all([document.fonts.load('900 40px "Noto Sans JP"', all), document.fonts.load('700 40px "Noto Sans JP"', all), document.fonts.load('400 40px Anton', '0123456789OVR')]), new Promise(r => setTimeout(r, 2500))]); } catch (e) {}
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d'), au = /^#[0-9a-f]{3,8}$/i.test(m.au) ? m.au : '#ffc928';
  g.fillStyle = '#070a16'; g.fillRect(0, 0, W, H); if (back) { g.globalAlpha = .8; cover(g, back, 0, 0, W, H, .5, .1); g.globalAlpha = 1; }
  let d = g.createLinearGradient(0, 0, 0, H); d.addColorStop(0, 'rgba(6,8,20,.35)'); d.addColorStop(.55, 'rgba(6,8,20,.62)'); d.addColorStop(.74, 'rgba(6,8,20,.95)'); d.addColorStop(1, '#060814'); g.fillStyle = d; g.fillRect(0, 0, W, H);
  const cw = 600, ch = m.h * cw, cx = 44, cy = 118 + Math.max(0, (770 - ch) / 2), ox = cx + cw / 2, oy = cy + ch * .44;
  g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2; g.beginPath(); g.moveTo(ox, oy); g.lineTo(ox + Math.cos(a) * 1500, oy + Math.sin(a) * 1500); g.lineTo(ox + Math.cos(a + .17) * 1500, oy + Math.sin(a + .17) * 1500); g.closePath(); const q = g.createRadialGradient(ox, oy, 60, ox, oy, 820); q.addColorStop(0, au + '55'); q.addColorStop(1, au + '00'); g.fillStyle = au.length === 7 ? q : 'rgba(255,255,255,.05)'; g.fill(); }
  if (au.length === 7) { const q = g.createRadialGradient(ox, oy, 0, ox, oy, 560); q.addColorStop(0, au + '88'); q.addColorStop(1, au + '00'); g.fillStyle = q; g.fillRect(0, 0, W, H); } g.restore();
  g.save(); g.shadowColor = 'rgba(0,0,0,.75)'; g.shadowBlur = 46; g.shadowOffsetY = 22; g.drawImage(frame, cx, cy, cw, ch); g.restore(); drawCard(g, m, { face, frame, body: await Promise.all(m.body.map(q => pic(q.u))) }, cx, cy, cw);
  const rx = 672, rw = 372, mid = rx + rw / 2; // the numbers beside the card
  text(g, 'OVR', mid, 196, { size: 38, align: 'center', fill: '#ffe08a', glow: '#000' }); d = g.createLinearGradient(0, 210, 0, 400); d.addColorStop(0, '#fff'); d.addColorStop(.55, '#ffd23c'); d.addColorStop(1, '#e08a00'); text(g, String(c.ovr), mid, 392, { size: 200, weight: 400, font: NUM, align: 'center', max: rw, fill: d, glow: 'rgba(255,190,60,.6)', blur: 40 });
  { const w = pos ? 126 : 0, t = c.h ? c.h + 'cm' : ''; g.font = '900 34px ' + UI; const tw = t ? g.measureText(t).width + 18 : 0, x = mid - (w + tw) / 2; if (pos) g.drawImage(pos, x, 420, w, w * pos.height / pos.width); if (t) text(g, t, x + w + 18, 470, { size: 34, glow: '#000' }); }
  radar(g, mid, 706, 142, c.stats, '#5fd0ff');
  text(g, c.name, W / 2, 976, { size: 76, align: 'center', max: 980, glow: '#000', blur: 16, dy: 4 }); text(g, [c.title, c.line].filter(Boolean).join('　'), W / 2, 1032, { size: 33, align: 'center', max: 980, fill: '#ffd76a', glow: '#000' });
  if (c.chips.length) { g.font = '900 27px ' + UI; const L = c.chips.slice(0, 4), pad = 22, gap = 12; let ws = L.map(t => g.measureText(t).width + pad * 2); while (ws.reduce((a, b) => a + b + gap, -gap) > 1000 && L.length > 1) { L.pop(); ws.pop(); } let x = (W - ws.reduce((a, b) => a + b + gap, -gap)) / 2; L.forEach((t, i) => { round(g, x, 1056, ws[i], 50, 25); g.fillStyle = 'rgba(255,201,40,.16)'; g.fill(); g.lineWidth = 2; g.strokeStyle = 'rgba(255,210,90,.75)'; g.stroke(); text(g, t, x + ws[i] / 2, 1082, { size: 27, align: 'center', base: 'middle', fill: '#ffeab0' }); x += ws[i] + gap; }); }
  const y0 = c.chips.length ? 1126 : 1080, cwid = 246, chh = 68, best = Math.max(...c.stats.map(s => s[1])); c.stats.forEach((s, i) => { const x = 30 + (i % 4) * (cwid + 12), y = y0 + (i >> 2) * (chh + 10), hot = s[1] === best; round(g, x, y, cwid, chh, 14); g.fillStyle = hot ? 'rgba(255,190,50,.22)' : 'rgba(120,150,220,.14)'; g.fill(); g.lineWidth = 2; g.strokeStyle = hot ? 'rgba(255,210,90,.85)' : 'rgba(150,175,230,.32)'; g.stroke(); text(g, s[0], x + 16, y + chh / 2 + 1, { size: 26, weight: 700, base: 'middle', fill: '#cdd8ee', max: 132 }); text(g, String(s[1]), x + cwid - 16, y + chh / 2 + 2, { size: 40, weight: 400, font: NUM, align: 'right', base: 'middle', fill: hot ? '#ffd23c' : '#fff' }); });
  if (logo) { const lh = 86, lw = lh * logo.width / logo.height; g.save(); g.shadowColor = '#000'; g.shadowBlur = 16; g.drawImage(logo, 30, 22, lw, lh); g.restore(); } text(g, c.team, W - 40, 78, { size: 32, align: 'right', max: 620, glow: '#000' });
  text(g, 'HOOP LIFE 選手カード', W / 2, H - 26, { size: 24, weight: 700, align: 'center', fill: '#93a3c4' });
  return cv;
}
/* t: { name, score, rank, mark, col, cards: { PG: { html, ovr }, ... } }: the five starters on the floor */
const SPOT = { PF: [318, 356, 262], C: [762, 356, 262], SF: [186, 706, 290], SG: [894, 706, 290], PG: [540, 888, 330] };
async function drawTeam(t) {
  const M = {}; for (const k in SPOT) if (t.cards[k]) M[k] = measure(t.cards[k].html); const [back, logo] = await Promise.all([pic('img/bg_final.webp'), pic('img/ui/logo.webp')]), A = {};
  await Promise.all(Object.keys(M).map(async k => { const [face, frame, pos] = await Promise.all([first(M[k].face), first(M[k].frame), pic('img/ui/pos_' + k + '.webp')]); A[k] = { face, frame, pos, body: await Promise.all(M[k].body.map(q => pic(q.u))) }; })); if (Object.values(A).some(x => !x.face || !x.frame)) throw Error('pictures');
  const all = t.name + 'チーム力全国位スタメン0123456789,' + Object.values(M).map(m => (m.nm ? m.nm.t : '') + (m.nk ? m.nk.t : '')).join(''); try { await Promise.race([Promise.all([document.fonts.load('900 40px "Noto Sans JP"', all), document.fonts.load('400 40px Anton', '0123456789,OVRSABCDE')]), new Promise(r => setTimeout(r, 2500))]); } catch (e) {}
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d'); g.fillStyle = '#070a16'; g.fillRect(0, 0, W, H); if (back) cover(g, back, 0, -60, W, H + 60, .5, .62);
  let d = g.createLinearGradient(0, 0, 0, H); d.addColorStop(0, 'rgba(6,8,20,.94)'); d.addColorStop(.2, 'rgba(6,8,20,.62)'); d.addColorStop(.6, 'rgba(6,8,20,.25)'); d.addColorStop(1, 'rgba(6,8,20,.88)'); g.fillStyle = d; g.fillRect(0, 0, W, H);
  g.save(); g.globalCompositeOperation = 'lighter'; for (const [x, a] of [[120, .5], [420, .16], [660, -.16], [960, -.5]]) { const q = g.createLinearGradient(x, 0, x + a * 900, 900); q.addColorStop(0, 'rgba(255,214,140,.30)'); q.addColorStop(1, 'rgba(255,214,140,0)'); g.fillStyle = q; g.beginPath(); g.moveTo(x - 14, 0); g.lineTo(x + 14, 0); g.lineTo(x + a * 900 + 120, 900); g.lineTo(x + a * 900 - 120, 900); g.fill(); } g.restore();
  if (logo) { const lh = 104, lw = lh * logo.width / logo.height; g.save(); g.shadowColor = '#000'; g.shadowBlur = 16; g.drawImage(logo, 34, 26, lw, lh); g.restore(); }
  text(g, t.name, W - 44, 82, { size: 54, align: 'right', max: 780, glow: '#000' }); text(g, '全国 ' + t.rank.toLocaleString() + '位', W - 44, 134, { size: 34, align: 'right', fill: '#ffd76a', glow: '#000' });
  for (const k of ['PF', 'C', 'SF', 'SG', 'PG']) { if (!M[k]) continue; const [mx, my, w] = SPOT[k], m = M[k], h = m.h * w, x = mx - w / 2, y = my - h / 2 + 30; g.save(); g.fillStyle = 'rgba(0,0,0,.55)'; g.filter = 'none'; g.beginPath(); g.ellipse(mx, y + h + 6, w * .46, 18, 0, 0, Math.PI * 2); g.fill(); g.shadowColor = 'rgba(0,0,0,.8)'; g.shadowBlur = 30; g.shadowOffsetY = 12; g.drawImage(A[k].frame, x, y, w, h); g.restore(); drawCard(g, m, A[k], x, y, w); if (A[k].pos) { const pw = w * .36; g.drawImage(A[k].pos, mx - pw / 2, y + h - pw * .34, pw, pw * A[k].pos.height / A[k].pos.width); } }
  d = g.createLinearGradient(0, H - 210, 0, H); d.addColorStop(0, 'rgba(5,7,16,0)'); d.addColorStop(.5, 'rgba(5,7,16,.92)'); g.fillStyle = d; g.fillRect(0, H - 210, W, 210);
  g.font = '400 128px ' + NUM; const nw = g.measureText(String(t.score)).width, mw = g.measureText(t.mark).width, tot = mw + 34 + 150 + nw, x0 = (W - tot) / 2; text(g, t.mark, x0, H - 44, { size: 128, weight: 400, font: NUM, fill: t.col || '#ffd23c', glow: t.col || '#ffd23c', blur: 30 }); text(g, 'チーム力', x0 + mw + 34, H - 62, { size: 34, fill: '#c9d4ea' }); text(g, String(t.score), x0 + mw + 34 + 150, H - 44, { size: 128, weight: 400, font: NUM, glow: '#000' });
  return cv;
}
const file = async (cv, name) => { const b = await new Promise(r => cv.toBlob(r, 'image/jpeg', .92)); if (!b) throw Error('blob'); return new File([b], 'hooplife-' + String(name).replace(/[^\p{L}\p{N}]+/gu, '_') + '.jpg', { type: 'image/jpeg' }); };
const make = async c => file(await draw(c), c.name + '-' + c.ovr), makeTeam = async t => file(await drawTeam(t), t.name + '-' + t.score);
root.HLShare = { draw, drawTeam, make, makeTeam, can: f => { try { return !!(navigator.canShare && navigator.canShare({ files: [f] })); } catch (e) { return false; } } };
})(globalThis);
