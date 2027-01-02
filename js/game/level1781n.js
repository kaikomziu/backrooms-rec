// ---------- Level 178.1η（神々の休憩所） ----------
// ・無限に続く温泉旅館。行いが悪いと、よくない場所へ送られる
// ・入口：Level 118・4848・420.1η ほか ／ 出口：玄関と扉（118・4848・Fantasy・178η ほか多数）
let level1781n = null;

function enterLevel1781n(how) {
  const w = level1781n = buildLevel1781n(levelSeed()); w.seed = lastSeed;
  bkEnter('level1781n', w, 'LEVEL 178.1η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '天井まで引き出しが並んでいる。湯の匂い。「ごゆっくり」と、どこかで声がした。' });
}
function updateLevel1781n(dt) {
  const s = bkTick('level1781n', dt); if (!s) return; const { L, x, y } = s;
  if (x > 22 && y > 22) bkSay('boil', 'ボイラー室は暑い。釜の奥で、火が唸っている。');
  if ((L.drip -= dt) < 0) { L.drip = 7 + Math.random() * 8; blip(330, 1.4, 'sine', .018); }
  setPrompt(useLabel());
}
const q1781Door = (label, to, text) => [label, () => bkGo(to, text)];
bkUses('level1781n', {
  front: ['玄関を出る', () => { const list = [['雪の匂いのするほうへ', 'Level 118'], ['潮の匂いのするほうへ', 'Level 4848'], ['鳥の声のするほうへ', 'Level 41 η']].filter(a => l20Has(a[1])); ask({ name: '玄関', text: '引き戸の外は、開けるたびに違う。', choices: [...list.map(a => a[0]), '戻る'] }).then(i => { if (list[i]) bkGo(list[i][1], '暖簾をくぐった。'); }); }],
  goods: bkTake('売店の品を見る', ['温泉まんじゅう', '手ぬぐい', '和菓子の詰め合わせ', '充電器'], i => `${i}を手に入れた。`, 50),
  bath: ['湯船にゆっくり浸かる', () => ask({ name: '湯船', text: 'どれくらい浸かる？', choices: ['少しだけ', '何時間も', '洗濯をする'] }).then(i => { if (i === 0) toast('体の傷が、ふさがっていく気がした。', 4); else if (i === 1) bkGo('Level 399', '目を閉じているうちに、湯の色がネオンに変わった。'); else if (i === 2) bkGo('Level 42 η', '「それはいけない」と声がした。気づくと、知らない家の浴槽にいた。'); })],
  secret: q1781Door('「秘湯」の案内に沿って進む', 'Level 399', '湯けむりの先が、派手な色に光っていた。'),
  cook: bkNote('厨房を使う', '冷蔵庫は新鮮な食材でいっぱいだ。ひと品こしらえた。'),
  eat: bkNote('宴会場で食べる', '座布団に座って食べた。落ち着いた。'),
  boiler: bkNote('ボイラーの計器を見る', '温度も水の循環も、きちんと保たれている。'),
  game: q1781Door('ゲームコーナーで長く遊ぶ', 'Level 3999', '何度目かのコインで、周りが一面の筐体になった。'),
  rot: q1781Door('傷んだ廊下を進み続ける', 'Level 61 η', '床板の色が変わり、カビの匂いがした。'),
  break: ['備品を壊す', () => ask({ name: '棚', text: '理由もなく壊すと、よくないことが起きそうだ。', choices: ['やめる', '壊す'] }).then(i => { if (i === 1) { if (l20Has('Level 48 η')) bkGo('Level 48 η', '割れる音と一緒に、床が消えた。'); else { doGlitch(1); noiseHit(.8, 'lowpass', 120, 1, .3, .02); toast('宿じゅうの灯りが、こちらを責めるように揺れた。手を引いた。', 5); } } })],
  exit: q1781Door('「出口」の扉を開ける', 'Level 118', '雪の村に出た。'), gate: q1781Door('「通用門」を開ける', 'Level Fantasy', '石畳と、お伽の街並み。'),
  renraku: q1781Door('「連絡通路」を進む', 'Level 178 η', '渡り廊下の先は、見慣れた宿だった。'), back: q1781Door('「裏口」を開ける', 'Level 200 η', '提灯の並ぶ町に出た。'),
  gaibu: q1781Door('「外部連絡通路」を進む', 'Level 420.1 η', '色硝子の光が差した。'), yokan: q1781Door('「洋館連絡通路」を進む', 'Level -753 η', '廊下が石造りに変わった。'),
  office: q1781Door('「執務室」の扉を開ける', 'Level 1216 η', '白いオフィスに出た。'), pantry: q1781Door('厨房の通路の扉を開ける', 'Level 6.1 η', '万国の料理の匂いがした。'),
  talk: bkTalk(['「ここに長く居ると、心が静かになるんですよ」', '「最上階の執務室は、誰でも入れるわけではありません」', '「お湯は、湯船ごとに成分が違います」']),
});
