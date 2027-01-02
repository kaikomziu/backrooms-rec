// ---------- Level 101 η（廃れた地下鉄） ----------
// ・崩れかけた地下鉄の駅。照明がまたたき、どこまで上がっても地上に出ない。／ 出口：電車に乗る（20η）・電車の前に出る（44η・36η）・鳥居の絵（35η・42η）
let level101n = null;

function enterLevel101n(how) {
  const w = level101n = buildLevel101n(levelSeed()); w.seed = lastSeed;
  bkEnter('level101n', w, 'LEVEL 101η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '古い地下鉄の駅。照明がまたたいている。埃っぽい。' });
  Object.assign(bkL, { train: 20 });
}
function updateLevel101n(dt) {
  const s = bkTick('level101n', dt); if (!s) return;
  const { L } = s;
  lightLevel = Math.random() < dt * 1.4 ? .55 : Math.min(1, lightLevel + dt * 3);
  if ((L.train -= dt) < 0) { L.train = 30 + Math.random() * 30; for (let i = 0; i < 10; i++) setTimeout(() => noiseHit(.5, 'lowpass', 220, .8, .1 + i * .012, .1), i * 160); toast('遠くから、電車の音がする。', 3); }
  setPrompt(useLabel());
}
bkUses('level101n', {
  board: bkDoor('電車に乗る', 'Level 20 η', '扉が閉まって、電車はゆっくり走り出した。'),
  rail: ['線路に下りて、電車の前に出る', () => { const to = l20Has('Level 44 η') && (Math.random() < .75 || !l20Has('Level 36 η')) ? 'Level 44 η' : 'Level 36 η'; bkGo(to, '強い光と警笛。……次に目を開けると、白い天井があった。'); }],
  torii: bkAny('鳥居の絵に向かってすり抜ける', ['Level 35 η', 'Level 42 η'], '絵の鳥居を、くぐれた。'), item: bkTake('落とし物を拾う', ['乾パン', '電池', 'アーモンドウォーター'], i => `${i}を拾った。`, 40), sleep: bkNote('ホームで眠る', '固い床で少し眠った。起きても、同じ駅だった。'),
});
