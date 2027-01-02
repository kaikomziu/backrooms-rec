// ---------- Level 57 η（巨頭村） ----------
// ・山奥の廃村。入口に「巨頭村」の標。頭の大きな人影が寄ってくる。／ 出口：都市へ進む（11・339η）・さびれた都市（6η・42η）・道場・食事処（6.1η）・小川（16η）・森（17η・3645η）・寺（23.1η）・神社（35η）
let level57n = null;

function enterLevel57n(how) {
  const w = level57n = buildLevel57n(levelSeed()); w.seed = lastSeed;
  bkEnter('level57n', w, 'LEVEL 57η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '崩れかけた家が並ぶ山村。入口の標には「巨頭村」と書いてある。' });
  Object.assign(bkL, {  });
}
function updateLevel57n(dt) {
  const s = bkTick('level57n', dt); if (!s) return;
  const { L } = s;
  const d = Math.hypot(s.x - 19.4, s.y - 18.6);
  if (d < 3) bkSay('head' + (L.t / 40 | 0), '大きな頭が、ゆっくりこちらを向いた。……離れたほうがいい。', 4);
  if (d < 1.1) { doGlitch(.5); noiseHit(.4, 'lowpass', 300, 1, .3, .1); placePlayer({ x: 48, y: 60, a: -Math.PI / 2 }); toast('掴まれそうになって、村の入口まで走って戻った。', 4); }
  setPrompt(useLabel());
}
bkUses('level57n', {
  sign: bkNote('標を読む', '「巨頭村」。字は彫り直されたように、そこだけ新しい。'), dojo: bkNote('「道場」の建物を調べる', '床の抜けた道場。木刀が一本、立てかけてある。'),
  meal: bkDoor('「お食事処」に入る', 'Level 6.1 η', '暖簾の向こうは、料理の匂いでいっぱいだった。'), temple: bkDoor('寺院に入る', 'Level 23.1 η', '線香の匂いがした。'), shrine: bkDoor('神社に入る', 'Level 35 η', '鳥居をくぐると、空気が変わった。'),
  city: bkAny('都市の見える方へ進む', ['Level 11', 'Level 339 η'], '木が途切れて、舗装の道になった。'), old: bkAny('さびれた都市の方へ進む', ['Level 6 η', 'Level 42 η'], '錆びた看板が増えていく。'),
  river: bkDoor('小川をたどる', 'Level 16 η', '水面に、赤い葉が流れてきた。'), forest: bkAny('森に分け入る', ['Level 17 η', 'Level 3645 η'], '木々の奥で、空が暗くなった。'),
});
