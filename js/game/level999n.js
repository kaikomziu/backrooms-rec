// ---------- Level 999 η（旅の終わりの土地） ----------
// ・草原、丘の村、雪山と、気候の違う土地がゆるやかに続く。
let level999n = null;

function enterLevel999n(how) {
  const w = level999n = buildLevel999n(levelSeed()); w.seed = lastSeed;
  bkEnter('level999n', w, 'LEVEL 999η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '暖かい風。丘の村と、遠くの雪山。ここには、どんな気候もある。' });
  Object.assign(bkL, {  });
}
function updateLevel999n(dt) {
  const s = bkTick('level999n', dt); if (!s) return;
  setPrompt(useLabel());
}
bkUses('level999n', {
  onward: bkAny('それでも旅を続ける', ['Level 420 η', 'Level 3645 η'], '振り返りながら、歩き出した。'),
  stay: bkNote('焚火のそばに座る', '旅はここで終わりでいい、と思える。どうしてここから出たいなどと思うのだろう。'),
  fruit: bkTake('実った果物をもぐ', ['桃', '葡萄', '林檎'], i => `${i}は、よく熟れていた。`, 45),
});
