/* HOOP LIFE ▸ 1v1 勝ち抜き戦 (v3.9.0): seven places, three men in each, the third one is the boss with a way of his own.
   ab: 決定力 シュート ドリブル パス 守備 リバウンド 身体能力 IQ (the OVR is their mean). lv: how well the computer plays (0 to 2). style: what he likes to do (hoop-1v1/toon/src/game.js, sty)
   gear: 靴, リストバンド, ユニフォーム (only seen). No name, face or team of a real player. No reward (owner: "none for now") */
(function () {
  const K = ["fin", "sht", "hdl", "pas", "def", "reb", "ath", "iq"], M = (name, pos, cm, face, ab, lv, x) => Object.assign({ name, pos, cm, face, lv, st: Object.fromEntries(K.map((k, i) => [k, ab[i]])), ovr: Math.round(ab.reduce((a, b) => a + b, 0) / 8), gear: [0, 0, 0] }, x);
  window.HOOP_ONE_LADDER = [
    { hall: "street", name: "路上コート", L: [
      M("山口 颯太", "PG", 176, 27, [66, 72, 84, 80, 66, 52, 74, 66], 0),
      M("ジェイ・ロックウェル", "SG", 190, 31, [84, 96, 82, 74, 80, 78, 98, 88], 0),
      M("ディオン・ハーツ", "PG", 183, 81, [100, 95, 152, 110, 90, 65, 110, 78], 1, { boss: "路上のハンドラー", tip: "切り返しを何度も続けてくる。飛びつかずに、正面で待つ", gear: [1, 1, 0], style: { cross: 1.6, fav: ["fancy", "roll"] } })] },
    { hall: "mid", name: "中学の体育館", L: [
      M("小野寺 陸", "SF", 188, 15, [104, 96, 92, 98, 100, 104, 108, 98], 1),
      M("芹沢 優", "SG", 184, 20, [92, 138, 104, 108, 106, 84, 100, 116], 1, { style: { like: 1.6 } }),
      M("バロン・ストーン", "C", 211, 79, [140, 60, 70, 90, 165, 180, 125, 114], 1, { boss: "ゴール下の壁", tip: "真正面のレイアップは止められる。外から打つか、フェイクで跳ばせる", gear: [1, 0, 1], style: { like: .3 } })] },
    { hall: "high", name: "高校の体育館", L: [
      M("赤城 蒼真", "PG", 181, 30, [120, 118, 154, 140, 116, 92, 134, 126], 1),
      M("黒瀬 迅", "SF", 197, 21, [152, 126, 130, 128, 146, 148, 160, 130], 1),
      M("氷室 怜", "SG", 191, 41, [130, 215, 165, 140, 140, 110, 150, 190], 1, { boss: "フェイドの名手", tip: "下がりながら打ってくる。離れずに、手を上げてついていく", gear: [1, 2, 1], style: { like: 1.8, back: .3, fav: ["fade", "knee"] } })] },
    { hall: "col", name: "大学の体育館", L: [
      M("コール・ベネット", "PF", 206, 63, [176, 140, 126, 140, 170, 186, 162, 140], 1),
      M("マリク・トレント", "SG", 194, 40, [164, 190, 176, 156, 164, 138, 188, 184], 1),
      M("カイ・モンロー", "SF", 199, 62, [270, 130, 250, 170, 170, 140, 210, 180], 2, { boss: "レイアップの職人", tip: "体をひねって決めてくる。外は苦手なので、下がって守る", gear: [2, 1, 2], style: { like: .3, nodunk: 1, fav: ["whirl", "wrap", "clutch", "euro"] } })] },
    { hall: "day", name: "海辺の公園", L: [
      M("潮見 海斗", "SG", 189, 98, [178, 236, 192, 180, 178, 150, 196, 210], 1, { style: { like: 1.5 } }),
      M("ブレイク・サンダース", "PF", 205, 133, [230, 164, 176, 172, 214, 238, 236, 210], 2),
      M("ジョナ・フライト", "SF", 203, 117, [240, 150, 215, 175, 240, 250, 330, 200], 2, { boss: "空を飛ぶ男", tip: "走りだしたら止まらない。勢いがつく前に、前をふさぐ", gear: [3, 1, 2], style: { like: .3, run: 1, fav: ["lane", "legs", "spin"] } })] },
    { hall: "sunset", name: "夕方の路上", L: [
      M("九条 烈", "PG", 186, 58, [220, 232, 270, 236, 226, 176, 248, 232], 2),
      M("ゼイン・ウォーカー", "SF", 201, 88, [262, 226, 240, 230, 258, 252, 270, 238], 2),
      M("白銀 零", "SG", 193, 126, [230, 360, 300, 250, 240, 210, 260, 310], 2, { boss: "360度の射手", tip: "切り返したあと、回って3点を打つ。遠くでも手を上げる", gear: [2, 3, 3], style: { like: 1.6, spin: .6, fav: ["spin3", "nolook"] } })] },
    { hall: "final", name: "大アリーナ", L: [
      M("ヴィクター・ゴードン", "C", 213, 124, [290, 180, 210, 236, 300, 320, 290, 268], 2, { gear: [2, 2, 2] }),
      M("獅童 凱", "PF", 206, 47, [312, 280, 286, 276, 306, 310, 324, 290], 2, { gear: [3, 2, 2] }),
      M("レオ・クラウン", "SF", 205, 39, [360, 330, 340, 300, 330, 310, 360, 310], 2, { boss: "王者", tip: "17の技を全部使う。スタミナを残して、大事な1本で勝負", gear: [4, 4, 4], style: { spin: .3, run: 1, fav: ["twist", "lane", "wrap", "spin3", "nolook", "knee"] } })] }];
  /* v4.3.0 the last boss (owner: the strongest numbers and play, moves of his own, never to be foreseen, a PG of 210 cm; open from the start). lv 3 and style.king: hoop-1v1/toon/src/king.js. gear 5: a uniform only he wears */
  window.HOOP_ONE_KING = M("アーサー・ヴェイン", "PG", 210, 119, [480, 500, 520, 460, 470, 440, 500, 470], 3, { boss: "1v1 KING", hall: "final", at: "ラスボス", king: 1, gear: [4, 4, 4], style: { king: 1, fav: ["spin3", "nolook", "twist", "lane", "legs", "wrap", "whirl", "knee"] } });
})();
