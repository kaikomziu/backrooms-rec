// ---------- Level 203 η（炬燵の中） ----------
// ・橙の光の、布と支柱の通路。ひどく暑い。
let level203n = null;

function enterLevel203n(how) {
  const w = level203n = buildLevel203n(levelSeed()); w.seed = lastSeed;
  bkEnter('level203n', w, 'LEVEL 203η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '橙色の光。炬燵の中のような匂いと熱。長くは居られない。' });
  Object.assign(bkL, { hot: 30 });
}
function updateLevel203n(dt) {
  const s = bkTick('level203n', dt); if (!s) return;
  const { L } = s;
  fxFilter = L.t > 25 ? 'saturate(1.3) blur(' + Math.min(1.2, (L.t - 25) / 40).toFixed(2) + 'px)' : ''; if ((L.hot -= dt) < 0) { L.hot = 26; toast('喉が焼ける。早く出ないと。', 3); }
  setPrompt(useLabel());
}
bkUses('level203n', {
  rug: bkAny('緑色のラグをすり抜ける', ['Level 117 η'], 'ラグの下に、草の匂いがした。'),
  melt: bkAny('橙の光に身を任せる', ['Level ZH 336', 'Level 336 η'], '光に溶けて、冷たい夜の空気に変わった。'),
  crawl: bkAny('布のすき間をくぐる', ['Level 204 η'], '布の先へ出た。'),
  water: bkTake('落ちている缶を拾う', ['ぬるい水'], i => `${i}を飲んだ。少しだけ楽になる。`, 45),
});
