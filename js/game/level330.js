// ---------- Level 330（生ぬるいホテル） ----------
// ・ぬるいプールのある客室と長い廊下、外は夜の草原と海
// ・入口：Level 37・-206 ／ 出口：水色の扉（37）・"Hotel Office"（4）・和風の家（178η）・夜景（11・拡張都市 η）
let level330 = null;

function enterLevel330(how) {
  const w = level330 = buildLevel330(levelSeed()); w.seed = lastSeed;
  bkEnter('level330', w, 'LEVEL 330', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '塩素と香水の匂い。ぬるい水面が、暗い天井に光を返している。' });
}
function updateLevel330(dt) {
  const s = bkTick('level330', dt); if (!s) return; const { L, x, y } = s, wet = V330_POOL(x | 0, y | 0);
  moveMul = wet ? .6 : 1;
  if (wet) bkSay('nost', '生ぬるい。水に浸かっていると、帰れない場所を思い出す。');
  if (y > 21) bkSay('out', 'ホテルの外は草原だった。波の音がする。');
  if ((L.drip -= dt) < 0) { L.drip = 4 + Math.random() * 3; noiseHit(1.2, 'lowpass', y > 21 ? 500 : 900, 1, y > 21 ? .06 : .02, .3); }
  setPrompt(useLabel());
}
bkUses('level330', {
  pool: bkNote('水に手を入れる', '体温に近いぬるさ。いつまでも触っていたくなる。'),
  bed: bkNote('ベッドで休む', '清潔なシーツ。かすかに音楽が聞こえる。'),
  sofa: ['ソファに座る', () => { cam.h = .4; setTimeout(() => { cam.h = .5; }, 4000); glitch = 0; toast('深く沈みこんだ。時計は無い。', 4); }],
  kitchen: bkTake('台所を探す', ['焼き菓子', 'スナック菓子', '即席の麺', 'アーモンドウォーター'], i => `${i}があった。`),
  vend: bkTake('自販機のボタンを押す', ['冷たい水', '甘い炭酸', '温かいお茶'], i => `${i}が落ちてきた。お金は要らなかった。`, 45),
  fount: bkNote('水を飲む', '水までぬるい。'),
  room: bkNote('客室の扉を開ける', ['同じような部屋に、同じようなプール。', '鍵がかかっている。', '中は暗くて、水の音だけがした。']),
  office: ['“Hotel Office” の扉を開ける', () => bkGo('Level 4', '事務所の奥の戸を抜けると、乾いたオフィスだった。')],
  tile: bkDoor('水色の扉を開ける', 'Level 37', '床のタイルが、明るい白に変わっていった。'),
  wahouse: bkDoor('和風の家に上がる', 'Level 178 η', '畳の匂い。帳場の明かりが見えた。'),
  chair: bkNote('海辺の椅子に座る', '潮は、ゆっくり満ちてくる。'),
  sea: ['遠くの夜景を目指す', () => {
    const list = [['西の高層ビル', 'Level 11'], ['東の明るい街', 'The Backrooms Expansion City η']].filter(x => l20Has(x[1]));
    ask({ name: '夜景', text: '水平線に、街の明かりが見える。', choices: [...list.map(x => x[0]), 'やめる'] }).then(i => { if (list[i]) bkGo(list[i][1], '明かりに向かって歩き続けた。いつの間にか、舗装の上にいた。'); });
  }],
});
