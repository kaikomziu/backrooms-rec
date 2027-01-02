// ---------- Level 0.7（狭い通路） ----------
// ・どこまでも続く狭い通路。傷んだ壁。「左へ曲がれ」の放送。
let level07 = null;

function enterLevel07(how) {
  const w = level07 = buildLevel07(levelSeed()); w.seed = lastSeed;
  bkEnter('level07', w, 'LEVEL 0.7', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '息が詰まるほど狭い。雑音まじりの声が、左へ曲がれと言う。' });
  Object.assign(bkL, {  });
}
function updateLevel07(dt) {
  const s = bkTick('level07', dt); if (!s) return;
  setPrompt(useLabel());
}
bkUses('level07', {
  left: bkAny('放送を無視して右へ曲がる', ['Level 0 η'], '右の角を曲がると、黄色い部屋に出た。'),
  signal: bkAny('周波数が合うのを待って扉を開ける', ['Level 1', 'Level 2'], '雑音が止み、扉が開いた。'),
  radio: bkNote('壊れていない機械を見る', '「その場で待て。周波数を調整中」。触らないでおく。'),
});
