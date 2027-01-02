// ---------- Level 200η（完璧なる世界） ----------
// ・花の丘と森と白い街。痛みも飢えもない。遠くに「特異点」の山が光る
// ・入口：Level 6.1η・8η・14η・20η ／ 出口：街の駅の高速列車・地下鉄（拡張都市 η）・門（420η）
let level200n = null;

function enterLevel200n(how) {
  const w = level200n = buildLevel200n(levelSeed()); w.seed = lastSeed;
  const L = bkEnter('level200n', w, 'LEVEL 200η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '風は暖かく、疲れも、痛みも、どこかへ消えていた。遠くに、四角い山が光っている。' }); L.line = 0;
}
function updateLevel200n(dt) {
  const s = bkTick('level200n', dt); if (!s) return; const { y } = s;
  if (y < 15) bkSay('city', '白い街だ。誰も急いでいない。');
  setPrompt(useLabel());
}
const V200N_LINE = ['Level 420 η', 'Level 519 η', 'Level 966 η', 'Level 20 η', 'Level -753 η'];
bkUses('level200n', {
  to19n: bkAny('南の島への転移ゲートに入る', ['Level 19 η'], '潮の匂いがした。'),
  flowers: bkNote('花を眺める', '摘んでも、次の朝にはまた咲いているそうだ。'),
  forest: bkNote('木にもたれる', '深く息をする。何も、急ぐことはない。'),
  fountain: bkNote('噴水の水を飲む', '冷たくて、ほんのり甘い。'),
  market: bkTake('市場の果物をもらう', ['桃', 'ぶどう', 'まだ温かいパン'], i => `${i}を手渡された。お金はいらないと言う。`),
  talk: bkTalk(['「特異点は、望むだけの力をくれるんですよ」', '「今日は畑で、明日は配信をします」', '「遊牧のみんなは、丘の向こうにいますよ」', '「急がなくていい。時間は、いくらでもあるので」']),
  camp: bkNote('テントを訪ねる', '焚き火の跡と、敷物。狩りに出ているようだ。'),
  sign: bkNote('道しるべを読む', '「北：特異点　西：地下鉄　東：駅」と刻まれている。'),
  train: ['高速列車に乗る', (s, L) => { const list = V200N_LINE.filter(n => l20Has(n)); const to = list[L.line++ % list.length]; bkGo(to, '扉が閉まり、景色が光の筋になって流れた。'); }],
  subway: bkDoor('地下鉄へ下りる', 'The Backrooms Expansion City η', '階段の下に、静かな地下の通りが延びていた。'),
  g420: bkDoor('門をくぐる', 'Level 420 η', '光の膜を抜けると、草の匂いがした。'),
});
