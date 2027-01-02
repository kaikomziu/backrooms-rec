// ---------- Level 20.2η（洞門駅） ----------
// ・長いトンネルの駅。時刻表は当てにならず、いろいろな列車が来る
// ・入口：Level 20η・20.1η で眠る ／ 出口：列車（多数）・非常階段（危険）
let level20x2n = null;

// [行き先の表示, 種別, 到着する階層の候補]
const Q202_TRAINS = [
  ['札幌', '特急', ['Level 42.1 η']], ['奉天', '特急', ['Level 11', 'Level 111 η', 'Level 693 η']], ['新京', '特急', ['The Backrooms Expansion City η']], ['仙台', '特急', ['Level 76 η', 'Level 100 η']], ['いわき', '特急', ['Level 628 η', 'Level 18 η']], ['下田', '特急', ['Level 57 η']], ['別府', '特急', ['Level 399']],
  ['金沢', '急行', ['Level 42 η']], ['サマラ', '急行', ['Level 420 η', 'Level 420.1 η']], ['ルテティア', '急行', ['Level 77.1 η', 'Level -753 η']], ['飯田', '急行', ['Level 5 η']], ['ソルトレイク', '急行', ['Level 23 η']], ['ザコパネ', '準急', ['Level 519 η', 'Level 77 η', 'Level 966 η']],
  ['大垣', '特別快速', ['Level 42 η']], ['大阪', '新快速', ['Level 178 η']], ['姫路', '新快速', ['Level 73 η']], ['富山', '快速', ['Level 6.1 η', 'Level 13 η', 'Level 77 η', 'Level 420 η']], ['名古屋', '快速', ['Level 450']], ['鳥羽', '快速', ['Level 37', 'Level 35 η']], ['つくば', '快速', ['Level 188']], ['クラコフ', '快速', ['Level 66 η']],
  ['信濃町', '普通', ['Level 23.1 η']], ['舞浜', '普通', ['Level 4 η', 'Level 77.1 η']], ['八草', '普通', ['Level 178.1 η']], ['北千住', '普通', ['Level 339 η']], ['岸里玉出', '普通', ['Level 6 η']], ['新宿', '普通', ['Level 64 η']],
];
function q202Next() {
  const list = Q202_TRAINS.map(([d, k, to]) => [d, k, to.filter(n => l20Has(n))]).filter(t => t[2].length);
  return list[Math.random() * list.length | 0];
}
function enterLevel20x2n(how) {
  const w = level20x2n = buildLevel20x2n(levelSeed()); w.seed = lastSeed;
  bkEnter('level20x2n', w, 'LEVEL 20.2η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : 'トンネルの途中の駅。風は無い。時刻に関係なく、列車が来るらしい。' });
  Object.assign(bkL, { next: 12, train: null, stay: 0 });
}
function updateLevel20x2n(dt) {
  const s = bkTick('level20x2n', dt); if (!s) return; const { L, x } = s;
  if (L.train) { if ((L.stay -= dt) < 0) { L.train = null; L.next = 20 + Math.random() * 20; toast('列車は、トンネルの奥へ出ていった。', 3); } }
  else if ((L.next -= dt) < 0) { L.train = q202Next(); L.stay = 30; if (L.train) { blip(660, .5, 'sine', .08); setTimeout(() => blip(520, .7, 'sine', .08), 500); noiseHit(6, 'lowpass', 160, 1, .16, 2.5); toast(`「まもなく、${L.train[1]} ${L.train[0]}行きがまいります」`, 6); } }
  if (Q202_TRACK(x | 0) && L.train) { L.train = null; L.next = 25; doGlitch(2); noiseHit(1.2, 'lowpass', 300, 1, .5, .01); placePlayer({ x: BK_P + 8, y: BK_P + 18, a: -Math.PI / 2 }); toast('線路の上で、前照灯が目の前に迫った。衝撃。……気がつくと、ホームに立っていた。', 6); }
  if ((L.drip -= dt) < 0) { L.drip = 6 + Math.random() * 7; blip(1400, .06, 'sine', .02); }
  setPrompt(useLabel());
}
bkUses('level20x2n', {
  table: bkNote('時刻表を読む', ['行き先と種別が並んでいる。書かれていない列車のほうが多いらしい。', '「列車種別に気をつけてください」と赤い字で書いてある。']),
  vend: bkTake('自販機の飲み物をもらう', ['温かいお茶', '缶コーヒー', 'アーモンドウォーター', 'おしるこ'], i => `${i}が出てきた。お金は要らない。`, 30),
  board: [(s, L) => L.train ? `[E] ${L.train[1]} ${L.train[0]}行きに乗る` : '[E] 列車を待つ', (s, L) => { const t = L.train; if (!t) return toast('まだ列車は来ていない。', 2.5); bkGo(t[2][Math.random() * t[2].length | 0], `扉が閉まった。${t[0]}行きは、トンネルを走り続けた。`); }],
  rail: ['ホームの端から線路を見る', () => ask({ name: '線路', text: 'トンネルはどこまでも続いている。列車が来たら、避ける場所は無い。架線には高い電圧がかかっている。', choices: ['戻る', '線路に下りる'] }).then(i => { if (i === 1) { placePlayer({ x: BK_P + 13.5, y: BK_P + 4, a: Math.PI / 2 }); toast('線路に下りた。遠くで、警笛が鳴っている。', 4); } })],
  wait: bkNote('ソファに座る', 'コンクリートの部屋だが、ソファは柔らかい。'),
  exitstair: ['出口へ続く長い階段を上る', () => ask({ name: '500 段の階段', text: '踏んだ段が、うしろで崩れていく。外へ出たら、戻れない。', choices: ['引き返す', '上りきる'] }).then(i => { if (i !== 1) return; const list = ['Level 2 η', 'Level 100 η', 'Level 61 η', 'Level 1 η'].filter(n => l20Has(n)); bkGo(list[Math.random() * list.length | 0], '駅の外は、見たくもない場所だった。'); })],
});
