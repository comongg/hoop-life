// all shapes of all moves (see forms/kit.js)
import { collect, chooser } from './forms/kit.js'; import { FORMS as a } from './forms/dunks.js'; import { FORMS as b } from './forms/shots.js'; import { FORMS as c } from './forms/finishes.js'; import { FORMS as d } from './forms/handles.js'; import { FORMS as e } from './forms/guards.js'; import { FORMS as f } from './forms/falls.js'; import { FORMS as g } from './forms/joys.js'; import { FORMS as h } from './forms/griefs.js';
export const FORM = collect([a, b, c, d, e, f, g, h]), choose = chooser(FORM);
