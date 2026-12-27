// the moves a man has to be good enough for (owner: "moves that cannot be done below a certain ability": lay-ups, dunks, the 360 three). need: the raw numbers of HOOP LIFE, equipment included, never compared with the rival.
// forms: the shapes (src/forms) that wait for it. guard: how much of the guard's hand still counts while he does it; ease: how much of the green is left. pop: gets its name called and a replay when it goes in. tools/host.mjs writes this list for the page of HOOP LIFE as well (fx/hl-one-moves.js)
export const KINDS = [['h', 'ドリブル'], ['p', 'パス'], ['l', 'レイアップ'], ['d', 'ダンク'], ['s', 'シュート']];
export const SKILLS = [
  { id: 'fancy', kind: 'h', name: 'ビハインドザバック', need: { hdl: 100 }, how: '切り返しを続ける' },
  { id: 'roll', kind: 'h', name: 'スピンムーブ', need: { hdl: 140 }, how: '切り返しを続ける' },
  { id: 'dime', team: true, kind: 'p', name: 'ノールックパス', need: { pas: 180 }, how: '2対2か3対3で横の味方へ', forms: ['pass.nolook'] },
  { id: 'behindp', team: true, kind: 'p', name: '背面パス', need: { pas: 230, hdl: 150 }, how: '2対2か3対3で横の味方へ', forms: ['pass.behind'] },
  { id: 'reverse', kind: 'l', name: 'リバース', need: { fin: 120 }, how: '横からゴールへ', forms: ['layup.reverse'] },
  { id: 'euro', kind: 'l', name: 'ユーロステップ', need: { hdl: 150 }, how: '相手が前にいる', forms: ['layup.euro'] },
  { id: 'clutch', kind: 'l', name: 'ダブルクラッチ', need: { fin: 180 }, how: '相手が近い', forms: ['layup.clutch'] },
  { id: 'whirl', kind: 'l', name: 'スピンレイアップ', need: { fin: 200, ath: 200 }, how: 'ゴール下でシュート', guard: .8, pop: 1, forms: ['layup.whirl'] },
  { id: 'wrap', kind: 'l', name: '背面レイアップ', need: { fin: 240, hdl: 240 }, how: 'ゴール下でシュート', guard: .8, pop: 1, forms: ['layup.wrap'] },
  { id: 'oop', team: true, kind: 'd', name: 'アリウープ', need: { ath: 150 }, how: '2対2か3対3で、ゴールへ走る時にパスをもらう' },
  { id: 'back', kind: 'd', name: 'バックダンク', need: { ath: 170 }, how: '相手をかわして走りこむ', forms: ['dunk.back'] },
  { id: 'mill', kind: 'd', name: 'ウィンドミル', need: { ath: 200 }, how: '相手をかわして走りこむ', forms: ['dunk.mill'] },
  { id: 'spin', kind: 'd', name: '360ダンク', need: { ath: 230 }, how: '相手をかわして走りこむ', forms: ['dunk.spin'] },
  { id: 'legs', kind: 'd', name: 'レッグスルー', need: { ath: 260, hdl: 180 }, how: '相手をかわして走りこむ', forms: ['dunk.legs'] },
  { id: 'lane', kind: 'd', name: 'レーンアップ', need: { ath: 290 }, how: '遠くから全力で走ってシュート', forms: ['dunk.lane'] },
  { id: 'twist', kind: 'd', name: '360ウィンドミル', need: { ath: 330, fin: 250 }, how: '相手をかわして走りこむ', forms: ['dunk.twist'] },
  { id: 'fade', kind: 's', name: 'フェイドアウェイ', need: { sht: 130 }, how: '下がってすぐシュート', forms: ['shot.fade'] },
  { id: 'knee', kind: 's', name: '片足フェイド', need: { sht: 180 }, how: '近い距離で相手が近い', forms: ['shot.knee'] },
  { id: 'spin3', kind: 's', name: '360スリー', need: { sht: 220, ath: 170 }, how: '切り返してすぐ、遠くからシュート', guard: .75, ease: .85, pop: 1, forms: ['shot.spin3'] },
  { id: 'nolook', kind: 's', name: 'ノールックスリー', need: { sht: 280 }, how: '3点の外で、相手が離れている', ease: .9, pop: 1, forms: ['shot.nolook'] }];
export const SKILL = Object.fromEntries(SKILLS.map(s => [s.id, s])), BY_FORM = Object.fromEntries(SKILLS.flatMap(s => (s.forms || []).map(f => [f, s.id])));
export const canOf = ab => Object.fromEntries(SKILLS.map(s => [s.id, Object.entries(s.need).every(([k, v]) => ab[k] >= v)]));
