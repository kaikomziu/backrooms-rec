// ---------- Level 0.8（浸水したロビー） ----------
// ・冷たい水が深く入り込んだロビー。天井板が抜け、照明の消えた区画もある。
let level08 = null;

function enterLevel08(how) {
  const w = level08 = buildLevel08(levelSeed()); w.seed = lastSeed;
  bkEnter('level08', w, 'LEVEL 0.8', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '膝まで水。カビの匂い。低い水音だけが響く。' });
  Object.assign(bkL, {  });
}
function updateLevel08(dt) {
  const s = bkTick('level08', dt); if (!s) return;
  setPrompt(useLabel());
}
bkUses('level08', {
  blue: bkAny('「立入禁止」の青い扉を開ける', ['Level 0.11'], '扉の先も、水の匂いがした。'),
  dive: bkAny('深い所へ潜る', ['Level 7', 'Level 37'], '水の底を抜けた。'),
  dry: bkAny('乾いた部屋のほうへ戻る', ['Level 0 η'], '水が引いて、ロビーになった。'),
});
