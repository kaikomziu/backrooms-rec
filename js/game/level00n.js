// ---------- Level 0.0 η（城の見える公園） ----------
// ・道と公園が連なる空間。遠くに黒い城、森の奥に白い扉。
let level00n = null;

function enterLevel00n(how) {
  const w = level00n = buildLevel00n(levelSeed()); w.seed = lastSeed;
  bkEnter('level00n', w, 'LEVEL 0.0 η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '公園のベンチと、黒い城。店はどれも空っぽだ。' });
  Object.assign(bkL, {  });
}
function updateLevel00n(dt) {
  const s = bkTick('level00n', dt); if (!s) return;
  setPrompt(useLabel());
}
bkUses('level00n', {
  house: bkAny('緑の家に入る', ['The Frontrooms', 'Level 7 η'], '緑の扉の先は、別の景色だった。'),
  blue: bkAny('青い穴に入る', ['Level 5 η'], '青さの中を、しばらく落ちた。'),
  white: bkAny('森の奥の白い扉を開ける', ['TH3 SH4DY GR3Y'], '白い扉の向こうは、灰色だった。'),
  bench: bkNote('ベンチに座る', '急に、まぶたが重くなる。……立ち上がったほうがいい。'),
});
