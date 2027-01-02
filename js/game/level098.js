// ---------- Level 0.98（のっぺりした迷路） ----------
// ・大きさのまちまちな、空っぽの黄色い部屋。表面はつるりとして、傷もつかない。
let level098 = null;

function enterLevel098(how) {
  const w = level098 = buildLevel098(levelSeed()); w.seed = lastSeed;
  bkEnter('level098', w, 'LEVEL 0.98', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '何もない。匂いも、汚れも、変化もない。' });
  Object.assign(bkL, {  });
}
function updateLevel098(dt) {
  const s = bkTick('level098', dt); if (!s) return;
  setPrompt(useLabel());
}
bkUses('level098', {
  flux: bkAny('明かりが揺らいだ瞬間に壁を抜ける', ['Level 0 η', 'Level 4'], '一瞬だけ、世界がぶれた。'),
  smooth: bkNote('壁を叩く', '音も返らない。傷ひとつ、つかない。'),
});
