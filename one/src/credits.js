// who made what this game is built from: a small word on the first screen, and the page behind it
const T = [
  ['文字の形', 'Dela Gothic One、M PLUS Rounded 1c', 'SIL Open Font License 1.1。Copyright 2020 The Dela Gothic Project Authors、Copyright 2016 The Rounded M+ Project Authors。使う文字だけを取り出し、文字の間を詰めています。', 'ofl.txt'],
  ['3Dを描く部品', 'three.js', 'MIT License。Copyright 2010-2025 three.js authors。', 'three-mit.txt'],
  ['ボール、リング、ネット、靴、体、声、街の音', 'Freesound の録音', 'CC0 1.0（権利の放棄）。切り分けて重ね、このゲームに合わせて変えています。ほかの効果音と音楽は、このゲームのために作りました。', null],
  ['選手、コート、動き', '', 'このゲームのために作りました。実在の人、チーム、店とは関係ありません。', null],
];
const DIR = new URL('../assets/licenses/', import.meta.url).href, el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x) e.textContent = x; return e; };
let btn = null, page = null;
// drawn turned (a phone held upright) the browsers do not agree on which way a finger scrolls: then the page is moved here, with a little run after the finger is up
const turned = e => getComputedStyle(e).getPropertyValue('--turn').trim() === '1';
function drag(p) {
  let id = null, x = 0, v = 0, t = 0, run = 0; const set = () => { const q = turned(p); p.style.touchAction = q ? 'none' : ''; p.style.overflow = q ? 'hidden' : ''; return q; }; set(); const w = new ResizeObserver(set); w.observe(p);
  p.addEventListener('pointerdown', e => { cancelAnimationFrame(run); if (!set() || id !== null) return; id = e.pointerId; x = e.clientX; t = e.timeStamp; v = 0; });
  p.addEventListener('pointermove', e => { if (e.pointerId !== id) return; const d = e.clientX - x, s = Math.max(1, e.timeStamp - t); p.scrollTop += d; v = v * .6 + d / s * .4; x = e.clientX; t = e.timeStamp; });   // up in the page = to the right on the glass
  const end = e => { if (e.pointerId !== id) return; id = null; if (e.timeStamp - t > 60) return; let last = performance.now(); const go = n => { const s = Math.min(40, n - last); last = n; p.scrollTop += v * s; v *= Math.pow(.997, s); if (Math.abs(v) > .02 && p.isConnected) run = requestAnimationFrame(go); }; run = requestAnimationFrame(go); }; p.addEventListener('pointerup', end); p.addEventListener('pointercancel', end);
}
function css() {
  if (document.getElementById('cr-css')) return; const s = el('style'); s.id = 'cr-css'; s.textContent = `
.cr-b{position:absolute;z-index:42;left:calc(max(var(--sal,0px),10px) + 2px);bottom:calc(var(--sab,0px) + 0px);padding:9px 12px;border:0;background:none;color:#2b1a4a;font:700 11px/1.2 HoopJP,"Hiragino Sans","Yu Gothic",sans-serif;text-shadow:0 0 3px #fff8e7,0 0 3px #fff8e7,0 0 2px #fff8e7;cursor:pointer;-webkit-tap-highlight-color:transparent}
.cr-p{position:absolute;inset:0;z-index:50;background:#fff3d8;color:#2b1a4a;overflow:auto;-webkit-overflow-scrolling:touch;touch-action:pan-y;padding:calc(var(--sat,0px) + 18px) calc(var(--sar,0px) + 20px) calc(var(--sab,0px) + 40px) calc(var(--sal,0px) + 20px);font:400 14px/1.65 HoopJP,"Hiragino Sans","Yu Gothic","Noto Sans JP",sans-serif}
.cr-p>div{max-width:640px;margin:0 auto}.cr-p h2{font-size:20px;line-height:1.4;margin:0 0 4px}.cr-p h3{font-size:12px;line-height:1.4;margin:18px 0 2px;color:#6d5a95;font-weight:700}.cr-p b{display:block;font-size:16px;line-height:1.5}.cr-p p{margin:2px 0 0;overflow-wrap:anywhere}
.cr-p button{font:inherit;color:#1f49c9;background:none;border:0;padding:8px 0;cursor:pointer}.cr-p .x{display:block;margin:0 0 14px;padding:9px 20px;background:#fff8e7;color:#2b1a4a;border:3px solid #2b1a4a;border-radius:14px;box-shadow:0 4px 0 #2b1a4a;font-weight:700}.cr-p .x:active{transform:translateY(3px);box-shadow:0 1px 0 #2b1a4a}.cr-p pre{white-space:pre-wrap;overflow-wrap:anywhere;font:400 11px/1.5 ui-monospace,Menlo,Consolas,monospace;color:#4d3c72;margin:4px 0 0}`; document.head.append(s);
}
function open(host) {
  css(); page?.remove(); page = el('div', 'cr-p'); const d = el('div'), x = el('button', 'x', 'もどる'); x.onclick = e => { e.stopPropagation(); page?.remove(); page = null; }; d.append(x, el('h2', '', '使った素材と権利'));
  for (const [a, b, c, f] of T) { d.append(el('h3', '', a)); if (b) d.append(el('b', '', b)); d.append(el('p', '', c)); if (f) { const k = el('button', '', 'ライセンスの全文'), pre = el('pre'); pre.hidden = true; k.onclick = async () => { pre.hidden = !pre.hidden; if (!pre.textContent) try { pre.textContent = await (await fetch(DIR + f)).text(); } catch { pre.textContent = '読み込めませんでした。'; } }; d.append(k, pre); } }
  for (const n of ['pointerdown', 'pointerup', 'touchstart', 'touchmove', 'touchend', 'click', 'wheel', 'keydown']) page.addEventListener(n, e => e.stopPropagation(), { passive: true }); page.append(d); host.append(page); drag(page);
}
// show(true) while the first screen is there
export function credits(host, on) { css(); if (!on) { btn?.remove(); btn = null; page?.remove(); page = null; return; } if (btn) return; btn = el('button', 'cr-b', '素材と権利'); btn.onclick = e => { e.stopPropagation(); open(host); }; host.append(btn); }
