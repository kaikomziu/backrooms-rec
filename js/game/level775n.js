// ---------- Level 775 η（楽園への道） ----------
// ・一本道だけが続く屋外。決して、道から外れないこと。
let level775n = null;

function enterLevel775n(how) {
  const w = level775n = buildLevel775n(levelSeed()); w.seed = lastSeed;
  bkEnter('level775n', w, 'LEVEL 775 η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '明るい空。道の先は、まぶしくて見えない。' });
  Object.assign(bkL, {  });
}
function updateLevel775n(dt) {
  const s = bkTick('level775n', dt); if (!s) return;
  setPrompt(useLabel());
}
bkUses('level775n', {
  end: bkAny('道の先の光へ歩く', ['Level 399', 'Level 72'], '光の中に入った。'),
  off: bkAny('道を踏み外してみる', ['Level 55 η', 'The Void'], '足の裏の感触が、消えた。'),
  phone: bkNote('スマホを出す', '画面は点かない。ここでは機械が働かない。'),
});
