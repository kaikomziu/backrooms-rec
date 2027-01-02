// ---------- Level 80 η（真昼の森林公園） ----------
// ・いつも正午の森林公園。木の遊具が点在する。木陰は危ない。
let level80n = null;

function enterLevel80n(how) {
  const w = level80n = buildLevel80n(levelSeed()); w.seed = lastSeed;
  bkEnter('level80n', w, 'LEVEL 80η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '真上の太陽。蝉の声。暑いが、木陰には近づかないほうがいい。' });
  Object.assign(bkL, {  });
}
function updateLevel80n(dt) {
  const s = bkTick('level80n', dt); if (!s) return;
  const { L } = s;
  if (Math.random() < dt * 5) blip(3400 + Math.random() * 300, .05, 'square', .006); const sh = s.x < 5 || s.x > 27; if (sh) bkSay('shade' + (L.t / 30 | 0), '木陰に何かの気配がある。日なたに戻ろう。', 3.5);
  setPrompt(useLabel());
}
bkUses('level80n', {
  sand: bkAny('砂場をすり抜ける', ['Level 5 η'], '砂に沈んで、気がつくとベンチの上だった。'),
  fountain: bkAny('噴水に飛び込む', ['Level 42 η'], '水から顔を出すと、学校のプールだった。'),
  jungle: bkAny('ジャングルジムを登る', ['Level 90 η'], 'てっぺんは、非常階段につながっていた。'),
  tower: bkNote('木の遊具を見上げる', '大きな木組み。上のほうで、板がきしんだ。'),
});
