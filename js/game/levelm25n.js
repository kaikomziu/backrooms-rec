// ---------- Level -25η（裏住宅地域） ----------
// ・敵対的な存在は、入ろうとした時点で消える。物資も多く、長く休める
// ・出口：古城（66η）・浮かぶ島の絵（256η）・廃病院（Level 14）・屋敷の通路（420.1η）・各エレベーター
let levelm25n = null;

function enterLevelm25n(how) {
  const w = levelm25n = buildLevelm25n(levelSeed()); w.seed = lastSeed;
  bkEnter('levelm25n', w, 'LEVEL -25η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '晴れた住宅街。涼しくて、静かだ。ここには、怖いものが入ってこられないらしい。' });
}
function updateLevelm25n(dt) {
  const s = bkTick('levelm25n', dt); if (!s) return; const { L } = s;
  if ((L.drip -= dt) < 0) { L.drip = 2.5 + Math.random() * 4; for (let k = 0; k < 2; k++) setTimeout(() => blip(2800 + Math.random() * 900, .05, 'sine', .012), k * 150); }
  setPrompt(useLabel());
}
bkUses('levelm25n', {
  castle: bkDoor('「ワールド-2 レベル-6」の古城に入る', 'Level 66 η', '石の門をくぐった。'), paint: bkDoor('浮かぶ島の絵の裏へ進む', 'Level 256 η', '隠し通路の先は、空だった。'),
  hosp1: bkDoor('「Level 14 (1)」の廃墟に入る', 'Level 14', '消毒液と、かびの匂い。'), hosp3: bkDoor('「Level 14 (3)」の廃墟に入る', 'Level 14', '暗い病棟の廊下に立っていた。'),
  office: ['「xNTJ 専用オフィス」のエレベーターに乗る', () => bkGo('Level 1216 η', '扉が静かに閉まった。')], shop: ['「裏商業地域」のリフトに乗る', () => bkGo('Level -5 η', 'リフトが、ゆっくり下りた。')],
  cellar: ['「🛅🛅🛅」の地下エレベーターに乗る', () => bkGo('Level -1.5 η', '地下へ。')], manor: ['「ユーラシアの屋敷」の連絡通路へ', () => bkGo('Level 420.1 η', '色硝子の光が差した。')],
  risk: ['"Risk or Ennui Room" の扉を開ける', () => bkGo('Level 750 η', '戻れないかもしれない部屋だ。')],
  friend: bkTalk(['青い面の人が、軽く手を上げた。「いい天気ですね」', '「ここには、追ってくるものは来られませんよ」', '「家の中の物は、自由に使ってください」']),
  faceless: bkNote('顔の無い人を見る', '庭の向日葵に水をやっている。こちらには構わない。'),
});
