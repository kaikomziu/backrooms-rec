// ---------- Level 77.2 η（魔法の家） ----------
// ・ネオンと夜空の天井のある、北欧風の大邸宅。安全で居心地がいい。／ 出口：「出口」の扉（77η・77.1η・420.1η・420.3η）
let level77x2n = null;

function enterLevel77x2n(how) {
  const w = level77x2n = buildLevel77x2n(levelSeed()); w.seed = lastSeed;
  bkEnter('level77x2n', w, 'LEVEL 77.2η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '木の床と白い壁の邸宅。天井には、紫色の夜空が映っている。' });
  Object.assign(bkL, {  });
}
function updateLevel77x2n(dt) {
  const s = bkTick('level77x2n', dt); if (!s) return;
  setPrompt(useLabel());
}
bkUses('level77x2n', {
  exit: bkAny('「出口」の扉を開ける', ['Level 77 η', 'Level 77.1 η', 'Level 420.1 η', 'Level 420.3 η'], '扉の向こうは、見覚えのあるネオンの色だった。'),
  rest: bkNote('ソファで休む', 'クッションに体が沈む。どこかのスピーカーから、静かな曲が流れている。'), water: bkTake('水を飲む', ['冷たい水'], i => `${i}がおいしい。気持ちが落ち着いた。`, 30),
});
