// ---------- Level 100η（発電区画） ----------
// ・多くの階層の電気の源らしい。放射線と高熱。原子力の区画は防護服が要る
// ・入口：Level 43η・66η・3008η ほか ／ 出口：送電線（Electric Light η・178η・196η・42η）・鉛の扉（101η）・DangerZone の扉（Bangs）
let level100n = null;

function enterLevel100n(how) {
  const w = level100n = buildLevel100n(levelSeed()); w.seed = lastSeed;
  bkEnter('level100n', w, 'LEVEL 100η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '銀色の配管と、機械の唸り。線量計の表示がある。長居はできない。' });
  Object.assign(bkL, { suit: 0, dose: 0 });
}
function updateLevel100n(dt) {
  const s = bkTick('level100n', dt); if (!s) return; const { L, x, y } = s, hot = Q100_HOT(x, y), nuke = Q100_NUKE(x, y);
  if (hot) bkSay('hot', '熱で空気が揺れている。炉に近づきすぎないほうがいい。');
  L.dose = nuke && !L.suit ? L.dose + dt : Math.max(0, L.dose - dt);
  if (nuke) { bkSay('nuke' + L.suit, L.suit ? '防護服の中で、自分の呼吸だけが聞こえる。' : '線量計が鳴っている。防護服なしでは危ない。'); if ((L.geiger = (L.geiger || 0) - dt) < 0) { L.geiger = Math.random() * .25; noiseHit(.02, 'highpass', 3000, 1, .12, .001); } }
  if (L.dose > 3) doGlitch(.2);
  if (L.dose > 9) { L.dose = 0; doGlitch(1.5); placePlayer({ x: BK_P + 16, y: BK_P + 20, a: -Math.PI / 2 }); toast('目の前が白くなった。……這うようにして、入口まで戻っていた。', 6); }
  if ((L.drip -= dt) < 0) { L.drip = 2.6; noiseHit(2.4, 'lowpass', 90, 2, .1, .3); }
  setPrompt(useLabel());
}
bkUses('level100n', {
  suit: ['防護服を着る', () => { bkL.suit = 1; rustle(); toast('防護服を着た。これでも、安心はできない。', 4); }],
  core: bkNote('原子炉の表示を読む', 'どこかの階層の名前が、送り先として何百も並んでいる。'), turbine: bkNote('水車を見る', '流れているのは水か、アーモンドウォーターか。飲むのはやめておく。'),
  line: ['送電線を追っていく', () => { const first = l20Has('Level Electric Light η') ? 'Level Electric Light η' : null, rare = ['Level 178 η', 'Level 196 η', 'Level 42 η'].filter(n => l20Has(n)); bkGo(first && Math.random() < .8 ? first : rare[Math.random() * rare.length | 0], '電線の唸りを追って歩くうちに、景色が変わった。'); }],
  lead: ['鉛の扉を開ける', () => bkGo('Level 101 η', '重い扉が、ゆっくり閉まった。')], bangs: ['“DangerZone” の扉を開ける', () => bkGo('Level Bangs', '警告音の中へ踏みこんだ。')],
});
