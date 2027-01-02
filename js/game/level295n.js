// ---------- Level 295 η（これ以上ない廊下） ----------
// ・幅の変わる、ホテルのような廊下。灯りのまばらな区間には近づかない。
let level295n = null;

function enterLevel295n(how) {
  const w = level295n = buildLevel295n(levelSeed()); w.seed = lastSeed;
  bkEnter('level295n', w, 'LEVEL 295 η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '空調の音。廊下は、進むたびに少しずつ狭くなる。' });
  Object.assign(bkL, {  });
}
function updateLevel295n(dt) {
  const s = bkTick('level295n', dt); if (!s) return;
  setPrompt(useLabel());
}
bkUses('level295n', {
  green: bkAny('緑色のドアを開ける', ['Level 15 η'], '緑の扉の先へ。'),
  cold: bkAny('寒いほうへ進み続ける', ['Level 24 η'], '息が白くなった。'),
  nuke: bkAny('黄色いマークの扉を開ける', ['Level 76 η'], '重い扉が閉じた。'),
  stain: bkNote('黄色い染みを見る', '目を離すと、消えていた。'),
});
