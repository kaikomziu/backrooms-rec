// ---------- Level 0.12 η（木の家） ----------
// ・ひんやりした木の家。階段の先の廊下と、柵のある庭。
let level012n = null;

function enterLevel012n(how) {
  const w = level012n = buildLevel012n(levelSeed()); w.seed = lastSeed;
  bkEnter('level012n', w, 'LEVEL 0.12 η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '木の匂い。軒先に、干し柿が揺れている。' });
  Object.assign(bkL, {  });
}
function updateLevel012n(dt) {
  const s = bkTick('level012n', dt); if (!s) return;
  setPrompt(useLabel());
}
bkUses('level012n', {
  fence: bkAny('庭の柵を飛び越える', ['Level 429 η', 'Level 0 η'], '柵の向こうに着地すると、景色が変わった。'),
  under: bkAny('階段下の扉を開ける', ['Level 0 η'], '扉の先は、来る前の場所だった。'),
  bath: bkNote('浴槽をのぞく', '黒い、ぬるいものが溜まっている。触らないでおく。'),
});
