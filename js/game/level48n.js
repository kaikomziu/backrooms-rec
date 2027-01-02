// ---------- Level 48η（和室の残影） ----------
// ・北へ進むほど部屋が朽ちていく。影は何かをしている姿のまま止まっている
// ・入口：Level 8η・178.1η ほか ／ 出口：最奥（399η）・掛け軸（43η）・鏡（49η）・床の穴（665η）・冷たい扉（42.1η）
let level48n = null;

function enterLevel48n(how) {
  const w = level48n = buildLevel48n(levelSeed()); w.seed = lastSeed;
  bkEnter('level48n', w, 'LEVEL 48η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '暗い和室。北の障子の向こうにも、同じ部屋。その向こうにも。' });
  Object.assign(bkL, { depth: 0, ry: cam.y });
}
function updateLevel48n(dt) {
  const s = bkTick('level48n', dt); if (!s) return; const { L } = s;
  // 区画を送り返されたら、1 区画（4 部屋）ぶん奥か手前へ進んだと数える
  const d = cam.y - L.ry; L.ry = cam.y; if (d > BK_P / 2) L.depth++; else if (d < -BK_P / 2) L.depth = Math.max(0, L.depth - 1);
  lightLevel = Math.max(.35, 1 - L.depth * .12);
  if (L.depth === 2) bkSay('d2', '柱が軋む。畳にカビが浮いてきた。');
  if (L.depth === 4) bkSay('d4', '影が、動いている。さっきまで止まっていたのに。');
  if (L.depth >= 6) { L.depth = 0; lightLevel = 1; bkGo('Level 399', '朽ちきった家の最奥の障子を開けると、色とりどりの光があふれた。'); }
  if ((L.drip -= dt) < 0) { L.drip = 5 + Math.random() * 9 - Math.min(4, L.depth); noiseHit(.5, 'bandpass', 240, 8, .08 + L.depth * .02, .05); }
  setPrompt(useLabel());
}
bkUses('level48n', {
  shadow: bkNote('影を見る', ['家事をしている格好のまま、止まっている。', '本を読む姿勢の影。こちらに興味が無いようだ。', '子供の背丈の影が、何かで遊んでいる形のまま固まっている。']),
  scroll: ['掛け軸に体を預ける', () => bkGo('Level 43 η', '軸の裏へ、すり抜けた。')], mirror: ['古い鏡をのぞく', () => bkGo('Level 49 η', '鏡の中の部屋に立っていた。')],
  hole: ['床の穴に落ちる', () => ask({ name: '床の穴', text: '底は見えない。', choices: ['離れる', '落ちる'] }).then(i => { if (i === 1) bkGo('Level 665 η', '畳の縁をつかまずに、身を任せた。'); })],
  cold: ['冷気の流れこむ扉を開ける', () => bkGo('Level 42.1 η', '息が白くなった。')],
  book: bkNote('古い本を読む', '明治のころの文章だ。半分しか読めない。'), toy: bkNote('積み木を見る', '触ったばかりのように、ほこりが無い。'),
});
