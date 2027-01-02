// ---------- Level 1.1η（逆転） ----------
// ・武器は役に立たない。長く居ると頭がぼんやりする。鎖の音がしたら近づかない
// ・入口：Level 1η の青い扉・-1η ほか ／ 出口：貯蔵庫の扉（-1η）・銀色のエレベーター（2η〜10η）・床（1η）
let level1x1n = null;

function enterLevel1x1n(how) {
  const w = level1x1n = buildLevel1x1n(levelSeed()); w.seed = lastSeed;
  bkEnter('level1x1n', w, 'LEVEL 1.1η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '何もかもが裏返しの部屋。天井の灯りが、暗闇を落としている。長居はしないほうがいい。' });
  Object.assign(bkL, { fog: 0 });
}
function updateLevel1x1n(dt) {
  const s = bkTick('level1x1n', dt); if (!s) return; const { L, x, y } = s, d = Math.hypot(x - Q11_DOG[0], y - Q11_DOG[1]);
  if ((L.fog += dt) > 120) { bkSay('dull' + (L.t / 60 | 0), '考えがまとまらない。アーモンドウォーターを飲むか、出口を探そう。'); if ((L.blur = (L.blur || 0) - dt) < 0) { L.blur = 4; doGlitch(.25); } }
  if (d < 5) bkSay('chain' + (L.t / 20 | 0), '鎖を引きずる音。五つの青白い顔が、順にこちらを向いた。');
  if (d < 1.4) { doGlitch(1.5); noiseHit(.9, 'bandpass', 420, 2, .35, .02); placePlayer({ x: BK_P + 16, y: BK_P + 16, a: -Math.PI / 2 }); toast('吠え声と、牙。……腕を噛まれたまま、必死で振りほどいて逃げた。', 5); }
  if ((L.drip -= dt) < 0) { L.drip = 11 + Math.random() * 9; noiseHit(.4, 'highpass', 3200, 2, .05, .02); }
  setPrompt(useLabel());
}
bkUses('level1x1n', {
  water: bkTake('アーモンドウォーターを飲む', ['アーモンドウォーター'], () => { if (bkL) bkL.fog = 0; return 'アーモンドウォーターを飲んだ。頭の靄が晴れた。'; }, 30),
  store: ['「貯蔵庫 関係者以外立入禁止」の扉を開ける', () => ask({ name: '貯蔵庫の扉', text: '何を思い浮かべながら開ける？', choices: ['「帰りたい」', '何も考えない', 'やめる'] }).then(i => { if (i === 0) bkGo('Level -1 η', '扉の向こうは、見覚えのある地下だった。'); else if (i === 1) { placePlayer({ x: BK_P + 3, y: BK_P + 4, a: -Math.PI / 2 }); toast('物資の置かれた、静かな場所に出た。', 4); } })],
  lift: ['銀色のエレベーターに乗る', () => { const list = [2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => [`${n} 階`, `Level ${n} η`]).filter(a => l20Has(a[1])); ask({ name: '階数の釦', text: '2 から 10 までの数字が並んでいる。', choices: [...list.map(a => a[0]), '降りる'] }).then(i => { if (list[i]) bkGo(list[i][1], '銀の箱が、静かに止まった。'); }); }],
  clip: ['床をすり抜ける', () => bkGo('Level 1 η', '色が、元に戻っていく。')],
});
