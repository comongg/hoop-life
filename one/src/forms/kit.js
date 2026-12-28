// the shapes of the moves. A move (cross, dunk, fall …) decides what happens in the game; a shape decides how it looks. The first shape of every move is the plain one in clips.js, the others come from the files in this folder
import { CLIPS } from '../clips.js?v=0a29e8927b'; import { BY_FORM, SKILL } from '../skills.js?v=0a29e8927b';
// win and lose: joy and grief at the end of the game
export function collect(parts) {
  const FORM = {}; for (const k in CLIPS) { CLIPS[k].form = 'plain'; FORM[k] = [CLIPS[k]]; } FORM.win = []; FORM.lose = [];
  for (const part of parts) for (const k in part) for (const f in part[k]) { const c = part[k][f]; c.name = k === 'win' ? 'joy' : k === 'lose' ? 'sad' : k; c.form = f; c.skill = BY_FORM[k + '.' + f]; (FORM[k] ||= []).push(c); }
  if (!FORM.win.length) FORM.win = FORM.joy; if (!FORM.lose.length) FORM.lose = FORM.sad; return FORM;
}
// a shape that asks for an ability (skills.js) is only for men who have it, and comes more often straight after a move (showy), the harder the more.
// one shape for this moment: `when(q)` says whether it fits, `w` how often it comes (1 = as often as the plain one), never the same twice in a row. want: { move: shape } for trying out
export const chooser = FORM => (name, q, rnd, last, want) => { const L = FORM[name]; if (want?.[name]) return L.find(c => c.form === want[name]) || L[0]; if (L.length < 2) return L[0]; const S = L.filter(c => c !== last && (!c.skill || q.can?.[c.skill]) && (!c.when || c.when(q))), W = c => (c.w ?? 1) * (c.skill ? q.showy ? 1 + Math.max(...Object.values(SKILL[c.skill].need)) / 60 : 1.4 : 1) * (c.skill && q.fav?.includes(c.skill) ? 6 : 1); if (!S.length) return L[0]; let n = 0; for (const c of S) n += W(c); let r = rnd() * n; for (const c of S) if ((r -= W(c)) <= 0) return c; return S[S.length - 1]; };
