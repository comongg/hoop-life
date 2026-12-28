/* HOOP LIFE ▸ the rating of the 1v1 (v4.1.0): numbers only, no page. fx/hl-one.js draws with it, index.html keeps the state in the save (TEAM.ork) and sends it with the team (rec.o1).
   Every opponent is played by the computer, so his strength is known: it follows from his OVR and the level of the computer. Measured with 80 matches a pair (hoop-1v1/toon/dev/rate.mjs):
   ten per cent more OVR are worth about 170 points of an Elo scale of 400, the level 強い about 290, やさしい about -420. 2000 stands for a man of OVR 150 at ふつう.
   The rating of a player is the strength he beats every second time. Only the one who plays moves; a friend whose man was challenged loses nothing. */
(function () {
  "use strict";
  const PER = 1800, LV = { easy: -420, normal: 0, hard: 290 }, PLACE = 5, K = 40, KP = 120, MAX = 9999, STEP = 200;   /* MAX 4999 until v4.4.0: a man of OVR 795 stood at the end from the start */
  const int = (x, a, b, d) => { x = Math.round(+x); return Number.isFinite(x) ? Math.max(a, Math.min(b, x)) : d; };
  const TIERS = [["bronze", "ブロンズ", 0], ["silver", "シルバー", 1000], ["gold", "ゴールド", 1500], ["platinum", "プラチナ", 2000], ["diamond", "ダイヤ", 2500], ["master", "マスター", 3000], ["king", "キング", 3500]];
  /* strength of a man of this OVR in the hands of the computer at this level */
  const of = (ovr, lv) => int(2000 + PER * Math.log(Math.max(20, +ovr || 60) / 150) + (LV[lv] || 0), 0, MAX, 1000);
  /* the OVR that has this strength at this level */
  const ovrFor = (r, lv) => int(150 * Math.exp((r - 2000 - (LV[lv] || 0)) / PER), 20, 999, 60);
  const expect = (r, o) => 1 / (1 + Math.pow(10, (o - r) / 400));
  /* what a match against strength o brings: at least 1 up for a win, at least 1 down for a loss; the first five matches move three times as far */
  const gain = (s, o) => { const k = s.g < PLACE ? KP : K, e = expect(s.r, o); return { up: Math.max(1, Math.round(k * (1 - e))), dn: Math.max(1, Math.round(k * e)) }; };
  /* tier of a rating: div 3, 2, 1 (1 is the best; キング has none, it goes on in steps of 200 points: キング, キング ★1, キング ★2 …, step says which), rank: rises with every one of them, p: how far through the division, next: the rating where the next one begins */
  function tier(r) { r = int(r, 0, MAX, 0); let i = 0; while (i < TIERS.length - 1 && r >= TIERS[i + 1][2]) i++; const [id, name, lo] = TIERS[i], hi = TIERS[i + 1] ? TIERS[i + 1][2] : 0; if (!hi) { const n = Math.floor((r - lo) / STEP), a = lo + n * STEP, z = a + STEP > MAX; return { i, id, name, div: 0, step: n, label: name + (n ? " ★" + n : ""), rank: i * 3 + n, p: z ? 1 : (r - a) / STEP, lo: a, next: z ? 0 : a + STEP }; } const w = (hi - lo) / 3, d = Math.min(2, Math.floor((r - lo) / w)); return { i, id, name, div: 3 - d, label: name + " " + ["I", "II", "III"][2 - d], rank: i * 3 + d, p: (r - lo - d * w) / w, lo: Math.ceil(lo + d * w), next: Math.ceil(lo + (d + 1) * w) }; }
  /* the state in the save. on: a first match was played or the page was opened with a man; r rating, g matches, w, l, k best rating, s wins in a row now, b best row, h the last 20 ratings,
     q the last 8 matches against friends [their id, 1 won, own points, his points, when], m the man who stands in the ranking (packed), p a match that has begun and is not over: [strength of the other, when, name, id], v how far the challenges against the own man were read */
  function norm(x) {
    x = x && typeof x === "object" && !Array.isArray(x) ? x : {}; const g = int(x.g, 0, 1e6, 0), r = int(x.r, 0, MAX, 0), w = int(x.w, 0, g, 0), pid = s => typeof s === "string" && /^[\w-]{6,128}$/.test(s) ? s : "";
    return { r, g, w, l: g - w, k: Math.max(g >= PLACE ? r : 0, int(x.k, 0, MAX, 0)), s: int(x.s, 0, g, 0), b: int(x.b, 0, g, 0), h: Array.isArray(x.h) ? x.h.slice(-20).map(v => int(v, 0, MAX, 0)) : [],
      q: Array.isArray(x.q) ? x.q.filter(a => Array.isArray(a) && pid(a[0])).slice(-8).map(a => [a[0], a[1] ? 1 : 0, int(a[2], 0, 99, 0), int(a[3], 0, 99, 0), int(a[4], 0, 1e14, 0)]) : [], m: pack(unpack(x.m)), p: Array.isArray(x.p) && x.p.length ? [int(x.p[0], 0, MAX, 1000), int(x.p[1], 0, 1e14, 0), String(x.p[2] || "").slice(0, 30), pid(x.p[3])] : null, v: int(x.v, 0, 1e14, 0),
      kw: int(x.kw, 0, 1e6, 0), ks: int(x.ks, 0, 1e6, 0), kb: int(x.kb, 0, 1e6, 0), kp: x.kp ? 1 : 0 };   /* v4.4.0 1v1 KING: wins, wins in a row now, best row, a match that has begun */
  }
  /* the first rating comes from the man: his strength at ふつう. After five matches the thumb has corrected it */
  const seed = (s, ovr) => { if (!s.g && !s.p) s.r = of(ovr, "normal"); return s; };
  const begin = (s, o, name, id) => { s.p = [int(o, 0, MAX, 1000), Date.now(), String(name || "").slice(0, 30), id || ""]; return s; };
  /* the match is over (sc: [own, his] points; left: he went away in the middle, that is a loss). Gives what the result screen shows, or null when no match was open */
  function end(s, won, sc, left) {
    if (!s.p) return null; const [o, , , id] = s.p, q = gain(s, o), from = s.r, place = s.g < PLACE; s.p = null; s.r = int(from + (won ? q.up : -q.dn), 0, MAX, from); s.g++; if (won) { s.w++; s.s++; s.b = Math.max(s.b, s.s); } else { s.l++; s.s = 0; }
    const best = s.r > s.k && s.g > PLACE; s.k = Math.max(s.k, s.g >= PLACE ? s.r : 0); s.h = s.h.concat(s.r).slice(-20); if (id) s.q = s.q.concat([[id, won ? 1 : 0, int(sc && sc[0], 0, 99, 0), int(sc && sc[1], 0, 99, 0), Date.now()]]).slice(-8);
    return { from, to: s.r, d: s.r - from, a: tier(from), b: tier(s.r), place: place ? s.g : 0, placed: s.g === PLACE, left: !!left, row: s.s, best };
  }
  /* three opponents: a little weaker, equal, a little stronger. The level is the one that reaches the wanted strength (the OVR ends at 999), and among those the one that keeps their OVR near the own man's.
     Nobody is stronger than 999 at 強い: near that end, and near 0, the three move closer together, 60 points apart, so that they stay three different men */
  const TOP = of(999, "hard"), miss = (t, l) => { const m = Math.abs(of(ovrFor(t, l), l) - t); return m > 30 ? m : 0; };
  function offers(s, own) { return [-130, 0, 130].map((d, i) => { const t = int(s.r + d, i * 60, TOP - (2 - i) * 60, 1000), lv = ["normal", "hard", "easy"].map(l => [miss(t, l), Math.abs(Math.log(ovrFor(t, l) / Math.max(20, own))) + (l === "normal" ? 0 : .06), l]).sort((a, b) => a[0] - b[0] || a[1] - b[1])[0][2], ovr = ovrFor(t, lv), r = of(ovr, lv); return Object.assign({ i, ovr, lv, r }, gain(s, r)); }); }
  /* the man of a friend: the better the friend's own rating against the strength of his man, the better the computer plays him */
  const friendLv = (r, g, ovr) => { const d = g >= PLACE ? r - of(ovr, "normal") : 0; return d > 150 ? "hard" : d < -300 ? "easy" : "normal"; };
  /* the man in the ranking: [name, position, OVR, face, cm, the eight abilities in the order of AB, equipment code, title]; everything that comes from the server goes through unpack */
  const AB = 8, POS = ["PG", "SG", "SF", "PF", "C"];
  function unpack(m) { if (!Array.isArray(m) || !POS.includes(m[1]) || !Array.isArray(m[5]) || m[5].length !== AB) return null; const ovr = int(m[2], 1, 9999, 1); return { name: String(m[0] || "選手").slice(0, 30), pos: m[1], ovr, face: int(m[3], 1, 9999, 1), cm: int(m[4], 100, 250, 190), ab: m[5].map(v => int(v, 1, 9999, ovr)), g: /^[\w-]{0,8}$/.test(String(m[6] || "")) ? String(m[6] || "") : "", title: String(m[7] || "").slice(0, 20) }; }
  const pack = m => m ? [m.name, m.pos, m.ovr, m.face, m.cm, m.ab, m.g, m.title] : null;
  /* what goes to the server inside rec (the published rules let rec carry more fields), null before the first match */
  /* Firestore refuses a list inside a list (and then the whole team), so the man travels flat, his eight abilities last, and a match as "id|won|own|his|when". A match of tomorrow is somebody's wrong clock or a joke: left out */
  const flat = m => m ? [m[0], m[1], m[2], m[3], m[4], m[6].slice(0, 4), m[7], ...m[5]] : null, deep = m => Array.isArray(m) && m.length === 7 + AB ? [m[0], m[1], m[2], m[3], m[4], m.slice(7), m[5], m[6]] : null;
  const out = s => s.g || s.kw ? { ...(s.kw ? { kw: s.kw, kb: s.kb } : null), r: s.r, g: s.g, w: s.w, k: s.k, b: s.b, m: flat(s.m), ...(s.m && s.m[6].length > 4 ? { bt: s.m[6].slice(4) } : null), /* v4.8.0: a body given to the card, apart from the equipment, because older pages take only four digits there */ q: s.q.map(a => a.join("|")) } : null;
  const read = x => { try { if (!x || typeof x !== "object") return null; const M = deep(x.m); if (M && /^\d{4}$/.test(M[6]) && typeof x.bt === "string" && /^([slwhg]{1,2}|n)$/.test(x.bt)) M[6] += x.bt; const s = norm(Object.assign({}, x, { p: null, h: null, m: M, q: Array.isArray(x.q) ? x.q.slice(-8).map(a => typeof a === "string" ? a.split("|") : null).map(a => a && a.length === 5 ? [a[0], a[1] === "1", a[2], a[3], a[4]] : null) : [] })); s.q = s.q.filter(a => a[4] < Date.now() + 6e5); return s.g || s.kw ? s : null; } catch (e) { return null; } };
  /* who has challenged the man of `me`: from the lists of all the others, the newest first */
  const against = (teams, me) => teams.flatMap(t => (t.o1 ? t.o1.q : []).filter(q => q[0] === me).map(q => ({ id: t.id, name: t.name, won: !!q[1], a: q[2], b: q[3], at: q[4] }))).sort((a, b) => b.at - a.at);
  window.HoopOneRate = { TIERS, PLACE, of, ovrFor, expect, gain, tier, norm, seed, begin, end, offers, friendLv, pack, unpack, out, read, against };
})();
