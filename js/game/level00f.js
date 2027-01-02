// ---------- Level 0.0（見覚えのあるアパート） ----------
// ・なぜか懐かしいアパート。安全な部屋。
let level00f = null;

function enterLevel00f(how) {
  const w = level00f = buildLevel00f(levelSeed()); w.seed = lastSeed;
  bkEnter('level00f', w, 'LEVEL 0.0', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '来たことはないのに、帰ってきた気がする。' });
  Object.assign(bkL, {  });
}
function updateLevel00f(dt) {
  const s = bkTick('level00f', dt); if (!s) return;
  setPrompt(useLabel());
}
bkUses('level00f', {
  out: bkAny('玄関の扉を開ける', ['Level 0 η'], '扉の外は、黄色い廊下だった。'),
  photo: bkNote('棚の写真立てを見る', '写っている人の顔は、ぼやけている。なのに、知っている気がする。'),
  floor: bkNote('階段の表示を見る', '6 階建て。どの階も、同じ間取りだ。'),
});
