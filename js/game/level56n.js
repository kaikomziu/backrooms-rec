// ---------- Level 56η（駄菓子屋） ----------
// ・いつも正午の、駄菓子屋の並ぶ通り
// ・入口：Level 8η・📦η ／ 出口：食事処（6.1η）・宿屋（178η）・古びた店（Fantasy）・弓道場（519η）・マンホール（8η・64η）・包み紙の番号（107η）
let level56n = null;

function enterLevel56n(how) {
  const w = level56n = buildLevel56n(levelSeed()); w.seed = lastSeed;
  bkEnter('level56n', w, 'LEVEL 56η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '甘い匂い。通りの両側に、駄菓子屋がどこまでも続いている。' });
}
function updateLevel56n(dt) {
  const s = bkTick('level56n', dt); if (!s) return; const { L, x } = s;
  if (L56_SHOP(x | 0)) bkSay('price', '値札はあるのに、店の人はお金を受け取る箱を指さすだけだ。');
  if ((L.drip -= dt) < 0) { L.drip = 7 + Math.random() * 9; blip(1500 + Math.random() * 700, .5, 'sine', .025); }
  setPrompt(useLabel());
}
bkUses('level56n', {
  candy: bkTake('駄菓子をもらう', ['串に刺さった菓子', '丸い飴', 'きなこの棒', '小さなラムネ', 'もう売っていないはずのガム'], i => `${i}を食べた。なつかしい味がする。`, 60),
  ice: bkTake('アイスを取る', ['ソーダ味の棒アイス', 'カップのかき氷', '最中のアイス'], i => `${i}を食べた。頭がきんとした。`, 90),
  jar: bkTake('瓶の菓子をつまむ', ['甘納豆', 'かりんとう', '小さな煎餅'], i => `${i}をつまんだ。`, 60),
  talk: bkTalk(['「ここはずっとお昼だよ」', '「お菓子の味は、食べる人によって変わるんだって」', '「マンホールは、地下の通路につながってる」']),
  all: bkDoor('「食べ放題・お食事処」に入る', 'Level 6.1 η', '中は思いがけず広く、湯気が立っていた。'),
  inn: bkDoor('「宿屋」の戸を開ける', 'Level 178 η', '帳場の奥で、時計が鳴った。'),
  old: bkDoor('古びた店に入る', 'Level Fantasy', '店の奥の戸の先に、見たことのない空があった。'),
  kyudo: bkDoor('「弓道場」の戸を開ける', 'Level 519 η', '磨かれた板の匂いがした。'),
  manhole: ['マンホールを開ける', () => {
    const list = [['横の管を進む', 'Level 8 η'], ['下の暗がりへ', 'Level 64 η']].filter(x => l20Has(x[1]));
    ask({ name: 'マンホール', text: '下に、はしごと通路が見える。', choices: [...list.map(x => x[0]), 'やめる'] }).then(i => { if (list[i]) bkGo(list[i][1], '蓋を閉めると、昼の光が消えた。'); });
  }],
  wrapper: ['包み紙の番号に電話する', () => bkGo('Level 107 η', '呼び出し音のあと、焼き菓子の匂いが受話器から流れてきた。')],
});
