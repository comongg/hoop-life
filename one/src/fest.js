// お祭りルール: a match with some of the walls taken away, for both sides alike. Only in the free match of HOOP LIFE (HOST.fest); a rated match, 勝ち抜き戦, 1v1 KING and 今日の1v1 never see it
//   { all: every move and the dunk for everybody, breath: nobody gets tired, dunk: a dunk counts two, fast: everything a third faster }
import { Game } from './game.js?v=ce9768d135'; import { SKILLS } from './skills.js?v=ce9768d135';
const FREE = Object.fromEntries(SKILLS.map(s => [s.id, true]));
export class Fest extends Game {
  constructor(o, f) { super(o); this.fest = f; if (f.all) for (const m of this.men) m.K = { ...m.K, can: FREE, dunk: Math.max(m.K.dunk, .35), like: m.K.like * .7 }; }
  tick(real) { const f = this.fest, rest = () => { if (f?.breath) for (const m of this.men) { m.stam = 3; m.fat = 0; m.puff = false; } }; rest(); super.tick(real * (f?.fast ? 1.33 : 1)); rest(); }
  release(m) { super.release(m); if (this.fest?.dunk && this.phase === 'air' && this.shotMan === m && m.shot?.kind === 'dunk') this.shotPts = 2; }
}
