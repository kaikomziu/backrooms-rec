// ---------- Level 0.2 Remodeled Mess（改装されたロビー） ----------
// ・赤いカーペットと白い壁に改装されたロビー。触れると崩れはじめる。
let level02w = null;

function enterLevel02w(how) {
  const w = level02w = buildLevel02w(levelSeed()); w.seed = lastSeed;
  bkEnter('level02w', w, 'LEVEL 0.2 REMODELED MESS', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : 'きれいすぎる部屋。……どこかで、天井板が落ちる音。' });
  Object.assign(bkL, {  });
}
function updateLevel02w(dt) {
  const s = bkTick('level02w', dt); if (!s) return;
  setPrompt(useLabel());
}
bkUses('level02w', {
  door: bkAny('来たときと同じ扉を探して開ける', ['Level 0 η'], '扉の向こうは、元のロビーだった。'),
  touch: bkNote('白い壁に触れる', '壁が、ぼろりと崩れた。下は作りかけの骨組みだ。'),
  wifi: bkNote('コンセントを調べる', '電気も無線も、きちんと通っている。'),
});
