// ---------- Level 685 η（こわれたベランダ） ----------
// ・古いベランダがいくつも連なる夜。置いてある物は、どれも壊れている。
let level685n = null;

function enterLevel685n(how) {
  const w = level685n = buildLevel685n(levelSeed()); w.seed = lastSeed;
  bkEnter('level685n', w, 'LEVEL 685 η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '冷たい夜気。少し先は、もう何も見えない。' });
  Object.assign(bkL, {  });
}
function updateLevel685n(dt) {
  const s = bkTick('level685n', dt); if (!s) return;
  setPrompt(useLabel());
}
bkUses('level685n', {
  far: bkAny('反対側の端のドアを開ける', ['Level 966 η'], 'ドアの先は、明るい部屋だった。'),
  glass: bkAny('ガラス戸を割って部屋に入る', ['Level 6 η'], '破片を踏んで、中へ。'),
  broken: bkNote('こわれた物品を見る', ['画面の割れたテレビが、逆さまに歌っている。触らない。', 'すのこから、錆びた釘が出ている。', '扇風機の羽が、止まったまま影だけ回っている。']),
});
