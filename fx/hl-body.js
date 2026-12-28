/* HOOP LIFE ▸ v4.2.0 the body of a man as icons on his card (owner: "当たり強いとかウィングスパンが長いとかはカードにも出すように。名前ではなくアイコン").
   The body belongs to the picture of the face. Which face has what, and the drawings, come from fx/hl-one-body.js, which the 1v1 writes; without that file nothing is shown.
   chips(face): up to two icons for the corner of the picture. say(face): the same in words, for the label of a button. part(face): the row on the page of a card */
(function () {
  "use strict";
  const of = n => { const B = window.HOOP_ONE_BODY, L = B && window.HoopBodyIcon && B.MEN[+n || 1] || []; return L.slice(0, 2).map(id => B.TRAITS.find(t => t.id === id)).filter(Boolean); }, words = L => L.map(t => t.name).join("、");
  window.HoopBody = {
    of, say: n => { const L = of(n); return L.length ? "、" + words(L) : ""; },
    chips: n => { const L = of(n); return L.length ? `<span class="hbd" role="img" aria-label="${words(L)}">${L.map(t => HoopBodyIcon(t.id)).join("")}</span>` : ""; },
    part: n => { const L = of(n); return L.length ? `<div class="hbp"><h5 class="hbh">体の特徴<small>1v1で効く</small></h5>${L.map(t => `<div>${HoopBodyIcon(t.id)}<p><b>${t.name}</b><span>${t.good}</span><em>そのかわり${t.bad}</em></p></div>`).join("")}</div>` : ""; }
  };
})();
