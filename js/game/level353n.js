// ---------- Level 353η（肌寒い街） ----------
// ・いつも雨の夜。出口がとても多く「The Exit hub η」とも呼ばれる
// ・入口：Level 8η・178η・30η ほか ／ 出口：通りの両側の扉（13 か所）
let level353n = null;

function enterLevel353n(how) {
  const w = level353n = buildLevel353n(levelSeed()); w.seed = lastSeed;
  bkEnter('level353n', w, 'LEVEL 353η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '雨の音。吐く息が白い。通りの両側に、明るい札の付いた扉が並んでいる。' });
}
function updateLevel353n(dt) {
  const s = bkTick('level353n', dt); if (!s) return; const { L } = s;
  if ((L.drip -= dt) < 0) { L.drip = .9; noiseHit(1.1, 'highpass', 2400, 1, .025, .2); }
  if (L.t > 25 && !L.umbrella) bkSay('cold', '体が冷えてきた。傘立てに、ビニール傘があった。');
  setPrompt(useLabel());
}
const q353Door = (label, to, text) => [label, () => bkGo(to, text)];
bkUses('level353n', {
  umbrella: ['ビニール傘を差す', () => { bkL.umbrella = 1; level353n.rain.off = true; toast('傘を差した。雨が、傘の上で鳴っている。', 4); }],
  rest: q353Door('レストランに入る', 'Level 6.1 η', '温かい料理の匂いがした。'), play: q353Door('「プレイルーム」の扉を開ける', 'Level 4 η', '子供向けの音楽が聞こえた。'),
  green: q353Door('緑の茂る奥へ歩く', 'Level 5 η', '雨音が、葉を打つ音に変わった。'), break: q353Door('「破壊」と書かれた扉を開ける', 'Level 6 η', '壊れかけた街に出た。'),
  stair8: q353Door('「8」の階段を下りる', 'Level 8 η', '雨の音が、頭の上へ遠ざかった。'), swing: q353Door('ブランコの落書きに体を預ける', 'Level 9 η', '壁を抜けると、雨の公園だった。'),
  mount: q353Door('「山道」の看板をくぐる', 'Level 13 η', '冷たい山の空気がした。'), maple: q353Door('紅葉の形の扉を開ける', 'Level 16 η', '赤い葉が舞いこんできた。'),
  train: q353Door('電車の印の道を進む', 'Level 20 η', '発車のベルが聞こえた。'), speaker: q353Door('スピーカーを壊す', 'Level 30 η', '割れた奥から、話し声があふれた。'),
  safe: q353Door('金庫をこじ開けようとする', 'Level 42 η', '目を上げると、夕方の住宅街だった。'), poster: q353Door('落書きのポスターに体を預ける', 'Level 43 η', '狭い路地の奥へ抜けた。'),
  yellow: q353Door('黄色い通路を進む', 'Level 0', '蛍光灯の唸りが、戻ってきた。'),
});
