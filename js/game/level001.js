// ---------- Level 0.01（出口のような廊下） ----------
// ・果てしない廊下。目を離すたび、つながり方が変わる。
let level001 = null;

function enterLevel001(how) {
  const w = level001 = buildLevel001(levelSeed()); w.seed = lastSeed;
  bkEnter('level001', w, 'LEVEL 0.01', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '少し薄暗い廊下。さっきと、曲がり角の形が違う。' });
  Object.assign(bkL, {  });
}
function updateLevel001(dt) {
  const s = bkTick('level001', dt); if (!s) return;
  setPrompt(useLabel());
}
bkUses('level001', {
  crawl: bkAny('天井裏の隙間に入る', ['Level 28'], '這って進んだ先は、別の場所だった。'),
  hum: bkAny('蛍光灯のハム音に耳を澄ます', ['Level 0 η'], '気づくと、いつものロビーだった。'),
  long: bkAny('果てまで歩き続ける', ['Level 529', 'Level 221'], '廊下が、ふっと途切れた。'),
});
