// ---------- Level 0.89 η（壊れたロビー） ----------
// ・ロビーによく似ているが、あちこちが壊れたまま直らない。機械油の匂い。
let level089n = null;

function enterLevel089n(how) {
  const w = level089n = buildLevel089n(levelSeed()); w.seed = lastSeed;
  bkEnter('level089n', w, 'LEVEL 0.89 η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '黒く焦げた壁。穴の開いた床。直る気配がない。' });
  Object.assign(bkL, {  });
}
function updateLevel089n(dt) {
  const s = bkTick('level089n', dt); if (!s) return;
  setPrompt(useLabel());
}
bkUses('level089n', {
  eyes: bkAny('壊れた穴に入って目を閉じる', ['Level 0 η'], '目を開けると、壊れていなかった。'),
  wall: bkAny('崩れた壁を抜ける', ['Level 0.1', 'Level 0.2', 'Level 0.6η'], 'どこかの亜階層に出た。'),
  hole: bkNote('四角く消えた所を見る', 'はじめから何も無かったように、切り取られている。'),
});
