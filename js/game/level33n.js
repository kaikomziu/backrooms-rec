// ---------- Level 33 η（夏は再び） ----------
// ・打ち捨てられた雑居ビルが、網の目のように続く。窓の外は真夏の光。
let level33n = null;

function enterLevel33n(how) {
  const w = level33n = buildLevel33n(levelSeed()); w.seed = lastSeed;
  bkEnter('level33n', w, 'LEVEL 33 η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '蒸した空気と、日なたの匂い。どこかで工事の音がする。' });
  Object.assign(bkL, {  });
}
function updateLevel33n(dt) {
  const s = bkTick('level33n', dt); if (!s) return;
  setPrompt(useLabel());
}
bkUses('level33n', {
  work: bkAny('工事の音がする部屋を調べる', ['Level 1', 'Level 11'], '足場を抜けると、音はやんだ。'),
  note: bkNote('張り紙を読む', '「夏」とだけ書かれている。'),
});
