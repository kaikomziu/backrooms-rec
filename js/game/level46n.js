// ---------- Level 46 η（無限の廊下） ----------
// ・白い壁と黒い床の、階段と廊下だけの空間。離れるほど不安定になる。
let level46n = null;

function enterLevel46n(how) {
  const w = level46n = buildLevel46n(levelSeed()); w.seed = lastSeed;
  bkEnter('level46n', w, 'LEVEL 46η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '白い壁、黒い床。気温は低い。最初の場所から離れすぎないほうがいい。' });
  Object.assign(bkL, { gl: 2 });
}
function updateLevel46n(dt) {
  const s = bkTick('level46n', dt); if (!s) return;
  const { L } = s;
  if (L.t > 70 && (L.gl -= dt) < 0) { L.gl = 6 + Math.random() * 6; doGlitch(.25); }
  setPrompt(useLabel());
}
bkUses('level46n', {
  brown: bkAny('茶色のドアを開ける', ['Level 11', 'Level 1', 'Level 4', 'Level 5'], 'ドアはすんなり開いた。'),
  green: bkAny('緑色のドアを開ける', ['Level 8 η', 'Level 6.1 η'], 'ドアの先は、湿った匂いがした。'),
  gl: bkAny('グリッチした床に触れる', ['The Void', 'Level 0'], '床の模様が、ぐにゃりと崩れた。'),
  sw: bkNote('電気のスイッチを押す', 'カチ、と鳴った。……つかない。'),
  item: bkTake('落ちている物を拾う', ['水のボトル', '使いかけの電池'], i => `${i}を拾った。`, 45),
});
