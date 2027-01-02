// ---------- Level 30η（スピーカールーム） ----------
// ・部屋に入ると、スピーカーから誰かの声。お腹も空かない
// ・入口：Level 8η・178η ほか ／ 出口：扉（178η・420.1η・-753η・966η）・階段（42η・420η・8η）・排気口（8η）・雨音のスピーカー（353η）
let level30n = null;

function enterLevel30n(how) {
  const w = level30n = buildLevel30n(levelSeed()); w.seed = lastSeed;
  bkEnter('level30n', w, 'LEVEL 30η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '壁という壁が、スピーカーだ。どこかの部屋から、話し声がする。' });
  bkL.ch = 0;
}
const Q30_SAY = [['古いテレビの音：「……それでは、明日のお天気です」', '古いテレビの音：歌番組の拍手。'], ['表の世界の誰か：「ごはんできたよ、降りておいで」', '表の世界の誰か：「うん、また電話するね」'], ['裏側の誰か：「水はまだある。大丈夫、まだある」', '裏側の誰か：「この声、聞こえてる人いる？」'], ['舞台の台詞：「あの灯りが消える前に、帰りましょう」', '舞台の台詞：「わたしは、ここで待っています」']];
function updateLevel30n(dt) {
  const s = bkTick('level30n', dt); if (!s) return; const { L, x, y } = s, inRoom = (x % 8) > 3 && (x % 8) < 7 && (y % 8) > 3 && (y % 8) < 7;
  if ((L.drip -= dt) < 0) { L.drip = inRoom ? 7 : 12;
    for (let i = 0; i < 6; i++) setTimeout(() => blip(170 + Math.random() * 190, .11, 'triangle', inRoom ? .05 : .012), i * 130);
    if (inRoom && L.ch === 2 && Math.random() < .22) { noiseHit(.9, 'bandpass', 1500, 3, .22, .03); blip(880, .8, 'sawtooth', .05); toast('裏側の誰かの断末魔が、途中で切れた。……すぐに、別の人の声に変わった。', 4.5); }
    else if (inRoom) toast(Q30_SAY[L.ch][Math.random() * 2 | 0], 4); }
  setPrompt(useLabel());
}
bkUses('level30n', {
  switch: ['音声を切り替える', () => { bkL.ch = (bkL.ch + 1) % 4; bkL.drip = .4; noiseHit(.5, 'bandpass', 1800, 1, .08, .02); toast(['テレビ放送', '表の世界の声', '裏側の声', '舞台の声'][bkL.ch] + 'に切り替わった。', 2.5); }],
  wood: bkDoor('木のドアを開ける', 'Level 178 η', '廊下の先に、宿の明かりがあった。'),
  ornate: bkDoor('豪華な装飾のドアを開ける', 'Level 420.1 η', '色硝子の光が差した。'),
  stone: bkDoor('石のドアを開ける', 'Level -753 η', '湯気の匂いがした。'),
  white: bkDoor('白い廊下を歩く', 'Level 966 η', '声が遠ざかり、石畳の中庭に出た。'),
  up: ['階段を上る', () => {
    const list = [['踊り場の左', 'Level 42 η'], ['踊り場の右', 'Level 420 η'], ['踊り場の奥', 'Level 15 η']].filter(a => l20Has(a[1]));
    ask({ name: '上り階段', text: '途中の踊り場で、道が分かれている。', choices: [...list.map(a => a[0]), '戻る'] }).then(i => { if (list[i]) bkGo(list[i][1], '上りきると、スピーカーの音がやんだ。'); });
  }],
  down: bkDoor('階段を下りる', 'Level 8 η', 'コンクリートの匂いが濃くなった。'),
  vent: bkDoor('排気口をくぐる', 'Level 8 η', '狭い管を抜けると、灰色の通路だった。'),
  rain: ['雨音のするスピーカーを壊す', () => bkGo('Level 353 η', '板が割れると、中から本物の雨が吹きこんだ。')],
});
