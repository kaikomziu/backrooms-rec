// ---------- Level 0.66（凍ったロビー） ----------
// ・ロビーと同じ造りだが、凍りついている。壁がときどき動く。
let level066 = null;

function enterLevel066(how) {
  const w = level066 = buildLevel066(levelSeed()); w.seed = lastSeed;
  bkEnter('level066', w, 'LEVEL 0.66', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '息が白い。立ち止まると、指の感覚が無くなる。' });
  Object.assign(bkL, {  });
}
function updateLevel066(dt) {
  const s = bkTick('level066', dt); if (!s) return;
  setPrompt(useLabel());
}
bkUses('level066', {
  cold: bkAny('「COLD」の扉を開ける', ['Level 1.5', 'Level 1'], '扉の先は、少しだけ暖かかった。'),
  hot: bkAny('「HOT」の扉を開ける', ['Level 0 η'], '熱気のあと、いつもの湿ったカーペット。'),
  frost: bkNote('霜のついた壁に触れる', '手袋ごと貼りつきそうになる。'),
});
