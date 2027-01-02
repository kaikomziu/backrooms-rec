// ---------- Level 77.01η（NEON MALL） ----------
// ・Level 77η の亜階層。踊り場・遊戯場・病院・プール・店がそろう
// ・入口：Level 77.1η ほか ／ 出口：通用門（77η）・「出口」（多数）・酔いつぶれる（6η）
let level7701n = null;

function enterLevel7701n(how) {
  const w = level7701n = buildLevel7701n(levelSeed()); w.seed = lastSeed;
  bkEnter('level7701n', w, 'LEVEL 77.01η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '桃色のネオンと、低く響く音楽。追われる心配がなくなったような、妙な安心がある。' });
  Object.assign(bkL, { drink: 0 });
}
function updateLevel7701n(dt) {
  const s = bkTick('level7701n', dt); if (!s) return; const { L } = s;
  if ((L.drip -= dt) < 0) { L.drip = .5; noiseHit(.12, 'lowpass', 110, 2, .1, .004); }
  setPrompt(useLabel());
}
const Q7701_OUT = ['Level 11', 'Level 450', 'Level Fantasy', 'Level 200 η', 'Level 234 η', 'Level 256 η', 'Level 339 η', 'Level 420 η', 'Level 420.1 η', 'Level 966 η', 'The Backrooms Expansion City η'];
bkUses('level7701n', {
  dance: bkNote('踊る', '体が勝手に動く。時間を忘れそうになる。'), host: bkTalk(['「いらっしゃい！　初めて？」', '「踊ってもいいし、ただ座っていてもいいんだよ」', '「上のラウンジは、今日はやめておいたら？」']),
  game: bkNote('ゲーム機で遊ぶ', '見たことのないほど速い機械だ。Level 420η で作られたゲームも入っている。'), pool: bkNote('水に手を入れる', 'ぬるい水。体の汚れが、すっと落ちた。'),
  mall: bkTake('店の品物を買う', ['本', '日用品', '上着', '玩具', '菓子'], i => `「Neon Card」で${i}を買った。`, 30), clinic: bkNote('診てもらう', '青い光を当てられた。傷の痛みが消えた。'),
  vend: ['自販機の飲み物を飲む', () => { const L = bkL; rustle(); if (++L.drink >= 4) return ask({ name: '飲みすぎ', text: '足もとがふわふわする。', choices: ['水を飲んで休む', '廊下で横になる'] }).then(i => { L.drink = 0; if (i === 1) bkGo('Level 6 η', '目を覚ますと、夜の路上だった。'); }); toast('色の変わる飲み物。甘くて、少し酔う。', 3.5); }],
  staff: ['「通用門」の扉を開ける', () => bkGo('Level 77 η', '光の街に出た。')],
  exit: ['「出口」の扉を開ける', () => { const list = Q7701_OUT.filter(n => l20Has(n)); bkGo(list[Math.random() * list.length | 0], '扉の先は、別の場所だった。'); }],
  corridor: bkNote('廊下をのぞく', '紫の灯りの廊下が続く。音楽が遠くなる。'),
});
