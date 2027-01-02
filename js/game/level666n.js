// ---------- Level 666η（Hell 2） ----------
// ・危険度の高い町。ときどき地面が割れ、赤い廊下に飛ばされる
// ・入口：Level 6η・12 ほか ／ 出口：亀裂（The Void）・赤い鉄の扉（Level Fun）・魔法陣（The Err0r η）
let level666n = null;

function enterLevel666n(how) {
  const w = level666n = buildLevel666n(levelSeed()); w.seed = lastSeed;
  bkEnter('level666n', w, 'LEVEL 666η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '夜の町。雲も無いのに、雨の匂いがする。映像に、水色の線が走る。' });
  Object.assign(bkL, { quake: 70 + Math.random() * 40, hall: 0, glitch: 5 });
}
function updateLevel666n(dt) {
  const s = bkTick('level666n', dt); if (!s) return; const { L, x, y } = s;
  if ((L.glitch -= dt) < 0) { L.glitch = 6 + Math.random() * 9; doGlitch(.35); }
  if ((L.quake -= dt) < 0) { L.quake = 80 + Math.random() * 60; noiseHit(3, 'lowpass', 90, 1, .45, .6); doGlitch(1); toast('地面が大きく揺れた。裂け目が広がっている。……小屋の中なら、まだましだ。', 5); }
  // 赤い廊下：制限時間内に逃げ切れないと、最初の場所へ
  if ((L.hall += dt) > 150) { L.hall = 0; doGlitch(2); fxFilter = 'sepia(1) saturate(5) hue-rotate(-50deg)'; noiseHit(2, 'lowpass', 140, 2, .4, .3); toast('赤い灯りの廊下にいる。天井が下りてくる。走れ。', 3); const q = L; setTimeout(() => { if (bkL !== q || scene !== 'level666n') return; fxFilter = ''; placePlayer({ x: BK_P + 16, y: BK_P + 22, a: -Math.PI / 2 }); toast('木の扉に飛びこんだ。……知らない道の端に、転がり出ていた。', 5); }, 4200); }
  setPrompt(useLabel());
}
bkUses('level666n', {
  graffiti: bkNote('落書きを読む', ['"void?"', '"Help"', '"Not go"', '"the end"']),
  sigil: ['五芒星の魔法陣に触れる', () => bkGo('The Err0r η', '指先から、形が崩れていった。')],
  crack: ['亀裂に落ちる', () => ask({ name: '亀裂', text: '下には何も無い。', choices: ['離れる', '落ちる'] }).then(i => { if (i === 1) bkGo('The Void', '落ちていく。'); })],
  redhall: ['赤い鉄の扉を開ける', () => bkGo('Level Fun', '=)')],
});
