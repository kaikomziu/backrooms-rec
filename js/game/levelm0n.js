// ---------- Level -0 η（紫のロビー） ----------
// ・紫に染まったロビー。蛍光灯にまぎれて、笑い声が聞こえる。
let levelm0n = null;

function enterLevelm0n(how) {
  const w = levelm0n = buildLevelm0n(levelSeed()); w.seed = lastSeed;
  bkEnter('levelm0n', w, 'LEVEL -0 η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : 'ハム音にまぎれて、誰かが笑っている。' });
  Object.assign(bkL, {  });
}
function updateLevelm0n(dt) {
  const s = bkTick('levelm0n', dt); if (!s) return;
  setPrompt(useLabel());
}
bkUses('levelm0n', {
  floor: bkAny('床の破れ目に踏み込む', ['The Void'], '床が抜けた。'),
  wall: bkAny('壁の薄い所を抜ける', ['Level 0 η'], '紫が、黄色に戻った。'),
  voice: bkNote('笑い声のほうを向く', ['「私たちは完全なる姿となった」……誰もいない。', '男と女の笑い声が、急に止んだ。']),
});
