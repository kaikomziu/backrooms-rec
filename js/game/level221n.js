// ---------- Level 221 η（海の見える島） ----------
// ・草の島から、薄い水色の海が水平線まで続く。小舟が一つ、止まっている。
let level221n = null;

function enterLevel221n(how) {
  const w = level221n = buildLevel221n(levelSeed()); w.seed = lastSeed;
  bkEnter('level221n', w, 'LEVEL 221 η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '静かな海。乗り出してはいけない、と誰かが言っていた気がする。' });
  Object.assign(bkL, {  });
}
function updateLevel221n(dt) {
  const s = bkTick('level221n', dt); if (!s) return;
  setPrompt(useLabel());
}
bkUses('level221n', {
  down: bkAny('足元の草をじっと見下ろす', ['Level 222 η'], '地面を、すり抜けた。'),
  back: bkAny('振り向いてみる', ['Level 7'], '後ろは、暗い水だった。'),
  boat: bkNote('小舟を見つめる', '誰も乗っていない。少しも揺れない。'),
});
