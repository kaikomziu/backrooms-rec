// ---------- Level 420.1η（ユーラシアの屋敷） ----------
// ・安全な屋敷。札の付いた扉が、いろいろな階層へ通じている
// ・入口：Level 14η・6.1η ほか ／ 出口：420η への門と、各部屋の扉
let level4201n = null;

function enterLevel4201n(how) {
  const w = level4201n = buildLevel4201n(levelSeed()); w.seed = lastSeed;
  bkEnter('level4201n', w, 'LEVEL 420.1η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '乾いた風と香辛料の匂い。色硝子の光が、床に落ちている。' });
}
function updateLevel4201n(dt) {
  const s = bkTick('level4201n', dt); if (!s) return; const { L, y } = s;
  if (y > 25) bkSay('doors', '扉のひとつひとつに、行き先の札が掛かっている。');
  if ((L.drip -= dt) < 0) { L.drip = 5 + Math.random() * 6; blip(520 + Math.random() * 300, 1.2, 'sine', .018); }
  setPrompt(useLabel());
}
const l4201Door = (label, to, text) => [`「${label}」の扉を開ける`, () => bkGo(to, text)];
bkUses('level4201n', {
  fountain: bkNote('泉の水を飲む', '冷たくて、少し甘い。'),
  bench: ['長椅子に座る', () => { cam.h = .4; setTimeout(() => { cam.h = .5; }, 4000); glitch = 0; toast('色硝子の影が、ゆっくり動くのを眺めた。', 4.5); }],
  dining: bkTake('食堂で食事をする', ['焼きたての平たいパン', '香辛料の煮込み', '果物の盛り合わせ'], i => `${i}をいただいた。いつの間にか、また並んでいる。`),
  library: bkNote('本を開く', ['哲学の本。書き込みがある。', 'どこかのゲームの攻略本だ。', '読めない言葉の伝記。挿絵がきれいだ。']),
  living: bkNote('居間でくつろぐ', '戸棚には絵本とおもちゃ。誰かの笑い声が、遠くでした。'),
  talk: bkTalk(['「ここの出口は、たいてい安全ですよ」', '「食べ物は部屋が直るときに、また増えます」', '「札をよく読んでから開けてください」']),
  d4n: l4201Door('子供部屋', 'Level 4 η', '扉の向こうに、見覚えのある部屋があった。'),
  d5n: l4201Door('広場', 'Level 5 η', '石畳を踏んだと思ったら、景色が変わった。'),
  d61: l4201Door('大食堂', 'Level 6.1 η', '料理の匂いと、人のざわめき。'),
  d13: l4201Door('山の部屋', 'Level 13 η', '冷たい山の空気が流れこんできた。'),
  d14: l4201Door('野営の間', 'Level 14 η', '土と葉の匂いがした。'),
  d16: l4201Door('秋の庭園', 'Level 16 η', '赤い葉が、足もとに舞いこんだ。'),
  d23: l4201Door('礼拝堂', 'Level 23 η', '静かな光の中へ出た。'),
  d93: l4201Door('キノコ狩り', 'Level 93 η', '湿った土の匂い。傘を広げたキノコが見えた。'),
  d519: l4201Door('弓道場', 'Level 519 η', '磨かれた板の匂いがした。'),
  portal: bkDoor('光の門をくぐる', 'Level 420 η', '光の膜を抜けると、草の匂いがした。'),
});
