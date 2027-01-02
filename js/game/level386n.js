// ---------- Level 386 η（乗り換え通路） ----------
// ・ホームも出口もない地下鉄の通路。案内板は、あてにならない。
let level386n = null;

function enterLevel386n(how) {
  const w = level386n = buildLevel386n(levelSeed()); w.seed = lastSeed;
  bkEnter('level386n', w, 'LEVEL 386 η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '遠くで発車メロディー。時計の針は、止まったままだ。' });
  Object.assign(bkL, {  });
}
function updateLevel386n(dt) {
  const s = bkTick('level386n', dt); if (!s) return;
  setPrompt(useLabel());
}
bkUses('level386n', {
  sign: bkAny('古い路線名の表示に従う', ['Level 3 η'], '表示のとおりに曲がると、空気が変わった。'),
  voice: bkAny('知らない言葉の放送を追う', ['Level 202 η'], '声は、足元から聞こえていた。'),
  walk: bkAny('休まず歩き続ける', ['Level 8 η'], 'いつのまにか、古い地下道だった。'),
  board: bkNote('乗り換え案内を読む', '矢印どおりに進むと、この看板に戻ってくる。'),
});
