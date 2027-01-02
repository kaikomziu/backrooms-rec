// ---------- Level 46（砂漠の遺跡） ----------
// ・夜の砂漠と遺跡。昼は焼けるように暑く、夜は凍える。
let level46 = null;

function enterLevel46(how) {
  const w = level46 = buildLevel46(levelSeed()); w.seed = lastSeed;
  bkEnter('level46', w, 'LEVEL 46', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '乾いた風。遺跡の陰に、たき火の跡がある。' });
  Object.assign(bkL, {  });
}
function updateLevel46(dt) {
  const s = bkTick('level46', dt); if (!s) return;
  setPrompt(useLabel());
}
bkUses('level46', {
  oasis: bkAny('オアシスに飛び込む', ['Level α', 'Level 7'], '水の先に、浜が見えた。'),
  office: bkAny('遺跡の中のオフィスの扉を開ける', ['Level 4'], '扉の先には、蛍光灯があった。'),
  float: bkAny('砂の浮島に登る', ['Level 149'], '足元の砂が、空へ持ち上がった。'),
  warm: bkNote('たき火にあたる', '指先に、感覚が戻ってくる。'),
});
