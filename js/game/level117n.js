// ---------- Level 117 η（最後に居た場所の気候） ----------
// ・ここへ来る直前の場所の気候を映す、自然の広がり。
let level117n = null;

function enterLevel117n(how) {
  const w = level117n = buildLevel117n(levelSeed()); w.seed = lastSeed;
  bkEnter('level117n', w, 'LEVEL 117η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '覚えのある湿り気と匂い。……ここは、あの日の天気をしている。' });
  Object.assign(bkL, {  });
}
function updateLevel117n(dt) {
  const s = bkTick('level117n', dt); if (!s) return;
  setPrompt(useLabel());
}
bkUses('level117n', {
  fog: bkAny('霧の中をさまよう', ['Level -667 η'], '霧が晴れると、別の場所だった。'),
  nature: bkAny('しばらく放浪する', ['Level 16 η', 'Level 3645 η', 'Level 543 η'], '草を分けて歩くうちに、景色が移った。'),
  note: bkAny('鳥の様子を書き留める', ['Level 555 η'], '書き終えて顔を上げると、傍らに本があった。'),
  bird: bkNote('水辺の鳥を見る', '大きな鳥が、じっと水面を見ている。'),
  kinoko: bkNote('茸を見る', '赤い茸。……口に入れるのはやめた。'),
});
