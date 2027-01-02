// ---------- Level 1.5η（収容所） ----------
// ・Level 1η の亜階層。外見は収容所、部屋の中は高級な客室。多くの人が休みに来る
// ・入口：Level 1η・107η ほか ／ 出口：エレベーター（6.1η）・黄色い壁（1η・0）・階段（200η）
let level1x5n = null;

function enterLevel1x5n(how) {
  const w = level1x5n = buildLevel1x5n(levelSeed()); w.seed = lastSeed;
  bkEnter('level1x5n', w, 'LEVEL 1.5η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '窓の無いコンクリートの廊下。開いた扉の向こうは、驚くほど立派な部屋だ。' });
}
function updateLevel1x5n(dt) {
  const s = bkTick('level1x5n', dt); if (!s) return; const { L } = s;
  if ((L.drip -= dt) < 0) { L.drip = 8 + Math.random() * 10; noiseHit(.3, 'lowpass', 180, 1, .08, .02); }
  setPrompt(useLabel());
}
bkUses('level1x5n', {
  bed: bkNote('ベッドで休む', '深く眠れた。外の見た目が嘘のようだ。'), food: bkTake('届いた食事をいただく', ['温かいスープ', '焼きたてのパン', '果物の盛り合わせ'], i => `${i}。万国ビュッフェから届いたものらしい。`, 60),
  bath: bkNote('浴室を使う', 'お湯がきちんと出る。'), rest: bkNote('電波を確かめる', '無線がつながる。電気も水道も、どこから来ているのか分からない。'),
  talk: bkTalk(['「見た目はあれだけど、ここが一番落ち着くんだ」', '「この階層には、ちゃんと端があるよ」']),
  lift: ['エレベーターに乗る', () => { const t = l20Has('Level 6.1 η') ? 'Level 6.1 η' : 'Level 6.1'; bkGo(t, '扉が開くと、料理の匂いがした。'); }],
  yellow: ['黄色い壁に体を預ける', () => { const t = l20Has('Level 1 η') && Math.random() < .6 ? 'Level 1 η' : 'Level 0'; bkGo(t, '壁の中へ、沈んだ。'); }],
  stairs: bkDoor('階段を進む', 'Level 200 η', '提灯の並ぶ町に出た。'),
});
