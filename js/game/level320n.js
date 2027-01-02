// ---------- Level 320 η（階段と廊下の迷宮） ----------
// ・コンクリートの階段と廊下が入り組む。階段は横向きや逆さにも付いている。
let level320n = null;

function enterLevel320n(how) {
  const w = level320n = buildLevel320n(levelSeed()); w.seed = lastSeed;
  bkEnter('level320n', w, 'LEVEL 320 η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '遠くで、ごごご、と何かが組み変わる音。' });
  Object.assign(bkL, {  });
}
function updateLevel320n(dt) {
  const s = bkTick('level320n', dt); if (!s) return;
  setPrompt(useLabel());
}
bkUses('level320n', {
  door: bkAny('黄色いドアを開ける', ['Level 0 η'], 'ドアの先は、黄色いロビーだった。'),
  wall: bkAny('黄色い壁を抜ける', ['Level 1'], '抜けた先は、コンクリートの倉庫だった。'),
  vend: bkTake('自販機を使う', ['ペットボトルの水', '菓子パン'], i => `${i}が出てきた。`, 45),
});
