// made by F:/hoop-1v1/toon/tools/badge.mjs from src/badge.js of the 1v1: change it there
(function () {
'use strict';
// the badges of the ranks, as SVG text: badge(id, div, size). No imports, no fonts, no pictures. out/hl-one-badge.js is the same thing for the page of HOOP LIFE, made from this file by tools/badge.mjs
//   id    'bronze' 'silver' 'gold' 'platinum' 'diamond' 'master' 'king'; anything else: a grey disc for a man without a rank yet
//   div   3 | 2 | 1 or 'III' | 'II' | 'I': that many strokes on the plate below; 0, '' or king: no plate
//   size  px of the square it is drawn in (field 130 x 130); left out: no size, the style sheet says it
let count = 0;
const INK = '#2b1a4a', CREAM = '#fffaf0';
// each tier has a shape of its own: a coin, a shield, a star, a shield with wings, a cut stone, a flame, a crown. c: light, middle, dark; f: the field behind the ball
const TIERS = {
  none: { c: ['#e6ddf4', '#cdbdee', '#a495c9'], f: '#8f80b8' }, bronze: { c: ['#f5b886', '#d68346', '#a3572a'], f: '#7a3d1e' }, silver: { c: ['#ffffff', '#c9d3e6', '#8f9cba'], f: '#5e6b8c' }, gold: { c: ['#fff3a6', '#ffcb3d', '#f0952a'], f: '#b85f12' },
  platinum: { c: ['#dcfff2', '#6fe3c4', '#2ba893'], f: '#126b66' }, diamond: { c: ['#e6fbff', '#74d2ff', '#2f8df2'], f: '#1b4fb8' }, master: { c: ['#ffc4f4', '#d25cf0', '#7f36d6'], f: '#451a8c' }, king: { c: ['#fff6b8', '#ffcf3a', '#f28a1e'], f: '#c21f3a' },
};
const COIN = 'M60 12A44 44 0 1 1 59.9 12Z', SHIELD = 'M60 10Q76 20 98 19Q102 62 88 82Q77 97 60 105Q43 97 32 82Q18 62 22 19Q44 20 60 10Z', CREST = 'M60 14Q72 22 88 21Q91 58 80 77Q72 91 60 98Q48 91 40 77Q29 58 32 21Q48 22 60 14Z';
const STAR = 'M60 5Q63 5 65 9L76 31L101 35Q110 37 104 44L87 62L91 87Q92 96 84 92L60 81L36 92Q28 96 29 87L33 62L16 44Q10 37 19 35L44 31L55 9Q57 5 60 5Z', GEM = 'M34 12H86L112 44L60 108L8 44Z', FLAME = 'M60 2Q66 14 77 17Q82 12 81 5Q95 14 95 28Q102 27 105 20Q113 38 106 54Q110 56 115 54Q110 80 92 93Q78 104 60 107Q42 104 28 93Q10 80 5 54Q10 56 14 54Q7 38 15 20Q18 27 25 28Q25 14 39 5Q38 12 43 17Q54 14 60 2Z';
const WING = 'M36 30Q20 28 4 12Q2 26 9 36Q5 36 2 34Q4 50 15 56Q12 57 9 57Q15 71 30 71L40 74Z', CROWN = 'M27 45L20 13Q19 8 24 11L41 24L56 4Q60 0 64 4L79 24L96 11Q101 8 100 13L93 45Q60 36 27 45Z';
const flip = s => `<g transform="translate(120 0) scale(-1 1)">${s}</g>`, line = (d, w, c = INK) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"/>`;
// one piece: ink all round and a solid underside, the metal, its dark side at the lower right, a rim of light at the upper left
function piece(d, c, id, cut = 'M112-10L130-10V130H-10V96Q74 84 112-10Z') { return `<path d="${d}" fill="${INK}" stroke="${INK}" stroke-width="8" transform="translate(0 4)"/><path d="${d}" fill="${INK}" stroke="${INK}" stroke-width="8"/><clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})"><path d="${d}" fill="${c[1]}"/><path d="${cut}" fill="${c[2]}"/><path d="${d}" fill="none" stroke="${c[0]}" stroke-width="7" transform="translate(1.5 2)"/></g>`; }
const ball = (x, y, r) => `<g transform="translate(${x} ${y}) scale(${r / 50})"><circle r="50" fill="#f0772a" stroke="${INK}" stroke-width="${200 / r}"/><path d="M0-50A50 50 0 0 1 43 26 62 62 0 0 1-38-32 50 50 0 0 1 0-50Z" fill="#ff9a4a"/><path d="M0-50V50M-50 0H50M-38-35C-16-18-16 18-38 35M38-35C16-18 16 18 38 35" fill="none" stroke="${INK}" stroke-width="${150 / r}"/><circle r="50" fill="none" stroke="${INK}" stroke-width="${200 / r}"/><path d="M-31-24Q-24-34-12-39" fill="none" stroke="#ffd9b0" stroke-width="8"/></g>`;
const spark = (x, y, r) => `<path d="M${x} ${y - r}Q${x + r * .16} ${y - r * .16} ${x + r} ${y}Q${x + r * .16} ${y + r * .16} ${x} ${y + r}Q${x - r * .16} ${y + r * .16} ${x - r} ${y}Q${x - r * .16} ${y - r * .16} ${x} ${y - r}Z" fill="#fff"/>`;
function badge(id, div = 0, size) {
  const T = TIERS[id] || TIERS.none, c = T.c, u = `hob${(count = count + 1)}_`, n = id === 'king' || !TIERS[id] ? 0 : { III: 3, II: 2, I: 1 }[div] ?? Math.max(0, Math.min(3, Math.round(+div) || 0)); let s;
  if (id === 'silver') s = piece(SHIELD, c, u + 1) + line('M60 23Q74 30 88 30Q89 60 78 76Q71 86 60 92Q49 86 42 76Q31 60 32 30Q46 30 60 23Z', 3.4) + `<path d="M60 25Q74 32 86 32Q87 59 76 75Q70 84 60 90Q50 84 44 75Q33 59 34 32Q46 32 60 25Z" fill="${T.f}"/>` + ball(60, 54, 23);
  else if (id === 'gold') s = piece(STAR, c, u + 1) + `<circle cx="60" cy="54" r="29" fill="${T.f}" stroke="${INK}" stroke-width="3.4"/>` + ball(60, 54, 22.5) + spark(60, 17, 6);
  else if (id === 'platinum') { const w = k => piece(WING, ['#ffffff', '#e3f6f4', '#a3d8d4'], u + k, 'M-6 60Q24 62 40 40V90H-6Z') + line('M12 37Q22 43 32 43M18 56Q26 59 33 57', 3.2); s = w(2) + flip(w(3)) + piece(CREST, c, u + 1) + `<path d="M60 26Q69 31 79 32Q80 57 72 71Q67 80 60 85Q53 80 48 71Q40 57 41 32Q51 31 60 26Z" fill="${T.f}" stroke="${INK}" stroke-width="3.2"/>` + ball(60, 53, 21); }
  else if (id === 'diamond') s = piece(GEM, c, u + 1, 'M86 12L112 44L60 108L78 44Z') + `<path d="M34 12L42 44H8ZM86 12L78 44H112Z" fill="#fff" opacity=".45"/><path d="M42 44L60 12L78 44Z" fill="#fff" opacity=".62"/>` + line('M8 44H112M34 12L42 44L60 108L78 44L86 12M42 44L60 12L78 44', 3) + ball(60, 51, 22) + spark(26, 30, 9) + spark(93, 62, 6);
  else if (id === 'master') s = piece(FLAME, c, u + 1) + `<path d="M60 20Q66 28 76 28Q91 38 90 58Q86 83 60 93Q34 83 30 58Q29 38 44 28Q54 28 60 20Z" fill="${T.f}" stroke="${INK}" stroke-width="3.4"/><path d="M60 27L65.5 38L77 34L76 46L88 52L78 60L82 72L70 72L66 83L60 76L54 83L50 72L38 72L42 60L32 52L44 46L43 34L54.5 38Z" fill="#ff5fc8"/>` + ball(60, 56, 21.5) + spark(29, 45, 6) + spark(91, 74, 5);
  else if (id === 'king') {                                                                               // rays, laurel, the ball in red, the crown, a ribbon: the richest of them
    let rays = ''; for (let i = 0; i < 28; i++) { const a = (i + .5) * Math.PI / 14, r = i % 2 ? 43 : i % 4 ? 53 : 58; rays += `${i ? 'L' : 'M'}${(60 + Math.sin(a) * r).toFixed(1)} ${(60 - Math.cos(a) * r).toFixed(1)}`; } rays += 'Z';
    const leaf = (x, y, a, k = 1) => `<path d="M0 0Q-9-7 0-18Q9-7 0 0Z" transform="translate(${x} ${y}) rotate(${a}) scale(${k})" fill="#5fe08c" stroke="${INK}" stroke-width="3"/>`, side = leaf(24, 57, -18) + leaf(23, 72, -52) + leaf(28, 85, -78) + leaf(40, 95, -98);
    s = piece(rays, ['#fff0c8', '#ff6a4d', '#d42a4a'], u + 2) + `<circle cx="60" cy="64" r="35" fill="${T.f}" stroke="${INK}" stroke-width="4"/><circle cx="60" cy="64" r="31.5" fill="none" stroke="#ffcf3a" stroke-width="4"/>` + side + flip(side) + ball(60, 66, 24) + piece(CROWN, c, u + 1, 'M64 0H110V60H20Q58 40 64 0Z')
      + `<path d="M29 37Q60 28 91 37L89.5 46Q60 38 30.5 46Z" fill="#ff3f5e" stroke="${INK}" stroke-width="3"/>` + [[60, 36, '#74d2ff'], [42, 38, '#fff'], [78, 38, '#fff']].map(([x, y, f]) => `<circle cx="${x}" cy="${y}" r="3.6" fill="${f}" stroke="${INK}" stroke-width="2.4"/>`).join('') + [[22, 11], [60, 4], [98, 11]].map(([x, y]) => `<circle cx="${x}" cy="${y + 2}" r="5.4" fill="#ff3f5e" stroke="${INK}" stroke-width="3.4"/>`).join('')
      + `<path d="M22 96L10 92L15 102L9 112L27 110ZM98 96L110 92L105 102L111 112L93 110Z" fill="#a3142f" stroke="${INK}" stroke-width="3.6"/><path d="M20 92Q60 104 100 92V108Q60 120 20 108Z" fill="#ff3f5e" stroke="${INK}" stroke-width="3.8"/><path d="M60 98.500L62.6 104L68.5 104.600L64 108.500L65.4 114L60 111L54.6 114L56 108.500L51.5 104.600L57.4 104Z" fill="#ffe36b"/>` + spark(33, 24, 5);
  } else s = piece(COIN, c, u + 1) + `<circle cx="60" cy="56" r="30" fill="${T.f}" stroke="${INK}" stroke-width="3.4"/>` + (TIERS[id] ? ball(60, 56, 23) : `<path d="M50 48Q51 38 60 38T70 48Q70 54 60 58V63" fill="none" stroke="${CREAM}" stroke-width="7"/><circle cx="60" cy="74" r="4.6" fill="${CREAM}"/>`);
  if (n) { const w = 46, x = 60 - w / 2; s += `<rect x="${x - 2.5}" y="88" width="${w + 5}" height="29" rx="10" fill="${INK}"/><rect x="${x + 1.5}" y="91" width="${w - 3}" height="21" rx="7" fill="${CREAM}"/>` + line(Array.from({ length: n }, (_, i) => `M${60 + (i - (n - 1) / 2) * 11} 96.500V106.5`).join(''), 5.6); }
  return `<svg class="hob" viewBox="-5 -4 130 130"${size ? ` width="${size}" height="${size}"` : ''} fill="none" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${s}</svg>`;
}

window.HoopOneBadge = badge;
})();
