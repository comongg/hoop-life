// the players of HOOP LIFE: its long transfer code (HL2: gzip, HL1: plain) holds the whole save. Only name, position, height, the eight abilities, the number of the face and what he wears are taken out of it; nothing leaves this page
import { ABIL, POS, player, mean } from './players.js?v=b023d04197';
const MAX = 200, lv = (o, id) => Math.min(4, Math.max(0, Math.round(+(o && typeof o === 'object' && Object.hasOwn(o, id) ? o[id] : 0)) || 0)), fail = why => Object.assign(new Error(why), { why });
const bytes = t => Uint8Array.from(atob(t), c => c.charCodeAt(0));
async function open(code) {
  if (code.startsWith('HL1:')) return new TextDecoder().decode(bytes(code.slice(4))); if (!window.DecompressionStream) throw fail('old');
  return new Response(new Blob([bytes(code.slice(4))]).stream().pipeThrough(new DecompressionStream('gzip'))).text();
}
// → { team, list: [player with name, ovr and on (he is a starter)], best first }. Throws an error with why: 'short' (the 8 letters, which only the server of HOOP LIFE can open) | 'form' | 'bad' (cut off) | 'old' (browser) | 'none'
export async function readCode(text) {
  const code = String(text || '').replace(/\s+/g, ''); if (!/^HL[12]:/.test(code)) throw fail(/^[A-Za-z0-9]{4}-?[A-Za-z0-9]{4}$/.test(code) ? 'short' : 'form');
  let T; try { T = JSON.parse(await open(code)); } catch (e) { throw e.why ? e : fail('bad'); } if (!T || typeof T !== 'object') throw fail('bad');
  const seen = new Set(), list = [], add = (c, on) => {
    if (!c || typeof c !== 'object' || typeof c.name !== 'string' || !c.name.trim() || !Number.isFinite(+c.ovr)) return; const id = c.id || [c.name, c.pos, c.ovr].join('|'); if (seen.has(id)) return; seen.add(id);
    const ab = {}; for (const [k] of ABIL) ab[k] = Number.isFinite(+c.st?.[k]) && c.st?.[k] !== null ? +c.st[k] : +c.ovr; const q = POS.find(q => q.id === c.pos), p = player({ pos: q?.id, cm: +c.h > 100 ? +c.h : undefined, ab, name: c.name }); delete p.look; list.push({ ...p, ovr: mean(p), face: c.face >= 1 && c.face <= 141 ? Math.round(c.face) : 1, gear: { h: lv(T.eh, id), w: lv(T.ew, id), j: lv(T.ej, id) }, ...(on ? { on: 1 } : {}) });
  };
  for (const c of Object.values(T.slots && typeof T.slots === 'object' ? T.slots : {})) add(c, true); for (const c of Array.isArray(T.coll) ? T.coll : []) add(c, false);
  if (!list.length) throw fail('none'); list.sort((a, b) => (b.on || 0) - (a.on || 0) || b.ovr - a.ovr); return { team: typeof T.name === 'string' ? T.name.slice(0, 24) : '', list: list.slice(0, MAX) };
}
